<div align="center">
  <img src="./public/pecahbon-app-icon.svg" alt="Logo PecahBon" width="88" height="88" />
  <h1>PecahBon</h1>
  <p><strong>Aplikasi web split bill berbasis akun pribadi untuk mencatat pesanan, membagi tagihan per item secara proporsional, dan melacak status pelunasan peserta.</strong></p>
</div>

---

## Tentang Aplikasi

**PecahBon** adalah aplikasi web full-stack untuk menyelesaikan masalah hitung manual patungan setelah makan atau nongkrong bersama. Pengguna yang menalangi pembayaran di kasir dapat mencatat daftar peserta dan item pesanan, menentukan siapa saja yang menanggung tiap menu, menambahkan pajak, biaya layanan, serta diskon secara proporsional, lalu memantau siapa yang sudah melunasi tagihannya.

Berbeda dari kalkulator manual di ponsel atau fitur split bill yang mengikat pengguna pada satu ekosistem dompet digital tertentu, PecahBon dapat diakses langsung dari browser lintas perangkat dengan riwayat tagihan yang tersimpan rapi per akun di database **Turso**.

### Tujuan Pembuatan

Proyek ini dibuat untuk memenuhi **Ujian Praktikum Pemrograman Web (PTA 25/26)** sekaligus sebagai repositori portofolio publik di GitHub dengan fokus pada:
1. Implementasi penuh operasi **CRUD** (`Create`, `Read`, `Update`, `Delete`) yang terhubung ke database relasional.
2. Isolasi data pengguna melalui autentikasi dasar berbasis token JWT dan *password hashing*.
3. Struktur kode yang modular, eksplisit, dan mudah dibaca untuk sesi tanya jawab teknis (*bedah kode*).

---

## Fitur Utama

- **Landing Page & Autentikasi Akun:** Halaman awal interaktif bagi pengunjung, registrasi akun baru, login berbasis JWT (`HS256`), logout, dan isolasi penuh tagihan berdasarkan `user_id`.
- **Kalkulator Split Per Item & Proporsional:** Setiap item dapat ditugaskan ke satu peserta, beberapa peserta, atau dibagi rata dengan aksi cepat **Pilih Semua**. Pajak (`%` atau `Rp`), biaya layanan (`%` atau `Rp`), dan diskon (`Rp`) dialokasikan secara proporsional sesuai rasio belanja masing-masing peserta (`Math.round`).
- **Riwayat & Pencarian Tagihan:** Daftar seluruh tagihan milik akun aktif (diurutkan dari yang terbaru) lengkap dengan filter pencarian judul (`?q=`), total tagihan dalam `JetBrains Mono` (`tabular-nums`), dan badge status pelunasan (`X/Y Lunas`).
- **Edit / Adjust Harga Kapan Saja:** Koreksi judul, tanggal, catatan, peserta, kuantitas, harga item, maupun pajak dan diskon pada tagihan tersimpan. Perubahan disimpan secara atomik (`client.batch`) dengan tetap menjaga status lunas peserta lama melalui ID peserta eksisting.
- **Toggle Status Lunas & Salin Ringkasan WhatsApp:** Ubah status **Lunas / Belum Lunas** tiap peserta langsung ke database dan salin ringkasan pembagian tagihan berformat rapi ke clipboard untuk dibagikan ke grup WhatsApp.
- **Hapus Tagihan dengan Konfirmasi:** Dialog konfirmasi berbasis `<dialog>` HTML native mencegah penghapusan tagihan yang tidak disengaja.

---

## Tech Stack

| Lapisan | Teknologi | Peran |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite | Antarmuka SPA responsif dan kalkulasi preview split secara instan di sisi klien |
| **Styling & UI** | Tailwind CSS v4, `@streamuilib/react` (Classic), `lucide-react` | Sistem desain Neo-Brutalism (`#FFFDF5`, `#FFDB58`, `#88AAEE`, border & bayangan `#000000`) |
| **Routing** | `react-router-dom` | Rute publik (`/`, `/login`, `/register`) dan rute terproteksi (`/bills/new`, `/bills/:id`, `/bills/:id/edit`) |
| **Backend** | Hono, `@hono/node-server` | REST API `/api/*`, CORS middleware, dan penyajian build statis `dist/` serta Vite middleware mode |
| **Keamanan & Auth** | `hono/jwt` (`HS256`), `bcryptjs` | Penandatanganan/verifikasi token JWT dan hashing password (salt rounds `10`) |
| **Database** | Turso / libSQL (`@libsql/client`) | Penyimpanan relasional 5 tabel (`users`, `bills`, `bill_participants`, `bill_items`, `item_assignments`) |

---

## Struktur Folder

