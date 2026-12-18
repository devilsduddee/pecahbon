// Route API autentikasi: registrasi akun baru, login, dan verifikasi sesi pengguna aktif
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Hono } from 'hono'
import { db } from '../db/client.ts'
import {
  authMiddleware,
  createAuthToken,
  getAuthUserId,
} from '../middleware/auth.ts'

const authRoutes = new Hono()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Endpoint pendaftaran akun baru dengan hashing password bcryptjs (salt rounds 10)
authRoutes.post('/register', async (c) => {
  try {
    const body = (await c.req.json()) as {
      name?: unknown
      email?: unknown
      password?: unknown
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    // Validasi setiap field agar pesan error mudah ditampilkan tepat di bawah input
    const details: Record<string, string> = {}
    if (name.length === 0) {
      details.name = 'Nama wajib diisi.'
    }
    if (!EMAIL_PATTERN.test(email)) {
      details.email = 'Masukkan alamat email yang valid.'
    }
    if (password.length < 6) {
      details.password = 'Password minimal 6 karakter.'
    }

    if (Object.keys(details).length > 0) {
      return c.json(
        { error: 'Periksa kembali data pendaftaran Anda.', details },
        400,
      )
    }

    // Tolak pendaftaran jika email sudah dipakai akun lain
    const existing = await db.execute({
      sql: 'SELECT id FROM users WHERE email = ?',
      args: [email],
    })
    if (existing.rows.length > 0) {
      return c.json(
        {
          error: 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.',
          details: { email: 'Email ini sudah terdaftar.' },
        },
        409,
      )
    }

    const userId = randomUUID()
    const passwordHash = await bcrypt.hash(password, 10)
    const createdAt = new Date().toISOString()

    // Simpan akun baru ke database tanpa menyimpan password teks biasa
    await db.execute({
      sql: 'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
      args: [userId, name, email, passwordHash, createdAt],
    })

    const user = { id: userId, name, email }
    const token = await createAuthToken(user)

    return c.json({ token, user }, 201)
  } catch (err) {
    console.error('[POST /api/auth/register] Gagal mendaftarkan user:', err)
    return c.json({ error: 'Terjadi kesalahan pada server saat mendaftar.' }, 500)
  }
})

// Endpoint login menggunakan email dan password, lalu mengembalikan token JWT
authRoutes.post('/login', async (c) => {
  try {
    const body = (await c.req.json()) as {
      email?: unknown
      password?: unknown
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    const details: Record<string, string> = {}
    if (email.length === 0) {
      details.email = 'Email wajib diisi.'
    }
    if (password.length === 0) {
      details.password = 'Password wajib diisi.'
    }

    if (Object.keys(details).length > 0) {
      return c.json({ error: 'Email dan password wajib diisi.', details }, 400)
    }

    const result = await db.execute({
      sql: 'SELECT id, name, email, password_hash FROM users WHERE email = ?',
      args: [email],
    })

    const row = result.rows[0]
    if (!row) {
      return c.json({ error: 'Email atau password tidak sesuai.' }, 401)
    }

    const passwordHash = String(row.password_hash)
    const isPasswordValid = await bcrypt.compare(password, passwordHash)
    if (!isPasswordValid) {
      return c.json({ error: 'Email atau password tidak sesuai.' }, 401)
    }

    const user = {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
    }
    const token = await createAuthToken(user)

    return c.json({ token, user }, 200)
  } catch (err) {
    console.error('[POST /api/auth/login] Gagal memproses login:', err)
    return c.json({ error: 'Terjadi kesalahan pada server saat login.' }, 500)
  }
})

// Endpoint untuk memeriksa keabsahan token JWT saat halaman dimuat ulang
authRoutes.get('/me', authMiddleware, async (c) => {
  try {
    const userId = getAuthUserId(c)
    const result = await db.execute({
      sql: 'SELECT id, name, email FROM users WHERE id = ?',
      args: [userId],
    })

    const row = result.rows[0]
    if (!row) {
      return c.json(
        { error: 'Sesi Anda telah berakhir, silakan login kembali.' },
        401,
      )
    }

    return c.json(
      {
        user: {
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
        },
      },
      200,
    )
  } catch (err) {
    console.error('[GET /api/auth/me] Gagal mengambil profil user:', err)
    return c.json({ error: 'Gagal memverifikasi sesi pengguna.' }, 500)
  }
})

export default authRoutes
