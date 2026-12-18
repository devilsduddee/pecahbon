// Form terpadu untuk membuat tagihan baru atau mengedit tagihan tersimpan
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Plus, Trash2, Users } from 'lucide-react'
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from '@streamuilib/react'
import { BillFormChargesSection } from './BillFormChargesSection.tsx'
import { BillFormItemsSection } from './BillFormItemsSection.tsx'
import { SplitSummary } from './SplitSummary.tsx'
import {
  calculateBillSplit,
  validateBillFormInput,
  type ChargeMode,
} from '../lib/splitCalculator.ts'

export interface BillFormParticipant {
  id?: string
  tempId: string
  name: string
}

export interface BillFormItem {
  tempId: string
  name: string
  qty: string
  unit_price: string
  participantTempIds: string[]
}

export interface BillFormPayload {
  title: string
  bill_date: string
  notes: string
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: { id?: string; tempId: string; name: string }[]
  items: {
    name: string
    qty: number
    unit_price: number
    participantTempIds: string[]
  }[]
}

export interface BillFormInitialData {
  title: string
  bill_date: string
  notes: string | null
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: { id: string; name: string }[]
  items: {
    id: string
    name: string
    qty: number
    unit_price: number
    participantIds: string[]
  }[]
}

interface BillFormProps {
  mode: 'create' | 'edit'
  initialData?: BillFormInitialData
  cancelTo: string
  onSubmit: (payload: BillFormPayload) => Promise<void>
}

