// Query SQL terisolasi untuk membaca ringkasan dan detail tagihan milik satu user
import { db } from './client.js'
import {
  calculateServerBillSplit,
  type ChargeMode,
} from '../utils/splitCalculator.js'

// Mengambil detail lengkap 1 tagihan + kalkulasi split jika dimiliki oleh userId
export async function loadBillDetailForUser(billId: string, userId: string) {
  // Filter user_id wajib ada agar user tidak bisa membaca tagihan milik akun lain
  const billRes = await db.execute({
    sql: `SELECT id, user_id, title, bill_date, notes, tax_mode, tax_value,
                 service_mode, service_value, discount_amount, created_at, updated_at
          FROM bills
          WHERE id = ? AND user_id = ?`,
    args: [billId, userId],
  })

  const billRow = billRes.rows[0]
  if (!billRow) {
    return null
  }

  const participantsRes = await db.execute({
    sql: `SELECT id, name, is_paid, paid_at
          FROM bill_participants
          WHERE bill_id = ?
          ORDER BY rowid ASC`,
    args: [billId],
  })

  const itemsRes = await db.execute({
    sql: `SELECT id, name, qty, unit_price
          FROM bill_items
          WHERE bill_id = ?
          ORDER BY rowid ASC`,
    args: [billId],
  })

  const assignmentsRes = await db.execute({
    sql: `SELECT ia.item_id, ia.participant_id
          FROM item_assignments ia
          INNER JOIN bill_items bi ON bi.id = ia.item_id
          WHERE bi.bill_id = ?`,
    args: [billId],
  })

  // Kelompokkan daftar participant_id untuk setiap item_id
  const assignmentMap = new Map<string, string[]>()
  for (const row of assignmentsRes.rows) {
    const itemId = String(row.item_id)
    const participantId = String(row.participant_id)
    const list = assignmentMap.get(itemId) ?? []
    list.push(participantId)
    assignmentMap.set(itemId, list)
  }

  const participants = participantsRes.rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    is_paid: Number(row.is_paid) === 1,
    paid_at: row.paid_at ? String(row.paid_at) : null,
  }))

  const items = itemsRes.rows.map((row) => {
    const itemId = String(row.id)
    return {
      id: itemId,
      name: String(row.name),
      qty: Number(row.qty),
      unit_price: Number(row.unit_price),
      participantIds: assignmentMap.get(itemId) ?? [],
    }
  })

  const taxMode: ChargeMode =
    String(billRow.tax_mode) === 'fixed' ? 'fixed' : 'percent'
  const serviceMode: ChargeMode =
    String(billRow.service_mode) === 'fixed' ? 'fixed' : 'percent'

  const split = calculateServerBillSplit({
    tax_mode: taxMode,
    tax_value: Number(billRow.tax_value),
    service_mode: serviceMode,
    service_value: Number(billRow.service_value),
    discount_amount: Number(billRow.discount_amount),
    participants,
    items,
  })

  return {
    id: String(billRow.id),
    title: String(billRow.title),
    bill_date: String(billRow.bill_date),
    notes: billRow.notes ? String(billRow.notes) : null,
    tax_mode: taxMode,
    tax_value: Number(billRow.tax_value),
    service_mode: serviceMode,
    service_value: Number(billRow.service_value),
    discount_amount: Number(billRow.discount_amount),
    created_at: String(billRow.created_at),
    updated_at: String(billRow.updated_at),
    participants,
    items,
    subtotal_all: split.subtotalAll,
    total_tax: split.totalTax,
    total_service: split.totalService,
    total_discount: split.totalDiscount,
    grand_total: split.grandTotal,
    summaryPerParticipant: split.summaryPerParticipant,
  }
}

// Mengambil daftar ringkasan riwayat tagihan milik userId (mendukung pencarian judul ?q=)
export async function listBillSummariesForUser(
  userId: string,
  searchQuery: string,
) {
  const billsRes =
    searchQuery.length > 0
      ? await db.execute({
          sql: `SELECT id, title, bill_date, tax_mode, tax_value, service_mode,
                       service_value, discount_amount
                FROM bills
                WHERE user_id = ? AND LOWER(title) LIKE ?
                ORDER BY bill_date DESC, created_at DESC`,
          args: [userId, `%${searchQuery}%`],
        })
      : await db.execute({
          sql: `SELECT id, title, bill_date, tax_mode, tax_value, service_mode,
                       service_value, discount_amount
                FROM bills
                WHERE user_id = ?
                ORDER BY bill_date DESC, created_at DESC`,
          args: [userId],
        })

  if (billsRes.rows.length === 0) {
    return []
  }

  // Ambil statistik peserta dan subtotal item sekaligus untuk mencegah query N+1
  const billIds = billsRes.rows.map((row) => String(row.id))
  const placeholders = billIds.map(() => '?').join(', ')

  const participantsRes = await db.execute({
    sql: `SELECT bill_id, is_paid FROM bill_participants WHERE bill_id IN (${placeholders})`,
    args: billIds,
  })
  const itemsRes = await db.execute({
    sql: `SELECT bill_id, qty, unit_price FROM bill_items WHERE bill_id IN (${placeholders})`,
    args: billIds,
  })

  const participantStats = new Map<string, { total: number; paid: number }>()
  for (const row of participantsRes.rows) {
    const billId = String(row.bill_id)
    const stat = participantStats.get(billId) ?? { total: 0, paid: 0 }
    stat.total += 1
    if (Number(row.is_paid) === 1) {
      stat.paid += 1
    }
    participantStats.set(billId, stat)
  }

  const subtotalByBill = new Map<string, number>()
  for (const row of itemsRes.rows) {
    const billId = String(row.bill_id)
    const lineTotal = Number(row.qty) * Number(row.unit_price)
    subtotalByBill.set(billId, (subtotalByBill.get(billId) ?? 0) + lineTotal)
  }

  return billsRes.rows.map((row) => {
    const billId = String(row.id)
    const subtotalAll = subtotalByBill.get(billId) ?? 0
    const taxValue = Number(row.tax_value)
    const serviceValue = Number(row.service_value)
    const discountAmount = Number(row.discount_amount)

    const totalTax =
      String(row.tax_mode) === 'percent'
        ? (subtotalAll * taxValue) / 100
        : taxValue
    const totalService =
      String(row.service_mode) === 'percent'
        ? (subtotalAll * serviceValue) / 100
        : serviceValue
    const clampedDiscount = Math.min(discountAmount, subtotalAll)
    const grandTotal = Math.max(
      0,
      Math.round(subtotalAll + totalTax + totalService - clampedDiscount),
    )

    const stat = participantStats.get(billId) ?? { total: 0, paid: 0 }
    return {
      id: billId,
      title: String(row.title),
      bill_date: String(row.bill_date),
      grand_total: grandTotal,
      participant_count: stat.total,
      paid_count: stat.paid,
    }
  })
}
