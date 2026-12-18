<div align="center">
  <img src="./public/pecahbon-app-icon.svg" alt="Logo PecahBon" width="88" height="88" />
  <h1>PecahBon</h1>
  <p>Aplikasi web untuk membagi tagihan makan atau nongkrong per orang, lengkap dengan catatan riwayat dan status pembayaran.</p>
</div>

---

## Apa itu PecahBon?

Saat makan bersama teman dan satu orang menalangi pembayaran di kasir, menghitung siapa membayar berapa sering merepotkan. Pesanan tiap orang berbeda, ada menu yang dimakan berdua atau bertiga, lalu masih ditambah pajak, biaya layanan, dan diskon. Menghitung ulang lewat kalkulator ponsel lalu mengetiknya di grup chat rawan salah hitung, dan catatannya cepat tenggelam.

PecahBon membantu membereskan proses itu dari browser. Anda cukup memasukkan daftar teman yang ikut patungan, daftar menu beserta harganya, lalu mencentang siapa saja yang memesan tiap menu. Pajak, biaya layanan, dan diskon otomatis dibagi adil mengikuti porsi belanja masing-masing orang.

Setiap pengguna masuk dengan akun sendiri, sehingga catatan tagihan tersimpan pribadi dan tidak tercampur dengan pengguna lain.

## Tujuan pembuatan proyek

PecahBon dibuat untuk memenuhi tugas Ujian Praktikum Pemrograman Web (PTA 26/27) sekaligus menjadi proyek publik di GitHub. Aplikasi ini menerapkan operasi tambah, lihat, ubah, dan hapus data yang terhubung ke database relasional, dilengkapi pendaftaran dan login akun agar riwayat tagihan tiap pengguna tetap terpisah.

## Apa saja yang bisa dilakukan di PecahBon?

Aplikasi ini mencakup alur patungan sehari-hari dari mencatat struk sampai menagih teman:

- Mendaftar akun baru, masuk, dan keluar agar riwayat tagihan tersimpan aman per akun.
- Membuat tagihan baru dengan daftar peserta dan daftar pesanan, lalu memilih siapa menanggung tiap item atau menekan "Pilih Semua" untuk menu yang dibagi rata.
- Menghitung pajak (persen atau nominal tetap), biaya layanan, dan diskon secara proporsional dengan pembulatan Rupiah terdekat.
- Melihat kembali daftar riwayat tagihan dan mencari tagihan berdasarkan judul.
- Mengubah isi tagihan kapan saja jika ada salah ketik harga atau tambahan pesanan, dan total bayar tiap orang otomatis ikut diperbarui.
- Menandai siapa yang sudah Lunas dan siapa yang Belum Lunas, serta menghapus tagihan yang tidak lagi dibutuhkan lewat kotak konfirmasi.
- Menyalin ringkasan pembagian tagihan dengan satu klik untuk langsung ditempel ke grup WhatsApp.

## Teknologi yang digunakan

Bagi pembaca teknis atau penguji praktikum, berikut teknologi yang dipakai untuk membangun PecahBon:

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Tampilan web | React 19, TypeScript, Vite | Mengatur tampilan halaman yang responsif di ponsel maupun laptop dan menghitung pratinjau pembagian secara langsung |
| Desain dan komponen | Tailwind CSS v4, `@streamuilib/react`, `lucide-react` | Memberikan tampilan tegas bergaya Neo-Brutalism dengan palet kertas struk (`#FFFDF5`), kuning (`#FFDB58`), biru (`#88AAEE`), serta angka uang rata kolom memakai font `JetBrains Mono` |
| Navigasi halaman | `react-router-dom` | Mengatur perpindahan antarhalaman seperti beranda, masuk, daftar, buat tagihan, detail, dan edit |
| Server backend | Hono dan `@hono/node-server` | Menjalankan API `/api/*`, menyajikan aplikasi web di port yang sama (`3000`), dan menangani CORS |
| Keamanan akun | `hono/jwt` (`HS256`) dan `bcryptjs` | Mengacak password sebelum disimpan ke database dan memverifikasi token sesi pengguna |
| Database | Turso / libSQL (`@libsql/client`) | Menyimpan data akun, tagihan, peserta, item pesanan, dan pembagiannya dalam 5 tabel relasional |

## Struktur folder

