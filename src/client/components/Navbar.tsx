// Bilah navigasi tetap (fixed) di atas untuk pengguna yang sudah login
import { LogOut } from 'lucide-react'
import { Button } from '@streamuilib/react'
import { BrandLogo } from './BrandLogo.tsx'
import { useAuth } from '../lib/auth.tsx'

export function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="safe-fixed-top fixed inset-x-0 top-0 z-40 border-b-2 border-black bg-card">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-4">
        <BrandLogo to="/" size="sm" />

        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {user && (
            <span className="hidden max-w-[180px] truncate text-sm font-semibold text-muted-foreground sm:inline">
              {user.name}
            </span>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={logout}
            className="min-h-11 px-3"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>Keluar</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
