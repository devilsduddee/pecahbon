// Subkomponen form untuk pajak, biaya layanan, dan diskon total tagihan
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from '@streamuilib/react'
import type { ChargeMode } from '../lib/splitCalculator.ts'

interface BillFormChargesSectionProps {
  taxMode: ChargeMode
  taxValue: string
  serviceMode: ChargeMode
  serviceValue: string
  discountAmount: string
  fieldErrors: Record<string, string>
  onTaxModeChange: (mode: ChargeMode) => void
  onTaxValueChange: (val: string) => void
  onServiceModeChange: (mode: ChargeMode) => void
  onServiceValueChange: (val: string) => void
  onDiscountChange: (val: string) => void
}

export function BillFormChargesSection({
  taxMode,
  taxValue,
  serviceMode,
  serviceValue,
  discountAmount,
  fieldErrors,
  onTaxModeChange,
  onTaxValueChange,
  onServiceModeChange,
  onServiceValueChange,
  onDiscountChange,
}: BillFormChargesSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">4. Pajak, Layanan &amp; Diskon (Opsional)</CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tax-mode" className="text-sm font-semibold">
            Mode Pajak
          </label>
          <Select
            id="tax-mode"
            value={taxMode}
            onChange={(e) =>
              onTaxModeChange(e.target.value === 'fixed' ? 'fixed' : 'percent')
            }
          >
            <option value="percent">Persentase (%)</option>
            <option value="fixed">Nominal Tetap (Rp)</option>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="tax-value" className="text-sm font-semibold">
            Nilai Pajak ({taxMode === 'percent' ? '%' : 'Rp'})
          </label>
          <Input
            id="tax-value"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={taxValue}
            invalid={Boolean(fieldErrors.tax_value)}
            className="money-nums"
            onChange={(e) => onTaxValueChange(e.target.value)}
          />
          {fieldErrors.tax_value && (
            <p className="text-sm font-medium text-destructive">
              {fieldErrors.tax_value}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="service-mode" className="text-sm font-semibold">
            Mode Biaya Layanan
          </label>
          <Select
            id="service-mode"
            value={serviceMode}
            onChange={(e) =>
              onServiceModeChange(
                e.target.value === 'fixed' ? 'fixed' : 'percent',
              )
            }
          >
            <option value="percent">Persentase (%)</option>
            <option value="fixed">Nominal Tetap (Rp)</option>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="service-value" className="text-sm font-semibold">
            Nilai Biaya Layanan ({serviceMode === 'percent' ? '%' : 'Rp'})
          </label>
          <Input
            id="service-value"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={serviceValue}
            invalid={Boolean(fieldErrors.service_value)}
            className="money-nums"
            onChange={(e) => onServiceValueChange(e.target.value)}
          />
          {fieldErrors.service_value && (
            <p className="text-sm font-medium text-destructive">
              {fieldErrors.service_value}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="discount-amount" className="text-sm font-semibold">
            Diskon Total (Rp)
          </label>
          <Input
            id="discount-amount"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={discountAmount}
            invalid={Boolean(fieldErrors.discount_amount)}
            className="money-nums"
            onChange={(e) => onDiscountChange(e.target.value)}
          />
          {fieldErrors.discount_amount && (
            <p className="text-sm font-medium text-destructive">
              {fieldErrors.discount_amount}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
