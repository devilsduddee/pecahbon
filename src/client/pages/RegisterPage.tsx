// Halaman Registrasi akun baru dengan isolasi riwayat tagihan per user_id
import { useState, type FormEvent } from 'react'
import { Loader2, Lock, Mail, User } from 'lucide-react'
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors: Record<string, string> = {}
    if (name.trim().length === 0) {
      errors.name = 'Nama wajib diisi.'
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Masukkan alamat email yang valid.'
    }
    if (password.length < 6) {
      errors.password = 'Password minimal 6 karakter.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFormError('Periksa kembali data pendaftaran Anda.')
      return
    }

    setFieldErrors({})
    setFormError(null)
    setIsSubmitting(true)

    try {
      await register(name.trim(), email.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.details) {
          setFieldErrors(err.details)
        }
      } else {
        setFormError('Gagal mendaftarkan akun. Coba lagi.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col justify-center px-4 py-8">
      <div className="mb-6 flex items-center justify-center">
        <BrandLogo to="/" size="md" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Buat Akun Baru</CardTitle>
          <CardDescription>
            Simpan riwayat patungan Anda dengan rapi dan aman.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-4">
            {formError && (
              <Alert tone="danger" title="Pendaftaran gagal">
                {formError}
              </Alert>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="register-name" className="text-sm font-semibold">
                Nama Panggilan
              </label>
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                placeholder="Contoh: Budi"
                icon={<User aria-hidden="true" />}
                value={name}
                invalid={Boolean(fieldErrors.name)}
                onChange={(e) => setName(e.target.value)}
              />
              {fieldErrors.name && (
                <p className="text-sm font-medium text-destructive">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="register-email" className="text-sm font-semibold">
                Email
              </label>
              <Input
                id="register-email"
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
              <label htmlFor="register-password" className="text-sm font-semibold">
                Password (minimal 6 karakter)
              </label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                enterKeyHint="done"
                placeholder="Minimal 6 karakter"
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
                  <span>Mendaftarkan...</span>
                </>
              ) : (
                'Daftar Sekarang'
              )}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="justify-center text-sm">
          <span className="text-muted-foreground">Sudah punya akun?</span>
          <Link
            to="/login"
            className="font-bold text-foreground underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Masuk di sini
          </Link>
        </CardFooter>
      </Card>
    </main>
  )
}
