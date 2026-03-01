import { useState } from 'react'
import { adminService } from '../../services/api'
import { Download, Filter, BarChart3, FileSpreadsheet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import toast from 'react-hot-toast'

const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MOCK_DATA = [
    { nama: 'Siti Rahayu, S.Pd', jabatan: 'Guru Matematika', hadir: 20, terlambat: 1, izin: 0, sakit: 0, alpha: 0, total: 21 },
    { nama: 'Budi Santoso, M.Pd', jabatan: 'Guru B.Indo', hadir: 18, terlambat: 2, izin: 1, sakit: 0, alpha: 0, total: 21 },
    { nama: 'Dewi Kusuma, S.Pd', jabatan: 'Guru IPA', hadir: 17, terlambat: 1, izin: 0, sakit: 2, alpha: 1, total: 21 },
    { nama: 'Ahmad Fauzi, S.T', jabatan: 'Guru TIK', hadir: 19, terlambat: 2, izin: 0, sakit: 0, alpha: 0, total: 21 },
    { nama: 'Ratna Sari, S.Pd', jabatan: 'Guru PKN', hadir: 15, terlambat: 3, izin: 2, sakit: 0, alpha: 1, total: 21 },
]
const CHART_DATA = months.slice(0, 3).map((m, i) => ({
    bulan: m.slice(0, 3),
    hadir: [18, 19, 20][i], terlambat: [3, 2, 2][i], alpha: [1, 0, 0][i]
}))

export default function AdminLaporan() {
    const [bulan, setBulan] = useState(new Date().getMonth() + 1)
    const [tahun, setTahun] = useState(new Date().getFullYear())
    const [loading, setLoading] = useState(false)

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>📊 Laporan Absensi</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Rekap kehadiran guru per bulan</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => toast.success('Export PDF sedang diproses...')}>
                        <FileSpreadsheet size={15} /> Export Excel
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => toast.success('Export PDF sedang diproses...')}>
                        <Download size={15} /> Export PDF
                    </button>
                </div>
            </div>

            {/* Filter */}
            <div className="card flex items-center gap-3 mb-6" style={{ padding: '14px 20px', flexWrap: 'wrap' }}>
                <Filter size={16} color="var(--matcha-primary)" />
                <select className="form-input form-select" style={{ width: 160 }} value={bulan} onChange={e => setBulan(+e.target.value)}>
                    {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
                <select className="form-input form-select" style={{ width: 120 }} value={tahun} onChange={e => setTahun(+e.target.value)}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>Menampilkan: <strong>{months[bulan - 1]} {tahun}</strong></span>
            </div>

            {/* Chart */}
            <div className="card mb-6">
                <h3 style={{ fontWeight: 700, marginBottom: 20 }}>📈 Tren Kehadiran 3 Bulan Terakhir</h3>
                <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={CHART_DATA} barGap={4}>
                        <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', fontSize: 13 }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="hadir" fill="var(--matcha-primary)" radius={[6, 6, 0, 0]} name="Hadir" />
                        <Bar dataKey="terlambat" fill="var(--gold)" radius={[6, 6, 0, 0]} name="Terlambat" />
                        <Bar dataKey="alpha" fill="var(--red)" radius={[6, 6, 0, 0]} name="Alpha" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Guru</th>
                            <th style={{ textAlign: 'center' }}>Hadir</th>
                            <th style={{ textAlign: 'center' }}>Terlambat</th>
                            <th style={{ textAlign: 'center' }}>Izin</th>
                            <th style={{ textAlign: 'center' }}>Sakit</th>
                            <th style={{ textAlign: 'center' }}>Alpha</th>
                            <th style={{ textAlign: 'center' }}>% Hadir</th>
                        </tr>
                    </thead>
                    <tbody>
                        {MOCK_DATA.map((row) => {
                            const pct = Math.round(((row.hadir + row.terlambat) / row.total) * 100)
                            const ini = row.nama.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                            return (
                                <tr key={row.nama}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="table-avatar-placeholder">{ini}</div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 13 }}>{row.nama}</div>
                                                <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{row.jabatan}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ textAlign: 'center' }}><span className="badge badge-hadir">{row.hadir}</span></td>
                                    <td style={{ textAlign: 'center' }}><span className="badge badge-terlambat">{row.terlambat}</span></td>
                                    <td style={{ textAlign: 'center' }}><span className="badge badge-izin">{row.izin}</span></td>
                                    <td style={{ textAlign: 'center' }}><span className="badge badge-sakit">{row.sakit}</span></td>
                                    <td style={{ textAlign: 'center' }}><span className="badge badge-alpha">{row.alpha}</span></td>
                                    <td style={{ textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                                            <div style={{ width: 60, height: 6, background: 'var(--gray-200)', borderRadius: 3, overflow: 'hidden' }}>
                                                <div style={{ height: '100%', width: `${pct}%`, background: pct > 80 ? 'var(--matcha-primary)' : pct > 60 ? 'var(--gold)' : 'var(--red)', borderRadius: 3 }} />
                                            </div>
                                            <span style={{ fontSize: 12, fontWeight: 700, color: pct > 80 ? 'var(--matcha-primary)' : pct > 60 ? '#c2410c' : 'var(--red)' }}>{pct}%</span>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
