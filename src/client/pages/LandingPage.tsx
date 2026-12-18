// Halaman landing publik PecahBon untuk pengunjung yang belum masuk akun
import { useState } from 'react'
import {
  CheckCircle2,
  ClipboardCopy,
  PencilLine,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, buttonStyles } from '@streamuilib/react'
import { BrandLogo } from '../components/BrandLogo.tsx'

// Halaman utama publik yang menjelaskan fungsi inti PecahBon dan mengarahkan ke daftar/masuk
export function LandingPage() {
  // State interaktif kecil pada kartu contoh struk agar pengunjung bisa mencoba toggle pajak & lunas
  const [includeTax, setIncludeTax] = useState(true)
  const [budiPaid, setBudiPaid] = useState(false)

  const andiAmount = includeTax ? 'Rp 44.000' : 'Rp 40.000'
  const budiAmount = includeTax ? 'Rp 11.000' : 'Rp 10.000'
  const grandTotal = includeTax ? 'Rp 55.000' : 'Rp 50.000'

  return (
    <div className="min-h-dvh bg-background pt-[calc(4rem+env(safe-area-inset-top,0px))] text-foreground">
      {/* Bilah navigasi fixed dengan tautan yang semuanya menuju tujuan nyata */}
      <header className="safe-fixed-top fixed inset-x-0 top-0 z-40 border-b-2 border-black bg-card">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <BrandLogo to="/" size="sm" />

          <nav aria-label="Navigasi utama" className="flex items-center gap-2 sm:gap-3">
            <a
              href="#cara-kerja"
              className="hidden px-2 py-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline md:inline-block"
            >
              Cara Kerja
            </a>
            <a
              href="#keunggulan"
              className="hidden px-2 py-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline md:inline-block"
            >
              Fitur Inti
            </a>
            <Link
              to="/login"
              className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'min-h-11 px-3 sm:px-4' })}
            >
              Masuk
            </Link>
            <Link
              to="/register"
              className={buttonStyles({ variant: 'primary', size: 'sm', className: 'min-h-11 px-3 sm:px-4' })}
            >
              <span className="sm:hidden">Daftar</span>
              <span className="hidden sm:inline">Daftar Gratis</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1120px] flex-col gap-12 px-4 py-8 sm:gap-16 sm:py-12 md:py-16">
        {/* Bagian Hero: penjelasan singkat di kiri, kartu contoh struk interaktif di kanan */}
        <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="w-fit">
              <Badge tone="blue">Web Split Bill Berbasis Akun</Badge>
            </div>

            <h1 className="font-display text-[26px] leading-[1.2] font-extrabold tracking-tight sm:text-4xl lg:text-[42px]">
              Bagi bon nongkrong per item tanpa salah hitung.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Catat pesanan teman, bagi item tertentu atau patungan bersama, hitung pajak dan diskon secara proporsional, koreksi harga kapan saja, lalu salin ringkasan rapi ke WhatsApp.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/register"
                className={buttonStyles({ variant: 'primary', size: 'lg', className: 'min-h-12 w-full sm:w-auto' })}
              >
                Buat Akun &amp; Mulai
              </Link>
              <Link
                to="/login"
                className={buttonStyles({ variant: 'secondary', size: 'lg', className: 'min-h-12 w-full sm:w-auto' })}
              >
                Masuk ke Akun
              </Link>
            </div>
          </div>

          {/* Kartu preview struk yang bisa dicoba langsung oleh pengunjung */}
          <div className="lg:col-span-5">
            <Card className="bg-card">
              <CardHeader className="bg-primary/30">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle as="h2" className="text-base">
                    Contoh Struk: Warung Kopi
                  </CardTitle>
                  <Badge tone="paper">Simulasi</Badge>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 border-b-2 border-dashed border-black pb-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span>1x Nasi Goreng (Andi)</span>
                    <span className="money-nums font-bold">Rp 30.000</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>1x Kentang Sharing (Andi, Budi)</span>
                    <span className="money-nums font-bold">Rp 20.000</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <span>Pajak Resto 10% (Proporsional)</span>
                    <span className="money-nums font-semibold">
                      {includeTax ? 'Rp 5.000' : 'Rp 0'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-none border-2 border-black bg-muted px-3 py-2">
                    <div>
                      <p className="text-sm font-bold">Andi</p>
                      <p className="money-nums text-sm font-bold">{andiAmount}</p>
                    </div>
                    <span className="border-2 border-black bg-success px-2.5 py-1 text-xs font-bold text-black">
                      Lunas
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-2 border-black bg-card px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold">Budi</p>
                      <p className="money-nums text-sm font-bold">{budiAmount}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBudiPaid((prev) => !prev)}
                      className={`min-h-11 shrink-0 cursor-pointer border-2 border-black px-3 py-1 text-xs font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                        budiPaid
                          ? 'bg-success text-black'
                          : 'bg-destructive text-on-destructive'
                      }`}
                    >
                      {budiPaid ? 'Lunas (Ubah)' : 'Belum Lunas (Coba)'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t-2 border-black pt-3">
                  <span className="text-sm font-bold uppercase">Total Tagihan</span>
                  <span className="money-nums text-lg font-bold">{grandTotal}</span>
                </div>

                <Button
                  type="button"
                  variant="blue"
                  size="sm"
                  onClick={() => setIncludeTax((prev) => !prev)}
                  className="min-h-11 w-full"
                >
                  {includeTax ? 'Coba Hitung Tanpa Pajak 10%' : 'Aktifkan Pajak 10%'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bagian Alur Penggunaan: 3 langkah konkret dari input hingga tagih teman */}
        <section id="cara-kerja" className="flex scroll-mt-24 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-2xl font-bold">Cara Kerja PecahBon</h2>
            <p className="text-muted-foreground">
              Dirancang agar proses membagi tagihan terasa lebih cepat daripada menghitung ulang di kalkulator ponsel.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="mb-2 flex items-center gap-2">
                  <span className="brutal-box-sm grid size-8 place-items-center bg-primary font-mono text-sm font-bold">
                    1
                  </span>
                  <CardTitle as="h3">Input Item &amp; Peserta</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-muted-foreground">
                Tambahkan nama teman yang ikut patungan, masukkan daftar menu beserta harga dan jumlahnya, lalu centang siapa saja yang memesan item tersebut.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 flex items-center gap-2">
                  <span className="brutal-box-sm grid size-8 place-items-center bg-secondary font-mono text-sm font-bold">
                    2
                  </span>
                  <CardTitle as="h3">Pajak &amp; Diskon Proporsional</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-muted-foreground">
                Pajak, biaya layanan, dan diskon dibagi adil mengikuti rasio belanja masing-masing orang. Salah ketik harga? Buka mode Edit untuk menyesuaikan kapan saja.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 flex items-center gap-2">
                  <span className="brutal-box-sm grid size-8 place-items-center bg-success font-mono text-sm font-bold text-black">
                    3
                  </span>
                  <CardTitle as="h3">Pantau Lunas &amp; Kirim WA</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-muted-foreground">
                Salin ringkasan tagihan dengan satu klik untuk dikirim ke grup WhatsApp, lalu tandai status Lunas saat teman sudah mentransfer bagiannya.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bagian Fitur Inti: sesuai kapabilitas MVP pada PRD */}
        <section id="keunggulan" className="flex scroll-mt-24 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-2xl font-bold">Fitur Inti untuk Patungan Harian</h2>
            <p className="text-muted-foreground">
              Berjalan langsung di browser tanpa mewajibkan teman menginstal aplikasi atau memakai satu dompet digital tertentu.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="brutal-box flex gap-4 bg-card p-5">
              <span className="brutal-box-sm grid size-10 shrink-0 place-items-center bg-primary">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-bold">Bagi Per Item atau Pilih Semua</h3>
                <p className="text-sm text-muted-foreground">
                  Pesanan pribadi ditanggung sendiri, sedangkan menu sharing dibagi rata ke peserta yang ikut makan.
                </p>
              </div>
            </div>

            <div className="brutal-box flex gap-4 bg-card p-5">
              <span className="brutal-box-sm grid size-10 shrink-0 place-items-center bg-secondary">
                <PencilLine className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-bold">Koreksi Harga Tanpa Hitung Ulang</h3>
                <p className="text-sm text-muted-foreground">
                  Jika harga struk keliru atau ada tambahan pesanan, cukup ubah angka item dan porsi tiap orang otomatis diperbarui.
                </p>
              </div>
            </div>

            <div className="brutal-box flex gap-4 bg-card p-5">
              <span className="brutal-box-sm grid size-10 shrink-0 place-items-center bg-success text-black">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-bold">Riwayat &amp; Status Pelunasan</h3>
                <p className="text-sm text-muted-foreground">
                  Lihat daftar seluruh tagihan yang pernah dicatat lengkap dengan ringkasan siapa yang sudah lunas dan belum lunas.
                </p>
              </div>
            </div>

            <div className="brutal-box flex gap-4 bg-card p-5">
              <span className="brutal-box-sm grid size-10 shrink-0 place-items-center bg-muted">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-bold">Akun Pribadi &amp; Salin WhatsApp</h3>
                <p className="text-sm text-muted-foreground">
                  Catatan tagihan tersimpan aman di akun Anda sendiri, siap disalin ke clipboard dengan format teks yang jelas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Banner Ajakan Akhir yang mengarahkan langsung ke pendaftaran */}
        <section className="brutal-box flex flex-col items-start justify-between gap-5 bg-primary p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-xl font-bold text-black sm:text-2xl">
              Siap merapikan catatan patungan berikutnya?
            </h2>
            <p className="text-sm font-medium text-black/80 sm:text-base">
              Buat akun dalam hitungan detik dan simpan seluruh riwayat tagihan Anda di satu tempat.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className={buttonStyles({ variant: 'secondary', size: 'lg', className: 'min-h-12' })}
            >
              <ClipboardCopy className="size-4" aria-hidden="true" />
              <span>Daftar Sekarang</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-black bg-card">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">PecahBon</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="font-semibold text-foreground hover:underline">
              Masuk
            </Link>
            <Link to="/register" className="font-semibold text-foreground hover:underline">
              Daftar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
