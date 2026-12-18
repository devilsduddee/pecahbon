// Kumpulan komponen loading skeleton berbasis @streamuilib/react Skeleton bergaya Neo-Brutalism
import { Card, CardContent, CardFooter, CardHeader, Skeleton } from '@streamuilib/react'
import { BrandLogo } from './BrandLogo.tsx'

// Skeleton kartu login/register saat memverifikasi sesi awal di rute auth
export function AuthCardSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Memeriksa sesi login"
      className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col justify-center px-4 py-8"
    >
      <div className="mb-6 flex items-center justify-center">
        <BrandLogo to="/" size="md" />
      </div>

      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-11 w-full" />
          </div>
          <Skeleton className="mt-2 h-11 w-full bg-primary/40" />
        </CardContent>
        <CardFooter className="justify-center">
          <Skeleton className="h-4 w-48" />
        </CardFooter>
      </Card>
    </main>
  )
}

// Skeleton grid kartu riwayat tagihan (3 kartu di desktop, 2 di tablet, 1 di ponsel)
export function HistoryGridSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat riwayat tagihan"
      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {[1, 2, 3].map((slot) => (
        <Card key={slot} className="flex h-full flex-col justify-between">
          <CardHeader className="gap-3">
            <div className="flex items-start justify-between gap-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-36" />
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <Skeleton className="h-11 flex-1" />
            <Skeleton className="h-11 w-24" />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}

// Skeleton halaman utama saat memeriksa sesi token yang tersimpan
export function AppShellSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat aplikasi PecahBon"
      className="min-h-dvh bg-background pt-[calc(4rem+env(safe-area-inset-top,0px))]"
    >
      <header className="safe-fixed-top fixed inset-x-0 top-0 z-40 border-b-2 border-black bg-card">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-4">
          <BrandLogo to="/" size="sm" />
          <Skeleton className="h-11 w-24" />
        </div>
      </header>

      <main className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-6 sm:py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <Skeleton className="h-11 w-full sm:w-40" />
        </div>
        <HistoryGridSkeleton />
      </main>
    </div>
  )
}

// Skeleton halaman detail tagihan (/bills/:id)
export function BillDetailSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat detail tagihan"
      className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-8"
    >
      <Skeleton className="h-11 w-44" />

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-64 max-w-full" />
              <Skeleton className="h-4 w-40" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Skeleton className="col-span-2 h-11 sm:w-36" />
              <Skeleton className="h-11 sm:w-32" />
              <Skeleton className="h-11 sm:w-24" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex items-center justify-between bg-muted/40">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-32" />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2].map((slot) => (
          <Card key={slot}>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-6 w-28" />
                  <Skeleton className="h-8 w-32" />
                </div>
                <Skeleton className="h-11 w-28" />
              </div>
              <Skeleton className="h-4 w-48" />
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}

// Skeleton form edit tagihan (/bills/:id/edit)
export function BillFormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat form tagihan"
      className="grid items-start gap-6 lg:grid-cols-12"
    >
      <div className="flex flex-col gap-6 lg:col-span-7">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-44" />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-11 w-full" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-5">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
