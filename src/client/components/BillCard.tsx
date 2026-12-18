// Kartu ringkasan tagihan untuk ditampilkan pada grid halaman riwayat
import { Calendar, Eye, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  buttonStyles,
} from '@streamuilib/react'
import { formatRupiah } from '../lib/splitCalculator.ts'

export interface BillSummaryItem {
  id: string
  title: string
  bill_date: string
  grand_total: number
  participant_count: number
  paid_count: number
}

interface BillCardProps {
  bill: BillSummaryItem
  onDeleteClick: (bill: BillSummaryItem) => void
}

export function BillCard({ bill, onDeleteClick }: BillCardProps) {
  const isAllPaid =
    bill.participant_count > 0 && bill.paid_count === bill.participant_count
  const isPartiallyPaid =
    bill.paid_count > 0 && bill.paid_count < bill.participant_count

  let statusClassName = 'bg-destructive text-on-destructive'
  if (isAllPaid) {
    statusClassName = 'bg-success text-black'
  } else if (isPartiallyPaid) {
    statusClassName = 'bg-primary text-black'
  }

  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle as="h2" className="line-clamp-2 text-lg">
            {bill.title}
          </CardTitle>
          <Badge className={`shrink-0 ${statusClassName}`}>
            {bill.paid_count}/{bill.participant_count} Lunas
          </Badge>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Calendar className="size-3.5" aria-hidden="true" />
            {bill.bill_date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            {bill.participant_count} orang
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col justify-end">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Total Tagihan
        </p>
        <p className="money-nums mt-1 text-2xl font-bold text-foreground">
          {formatRupiah(bill.grand_total)}
        </p>
      </CardContent>

      <CardFooter className="justify-between gap-2">
        <Link
          to={`/bills/${bill.id}`}
          className={buttonStyles({
            variant: 'blue',
            size: 'sm',
            className: 'min-h-11 flex-1',
          })}
        >
          <Eye className="size-4" aria-hidden="true" />
          <span>Detail</span>
        </Link>
        <Button
          type="button"
          variant="pink"
          size="sm"
          onClick={() => onDeleteClick(bill)}
          aria-label={`Hapus tagihan ${bill.title}`}
          className="min-h-11 bg-destructive px-3 text-on-destructive"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          <span>Hapus</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
