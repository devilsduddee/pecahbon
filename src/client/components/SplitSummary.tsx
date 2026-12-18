// Panel ringkasan perhitungan split bill secara live di samping/bawah form tagihan
import { Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  buttonStyles,
} from '@streamuilib/react'
import { formatRupiah, type SplitCalculationResult } from '../lib/splitCalculator.ts'

interface SplitSummaryProps {
  result: SplitCalculationResult
  isSubmitting: boolean
  submitLabel: string
  cancelTo: string
  formId: string
}

export function SplitSummary({
  result,
  isSubmitting,
  submitLabel,
  cancelTo,
  formId,
}: SplitSummaryProps) {
  return (
    <Card className="bg-card">
      <CardHeader className="bg-primary/30">
        <CardTitle as="h2">Ringkasan Split Live</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-black pb-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Subtotal Item</span>
            <span className="money-nums font-semibold">
              {formatRupiah(result.subtotalAll)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Pajak</span>
            <span className="money-nums font-semibold">
              + {formatRupiah(result.totalTax)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Biaya Layanan</span>
            <span className="money-nums font-semibold">
              + {formatRupiah(result.totalService)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Diskon</span>
            <span className="money-nums font-semibold text-destructive">
              - {formatRupiah(result.totalDiscount)}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between border-t-2 border-black pt-2 text-base font-bold">
            <span>Grand Total</span>
            <span className="money-nums text-lg">
              {formatRupiah(result.grandTotal)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Tagihan Per Peserta
          </h3>

          {result.summaryPerParticipant.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tambahkan minimal 1 peserta untuk melihat rincian.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {result.summaryPerParticipant.map((entry) => {
                const displayName = entry.name.trim() || 'Peserta tanpa nama'
                return (
                  <li
                    key={entry.participantId}
                    className="flex items-center justify-between gap-3 border-2 border-black bg-muted/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{displayName}</p>
                      <p className="money-nums text-xs text-muted-foreground">
                        Item {formatRupiah(entry.subtotal)}
                      </p>
                    </div>
                    <span className="money-nums shrink-0 text-base font-bold">
                      {formatRupiah(entry.finalAmount)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-2.5">
        <Button
          type="submit"
          form={formId}
          variant="primary"
          disabled={isSubmitting}
          className="min-h-12 w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span>Menyimpan...</span>
            </>
          ) : (
            submitLabel
          )}
        </Button>
        <Link
          to={cancelTo}
          className={buttonStyles({
            variant: 'secondary',
            size: 'md',
            className: 'min-h-11 w-full',
          })}
        >
          Batal
        </Link>
      </CardFooter>
    </Card>
  )
}
