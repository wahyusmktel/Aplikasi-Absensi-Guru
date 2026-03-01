import { useState } from 'react'
import { adminService } from '../../services/api'
import { Search, RefreshCw, Image } from 'lucide-react'

const mockData = [
    { guru_id: 1, nama: 'Siti Rahayu, S.Pd', nip: '1980010120000', jabatan: 'Guru Matematika', waktu_masuk: '06:58', waktu_pulang: '15:02', status: 'hadir', jarak_masuk: 45, foto_masuk: null },
    { guru_id: 2, nama: 'Budi Santoso, M.Pd', nip: '1981020220010', jabatan: 'Guru Bahasa Indo', waktu_masuk: '07:02', waktu_pulang: null, status: 'hadir', jarak_masuk: 67, foto_masuk: null },
    { guru_id: 3, nama: 'Dewi Kusuma, S.Pd', nip: '1982030320020', jabatan: 'Guru IPA', waktu_masuk: '07:18', waktu_pulang: null, status: 'terlambat', jarak_masuk: 32, foto_masuk: null },
    { guru_id: 4, nama: 'Ahmad Fauzi, S.T', nip: '1983040420030', jabatan: 'Guru TIK', waktu_masuk: '07:05', waktu_pulang: '14:58', status: 'hadir', jarak_masuk: 89, foto_masuk: null },
    { guru_id: 5, nama: 'Ratna Sari, S.Pd', nip: '1983050520031', jabatan: 'Guru PKN', waktu_masuk: null, waktu_pulang: null, status: 'alpha', jarak_masuk: null, foto_masuk: null },
    { guru_id: 6, nama: 'Hendra Wijaya', nip: '1984060620040', jabatan: 'Guru Olahraga', waktu_masuk: null, waktu_pulang: null, status: 'izin', jarak_masuk: null, foto_masuk: null },
]

const STATUS_B = { hadir: 'badge-hadir', terlambat: 'badge-terlambat', izin: 'badge-izin', sakit: 'badge-sakit', alpha: 'badge-alpha' }

export default function AdminAbsensi() {
    const [data, setData] = useState(mockData)
    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [loading, setLoading] = useState(false)
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

    const filtered = data.filter(d =>
        (d.nama.toLowerCase().includes(search.toLowerCase()) || d.nip.includes(search)) &&
        (filterStatus ? d.status === filterStatus : true)
    )

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>📋 Absensi Hari Ini</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>{today}</p>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => { }}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {/* Filter Bar */}
            <div className="card flex items-center gap-3 mb-6" style={{ padding: '14px 20px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                    <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input
                        className="form-input"
                        style={{ paddingLeft: 34 }}
                        placeholder="Cari nama atau NIP guru..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select className="form-input form-select" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">Semua Status</option>
                    <option value="hadir">Hadir</option>
                    <option value="terlambat">Terlambat</option>
                    <option value="izin">Izin</option>
                    <option value="sakit">Sakit</option>
                    <option value="alpha">Alpha</option>
                </select>
            </div>

            {/* Summary Badges */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                {['hadir', 'terlambat', 'izin', 'sakit', 'alpha'].map(s => {
                    const count = data.filter(d => d.status === s).length
                    return (
                        <button key={s} onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
                            className={`badge ${STATUS_B[s]}`}
                            style={{ fontSize: 13, padding: '6px 14px', cursor: 'pointer', border: filterStatus === s ? '2px solid currentColor' : '2px solid transparent' }}>
                            <span className="badge-dot" />
                            {s.charAt(0).toUpperCase() + s.slice(1)}: <strong style={{ marginLeft: 4 }}>{count}</strong>
                        </button>
                    )
                })}
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Guru</th>
                            <th>Status</th>
                            <th>Masuk</th>
                            <th>Pulang</th>
                            <th>Jarak</th>
                            <th>Foto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon">🔍</div><h3>Tidak ada data</h3></div></td></tr>
                        ) : filtered.map((row) => {
                            const ini = row.nama.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                            return (
                                <tr key={row.guru_id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="table-avatar-placeholder">{ini}</div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14 }}>{row.nama}</div>
                                                <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{row.jabatan}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${STATUS_B[row.status] || 'badge-alpha'}`}>
                                            <span className="badge-dot" />
                                            {row.status?.charAt(0).toUpperCase() + row.status?.slice(1)}
                                        </span>
                                    </td>
                                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.waktu_masuk || '—'}</td>
                                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.waktu_pulang || '—'}</td>
                                    <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{row.jarak_masuk ? `${row.jarak_masuk}m` : '—'}</td>
                                    <td>
                                        {row.foto_masuk ? (
                                            <button className="btn btn-ghost btn-sm btn-icon"><Image size={14} /></button>
                                        ) : <span style={{ color: 'var(--gray-300)', fontSize: 13 }}>—</span>}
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
