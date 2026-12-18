-- ============================================================================
-- Skema Database PecahBon (SQLite / Turso libSQL)
-- Jalankan file ini di database Turso atau SQLite lokal untuk membuat seluruh
-- tabel beserta relasi dan index yang dibutuhkan.
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Tabel Pengguna (Menyimpan akun untuk isolasi data saat web di-hosting)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                  -- UUID acak (dibuat via crypto.randomUUID())
  name TEXT NOT NULL,                   -- Nama tampilan pengguna
  email TEXT NOT NULL UNIQUE,           -- Email atau username unik untuk login
  password_hash TEXT NOT NULL,          -- Hash password menggunakan bcryptjs (bukan plaintext)
  created_at TEXT NOT NULL              -- Waktu registrasi format ISO-8601
);

-- 2. Tabel Tagihan Utama (Menyimpan metadata struk, pajak, layanan, dan diskon)
CREATE TABLE IF NOT EXISTS bills (
  id TEXT PRIMARY KEY,                  -- UUID tagihan
  user_id TEXT NOT NULL,                -- Pemilik tagihan (referensi ke users.id)
  title TEXT NOT NULL,                  -- Judul tagihan / nama tempat makan
  bill_date TEXT NOT NULL,              -- Tanggal transaksi (format YYYY-MM-DD)
  notes TEXT,                           -- Catatan opsional
  tax_mode TEXT NOT NULL DEFAULT 'percent' CHECK (tax_mode IN ('percent', 'fixed')),
  tax_value REAL NOT NULL DEFAULT 0,    -- Nilai pajak (% atau Rupiah tergantung tax_mode)
  service_mode TEXT NOT NULL DEFAULT 'percent' CHECK (service_mode IN ('percent', 'fixed')),
  service_value REAL NOT NULL DEFAULT 0,-- Nilai biaya layanan (% atau Rupiah)
  discount_amount INTEGER NOT NULL DEFAULT 0, -- Nominal diskon dalam Rupiah (>= 0)
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index agar pengambilan daftar riwayat milik 1 user berjalan cepat
CREATE INDEX IF NOT EXISTS idx_bills_user_id ON bills(user_id);

-- 3. Tabel Peserta Patungan per Tagihan
CREATE TABLE IF NOT EXISTS bill_participants (
  id TEXT PRIMARY KEY,                  -- UUID peserta
  bill_id TEXT NOT NULL,                -- Referensi ke tagihan induk
  name TEXT NOT NULL,                   -- Nama peserta patungan
  is_paid INTEGER NOT NULL DEFAULT 0 CHECK (is_paid IN (0, 1)), -- 0 = Belum Lunas, 1 = Lunas
  paid_at TEXT,                         -- Waktu ditandai lunas (NULL jika belum lunas)
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_participants_bill_id ON bill_participants(bill_id);

-- 4. Tabel Item Pesanan dalam Tagihan
CREATE TABLE IF NOT EXISTS bill_items (
  id TEXT PRIMARY KEY,                  -- UUID item
  bill_id TEXT NOT NULL,                -- Referensi ke tagihan induk
  name TEXT NOT NULL,                   -- Nama makanan/minuman/item
  qty INTEGER NOT NULL DEFAULT 1 CHECK (qty >= 1),       -- Jumlah item (minimal 1)
  unit_price INTEGER NOT NULL DEFAULT 0 CHECK (unit_price >= 0), -- Harga satuan (Rupiah)
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_items_bill_id ON bill_items(bill_id);

-- 5. Tabel Relasi Many-to-Many (Siapa saja yang patungan untuk item tertentu)
CREATE TABLE IF NOT EXISTS item_assignments (
  item_id TEXT NOT NULL,                -- Referensi ke bill_items.id
  participant_id TEXT NOT NULL,         -- Referensi ke bill_participants.id
  PRIMARY KEY (item_id, participant_id),
  FOREIGN KEY (item_id) REFERENCES bill_items(id) ON DELETE CASCADE,
  FOREIGN KEY (participant_id) REFERENCES bill_participants(id) ON DELETE CASCADE
);
