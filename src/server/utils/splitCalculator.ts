// Validasi payload tagihan dan kalkulasi split bill di sisi server (mirror logika klien)

export type ChargeMode = 'percent' | 'fixed'

export interface ValidatedParticipantInput {
  id?: string
  tempId: string
  name: string
}

export interface ValidatedItemInput {
  name: string
  qty: number
  unit_price: number
  participantTempIds: string[]
}

export interface ValidatedBillPayload {
  title: string
  bill_date: string
  notes: string | null
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: ValidatedParticipantInput[]
  items: ValidatedItemInput[]
}

export interface ServerParticipantSummary {
  participantId: string
  name: string
  is_paid: boolean
  subtotal: number
  taxShare: number
  serviceShare: number
  discountShare: number
  finalAmount: number
}

export interface ServerSplitResult {
  subtotalAll: number
  totalTax: number
  totalService: number
  totalDiscount: number
  grandTotal: number
  summaryPerParticipant: ServerParticipantSummary[]
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Memvalidasi seluruh input pembuatan/pembaruan tagihan sebelum ditulis ke Turso
export function validateBillPayload(
  rawBody: unknown,
):
  | { ok: true; data: ValidatedBillPayload }
  | { ok: false; error: string; details: Record<string, string> } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Payload tagihan tidak valid.', details: {} }
  }

  const body = rawBody as Record<string, unknown>
  const details: Record<string, string> = {}

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (title.length === 0) {
    details.title = 'Judul tagihan wajib diisi.'
  }

  const billDate = typeof body.bill_date === 'string' ? body.bill_date.trim() : ''
  if (!DATE_PATTERN.test(billDate)) {
    details.bill_date = 'Tanggal harus menggunakan format YYYY-MM-DD.'
  }

  const notes =
    typeof body.notes === 'string' && body.notes.trim().length > 0
      ? body.notes.trim()
      : null

  const taxMode: ChargeMode = body.tax_mode === 'fixed' ? 'fixed' : 'percent'
  if (
    body.tax_mode !== undefined &&
    body.tax_mode !== 'percent' &&
    body.tax_mode !== 'fixed'
  ) {
    details.tax_mode = 'Mode pajak tidak valid.'
  }

  const taxValue = Number(body.tax_value ?? 0)
  if (!Number.isFinite(taxValue) || taxValue < 0) {
    details.tax_value = 'Nilai pajak tidak boleh negatif.'
  }

  const serviceMode: ChargeMode =
    body.service_mode === 'fixed' ? 'fixed' : 'percent'
  if (
    body.service_mode !== undefined &&
    body.service_mode !== 'percent' &&
    body.service_mode !== 'fixed'
  ) {
    details.service_mode = 'Mode biaya layanan tidak valid.'
  }

  const serviceValue = Number(body.service_value ?? 0)
  if (!Number.isFinite(serviceValue) || serviceValue < 0) {
    details.service_value = 'Nilai biaya layanan tidak boleh negatif.'
  }

  const discountAmount = Number(body.discount_amount ?? 0)
  if (!Number.isFinite(discountAmount) || discountAmount < 0) {
    details.discount_amount = 'Diskon tidak boleh negatif.'
  }

  // Validasi daftar peserta (minimal 1 peserta dan tidak boleh ada nama duplikat)
  const rawParticipants = Array.isArray(body.participants) ? body.participants : []
  if (rawParticipants.length === 0) {
    details.participants = 'Minimal harus ada 1 peserta patungan.'
  }

  const participants: ValidatedParticipantInput[] = []
  const tempIdSet = new Set<string>()
  const nameSet = new Set<string>()

  for (let i = 0; i < rawParticipants.length; i += 1) {
    const raw = rawParticipants[i] as Record<string, unknown>
    const tempId = typeof raw?.tempId === 'string' ? raw.tempId.trim() : ''
    const name = typeof raw?.name === 'string' ? raw.name.trim() : ''
    const existingId =
      typeof raw?.id === 'string' && raw.id.trim().length > 0
        ? raw.id.trim()
        : undefined

    if (tempId.length === 0) {
      details.participants = 'Setiap peserta harus memiliki ID sementara.'
      break
    }
    if (name.length === 0) {
      details.participants = `Nama peserta ke-${i + 1} tidak boleh kosong.`
      break
    }

    const normalizedName = name.toLowerCase()
    if (nameSet.has(normalizedName)) {
      details.participants = `Nama peserta "${name}" duplikat. Gunakan nama unik.`
      break
    }

    tempIdSet.add(tempId)
    nameSet.add(normalizedName)
    participants.push({ id: existingId, tempId, name })
  }

  // Validasi daftar item (minimal 1 item dan tiap item wajib ditugaskan ke >= 1 peserta)
  const rawItems = Array.isArray(body.items) ? body.items : []
  if (rawItems.length === 0) {
    details.items = 'Minimal harus ada 1 item pesanan.'
  }

  const items: ValidatedItemInput[] = []
  let subtotalAll = 0

  for (let i = 0; i < rawItems.length; i += 1) {
    const raw = rawItems[i] as Record<string, unknown>
    const itemName = typeof raw?.name === 'string' ? raw.name.trim() : ''
    const qty = Number(raw?.qty)
    const unitPrice = Number(raw?.unit_price)
    const assigned = Array.isArray(raw?.participantTempIds)
      ? raw.participantTempIds.filter((id): id is string => typeof id === 'string')
      : []

    if (itemName.length === 0) {
      details.items = `Nama item ke-${i + 1} wajib diisi.`
      break
    }
    if (!Number.isInteger(qty) || qty < 1) {
      details.items = `Jumlah (qty) item "${itemName}" minimal 1.`
      break
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      details.items = `Harga satuan item "${itemName}" tidak boleh negatif.`
      break
    }

    const validAssigned = Array.from(new Set(assigned)).filter((id) =>
      tempIdSet.has(id),
    )
    if (validAssigned.length === 0) {
      details.items = `Item "${itemName}" harus ditugaskan ke minimal 1 peserta.`
      break
    }

    const roundedPrice = Math.round(unitPrice)
    subtotalAll += qty * roundedPrice
    items.push({
      name: itemName,
      qty,
      unit_price: roundedPrice,
      participantTempIds: validAssigned,
    })
  }

  if (Number.isFinite(discountAmount) && discountAmount > subtotalAll) {
    details.discount_amount =
      'Diskon tidak boleh melebihi total subtotal semua item.'
  }

  if (Object.keys(details).length > 0) {
    return {
      ok: false,
      error: 'Periksa kembali isian tagihan yang belum sesuai.',
      details,
    }
  }

  return {
    ok: true,
    data: {
      title,
      bill_date: billDate,
      notes,
      tax_mode: taxMode,
      tax_value: taxValue,
      service_mode: serviceMode,
      service_value: serviceValue,
      discount_amount: Math.round(discountAmount),
      participants,
      items,
    },
  }
}

