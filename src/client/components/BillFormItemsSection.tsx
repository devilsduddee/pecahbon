// Subkomponen form untuk daftar item pesanan dan checklist penugasan peserta
import { Plus, Trash2 } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
} from '@streamuilib/react'
import { formatRupiah } from '../lib/splitCalculator.ts'
import type { BillFormItem, BillFormParticipant } from './BillForm.tsx'

interface BillFormItemsSectionProps {
  items: BillFormItem[]
  participants: BillFormParticipant[]
  itemsError?: string
  fieldErrors: Record<string, string>
  onAddItem: () => void
  onRemoveItem: (tempId: string) => void
  onItemFieldChange: (
    tempId: string,
    field: 'name' | 'qty' | 'unit_price',
    value: string,
  ) => void
  onToggleParticipant: (itemTempId: string, participantTempId: string) => void
  onSelectAll: (itemTempId: string) => void
}

export function BillFormItemsSection({
  items,
  participants,
  itemsError,
  fieldErrors,
  onAddItem,
  onRemoveItem,
  onItemFieldChange,
  onToggleParticipant,
  onSelectAll,
}: BillFormItemsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle as="h2">3. Daftar Item Pesanan</CardTitle>
          <Button
            type="button"
            variant="blue"
            size="sm"
            onClick={onAddItem}
            className="min-h-11"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Tambah Item</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {itemsError && (
          <p className="text-sm font-semibold text-destructive">{itemsError}</p>
        )}

        {items.map((item, index) => {
          const lineTotal =
            (Number(item.qty) || 0) * (Number(item.unit_price) || 0)
          const itemError = fieldErrors[`item_${item.tempId}`]

          return (
            <div
              key={item.tempId}
              className="flex flex-col gap-3 border-2 border-black bg-muted/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">Item #{index + 1}</span>
                <div className="flex items-center gap-3">
                  <span className="money-nums text-sm font-bold">
                    {formatRupiah(lineTotal)}
                  </span>
                  <Button
                    type="button"
                    variant="pink"
                    size="sm"
                    disabled={items.length <= 1}
                    onClick={() => onRemoveItem(item.tempId)}
                    aria-label={`Hapus item ${item.name || index + 1}`}
                    className="min-h-11 bg-destructive px-3 text-on-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="flex flex-col gap-1.5 sm:col-span-6">
                  <label
                    htmlFor={`item-name-${item.tempId}`}
                    className="text-sm font-semibold"
                  >
                    Nama Item
                  </label>
                  <Input
                    id={`item-name-${item.tempId}`}
                    type="text"
                    placeholder="Contoh: Nasi Goreng"
                    value={item.name}
                    onChange={(e) =>
                      onItemFieldChange(item.tempId, 'name', e.target.value)
                    }
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    htmlFor={`item-qty-${item.tempId}`}
                    className="text-sm font-semibold"
                  >
                    Qty
                  </label>
                  <Input
                    id={`item-qty-${item.tempId}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    value={item.qty}
                    className="money-nums"
                    onChange={(e) =>
                      onItemFieldChange(item.tempId, 'qty', e.target.value)
                    }
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-4">
                  <label
                    htmlFor={`item-price-${item.tempId}`}
                    className="text-sm font-semibold"
                  >
                    Harga Satuan (Rp)
                  </label>
                  <Input
                    id={`item-price-${item.tempId}`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    value={item.unit_price}
                    className="money-nums"
                    onChange={(e) =>
                      onItemFieldChange(item.tempId, 'unit_price', e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t-2 border-dashed border-black pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Ditanggung Oleh
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onSelectAll(item.tempId)}
                    className="min-h-11 px-3"
                  >
                    Pilih Semua
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {participants.map((participant, pIndex) => {
                    const checked = item.participantTempIds.includes(
                      participant.tempId,
                    )
                    const labelText =
                      participant.name.trim() || `Peserta ${pIndex + 1}`

                    return (
                      <Checkbox
                        key={participant.tempId}
                        checked={checked}
                        onChange={() =>
                          onToggleParticipant(item.tempId, participant.tempId)
                        }
                        label={labelText}
                        className="min-h-11"
                      />
                    )
                  })}
                </div>

                {itemError && (
                  <p className="text-sm font-semibold text-destructive">
                    {itemError}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
