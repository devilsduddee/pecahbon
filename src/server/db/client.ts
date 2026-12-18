// Klien database Turso (libSQL) menggunakan @libsql/client
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@libsql/client'

// Ambil konfigurasi koneksi Turso dari environment variables (.env)
const databaseUrl = process.env.TURSO_DATABASE_URL
if (!databaseUrl) {
  throw new Error('TURSO_DATABASE_URL belum diatur di environment variables (.env).')
}
const authToken = process.env.TURSO_AUTH_TOKEN || undefined

// Buat satu instance klien database yang dipakai bersama oleh seluruh route API
export const db = createClient({
  url: databaseUrl,
  authToken,
})

let initPromise: Promise<void> | null = null

// Membaca schema.sql baik saat berjalan langsung dari src/ maupun setelah di-bundle di Vercel
function readSchemaSql(): string {
  const localUrl = new URL('./schema.sql', import.meta.url)
  if (existsSync(localUrl)) {
    return readFileSync(localUrl, 'utf-8')
  }
  const projectPath = resolve(process.cwd(), 'src/server/db/schema.sql')
  return readFileSync(projectPath, 'utf-8')
}

// Inisialisasi skema tabel dari schema.sql sekali per startup / cold start secara idempoten
export async function initDb(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const schemaSql = readSchemaSql()
      await db.executeMultiple(schemaSql)
    })().catch((err) => {
      // Reset cache agar request berikutnya bisa mencoba ulang bila koneksi sempat gagal
      initPromise = null
      throw err
    })
  }
  return initPromise
}
