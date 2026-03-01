import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, Users, Clock, BarChart3, FileText,
    Settings, LogOut, Bell, Menu, X, Leaf, Shield, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/absensi', icon: Clock, label: 'Absensi Hari Ini' },
    { to: '/admin/guru', icon: Users, label: 'Data Guru' },
    { to: '/admin/laporan', icon: BarChart3, label: 'Laporan' },
    { to: '/admin/izin', icon: FileText, label: 'Pengajuan Izin' },
    { to: '/admin/pengaturan', icon: Settings, label: 'Pengaturan' },
]

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { user, logout } = useAuthStore()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        toast.success('Berhasil logout')
        navigate('/login')
    }

    const initials = user?.nama?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'A'

    return (
        <div className="app-layout">
            {sidebarOpen && (
                <div className="modal-overlay" style={{ zIndex: 99 }} onClick={() => setSidebarOpen(false)} />
            )}

            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Leaf size={20} color="white" />
                    </div>
                    <div className="sidebar-logo-text">
                        <h2>AbsensiGuru</h2>
                        <span>Panel Admin</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section-label">Manajemen</div>
                    {navItems.map(({ to, icon: Icon, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="sidebar-item-icon"><Icon size={18} /></span>
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar" style={{ background: 'linear-gradient(135deg, #c9a227, #f0cc6a)' }}>
                            <Shield size={16} />
                        </div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user?.nama || 'Admin'}</div>
                            <div className="sidebar-user-role">Administrator</div>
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

            <div className="main-content">
                <header className="topbar">
                    <button
                        className="topbar-btn"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ display: 'none' }}
                        id="admin-sidebar-toggle"
                    >
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                    <div className="topbar-title">
                        <h1>Panel Admin</h1>
                        <span>Manajemen Absensi Guru</span>
                    </div>

                    <div className="topbar-spacer" />

                    <div className="topbar-actions">
                        <button className="topbar-btn" title="Notifikasi">
                            <Bell size={17} />
                            <span className="topbar-notif-dot" />
                        </button>
                        <button className="topbar-btn" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', width: 'auto' }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #c9a227, #f0cc6a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                                <Shield size={14} color="white" />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }}>Admin</span>
                            <ChevronRight size={14} color="var(--gray-400)" />
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>

            <style>{`
        @media (max-width: 768px) {
          #admin-sidebar-toggle { display: flex !important; }
        }
      `}</style>
        </div>
    )
}