```text
pecahbon/
├── api/
│   └── index.ts                  # Adapter Vercel Serverless untuk meneruskan request /api/* ke Hono
├── assets/brand/                 # Master logo SVG dan panduan penggunaan merek
├── public/                       # Ikon aplikasi, favicon, dan manifest web
├── src/
│   ├── client/                   # Kode tampilan React (halaman, komponen, helper API, hitung split)
│   └── server/                   # Kode server Hono (koneksi database, autentikasi, API tagihan)
├── .env.example                  # Contoh pengaturan environment variables
├── index.html                    # Halaman awal HTML
├── package.json                  # Daftar paket dan perintah npm
├── tsconfig.json                 # Pengaturan TypeScript
├── vercel.json                   # Konfigurasi build, serverless function, dan rewrite SPA di Vercel
└── vite.config.ts                # Pengaturan Vite dan Tailwind CSS v4
```

## Cara menjalankan di komputer sendiri

Pastikan sudah terpasang Node.js versi 22.12 atau lebih baru dan memiliki database Turso.

1. Pasang seluruh paket yang dibutuhkan:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi alamat database Turso (`TURSO_DATABASE_URL`), token Turso (`TURSO_AUTH_TOKEN`), dan kata kunci rahasia token (`JWT_SECRET`):
   ```bash
   cp .env.example .env
   ```
3. Jalankan mode pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser. Saat pertama kali dijalankan, server otomatis membuat tabel database dari `src/server/db/schema.sql`.
4. Untuk menjalankan versi produksi:
   ```bash
   npm run build
   npm run start
   ```
5. Untuk memeriksa tipe TypeScript:
   ```bash
   npm run typecheck
   ```

## Deploy ke Vercel

Proyek ini sudah menyiapkan [api/index.ts](./api/index.ts) dan [vercel.json](./vercel.json) agar frontend Vite (`dist/`) disajikan dari CDN Vercel sementara seluruh endpoint `/api/*` dijalankan lewat Vercel Functions.

1. Hubungkan repositori GitHub ini ke proyek baru di dashboard Vercel.
2. Pada pengaturan Environment Variables di Vercel, masukkan tiga variabel wajib berikut (untuk seluruh environment Production, Preview, dan Development):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `JWT_SECRET` (minimal 16 karakter, disarankan 32 karakter acak atau lebih)
3. Klik Deploy. Setelah aktif, buka `/api/health` untuk memastikan koneksi database Turso mengembalikan `{"status":"ok"}`.

## Daftar environment variables

| Nama variabel | Wajib | Fungsi |
|---|---|---|
| `TURSO_DATABASE_URL` | Ya | Alamat koneksi database Turso (`libsql://...`) |
| `TURSO_AUTH_TOKEN` | Ya | Token akses ke database Turso |
| `JWT_SECRET` | Ya | String acak minimal 16 karakter (disarankan 32 karakter atau lebih) untuk menandatangani sesi login |
| `PORT` | Tidak | Nomor port server (bawaan `3000`) |
| `CORS_ORIGIN` | Tidak | Alamat asal yang diizinkan mengakses API (bawaan `http://localhost:3000`) |

## Daftar endpoint API

Selain `/api/health`, `/api/auth/register`, dan `/api/auth/login`, seluruh endpoint mewajibkan header `Authorization: Bearer <token>`.

| Method | Alamat | Akses | Kegunaan |
|---|---|---|---|
| `GET` | `/api/health` | Publik | Memastikan server dan koneksi Turso berjalan |
| `POST` | `/api/auth/register` | Publik | Mendaftarkan akun pengguna baru |
| `POST` | `/api/auth/login` | Publik | Masuk dengan email dan password |
| `GET` | `/api/auth/me` | Login | Mengambil profil pengguna yang sedang masuk |
| `GET` | `/api/bills?q=` | Login | Mengambil daftar riwayat tagihan milik pengguna |
| `POST` | `/api/bills` | Login | Menyimpan tagihan baru beserta peserta dan itemnya |
| `GET` | `/api/bills/:id` | Login | Mengambil detail tagihan dan pembagian tiap peserta |
| `PUT` | `/api/bills/:id` | Login | Memperbarui isi tagihan tanpa menghilangkan status lunas peserta lama |
| `PATCH` | `/api/bills/:billId/participants/:participantId` | Login | Mengubah status Lunas atau Belum Lunas seorang peserta |
| `DELETE` | `/api/bills/:id` | Login | Menghapus tagihan beserta seluruh data turunannya |
