// Halaman Detail Tagihan (/bills/:id): toggle status lunas, salin WhatsApp, edit, dan hapus
import { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  PencilLine,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  buttonStyles,
} from '@streamuilib/react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { ApiError, apiRequest } from '../lib/api.ts'
import {
  formatRupiah,
  formatWhatsAppSummary,
  type ChargeMode,
  type ParticipantSplitSummary,
} from '../lib/splitCalculator.ts'

interface BillDetailParticipant {
  id: string
  name: string
  is_paid: boolean
  paid_at: string | null
}

interface BillDetailItem {
  id: string
  name: string
  qty: number
  unit_price: number
  participantIds: string[]
}

interface BillDetailData {
  id: string
  title: string
  bill_date: string
  notes: string | null
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: BillDetailParticipant[]
  items: BillDetailItem[]
  subtotal_all: number
  total_tax: number
  total_service: number
  total_discount: number
  grand_total: number
  summaryPerParticipant: ParticipantSplitSummary[]
}

export function BillDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [bill, setBill] = useState<BillDetailData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [actionError, setActionError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [isCopied, setIsCopied] = useState(false)

  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadBillDetail = useCallback(async () => {
    if (!id) {
      setLoadError('ID tagihan tidak valid.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setLoadError(null)

    try {
      const res = await apiRequest<{ bill: BillDetailData }>(`/api/bills/${id}`)
      setBill(res.bill)
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : 'Gagal memuat detail tagihan.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadBillDetail()
  }, [loadBillDetail])

  // Mengubah status Lunas / Belum Lunas seorang peserta langsung ke database
  async function handleTogglePaid(entry: ParticipantSplitSummary) {
    if (!bill) return

    const nextPaid = !entry.is_paid
    setTogglingId(entry.participantId)
    setActionError(null)

    try {
      const updated = await apiRequest<{
        id: string
        is_paid: boolean
        paid_at: string | null
      }>(`/api/bills/${bill.id}/participants/${entry.participantId}`, {
        method: 'PATCH',
        body: { is_paid: nextPaid },
      })

      setBill((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          participants: prev.participants.map((p) =>
            p.id === updated.id
              ? { ...p, is_paid: updated.is_paid, paid_at: updated.paid_at }
              : p,
          ),
          summaryPerParticipant: prev.summaryPerParticipant.map((s) =>
            s.participantId === updated.id ? { ...s, is_paid: updated.is_paid } : s,
          ),
        }
      })
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memperbarui status pembayaran peserta.',
      )
    } finally {
      setTogglingId(null)
    }
  }

  // Menyalin ringkasan tagihan berformat WhatsApp ke clipboard perangkat
  async function handleCopySummary() {
    if (!bill) return
    setActionError(null)

    const summaryText = formatWhatsAppSummary({
      title: bill.title,
      bill_date: bill.bill_date,
      grandTotal: bill.grand_total,
      summaryPerParticipant: bill.summaryPerParticipant,
    })

    try {
      await navigator.clipboard.writeText(summaryText)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 2500)
    } catch {
      setActionError(
        'Browser memblokir akses clipboard otomatis. Izinkan akses clipboard lalu coba lagi.',
      )
    }
  }

  async function handleConfirmDelete() {
    if (!bill) return
    setIsDeleting(true)
    setActionError(null)

    try {
      await apiRequest(`/api/bills/${bill.id}`, { method: 'DELETE' })
      navigate('/', { replace: true })
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Gagal menghapus tagihan.',
      )
      setIsDeleteOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1120px] px-4 py-8">
        <div className="brutal-box bg-card p-6 text-sm font-semibold text-muted-foreground">
          Memuat detail tagihan...
        </div>
      </main>
    )
  }

  if (loadError || !bill) {
    return (
      <main className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8">
        <Alert
          tone="danger"
          title="Tagihan tidak ditemukan"
          action={
            <Link
              to="/"
              className={buttonStyles({
                variant: 'secondary',
                size: 'sm',
                className: 'min-h-11',
              })}
            >
              Kembali ke Riwayat
            </Link>
          }
        >
          {loadError || 'Tagihan tidak tersedia atau bukan milik akun Anda.'}
        </Alert>
      </main>
    )
  }

  const participantNameMap = new Map<string, string>()
  for (const p of bill.participants) {
    participantNameMap.set(p.id, p.name)
  }

  const paidCount = bill.summaryPerParticipant.filter((p) => p.is_paid).length
  const totalParticipants = bill.summaryPerParticipant.length
  const isAllPaid = totalParticipants > 0 && paidCount === totalParticipants
  const isPartiallyPaid = paidCount > 0 && paidCount < totalParticipants

  let statusBadgeClass = 'bg-destructive text-on-destructive'
  if (isAllPaid) {
    statusBadgeClass = 'bg-success text-black'
  } else if (isPartiallyPaid) {
    statusBadgeClass = 'bg-primary text-black'
  }

  return (
    <main className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-8">
      <div>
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

      {/* Header metadata tagihan dan tombol aksi utama */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {bill.title}
                </h1>
                <Badge className={statusBadgeClass}>
                  {paidCount}/{totalParticipants} Lunas
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4" aria-hidden="true" />
                  {bill.bill_date}
                </span>
                {bill.notes && <span>Catatan: {bill.notes}</span>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleCopySummary}
                className="col-span-2 min-h-11 sm:w-auto"
              >
                {isCopied ? (
                  <>
                    <Check className="size-4" aria-hidden="true" />
                    <span>Berhasil disalin</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="size-4" aria-hidden="true" />
                    <span>Salin Ringkasan</span>
                  </>
                )}
              </Button>

              <Link
                to={`/bills/${bill.id}/edit`}
                className={buttonStyles({
                  variant: 'blue',
                  size: 'sm',
                  className: 'min-h-11 w-full sm:w-auto',
                })}
              >
                <PencilLine className="size-4" aria-hidden="true" />
                <span>Edit / Adjust</span>
              </Link>

              <Button
                type="button"
                variant="pink"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
                className="min-h-11 w-full bg-destructive text-on-destructive sm:w-auto"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span>Hapus</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-wrap items-center justify-between gap-4 bg-muted/40">
          <span className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
            Grand Total Tagihan
          </span>
          <span className="money-nums text-2xl font-bold sm:text-3xl">
            {formatRupiah(bill.grand_total)}
          </span>
        </CardContent>
      </Card>

      {actionError && (
        <Alert tone="danger" title="Terjadi kendala">
          {actionError}
        </Alert>
      )}

      {/* Bagian Rincian Per Peserta dengan tombol toggle status Lunas */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold">Rincian Per Peserta</h2>

        <div className="grid gap-4 md:grid-cols-2">
          {bill.summaryPerParticipant.map((entry) => {
            const isToggling = togglingId === entry.participantId
            return (
              <Card key={entry.participantId}>
                <CardContent className="flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold">{entry.name}</h3>
                      <p className="money-nums mt-1 text-2xl font-bold">
                        {formatRupiah(entry.finalAmount)}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant={entry.is_paid ? 'primary' : 'pink'}
                      size="sm"
                      disabled={isToggling}
                      onClick={() => handleTogglePaid(entry)}
                      className={`min-h-11 shrink-0 ${
                        entry.is_paid
                          ? 'bg-success text-black'
                          : 'bg-destructive text-on-destructive'
                      }`}
                    >
                      {entry.is_paid ? (
                        <>
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                          <span>{isToggling ? 'Menyimpan...' : 'Lunas'}</span>
                        </>
                      ) : (
                        <>
                          <Clock className="size-4" aria-hidden="true" />
                          <span>{isToggling ? 'Menyimpan...' : 'Belum Lunas'}</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="money-nums flex flex-wrap gap-x-4 gap-y-1 border-t-2 border-dashed border-black pt-3 text-xs text-muted-foreground">
                    <span>Item: {formatRupiah(entry.subtotal)}</span>
                    {entry.taxShare > 0 && (
                      <span>Pajak: +{formatRupiah(entry.taxShare)}</span>
                    )}
                    {entry.serviceShare > 0 && (
                      <span>Layanan: +{formatRupiah(entry.serviceShare)}</span>
                    )}
                    {entry.discountShare > 0 && (
                      <span>Diskon: -{formatRupiah(entry.discountShare)}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Bagian Rincian Item Pesanan & Perhitungan Total */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Daftar Item Pesanan</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="divide-y-2 divide-dashed divide-black">
            {bill.items.map((item) => {
              const lineTotal = item.qty * item.unit_price
              const assignedNames = item.participantIds
                .map((pid) => participantNameMap.get(pid) || 'Peserta')
                .join(', ')

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold">
                      {item.qty}x {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @ <span className="money-nums">{formatRupiah(item.unit_price)}</span>{' '}
                      | Ditanggung: {assignedNames}
                    </p>
                  </div>
                  <span className="money-nums text-base font-bold">
                    {formatRupiah(lineTotal)}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="mt-2 flex flex-col gap-1.5 border-t-2 border-black pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Subtotal Item</span>
              <span className="money-nums font-semibold">
                {formatRupiah(bill.subtotal_all)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                Pajak ({bill.tax_mode === 'percent' ? `${bill.tax_value}%` : 'Tetap'})
              </span>
              <span className="money-nums font-semibold">
                + {formatRupiah(bill.total_tax)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                Biaya Layanan (
                {bill.service_mode === 'percent' ? `${bill.service_value}%` : 'Tetap'})
              </span>
              <span className="money-nums font-semibold">
                + {formatRupiah(bill.total_service)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Diskon</span>
              <span className="money-nums font-semibold text-destructive">
                - {formatRupiah(bill.total_discount)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between border-t-2 border-black pt-2 text-base font-bold">
              <span>Grand Total</span>
              <span className="money-nums text-lg">
                {formatRupiah(bill.grand_total)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Tagihan?"
        description={`Tagihan "${bill.title}" beserta seluruh daftar item dan pesertanya akan dihapus permanen.`}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteOpen(false)
          }
        }}
      />
    </main>
  )
}