function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createTempId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function BillForm({ mode, initialData, cancelTo, onSubmit }: BillFormProps) {
  const alertRef = useRef<HTMLDivElement | null>(null)

  const [title, setTitle] = useState(initialData?.title ?? '')
  const [billDate, setBillDate] = useState(
    initialData?.bill_date ?? getTodayDateString(),
  )
  const [notes, setNotes] = useState(initialData?.notes ?? '')
  const [taxMode, setTaxMode] = useState<ChargeMode>(
    initialData?.tax_mode ?? 'percent',
  )
  const [taxValue, setTaxValue] = useState(String(initialData?.tax_value ?? 0))
  const [serviceMode, setServiceMode] = useState<ChargeMode>(
    initialData?.service_mode ?? 'percent',
  )
  const [serviceValue, setServiceValue] = useState(
    String(initialData?.service_value ?? 0),
  )
  const [discountAmount, setDiscountAmount] = useState(
    String(initialData?.discount_amount ?? 0),
  )

  const [participants, setParticipants] = useState<BillFormParticipant[]>(() => {
    if (initialData && initialData.participants.length > 0) {
      return initialData.participants.map((p) => ({
        id: p.id,
        tempId: p.id,
        name: p.name,
      }))
    }
    return [
      { tempId: createTempId(), name: '' },
      { tempId: createTempId(), name: '' },
    ]
  })

  const [items, setItems] = useState<BillFormItem[]>(() => {
    if (initialData && initialData.items.length > 0) {
      return initialData.items.map((item) => ({
        tempId: item.id,
        name: item.name,
        qty: String(item.qty),
        unit_price: String(item.unit_price),
        participantTempIds: item.participantIds,
      }))
    }
    return [
      {
        tempId: createTempId(),
        name: '',
        qty: '1',
        unit_price: '0',
        participantTempIds: [],
      },
    ]
  })

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Hitung live preview split setiap kali pengguna mengubah input di form
  const liveResult = useMemo(() => {
    return calculateBillSplit({
      tax_mode: taxMode,
      tax_value: Number(taxValue) || 0,
      service_mode: serviceMode,
      service_value: Number(serviceValue) || 0,
      discount_amount: Number(discountAmount) || 0,
      participants: participants.map((p) => ({ id: p.tempId, name: p.name })),
      items: items.map((item) => ({
        id: item.tempId,
        name: item.name,
        qty: Number(item.qty) || 0,
        unit_price: Number(item.unit_price) || 0,
        participantIds: item.participantTempIds,
      })),
    })
  }, [discountAmount, items, participants, serviceMode, serviceValue, taxMode, taxValue])

  function handleAddParticipant() {
    setParticipants((prev) => [...prev, { tempId: createTempId(), name: '' }])
  }

  function handleRemoveParticipant(tempId: string) {
    if (participants.length <= 1) return
    setParticipants((prev) => prev.filter((p) => p.tempId !== tempId))
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        participantTempIds: item.participantTempIds.filter((id) => id !== tempId),
      })),
    )
  }

  function handleParticipantNameChange(tempId: string, nextName: string) {
    setParticipants((prev) =>
      prev.map((p) => (p.tempId === tempId ? { ...p, name: nextName } : p)),
    )
  }

  function handleAddItem() {
    setItems((prev) => [
      ...prev,
      {
        tempId: createTempId(),
        name: '',
        qty: '1',
        unit_price: '0',
        participantTempIds: [],
      },
    ])
  }

  function handleRemoveItem(tempId: string) {
    if (items.length <= 1) return
    setItems((prev) => prev.filter((item) => item.tempId !== tempId))
  }

  function handleItemFieldChange(
    tempId: string,
    field: 'name' | 'qty' | 'unit_price',
    value: string,
  ) {
    setItems((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, [field]: value } : item)),
    )
  }

  function handleToggleItemParticipant(itemTempId: string, participantTempId: string) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.tempId !== itemTempId) return item
        const exists = item.participantTempIds.includes(participantTempId)
        const nextIds = exists
          ? item.participantTempIds.filter((id) => id !== participantTempId)
          : [...item.participantTempIds, participantTempId]
        return { ...item, participantTempIds: nextIds }
      }),
    )
  }

  function handleSelectAllForItem(itemTempId: string) {
    const allIds = participants.map((p) => p.tempId)
    setItems((prev) =>
      prev.map((item) => {
        if (item.tempId !== itemTempId) return item
        const allSelected =
          allIds.length > 0 &&
          allIds.every((id) => item.participantTempIds.includes(id))
        return { ...item, participantTempIds: allSelected ? [] : allIds }
      }),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors = validateBillFormInput({
      title,
      billDate,
      participants,
      items,
      taxValue,
      serviceValue,
      discountAmount,
    })

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFormError('Ada isian yang belum lengkap atau tidak sesuai. Periksa bagian bertanda merah.')
      alertRef.current?.focus()
      return
    }

    setFieldErrors({})
    setFormError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        title: title.trim(),
        bill_date: billDate,
        notes: notes.trim(),
        tax_mode: taxMode,
        tax_value: Number(taxValue),
        service_mode: serviceMode,
        service_value: Number(serviceValue),
        discount_amount: Math.round(Number(discountAmount)),
        participants: participants.map((p) => ({
          id: p.id,
          tempId: p.tempId,
          name: p.name.trim(),
        })),
        items: items.map((item) => ({
          name: item.name.trim(),
          qty: Number(item.qty),
          unit_price: Math.round(Number(item.unit_price)),
          participantTempIds: item.participantTempIds,
        })),
      })
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan tagihan. Periksa koneksi lalu coba lagi.'
      setFormError(message)
      alertRef.current?.focus()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <form
        id="bill-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-6 lg:col-span-7"
      >
        {formError && (
          <div ref={alertRef} tabIndex={-1} className="outline-none">
            <Alert tone="danger" title="Belum dapat menyimpan tagihan">
              {formError}
            </Alert>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle as="h2">1. Informasi Tagihan</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bill-title" className="text-sm font-semibold">
                Judul / Nama Tempat Makan
              </label>
              <Input
                id="bill-title"
                type="text"
                placeholder="Contoh: Makan Siang Warung Kopi"
                value={title}
                invalid={Boolean(fieldErrors.title)}
                onChange={(e) => setTitle(e.target.value)}
              />
              {fieldErrors.title && (
                <p className="text-sm font-medium text-destructive">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="bill-date" className="text-sm font-semibold">
                  Tanggal Transaksi
                </label>
                <Input
                  id="bill-date"
                  type="date"
                  value={billDate}
                  invalid={Boolean(fieldErrors.bill_date)}
                  onChange={(e) => setBillDate(e.target.value)}
                />
                {fieldErrors.bill_date && (
                  <p className="text-sm font-medium text-destructive">
                    {fieldErrors.bill_date}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="bill-notes" className="text-sm font-semibold">
                  Catatan (Opsional)
                </label>
                <Textarea
                  id="bill-notes"
                  rows={2}
                  placeholder="Contoh: Transfer ke BCA 123456"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle as="h2">2. Daftar Peserta Patungan</CardTitle>
              <Button
                type="button"
                variant="blue"
                size="sm"
                onClick={handleAddParticipant}
                className="min-h-11"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Tambah Peserta</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {fieldErrors.participants && (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.participants}
              </p>
            )}

            {participants.map((participant, index) => (
              <div key={participant.tempId} className="flex items-end gap-2">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label
                    htmlFor={`participant-${participant.tempId}`}
                    className="text-sm font-semibold"
                  >
                    Peserta {index + 1}
                  </label>
                  <Input
                    id={`participant-${participant.tempId}`}
                    type="text"
                    placeholder={`Nama teman ke-${index + 1}`}
                    icon={<Users aria-hidden="true" />}
                    value={participant.name}
                    onChange={(e) =>
                      handleParticipantNameChange(participant.tempId, e.target.value)
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant="pink"
                  size="icon"
                  disabled={participants.length <= 1}
                  aria-label={`Hapus peserta ${participant.name || index + 1}`}
                  onClick={() => handleRemoveParticipant(participant.tempId)}
                  className="bg-destructive text-on-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <BillFormItemsSection
          items={items}
          participants={participants}
          itemsError={fieldErrors.items}
          fieldErrors={fieldErrors}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onItemFieldChange={handleItemFieldChange}
          onToggleParticipant={handleToggleItemParticipant}
          onSelectAll={handleSelectAllForItem}
        />

        <BillFormChargesSection
          taxMode={taxMode}
          taxValue={taxValue}
          serviceMode={serviceMode}
          serviceValue={serviceValue}
          discountAmount={discountAmount}
          fieldErrors={fieldErrors}
          onTaxModeChange={setTaxMode}
          onTaxValueChange={setTaxValue}
          onServiceModeChange={setServiceMode}
          onServiceValueChange={setServiceValue}
          onDiscountChange={setDiscountAmount}
        />
      </form>

      <aside className="lg:sticky lg:top-24 lg:col-span-5">
        <SplitSummary
          result={liveResult}
          isSubmitting={isSubmitting}
          submitLabel={mode === 'create' ? 'Simpan Tagihan' : 'Simpan Perubahan'}
          cancelTo={cancelTo}
          formId="bill-form"
        />
      </aside>
    </div>
  )
}
