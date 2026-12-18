// Halaman Edit / Adjust Tagihan Tersimpan (/bills/:id/edit)
import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, buttonStyles } from '@streamuilib/react'
import {
  BillForm,
  type BillFormInitialData,
  type BillFormPayload,
} from '../components/BillForm.tsx'
import { ApiError, apiRequest } from '../lib/api.ts'

export function EditBillPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [initialData, setInitialData] = useState<BillFormInitialData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadBill() {
      if (!id) {
        setLoadError('ID tagihan tidak valid.')
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setLoadError(null)
      try {
        const res = await apiRequest<{ bill: BillFormInitialData }>(`/api/bills/${id}`)
        if (active) {
          setInitialData(res.bill)
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof ApiError ? err.message : 'Gagal memuat data tagihan.',
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadBill()
    return () => {
      active = false
    }
  }, [id])

  async function handleUpdateBill(payload: BillFormPayload) {
    if (!id) return
    await apiRequest(`/api/bills/${id}`, {
      method: 'PUT',
      body: payload,
    })
    navigate(`/bills/${id}`, { replace: true })
  }

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Edit &amp; Adjust Tagihan
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sesuaikan item, harga, atau peserta. Status lunas peserta lama tetap terjaga.
          </p>
        </div>

        <Link
          to={id ? `/bills/${id}` : '/'}
          className={buttonStyles({
            variant: 'secondary',
            size: 'sm',
            className: 'min-h-11',
          })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali</span>
        </Link>
      </div>

      {isLoading && (
        <div className="brutal-box bg-card p-6 text-sm font-semibold text-muted-foreground">
          Memuat data tagihan...
        </div>
      )}

      {!isLoading && loadError && (
        <Alert
          tone="danger"
          title="Tagihan tidak dapat dimuat"
          action={
            <Link
              to="/"
              className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'min-h-11' })}
            >
              Kembali ke Riwayat
            </Link>
          }
        >
          {loadError}
        </Alert>
      )}

      {!isLoading && !loadError && initialData && (
        <BillForm
          mode="edit"
          initialData={initialData}
          cancelTo={id ? `/bills/${id}` : '/'}
          onSubmit={handleUpdateBill}
        />
      )}
    </main>
  )
}
