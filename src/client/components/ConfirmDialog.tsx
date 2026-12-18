// Modal konfirmasi berbasis elemen <dialog> HTML native bergaya Neo-Brutalism
import { useEffect, useRef } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@streamuilib/react'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  isLoading?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Ya, Hapus',
  cancelLabel = 'Batal',
  isLoading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  // Sinkronkan state isOpen React dengan method showModal()/close() milik <dialog> native
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        // Cegah penutupan paksa saat proses hapus sedang berlangsung
        if (isLoading) {
          e.preventDefault()
          return
        }
        onClose()
      }}
      className="brutal-dialog m-auto w-[calc(100%-2rem)] max-w-md overscroll-contain border-2 border-black bg-card p-0 text-foreground shadow-[6px_6px_0px_#000000] backdrop:bg-black/50"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div className="flex items-start gap-3 border-b-2 border-black bg-destructive/10 p-5">
        <span className="brutal-box-sm grid size-9 shrink-0 place-items-center bg-destructive text-on-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="confirm-dialog-title" className="font-display text-lg font-bold">
            {title}
          </h2>
        </div>
      </div>

      <div className="p-5">
        <p id="confirm-dialog-desc" className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t-2 border-black bg-muted px-5 py-4">
        <Button
          type="button"
          variant="secondary"
          disabled={isLoading}
          onClick={onClose}
          className="min-h-11"
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant="pink"
          disabled={isLoading}
          onClick={onConfirm}
          className="min-h-11 bg-destructive text-on-destructive"
        >
          {isLoading ? 'Menghapus...' : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
