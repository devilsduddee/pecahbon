// Route API CRUD tagihan dan toggle status lunas peserta (dilindungi JWT & filter user_id)
import { randomUUID } from 'node:crypto'
import type { InStatement } from '@libsql/client'
import { Hono } from 'hono'
import {
  listBillSummariesForUser,
  loadBillDetailForUser,
} from '../db/billQueries.js'
import { db } from '../db/client.js'
import { authMiddleware, getAuthUserId } from '../middleware/auth.js'
import { validateBillPayload } from '../utils/splitCalculator.js'

const billRoutes = new Hono()

// Seluruh endpoint /api/bills* wajib memiliki token JWT yang valid
billRoutes.use('*', authMiddleware)

// GET /api/bills?q=... — Mengambil daftar riwayat tagihan milik user aktif
billRoutes.get('/', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const searchQuery = (c.req.query('q') || '').trim().toLowerCase()
    const bills = await listBillSummariesForUser(userId, searchQuery)
    return c.json({ bills }, 200)
  } catch (err) {
    console.error('[GET /api/bills] Gagal mengambil daftar tagihan:', err)
    return c.json({ error: 'Gagal memuat riwayat tagihan.' }, 500)
  }
})

// POST /api/bills — Membuat tagihan baru secara atomik memakai client.batch(..., "write")
billRoutes.post('/', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const rawBody = await c.req.json()
    const validation = validateBillPayload(rawBody)

    if (!validation.ok) {
      return c.json(
        { error: validation.error, details: validation.details },
        400,
      )
    }

    const data = validation.data
    const billId = randomUUID()
    const now = new Date().toISOString()
    const tempToRealParticipantId = new Map<string, string>()

    const statements: InStatement[] = [
      {
        sql: `INSERT INTO bills
              (id, user_id, title, bill_date, notes, tax_mode, tax_value,
               service_mode, service_value, discount_amount, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          billId,
          userId,
          data.title,
          data.bill_date,
          data.notes,
          data.tax_mode,
          data.tax_value,
          data.service_mode,
          data.service_value,
          data.discount_amount,
          now,
          now,
        ],
      },
    ]

    for (const participant of data.participants) {
      const realId = randomUUID()
      tempToRealParticipantId.set(participant.tempId, realId)
      statements.push({
        sql: `INSERT INTO bill_participants (id, bill_id, name, is_paid, paid_at)
              VALUES (?, ?, ?, 0, NULL)`,
        args: [realId, billId, participant.name],
      })
    }

    for (const item of data.items) {
      const itemId = randomUUID()
      statements.push({
        sql: `INSERT INTO bill_items (id, bill_id, name, qty, unit_price)
              VALUES (?, ?, ?, ?, ?)`,
        args: [itemId, billId, item.name, item.qty, item.unit_price],
      })

      for (const tempId of item.participantTempIds) {
        const realParticipantId = tempToRealParticipantId.get(tempId)
        if (realParticipantId) {
          statements.push({
            sql: `INSERT INTO item_assignments (item_id, participant_id)
                  VALUES (?, ?)`,
            args: [itemId, realParticipantId],
          })
        }
      }
    }

    await db.batch(statements, 'write')
    const createdBill = await loadBillDetailForUser(billId, userId)
    return c.json({ bill: createdBill }, 201)
  } catch (err) {
    console.error('[POST /api/bills] Gagal menyimpan tagihan:', err)
    return c.json({ error: 'Gagal menyimpan tagihan baru.' }, 500)
  }
})

// GET /api/bills/:id — Mengambil detail lengkap tagihan milik user aktif
billRoutes.get('/:id', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const billId = c.req.param('id')
    const bill = await loadBillDetailForUser(billId, userId)

    if (!bill) {
      return c.json({ error: 'Tagihan tidak ditemukan.' }, 404)
    }

    return c.json({ bill }, 200)
  } catch (err) {
    console.error('[GET /api/bills/:id] Gagal memuat detail tagihan:', err)
    return c.json({ error: 'Gagal memuat detail tagihan.' }, 500)
  }
})

// PUT /api/bills/:id — Mengedit tagihan dan menjaga status is_paid peserta lama secara atomik
billRoutes.put('/:id', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const billId = c.req.param('id')

    const ownerCheck = await db.execute({
      sql: 'SELECT id FROM bills WHERE id = ? AND user_id = ?',
      args: [billId, userId],
    })
    if (ownerCheck.rows.length === 0) {
      return c.json({ error: 'Tagihan tidak ditemukan.' }, 404)
    }

    const rawBody = await c.req.json()
    const validation = validateBillPayload(rawBody)
    if (!validation.ok) {
      return c.json(
        { error: validation.error, details: validation.details },
        400,
      )
    }

    // Simpan status lunas peserta eksisting agar tidak hilang saat harga item disesuaikan
    const existingRes = await db.execute({
      sql: 'SELECT id, is_paid, paid_at FROM bill_participants WHERE bill_id = ?',
      args: [billId],
    })
    const existingStatusMap = new Map<
      string,
      { is_paid: number; paid_at: string | null }
    >()
    for (const row of existingRes.rows) {
      existingStatusMap.set(String(row.id), {
        is_paid: Number(row.is_paid),
        paid_at: row.paid_at ? String(row.paid_at) : null,
      })
    }

    const data = validation.data
    const now = new Date().toISOString()
    const tempToRealParticipantId = new Map<string, string>()

    const statements: InStatement[] = [
      {
        sql: `UPDATE bills
              SET title = ?, bill_date = ?, notes = ?, tax_mode = ?, tax_value = ?,
                  service_mode = ?, service_value = ?, discount_amount = ?, updated_at = ?
              WHERE id = ? AND user_id = ?`,
        args: [
          data.title,
          data.bill_date,
          data.notes,
          data.tax_mode,
          data.tax_value,
          data.service_mode,
          data.service_value,
          data.discount_amount,
          now,
          billId,
          userId,
        ],
      },
      {
        sql: `DELETE FROM item_assignments
              WHERE item_id IN (SELECT id FROM bill_items WHERE bill_id = ?)`,
        args: [billId],
      },
      {
        sql: 'DELETE FROM bill_items WHERE bill_id = ?',
        args: [billId],
      },
      {
        sql: 'DELETE FROM bill_participants WHERE bill_id = ?',
        args: [billId],
      },
    ]

    for (const participant of data.participants) {
      const existing = participant.id
        ? existingStatusMap.get(participant.id)
        : undefined
      const realId = existing && participant.id ? participant.id : randomUUID()
      const isPaid = existing ? existing.is_paid : 0
      const paidAt = existing ? existing.paid_at : null

      tempToRealParticipantId.set(participant.tempId, realId)
      statements.push({
        sql: `INSERT INTO bill_participants (id, bill_id, name, is_paid, paid_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [realId, billId, participant.name, isPaid, paidAt],
      })
    }

    for (const item of data.items) {
      const itemId = randomUUID()
      statements.push({
        sql: `INSERT INTO bill_items (id, bill_id, name, qty, unit_price)
              VALUES (?, ?, ?, ?, ?)`,
        args: [itemId, billId, item.name, item.qty, item.unit_price],
      })

      for (const tempId of item.participantTempIds) {
        const realParticipantId = tempToRealParticipantId.get(tempId)
        if (realParticipantId) {
          statements.push({
            sql: `INSERT INTO item_assignments (item_id, participant_id)
                  VALUES (?, ?)`,
            args: [itemId, realParticipantId],
          })
        }
      }
    }

    await db.batch(statements, 'write')
    const updatedBill = await loadBillDetailForUser(billId, userId)
    return c.json({ bill: updatedBill }, 200)
  } catch (err) {
    console.error('[PUT /api/bills/:id] Gagal memperbarui tagihan:', err)
    return c.json({ error: 'Gagal menyimpan perubahan tagihan.' }, 500)
  }
})

