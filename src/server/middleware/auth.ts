// Middleware autentikasi JWT (HS256) dan helper pembuatan/pembacaan token pengguna
import type { Context, MiddlewareHandler } from 'hono'
import { jwt, sign } from 'hono/jwt'

// Mengambil secret key JWT dari environment variable (.env) tanpa hardcode di kode
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET belum diatur atau terlalu pendek di environment variables.')
  }
  return secret
}

export interface AuthUserPayload {
  id: string
  name: string
  email: string
}

// Membuat token JWT HS256 yang berlaku selama 7 hari setelah login atau registrasi
export async function createAuthToken(user: AuthUserPayload): Promise<string> {
  const sevenDaysInSeconds = 60 * 60 * 24 * 7
  const nowInSeconds = Math.floor(Date.now() / 1000)

  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    exp: nowInSeconds + sevenDaysInSeconds,
  }

  return sign(payload, getJwtSecret(), 'HS256')
}

// Middleware untuk memverifikasi header Authorization: Bearer <token> pada route terproteksi
export const authMiddleware: MiddlewareHandler = async (c, next) => {
  try {
    const verifyJwt = jwt({
      secret: getJwtSecret(),
      alg: 'HS256',
    })
    await verifyJwt(c, next)
  } catch {
    return c.json(
      { error: 'Sesi Anda telah berakhir, silakan login kembali.' },
      401,
    )
  }
}

// Mengambil user_id pemilik token aktif dari payload JWT yang sudah terverifikasi
export function getAuthUserId(c: Context): string {
  const payload = c.get('jwtPayload') as { sub?: unknown } | undefined
  if (!payload || typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Payload JWT tidak memiliki identitas pengguna (sub).')
  }
  return payload.sub
}