```text
pecahbon/
├── assets/brand/                 # Master logo SVG Struk Terbelah dan panduan merek
├── public/                       # Ikon web, favicon, dan site.webmanifest
├── src/
│   ├── client/                   # Kode Frontend React
│   │   ├── components/           # BrandLogo, Navbar, BillCard, BillForm*, SplitSummary, ConfirmDialog
│   │   ├── lib/                  # api.ts (Bearer fetch), auth.tsx (AuthContext), splitCalculator.ts
│   │   ├── pages/                # LandingPage, LoginPage, RegisterPage, HistoryPage, Create/Edit/Detail
│   │   ├── App.tsx               # Konfigurasi rute publik & terproteksi
│   │   ├── index.css             # Token Neo-Brutalism, Tailwind CSS v4 & aturan mobile-native
│   │   └── main.tsx              # Entry React DOM
│   └── server/                   # Kode Backend Hono
│       ├── db/                   # client.ts, schema.sql, billQueries.ts
│       ├── middleware/           # auth.ts (verifikasi JWT HS256 & getAuthUserId)
│       ├── routes/               # auth.ts & bills.ts
│       ├── utils/                # splitCalculator.ts (validasi payload & kalkulasi server)
│       └── index.ts              # Server terpadu (Hono API + Vite dev middleware / static dist)
├── .env.example                  # Template environment variables
├── index.html                    # Entry HTML dan metadata ikon/PWA
├── package.json                  # Script dev, build, start, dan typecheck
├── tsconfig.json                 # Konfigurasi TypeScript
└── vite.config.ts                # Konfigurasi Vite + React + Tailwind CSS v4
```

---

## Cara Menjalankan Secara Lokal

### 1. Prasyarat
- Node.js v22.12+ dan npm
- Database **Turso** (URL `libsql://...` dan auth token)

### 2. Instalasi & Konfigurasi Environment
```bash
npm install
cp .env.example .env
```

Isi `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, dan `JWT_SECRET` pada file `.env`. Saat server dijalankan pertama kali, helper `initDb()` di `src/server/db/client.ts` otomatis mengeksekusi DDL dari `src/server/db/schema.sql` untuk membuat seluruh tabel beserta index yang dibutuhkan.

### 3. Mode Development
```bash
npm run dev
```
Aplikasi (React Vite dengan HMR + API Hono) berjalan terpadu dalam **1 port** di `http://localhost:3000`.

### 4. Mode Produksi Lokal
```bash
npm run build
npm run start
```
Buka `http://localhost:3000`. Server Hono akan melayani API `/api/*` sekaligus file statis hasil build Vite dari folder `dist/` (termasuk fallback SPA ke `index.html`).

### 5. Pemeriksaan TypeScript
```bash
npm run typecheck
```

---

## Daftar Environment Variables

| Variabel | Wajib | Keterangan |
|---|---|---|
| `TURSO_DATABASE_URL` | Ya | URL koneksi database Turso (`libsql://...`) |
| `TURSO_AUTH_TOKEN` | Ya | Token autentikasi database Turso Cloud |
| `JWT_SECRET` | Ya | String rahasia minimal 16 karakter (disarankan 32+ karakter acak) untuk JWT `HS256` |
| `PORT` | Tidak | Port server Node/Hono (default `3000`) |
| `CORS_ORIGIN` | Tidak | Origin yang diizinkan oleh middleware CORS (default `http://localhost:3000`) |

> Catatan keamanan: Jangan pernah menambahkan prefix `VITE_` pada variabel rahasia backend dan pastikan `.env` tetap tercantum di `.gitignore`.

---

## Ringkasan Endpoint API

Seluruh endpoint selain `/api/health`, `/api/auth/register`, dan `/api/auth/login` wajib menyertakan header `Authorization: Bearer <token>`.

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/api/health` | Publik | Cek status server dan konektivitas database |
| `POST` | `/api/auth/register` | Publik | Daftar akun baru (`bcryptjs` + JWT) |
| `POST` | `/api/auth/login` | Publik | Login dengan email dan password |
| `GET` | `/api/auth/me` | JWT | Ambil profil pengguna aktif |
| `GET` | `/api/bills?q=` | JWT | Daftar riwayat tagihan milik user aktif |
| `POST` | `/api/bills` | JWT | Buat tagihan baru secara atomik (`db.batch`) |
| `GET` | `/api/bills/:id` | JWT | Detail tagihan dan rincian split per peserta |
| `PUT` | `/api/bills/:id` | JWT | Edit / adjust tagihan (menjaga `is_paid` peserta lama) |
| `PATCH` | `/api/bills/:billId/participants/:participantId` | JWT | Ubah status Lunas / Belum Lunas peserta |
| `DELETE` | `/api/bills/:id` | JWT | Hapus tagihan beserta seluruh peserta dan item |
