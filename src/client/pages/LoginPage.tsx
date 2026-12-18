// Halaman Login pengguna dengan validasi eksplisit dan penjagaan isian saat gagal
import { useState, type FormEvent } from 'react'
import { Loader2, Lock, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
} from '@streamuilib/react'
import { BrandLogo } from '../components/BrandLogo.tsx'
import { ApiError } from '../lib/api.ts'
import { useAuth } from '../lib/auth.tsx'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, sessionNotice, clearSessionNotice } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearSessionNotice()

    const errors: Record<string, string> = {}
    if (email.trim().length === 0) {
      errors.email = 'Email wajib diisi.'
    }
    if (password.length === 0) {
      errors.password = 'Password wajib diisi.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFormError('Lengkapi email dan password terlebih dahulu.')
      return
    }

    setFieldErrors({})
    setFormError(null)
    setIsSubmitting(true)

    try {
      await login(email.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.details) {
          setFieldErrors(err.details)
        }
      } else {
        setFormError('Gagal memproses login. Coba lagi.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const activeAlert = formError || sessionNotice

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col justify-center px-4 py-8">
      <div className="mb-6 flex items-center justify-center">
        <BrandLogo to="/" size="md" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Masuk ke Akun</CardTitle>
          <CardDescription>
            Catat dan bagi tagihan nongkrong tanpa salah hitung.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-4">
            {activeAlert && (
              <Alert tone="danger" title="Tidak dapat masuk">
                {activeAlert}
              </Alert>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-sm font-semibold">
                Email
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                placeholder="nama@email.com"
                icon={<Mail aria-hidden="true" />}
                value={email}
                invalid={Boolean(fieldErrors.email)}
                onChange={(e) => setEmail(e.target.value)}
              />
              {fieldErrors.email && (
                <p className="text-sm font-medium text-destructive">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-sm font-semibold">
                Password
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                enterKeyHint="done"
                placeholder="Masukkan password"
                icon={<Lock aria-hidden="true" />}
                value={password}
                invalid={Boolean(fieldErrors.password)}
                onChange={(e) => setPassword(e.target.value)}
              />
              {fieldErrors.password && (
                <p className="text-sm font-medium text-destructive">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="mt-2 w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Memproses...</span>
                </>
              ) : (
                'Masuk'
              )}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="justify-center text-sm">
          <span className="text-muted-foreground">Belum punya akun?</span>
          <Link
            to="/register"
            className="font-bold text-foreground underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Daftar di sini
          </Link>
        </CardFooter>
      </Card>
    </main>
  )
}
