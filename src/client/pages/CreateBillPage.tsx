// Halaman Buat Tagihan Baru (/bills/new)
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { buttonStyles } from '@streamuilib/react'
import { BillForm, type BillFormPayload } from '../components/BillForm.tsx'
import { apiRequest } from '../lib/api.ts'

export function CreateBillPage() {
  const navigate = useNavigate()

  async function handleCreateBill(payload: BillFormPayload) {
    const res = await apiRequest<{ bill: { id: string } }>('/api/bills', {
      method: 'POST',
      body: payload,
    })
    navigate(`/bills/${res.bill.id}`, { replace: true })
  }

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Buat Tagihan Baru
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Catat peserta dan item pesanan untuk menghitung pembagian otomatis.
          </p>
        </div>

        <Link
          to="/"
          className={buttonStyles({
            variant: 'secondary',
            size: 'sm',
            className: 'min-h-11',
          })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali ke Riwayat</span>
        </Link>
      </div>

      <BillForm mode="create" cancelTo="/" onSubmit={handleCreateBill} />
    </main>
  )
}
