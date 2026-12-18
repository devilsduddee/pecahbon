// Halaman utama riwayat tagihan: daftar tagihan user, pencarian judul, dan aksi hapus
import { useCallback, useEffect, useState } from 'react'
import { Plus, Receipt, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Button, Input, buttonStyles } from '@streamuilib/react'
import { BillCard, type BillSummaryItem } from '../components/BillCard.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { ApiError, apiRequest } from '../lib/api.ts'

export function HistoryPage() {
  const [bills, setBills] = useState<BillSummaryItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [billToDelete, setBillToDelete] = useState<BillSummaryItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const fetchBills = useCallback(async (query: string) => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const trimmed = query.trim()
      const endpoint =
        trimmed.length > 0
          ? `/api/bills?q=${encodeURIComponent(trimmed)}`
          : '/api/bills'
      const res = await apiRequest<{ bills: BillSummaryItem[] }>(endpoint)
      setBills(res.bills)
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage('Gagal memuat daftar tagihan.')
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Muat ulang riwayat dengan jeda singkat saat pengguna mengetik di kotak pencarian
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      fetchBills(searchQuery)
    }, 200)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [fetchBills, searchQuery])

  async function handleConfirmDelete() {
    if (!billToDelete) return

    setIsDeleting(true)
    setDeleteError(null)

    try {
      await apiRequest(`/api/bills/${billToDelete.id}`, {
        method: 'DELETE',
      })
      setBills((prev) => prev.filter((item) => item.id !== billToDelete.id))
      setBillToDelete(null)
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.message)
      } else {
        setDeleteError('Gagal menghapus tagihan. Coba lagi.')
      }
      setBillToDelete(null)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-6 sm:gap-6 sm:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Riwayat Tagihan
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pantau catatan patungan dan status pelunasan tiap peserta.
          </p>
        </div>

        <Link
          to="/bills/new"
          className={buttonStyles({
            variant: 'primary',
            size: 'md',
            className: 'min-h-11 w-full sm:w-auto',
          })}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Buat Tagihan</span>
        </Link>
      </div>

      {/* Kolom pencarian judul tagihan dengan label eksplisit untuk aksesibilitas */}
      <div className="flex flex-col gap-1.5 sm:max-w-md">
        <label htmlFor="search-bills" className="text-sm font-semibold">
          Cari Judul Tagihan
        </label>
        <Input
          id="search-bills"
          type="search"
          enterKeyHint="search"
          placeholder="Contoh: Kopi Kenangan, Bukber..."
          icon={<Search aria-hidden="true" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {deleteError && (
        <Alert tone="danger" title="Penghapusan gagal">
          {deleteError}
        </Alert>
      )}

      {isLoading && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="brutal-box h-48 bg-card p-5 text-sm font-semibold text-muted-foreground">
            Memuat riwayat tagihan...
          </div>
        </div>
      )}

      {!isLoading && errorMessage && (
        <Alert
          tone="danger"
          title="Gagal memuat data"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fetchBills(searchQuery)}
              className="min-h-11"
            >
              Coba Lagi
            </Button>
          }
        >
          {errorMessage}
        </Alert>
      )}

      {!isLoading && !errorMessage && bills.length === 0 && (
        <div className="brutal-box flex flex-col items-center justify-center gap-4 bg-card px-6 py-12 text-center">
          <span className="brutal-box-sm grid size-12 place-items-center bg-primary text-black">
            <Receipt className="size-6" aria-hidden="true" />
          </span>
          {searchQuery.trim().length > 0 ? (
            <>
              <p className="font-bold">
                Tidak ada tagihan yang cocok dengan &ldquo;{searchQuery.trim()}&rdquo;.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSearchQuery('')}
                className="min-h-11"
              >
                Reset Pencarian
              </Button>
            </>
          ) : (
            <>
              <p className="text-base font-bold">
                Belum ada catatan patungan. Yuk pecah bon pertamamu!
              </p>
              <Link
                to="/bills/new"
                className={buttonStyles({
                  variant: 'primary',
                  size: 'md',
                  className: 'min-h-11',
                })}
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Buat Tagihan Pertama</span>
              </Link>
            </>
          )}
        </div>
      )}

      {!isLoading && !errorMessage && bills.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {bills.map((bill) => (
            <BillCard
              key={bill.id}
              bill={bill}
              onDeleteClick={(selected) => setBillToDelete(selected)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(billToDelete)}
        title="Hapus Tagihan?"
        description={
          billToDelete
            ? `Tagihan "${billToDelete.title}" beserta seluruh daftar item dan pesertanya akan dihapus permanen.`
            : ''
        }
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          if (!isDeleting) {
            setBillToDelete(null)
          }
        }}
      />
    </main>
  )
}
