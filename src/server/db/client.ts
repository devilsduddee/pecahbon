// Klien database Turso (libSQL) menggunakan @libsql/client
import { readFileSync } from 'node:fs'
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

// Inisialisasi skema tabel dari schema.sql saat server pertama kali dijalankan
export async function initDb(): Promise<void> {
  const schemaPath = new URL('./schema.sql', import.meta.url)
  const schemaSql = readFileSync(schemaPath, 'utf-8')

  // Jalankan seluruh perintah CREATE TABLE IF NOT EXISTS secara aman dan idempoten
  await db.executeMultiple(schemaSql)
}
