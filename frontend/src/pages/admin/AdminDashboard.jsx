import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { RefreshCw } from 'lucide-react'
import { adminService } from '../../services/api'
import { useClock } from '../../hooks/useClock'

const mockStats = {
    total_guru: 32,
    hadir_hari_ini: 28,
    terlambat_hari_ini: 3,
    izin_hari_ini: 1,
    alpha_hari_ini: 0,
    persentase_hadir: 87,
    chart_mingguan: [
        { hari: 'Sen', hadir: 30, terlambat: 2, alpha: 0 },
        { hari: 'Sel', hadir: 28, terlambat: 3, alpha: 1 },
        { hari: 'Rab', hadir: 31, terlambat: 1, alpha: 0 },
        { hari: 'Kam', hadir: 29, terlambat: 2, alpha: 1 },
        { hari: 'Jum', hadir: 28, terlambat: 3, alpha: 0 },
    ],
    recent: [
        { nama: 'Siti Rahayu, S.Pd', jabatan: 'Guru Matematika', waktu: '06:58', status: 'hadir' },
        { nama: 'Budi Santoso, M.Pd', jabatan: 'Guru Bahasa Indo', waktu: '07:02', status: 'hadir' },
        { nama: 'Dewi Kusuma, S.Pd', jabatan: 'Guru IPA', waktu: '07:18', status: 'terlambat' },
        { nama: 'Ahmad Fauzi, S.T', jabatan: 'Guru TIK', waktu: '07:05', status: 'hadir' },
        { nama: 'Ratna Sari, S.Pd', jabatan: 'Guru PKN', waktu: null, status: 'alpha' },
    ]
}

export default function AdminDashboard() {
    const [stats, setStats] = useState(mockStats)
    const [loading, setLoading] = useState(false)
    const { jam, tanggal } = useClock()

    const refresh = async () => {
        setLoading(true)
        try {
            const res = await adminService.statistik()
            // Merge API data with mockStats as fallback for chart_mingguan and recent
            setStats(prev => ({ ...prev, ...(res.data?.data || {}) }))
        } catch {
            setStats(mockStats)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { refresh() }, [])

    const statCards = [
        { label: 'Total Guru', value: stats.total_guru, icon: '👩‍🏫', color: 'blue', change: '' },
        { label: 'Hadir Hari Ini', value: stats.hadir_hari_ini, icon: '✅', color: 'green', change: `${stats.persentase_hadir}%` },
        { label: 'Terlambat', value: stats.terlambat_hari_ini, icon: '⏰', color: 'orange', change: '' },
        { label: 'Izin/Sakit', value: stats.izin_hari_ini, icon: '📋', color: 'blue', change: '' },
        { label: 'Tidak Hadir', value: stats.alpha_hari_ini, icon: '❌', color: 'red', change: '' },
    ]

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>🌿 Dashboard Admin</h1>
                        <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>{tanggal}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--matcha-dark)', fontFamily: 'Inter' }}>{jam}</div>
                        </div>
                        <button className="btn btn-outline btn-sm" onClick={refresh} disabled={loading}>
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid mb-6">
                {statCards.map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className={`stat-icon ${s.color}`} style={{ fontSize: 22 }}>{s.icon}</div>
                        <div className="stat-info">
                            <div className="stat-value">{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                            {s.change && <span className="stat-change up">{s.change} tingkat hadir</span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts + Recent */}
            <div className="grid-2 mb-6">
                {/* Bar Chart */}
                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: 20 }}>📊 Kehadiran Minggu Ini</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={stats.chart_mingguan} barGap={2}>
                            <XAxis dataKey="hari" tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', fontSize: 13 }} />
                            <Bar dataKey="hadir" fill="var(--matcha-primary)" radius={[4, 4, 0, 0]} name="Hadir" />
                            <Bar dataKey="terlambat" fill="var(--gold)" radius={[4, 4, 0, 0]} name="Terlambat" />
                            <Bar dataKey="alpha" fill="var(--red)" radius={[4, 4, 0, 0]} name="Alpha" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie-like visual */}
                <div className="card flex flex-col items-center justify-center text-center">
                    <h3 style={{ fontWeight: 700, marginBottom: 20, alignSelf: 'flex-start' }}>🎯 Kehadiran Hari Ini</h3>
                    <div style={{
                        width: 140, height: 140,
                        borderRadius: '50%',
                        background: `conic-gradient(
              var(--matcha-primary) 0% ${(stats.hadir_hari_ini / stats.total_guru * 100).toFixed(1)}%,
              var(--gold) ${(stats.hadir_hari_ini / stats.total_guru * 100).toFixed(1)}% ${((stats.hadir_hari_ini + stats.terlambat_hari_ini) / stats.total_guru * 100).toFixed(1)}%,
              var(--red) ${((stats.hadir_hari_ini + stats.terlambat_hari_ini) / stats.total_guru * 100).toFixed(1)}% 100%
            )`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: 'var(--shadow-lg)',
                        marginBottom: 16,
                    }}>
                        <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-primary)', fontFamily: 'Inter' }}>{stats.persentase_hadir}%</span>
                            <span style={{ fontSize: 10, color: 'var(--gray-400)' }}>Hadir</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {[['var(--matcha-primary)', 'Hadir', stats.hadir_hari_ini], ['var(--gold)', 'Terlambat', stats.terlambat_hari_ini], ['var(--red)', 'Alpha', stats.alpha_hari_ini]].map(([c, l, v]) => (
                            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: 'inline-block' }} />
                                <span style={{ color: 'var(--gray-600)' }}>{l}: <strong>{v}</strong></span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Attendance */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 style={{ fontWeight: 700 }}>🔴 Live Feed Absensi</h3>
                    <span className="badge badge-hadir" style={{ fontSize: 11 }}>
                        <span className="badge-dot" style={{ background: '#22c55e', animation: 'pulse 2s infinite' }} />
                        Real-time
                    </span>
                </div>
                <div className="table-wrapper">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Guru</th>
                                <th>Waktu Masuk</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(stats.recent || []).map((r, i) => {
                                const ini = r.nama.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                                return (
                                    <tr key={i}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="table-avatar-placeholder">{ini}</div>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: 14 }}>{r.nama}</div>
                                                    <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{r.jabatan}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{r.waktu || '—'}</td>
                                        <td>
                                            <span className={`badge badge-${r.status}`}>
                                                <span className="badge-dot" />
                                                {r.status?.charAt(0).toUpperCase() + r.status?.slice(1)}
                                            </span>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
