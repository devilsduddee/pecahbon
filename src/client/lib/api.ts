// Helper fetch('/api/...') yang otomatis melampirkan token JWT dan menangani error 401
const TOKEN_STORAGE_KEY = 'pecahbon_token'

// Callback opsional agar AuthContext bisa otomatis logout ketika server membalas 401
let onUnauthorizedHandler: (() => void) | null = null

// Daftarkan fungsi pembersih sesi yang dipanggil saat token ditolak oleh server
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler
}

// Ambil token JWT tersimpan di localStorage browser
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

// Simpan token JWT ke localStorage browser
export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

// Hapus token JWT dari localStorage saat logout atau sesi habis
export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}

// Error terstruktur agar komponen halaman bisa membaca status HTTP dan pesan dari backend
export class ApiError extends Error {
  status: number
  details?: Record<string, string>

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
}

// Fungsi utama pemanggil endpoint /api/* dengan otorisasi Bearer token otomatis
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers)

  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getStoredToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(path, {
      ...options,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Koneksi bermasalah, data belum tersimpan. Periksa jaringan lalu coba lagi.',
      0,
    )
  }

  // Tangani respons JSON maupun non-JSON secara aman
  let payload: Record<string, unknown> = {}
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as Record<string, unknown>
    } catch {
      payload = {}
    }
  }

  // Jika server membalas 401 (token habis/tidak valid), bersihkan token lokal
  if (response.status === 401) {
    const isAuthEndpoint =
      path.startsWith('/api/auth/login') || path.startsWith('/api/auth/register')

    if (!isAuthEndpoint && onUnauthorizedHandler) {
      clearStoredToken()
      onUnauthorizedHandler()
    }
  }

  if (!response.ok) {
    const message =
      typeof payload.error === 'string'
        ? payload.error
        : `Permintaan gagal dengan status ${response.status}`
    const details =
      payload.details && typeof payload.details === 'object'
        ? (payload.details as Record<string, string>)
        : undefined
    throw new ApiError(message, response.status, details)
  }

  return payload as T
}
