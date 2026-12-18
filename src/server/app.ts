// Definisi aplikasi Hono murni (dipakai bersama oleh server lokal dan Vercel Serverless)
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { db, initDb } from './db/client.js'
import authRoutes from './routes/auth.js'
import billRoutes from './routes/bills.js'

export const app = new Hono()

// Susun daftar origin yang diizinkan untuk CORS (lokal maupun preview/produksi Vercel)
function getAllowedOrigins(): string[] {
  const origins = ['http://localhost:3000']
  if (process.env.CORS_ORIGIN) {
    origins.push(process.env.CORS_ORIGIN)
  }
  if (process.env.VERCEL_URL) {
    origins.push(`https://${process.env.VERCEL_URL}`)
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  }
  return origins
}

// Pasang middleware CORS sebelum route /api/*
app.use(
  '/api/*',
  cors({
    origin: (requestOrigin) => {
      const allowed = getAllowedOrigins()
      if (allowed.includes(requestOrigin)) {
        return requestOrigin
      }
      return allowed[0]
    },
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
)

// Pastikan tabel Turso siap saat cold start serverless sebelum memproses endpoint /api/*
app.use('/api/*', async (c, next) => {
  try {
    await initDb()
    await next()
  } catch (err) {
    console.error('[API Init] Gagal inisialisasi database:', err)
    return c.json({ error: 'Database tidak dapat diakses' }, 500)
  }
})

// Endpoint pengecekan kesehatan server dan konektivitas database
app.get('/api/health', async (c) => {
  try {
    await db.execute('SELECT 1')
    return c.json({ status: 'ok' }, 200)
  } catch (err) {
    console.error('[GET /api/health] Gagal koneksi ke database:', err)
    return c.json({ error: 'Database tidak dapat diakses' }, 500)
  }
})

// Daftarkan seluruh route API di bawah /api/*
app.route('/api/auth', authRoutes)
app.route('/api/bills', billRoutes)
