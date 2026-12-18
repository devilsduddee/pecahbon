// Context autentikasi sederhana untuk mengelola sesi user dan token JWT di browser
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from './api.ts'

export interface AuthUser {
  id: string
  name: string
  email: string
}

interface AuthResponse {
  token: string
  user: AuthUser
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  sessionNotice: string | null
  clearSessionNotice: () => void
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)

  const logout = useCallback(() => {
    clearStoredToken()
    setUser(null)
  }, [])

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null)
  }, [])

  // Daftarkan handler agar saat API mengembalikan 401, sesi langsung dibersihkan
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      setSessionNotice('Sesi Anda telah berakhir, silakan login kembali.')
    })

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [])

  // Cek token tersimpan saat aplikasi pertama kali dibuka via /api/auth/me
  useEffect(() => {
    let isMounted = true

    async function verifyExistingSession() {
      const token = getStoredToken()
      if (!token) {
        if (isMounted) {
          setIsLoading(false)
        }
        return
      }

      try {
        const res = await apiRequest<{ user: AuthUser }>('/api/auth/me')
        if (isMounted) {
          setUser(res.user)
        }
      } catch {
        clearStoredToken()
        if (isMounted) {
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    verifyExistingSession()
    return () => {
      isMounted = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    setStoredToken(res.token)
    setUser(res.user)
    setSessionNotice(null)
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await apiRequest<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      })
      setStoredToken(res.token)
      setUser(res.user)
      setSessionNotice(null)
    },
    [],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        sessionNotice,
        clearSessionNotice,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return ctx
}