// Menghitung ringkasan split per peserta dari data tagihan yang sudah tersimpan di database
export function calculateServerBillSplit(params: {
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: { id: string; name: string; is_paid: boolean }[]
  items: { qty: number; unit_price: number; participantIds: string[] }[]
}): ServerSplitResult {
  const subtotalMap = new Map<string, number>()

  for (const participant of params.participants) {
    subtotalMap.set(participant.id, 0)
  }

  let subtotalAll = 0
  for (const item of params.items) {
    const itemSubtotal = item.qty * item.unit_price
    subtotalAll += itemSubtotal

    if (item.participantIds.length > 0) {
      const share = itemSubtotal / item.participantIds.length
      for (const participantId of item.participantIds) {
        if (subtotalMap.has(participantId)) {
          const prev = subtotalMap.get(participantId) ?? 0
          subtotalMap.set(participantId, prev + share)
        }
      }
    }
  }

  const totalTax =
    params.tax_mode === 'percent'
      ? (subtotalAll * params.tax_value) / 100
      : params.tax_value
  const totalService =
    params.service_mode === 'percent'
      ? (subtotalAll * params.service_value) / 100
      : params.service_value
  const totalDiscount = Math.min(params.discount_amount, subtotalAll)
  const grandTotal = Math.max(
    0,
    Math.round(subtotalAll + totalTax + totalService - totalDiscount),
  )

  const summaryPerParticipant: ServerParticipantSummary[] = []
  for (const participant of params.participants) {
    const participantSubtotal = subtotalMap.get(participant.id) ?? 0
    const ratio = subtotalAll > 0 ? participantSubtotal / subtotalAll : 0
    const proportionalTax = totalTax * ratio
    const proportionalService = totalService * ratio
    const proportionalDiscount = totalDiscount * ratio
    const finalAmount = Math.max(
      0,
      Math.round(
        participantSubtotal +
          proportionalTax +
          proportionalService -
          proportionalDiscount,
      ),
    )

    summaryPerParticipant.push({
      participantId: participant.id,
      name: participant.name,
      is_paid: participant.is_paid,
      subtotal: Math.round(participantSubtotal),
      taxShare: Math.round(proportionalTax),
      serviceShare: Math.round(proportionalService),
      discountShare: Math.round(proportionalDiscount),
      finalAmount,
    })
  }

  return {
    subtotalAll: Math.round(subtotalAll),
    totalTax: Math.round(totalTax),
    totalService: Math.round(totalService),
    totalDiscount: Math.round(totalDiscount),
    grandTotal,
    summaryPerParticipant,
  }
}