// PATCH /api/bills/:billId/participants/:participantId — Ubah status lunas peserta
billRoutes.patch('/:billId/participants/:participantId', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const billId = c.req.param('billId')
    const participantId = c.req.param('participantId')
    const body = (await c.req.json()) as { is_paid?: unknown }

    if (typeof body.is_paid !== 'boolean') {
      return c.json({ error: 'Nilai is_paid harus berupa boolean.' }, 400)
    }

    const checkRes = await db.execute({
      sql: `SELECT bp.id
            FROM bill_participants bp
            INNER JOIN bills b ON b.id = bp.bill_id
            WHERE bp.id = ? AND bp.bill_id = ? AND b.user_id = ?`,
      args: [participantId, billId, userId],
    })

    if (checkRes.rows.length === 0) {
      return c.json({ error: 'Peserta atau tagihan tidak ditemukan.' }, 404)
    }

    const nextIsPaid = body.is_paid ? 1 : 0
    const nextPaidAt = body.is_paid ? new Date().toISOString() : null

    await db.execute({
      sql: `UPDATE bill_participants
            SET is_paid = ?, paid_at = ?
            WHERE id = ? AND bill_id = ?`,
      args: [nextIsPaid, nextPaidAt, participantId, billId],
    })

    return c.json(
      { id: participantId, is_paid: body.is_paid, paid_at: nextPaidAt },
      200,
    )
  } catch (err) {
    console.error(
      '[PATCH /api/bills/:billId/participants/:participantId] Gagal update status:',
      err,
    )
    return c.json({ error: 'Gagal memperbarui status pembayaran.' }, 500)
  }
})

// DELETE /api/bills/:id — Menghapus tagihan beserta seluruh peserta & item secara atomik
billRoutes.delete('/:id', async (c) => {
  try {
    const userId = getAuthUserId(c)
    const billId = c.req.param('id')

    const ownerCheck = await db.execute({
      sql: 'SELECT id FROM bills WHERE id = ? AND user_id = ?',
      args: [billId, userId],
    })
    if (ownerCheck.rows.length === 0) {
      return c.json({ error: 'Tagihan tidak ditemukan.' }, 404)
    }

    // Hapus tabel anak secara eksplisit dalam batch agar aman di driver HTTP Turso
    await db.batch(
      [
        {
          sql: `DELETE FROM item_assignments
                WHERE item_id IN (SELECT id FROM bill_items WHERE bill_id = ?)`,
          args: [billId],
        },
        {
          sql: 'DELETE FROM bill_items WHERE bill_id = ?',
          args: [billId],
        },
        {
          sql: 'DELETE FROM bill_participants WHERE bill_id = ?',
          args: [billId],
        },
        {
          sql: 'DELETE FROM bills WHERE id = ? AND user_id = ?',
          args: [billId, userId],
        },
      ],
      'write',
    )

    return c.json({ deleted: true, id: billId }, 200)
  } catch (err) {
    console.error('[DELETE /api/bills/:id] Gagal menghapus tagihan:', err)
    return c.json({ error: 'Gagal menghapus tagihan.' }, 500)
  }
})

export default billRoutes
