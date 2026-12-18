# Panduan Singkat Identitas Visual — PecahBon

- **Konsep Terpilih:** **Struk Terbelah** (Opsi A) — dua potongan struk bergerigi terpisah celah diagonal 45° yang merepresentasikan aktivitas membagi tagihan secara adil dan presisi.
- **File Master (`assets/brand/`):**
  - `pecahbon-symbol.svg`: Simbol master `256 x 256` (untuk ukuran >= 24 px, termasuk navbar & kartu auth).
  - `pecahbon-symbol-small.svg`: Versi sederhana `256 x 256` tanpa detail bar kecil dan dengan 2 gerigi tebal (khusus 16–24 px favicon & app icon).
- **Varian Web / Runtime (`public/`):**
  - `pecahbon-app-icon.svg` (ikon SVG utama di `#FFDB58`), `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, dan `site.webmanifest`.
- **Warna Resmi:**
  - Primary Brand Tile: `#FFDB58` (*Kuning Struk*) dengan ikon `#000000`
  - Latar Terang: `#FFFDF5` (*Kertas Struk*) / `#FFFFFF` dengan ikon `#000000`
  - Latar Gelap (Reversed): `#000000` / `#0F172A` dengan ikon `#FFFFFF`
- **Aturan Ruang Kosong & Ukuran Minimum:**
  - Ruang kosong minimum di sekeliling simbol: `1/4` lebar simbol di keempat sisi.
  - Ukuran minimum simbol standar: `24 px`; di bawah `24 px` gunakan varian kecil (`pecahbon-symbol-small.svg` / `favicon.ico`).
- **Catatan Wordmark UI:** Wordmark UI memakai komponen `<BrandLogo />` (`src/client/components/BrandLogo.tsx`) dengan font `Lexend Mega` (`font-display`) sesuai `theme.css`.
