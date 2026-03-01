import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, Clock, History, FileText, User,
    LogOut, Bell, Menu, X, Leaf, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/absensi', icon: Clock, label: 'Absensi' },
    { to: '/riwayat', icon: History, label: 'Riwayat' },
    { to: '/izin', icon: FileText, label: 'Pengajuan Izin' },
    { to: '/profil', icon: User, label: 'Profil Saya' },
]

export default function GuruLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { user, logout } = useAuthStore()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        toast.success('Berhasil logout')
        navigate('/login')
    }

    const initials = user?.nama?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'G'

    return (
        <div className="app-layout">
            {/* Sidebar Overlay Mobile */}
            {sidebarOpen && (
                <div
                    className="modal-overlay"
                    style={{ zIndex: 99 }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                {/* Logo */}
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Leaf size={20} color="white" />
                    </div>
                    <div className="sidebar-logo-text">
                        <h2>AbsensiGuru</h2>
                        <span>Presensi Digital</span>
                    </div>
                </div>

                {/* Nav */}
                <nav className="sidebar-nav">
                    <div className="sidebar-section-label">Menu Utama</div>
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="sidebar-item-icon"><Icon size={18} /></span>
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">{initials}</div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user?.nama || 'Guru'}</div>
                            <div className="sidebar-user-role">{user?.mata_pelajaran || 'Guru'}</div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="sidebar-item"
                        style={{ width: '100%', background: 'none', border: 'none', color: 'rgba(255,150,150,0.75)', marginTop: 4 }}
                    >
                        <span className="sidebar-item-icon"><LogOut size={18} /></span>
                        Keluar
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="main-content">
                {/* Topbar */}
                <header className="topbar">
                    <button
                        className="topbar-btn"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ display: 'none' }}
                        id="sidebar-toggle"
                    >
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                    <div className="topbar-title">
                        <h1>Portal Guru</h1>
                        <span>Selamat datang, {user?.nama?.split(' ')[0] || 'Guru'} 👋</span>
                    </div>

                    <div className="topbar-spacer" />

                    <div className="topbar-actions">
                        <button className="topbar-btn" title="Notifikasi">
                            <Bell size={17} />
                            <span className="topbar-notif-dot" />
                        </button>
                        <button className="topbar-btn" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', width: 'auto' }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-matcha-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, color: 'white' }}>
                                {initials}
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }}>{user?.nama?.split(' ')[0]}</span>
                            <ChevronRight size={14} color="var(--gray-400)" />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="page-content">
                    <Outlet />
                </main>
            </div>

            <style>{`
        @media (max-width: 768px) {
          #sidebar-toggle { display: flex !important; }
        }
      `}</style>
        </div>
    )
}
