import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Layouts
import GuruLayout from './components/layout/GuruLayout'
import AdminLayout from './components/layout/AdminLayout'

// Pages - Auth
import LoginPage from './pages/auth/LoginPage'

// Pages - Guru
import GuruDashboard from './pages/guru/GuruDashboard'
import AbsensiPage from './pages/guru/AbsensiPage'
import RiwayatPage from './pages/guru/RiwayatPage'
import IzinPage from './pages/guru/IzinPage'
import ProfilPage from './pages/guru/ProfilPage'

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminAbsensi from './pages/admin/AdminAbsensi'
import AdminGuru from './pages/admin/AdminGuru'
import AdminLaporan from './pages/admin/AdminLaporan'
import AdminIzin from './pages/admin/AdminIzin'
import AdminPengaturan from './pages/admin/AdminPengaturan'

// Protected Route
const ProtectedRoute = ({ children, requiredRole }) => {
    const { user, token } = useAuthStore()
    if (!token || !user) return <Navigate to="/login" replace />
    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
    }
    return children
}

// Root redirect based on auth state
const RootRedirect = () => {
    const { user, token } = useAuthStore()
    if (!token || !user) return <Navigate to="/login" replace />
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
}

export default function App() {
    return (
        <BrowserRouter>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        borderRadius: '12px',
                        fontFamily: 'Nunito, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    },
                    success: {
                        iconTheme: { primary: '#3d7a25', secondary: '#fff' },
                        style: { borderLeft: '4px solid #3d7a25' },
                    },
                    error: {
                        style: { borderLeft: '4px solid #ef4444' },
                    },
                }}
            />
            <Routes>
                {/* Public */}
                <Route path="/login" element={<LoginPage />} />

                {/* Root — redirect berdasarkan role */}
                <Route path="/" element={<RootRedirect />} />

                {/* ===== GURU ROUTES ===== */}
                <Route element={
                    <ProtectedRoute requiredRole="guru">
                        <GuruLayout />
                    </ProtectedRoute>
                }>
                    <Route path="/dashboard" element={<GuruDashboard />} />
                    <Route path="/absensi" element={<AbsensiPage />} />
                    <Route path="/riwayat" element={<RiwayatPage />} />
                    <Route path="/izin" element={<IzinPage />} />
                    <Route path="/profil" element={<ProfilPage />} />
                </Route>

                {/* ===== ADMIN ROUTES ===== */}
                <Route path="/admin" element={
                    <ProtectedRoute requiredRole="admin">
                        <AdminLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<AdminDashboard />} />
                    <Route path="absensi" element={<AdminAbsensi />} />
                    <Route path="guru" element={<AdminGuru />} />
                    <Route path="laporan" element={<AdminLaporan />} />
                    <Route path="izin" element={<AdminIzin />} />
                    <Route path="pengaturan" element={<AdminPengaturan />} />
                </Route>

                {/* Fallback 404 */}
                <Route path="*" element={<RootRedirect />} />
            </Routes>
        </BrowserRouter>
    )
}
