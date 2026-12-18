// Fungsi murni kalkulasi split bill per item, pajak/layanan/diskon proporsional, dan formatter WhatsApp

export type ChargeMode = 'percent' | 'fixed'

export interface SplitParticipantInput {
  id: string
  name: string
  is_paid?: boolean
}

export interface SplitItemInput {
  id?: string
  name: string
  qty: number
  unit_price: number
  participantIds: string[]
}

export interface SplitBillInput {
  tax_mode: ChargeMode
  tax_value: number
  service_mode: ChargeMode
  service_value: number
  discount_amount: number
  participants: SplitParticipantInput[]
  items: SplitItemInput[]
}

export interface ParticipantSplitSummary {
  participantId: string
  name: string
  is_paid: boolean
  subtotal: number
  taxShare: number
  serviceShare: number
  discountShare: number
  finalAmount: number
}

export interface SplitCalculationResult {
  subtotalAll: number
  totalTax: number
  totalService: number
  totalDiscount: number
  grandTotal: number
  summaryPerParticipant: ParticipantSplitSummary[]
}

// Memformat angka Rupiah bulat menjadi tampilan standar Indonesia (contoh: Rp 44.000)
export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount)
  return `Rp ${rounded.toLocaleString('id-ID')}`
}

// Menghitung porsi tagihan tiap peserta secara deterministik dan proporsional
export function calculateBillSplit(input: SplitBillInput): SplitCalculationResult {
  const participantSubtotalMap = new Map<string, number>()

  for (const participant of input.participants) {
    participantSubtotalMap.set(participant.id, 0)
  }

  let subtotalAll = 0

  // Langkah 1: Hitung subtotal tiap item dan bagi rata ke peserta yang ikut menanggungnya
  for (const item of input.items) {
    const safeQty = Math.max(0, Number(item.qty) || 0)
    const safePrice = Math.max(0, Number(item.unit_price) || 0)
    const itemSubtotal = safeQty * safePrice

    subtotalAll += itemSubtotal

    const assignedIds = item.participantIds.filter((id) =>
      participantSubtotalMap.has(id),
    )

    if (assignedIds.length > 0) {
      const sharePerParticipant = itemSubtotal / assignedIds.length
      for (const participantId of assignedIds) {
        const currentSubtotal = participantSubtotalMap.get(participantId) ?? 0
        participantSubtotalMap.set(
          participantId,
          currentSubtotal + sharePerParticipant,
        )
      }
    }
  }

  // Langkah 2: Hitung total pajak, biaya layanan, dan diskon keseluruhan tagihan
  const safeTaxValue = Math.max(0, Number(input.tax_value) || 0)
  const safeServiceValue = Math.max(0, Number(input.service_value) || 0)
  const safeDiscount = Math.max(0, Number(input.discount_amount) || 0)

  let totalTax = 0
  if (input.tax_mode === 'percent') {
    totalTax = (subtotalAll * safeTaxValue) / 100
  } else {
    totalTax = safeTaxValue
  }

  let totalService = 0
  if (input.service_mode === 'percent') {
    totalService = (subtotalAll * safeServiceValue) / 100
  } else {
    totalService = safeServiceValue
  }

  const totalDiscount = Math.min(safeDiscount, subtotalAll)
  const rawGrandTotal = subtotalAll + totalTax + totalService - totalDiscount
  const grandTotal = Math.max(0, Math.round(rawGrandTotal))

  // Langkah 3: Alokasikan pajak, layanan, dan diskon ke tiap peserta sesuai rasio belanjanya
  const summaryPerParticipant: ParticipantSplitSummary[] = []

  for (const participant of input.participants) {
    const participantSubtotal = participantSubtotalMap.get(participant.id) ?? 0
    let participantRatio = 0
    if (subtotalAll > 0) {
      participantRatio = participantSubtotal / subtotalAll
    }

    const proportionalTax = totalTax * participantRatio
    const proportionalService = totalService * participantRatio
    const proportionalDiscount = totalDiscount * participantRatio

    const rawFinalAmount =
      participantSubtotal +
      proportionalTax +
      proportionalService -
      proportionalDiscount
    const finalAmount = Math.max(0, Math.round(rawFinalAmount))

    summaryPerParticipant.push({
      participantId: participant.id,
      name: participant.name,
      is_paid: Boolean(participant.is_paid),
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

// Menyusun teks ringkasan tagihan rapi yang siap ditempel ke grup WhatsApp
export function formatWhatsAppSummary(params: {
  title: string
  bill_date: string
  grandTotal: number
  summaryPerParticipant: ParticipantSplitSummary[]
}): string {
  const lines: string[] = []
  lines.push(`*PecahBon: ${params.title}*`)
  lines.push(`Tanggal: ${params.bill_date}`)
  lines.push('')
  lines.push('Rincian Patungan:')

  let paidCount = 0
  for (const entry of params.summaryPerParticipant) {
    const statusText = entry.is_paid ? 'Lunas' : 'Belum Lunas'
    if (entry.is_paid) {
      paidCount += 1
    }
    lines.push(`- ${entry.name}: ${formatRupiah(entry.finalAmount)} (${statusText})`)
  }

  lines.push('')
  lines.push(`Total Tagihan: *${formatRupiah(params.grandTotal)}*`)
  lines.push(
    `Status Pelunasan: ${paidCount}/${params.summaryPerParticipant.length} Lunas`,
  )

  return lines.join('\n')
}

// Validasi form tagihan di sisi klien tanpa menghapus input yang sudah diketik user
export function validateBillFormInput(params: {
  title: string
  billDate: string
  participants: { tempId: string; name: string }[]
  items: {
    tempId: string
    name: string
    qty: string
    unit_price: string
    participantTempIds: string[]
  }[]
  taxValue: string
  serviceValue: string
  discountAmount: string
}): Record<string, string> {
  const errors: Record<string, string> = {}

  if (params.title.trim().length === 0) {
    errors.title = 'Judul tagihan wajib diisi.'
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(params.billDate)) {
    errors.bill_date = 'Pilih tanggal tagihan yang valid.'
  }

  const nameSet = new Set<string>()
  for (let i = 0; i < params.participants.length; i += 1) {
    const pName = params.participants[i].name.trim()
    if (pName.length === 0) {
      errors.participants = `Nama peserta ke-${i + 1} wajib diisi.`
      break
    }
    const lower = pName.toLowerCase()
    if (nameSet.has(lower)) {
      errors.participants = `Nama peserta "${pName}" duplikat. Gunakan nama berbeda.`
      break
    }
    nameSet.add(lower)
  }

  let subtotalAll = 0
  for (let i = 0; i < params.items.length; i += 1) {
    const item = params.items[i]
    const itemName = item.name.trim()
    const qtyNum = Number(item.qty)
    const priceNum = Number(item.unit_price)

    if (itemName.length === 0) {
      errors.items = `Nama item ke-${i + 1} wajib diisi.`
      break
    }
    if (!Number.isInteger(qtyNum) || qtyNum < 1) {
      errors.items = `Jumlah item "${itemName}" harus bilangan bulat minimal 1.`
      break
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      errors.items = `Harga item "${itemName}" tidak boleh negatif.`
      break
    }
    if (item.participantTempIds.length === 0) {
      errors[`item_${item.tempId}`] =
        `Pilih minimal 1 peserta untuk item "${itemName}".`
      if (!errors.items) {
        errors.items = `Item "${itemName}" belum ditugaskan ke peserta.`
      }
    }
    subtotalAll += qtyNum * Math.round(priceNum)
  }

  const parsedTax = Number(params.taxValue)
  const parsedService = Number(params.serviceValue)
  const parsedDiscount = Number(params.discountAmount)

  if (!Number.isFinite(parsedTax) || parsedTax < 0) {
    errors.tax_value = 'Nilai pajak tidak boleh negatif.'
  }
  if (!Number.isFinite(parsedService) || parsedService < 0) {
    errors.service_value = 'Nilai biaya layanan tidak boleh negatif.'
  }
  if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
    errors.discount_amount = 'Diskon tidak boleh negatif.'
  } else if (parsedDiscount > subtotalAll) {
    errors.discount_amount = 'Diskon tidak boleh melebihi total subtotal item.'
  }

  return errors
}
