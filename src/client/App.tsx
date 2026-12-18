// Konfigurasi routing aplikasi PecahBon beserta proteksi rute berbasis AuthContext
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar.tsx'
import { AuthProvider, useAuth } from './lib/auth.tsx'
import { BillDetailPage } from './pages/BillDetailPage.tsx'
import { CreateBillPage } from './pages/CreateBillPage.tsx'
import { EditBillPage } from './pages/EditBillPage.tsx'
import { HistoryPage } from './pages/HistoryPage.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

function SessionLoadingScreen() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-4">
      <div className="brutal-box bg-card px-6 py-4 text-center font-semibold">
        Memeriksa sesi login...
      </div>
    </main>
  )
}

// Rute khusus tamu (Login/Register): alihkan ke beranda jika sudah masuk
function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <SessionLoadingScreen />
  }
  if (user) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

// Rute terproteksi: tampilkan Navbar dan alihkan ke /login jika belum autentikasi
function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <SessionLoadingScreen />
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-dvh bg-background pt-[calc(4rem+env(safe-area-inset-top,0px))]">
      <Navbar />
      <Outlet />
    </div>
  )
}

// Rute beranda: tampilkan LandingPage untuk tamu, atau Riwayat Tagihan jika sudah login
function HomeRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <SessionLoadingScreen />
  }
  if (!user) {
    return <LandingPage />
  }

  return (
    <div className="min-h-dvh bg-background pt-[calc(4rem+env(safe-area-inset-top,0px))]">
      <Navbar />
      <HistoryPage />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRoute />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/bills/new" element={<CreateBillPage />} />
            <Route path="/bills/:id" element={<BillDetailPage />} />
            <Route path="/bills/:id/edit" element={<EditBillPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
