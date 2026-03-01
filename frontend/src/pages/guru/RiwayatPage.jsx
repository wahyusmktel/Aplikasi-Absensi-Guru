import { useState, useEffect } from 'react'
import { absensiService } from '../../services/api'
import { format, startOfMonth, eachDayOfInterval, endOfMonth, isWeekend } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Download, Image } from 'lucide-react'

const STATUS_LABEL = {
    hadir: 'Hadir', terlambat: 'Terlambat', izin: 'Izin',
    sakit: 'Sakit', alpha: 'Alpha', libur: 'Libur'
}

function getBadgeClass(status) {
    const map = { hadir: 'badge-hadir', terlambat: 'badge-terlambat', izin: 'badge-izin', sakit: 'badge-sakit', alpha: 'badge-alpha' }
    return map[status] || 'badge-izin'
}

export default function RiwayatPage() {
    const [bulan, setBulan] = useState(new Date().getMonth() + 1)
    const [tahun, setTahun] = useState(new Date().getFullYear())
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [photoModal, setPhotoModal] = useState(null)

    const fetchData = async () => {
        setLoading(true)
        try {
            const res = await absensiService.riwayat({ bulan, tahun })
            setData(res.data?.data || [])
        } catch {
            // mock data
            setData([
                { tanggal: `${tahun}-${String(bulan).padStart(2, '0')}-01`, waktu_masuk: '07:05', waktu_pulang: '15:00', status: 'hadir', jarak_masuk: 45 },
                { tanggal: `${tahun}-${String(bulan).padStart(2, '0')}-02`, waktu_masuk: '07:20', waktu_pulang: '15:05', status: 'terlambat', jarak_masuk: 67 },
                { tanggal: `${tahun}-${String(bulan).padStart(2, '0')}-03`, waktu_masuk: null, waktu_pulang: null, status: 'alpha' },
                { tanggal: `${tahun}-${String(bulan).padStart(2, '0')}-04`, waktu_masuk: '07:10', waktu_pulang: '15:00', status: 'hadir', jarak_masuk: 32 },
            ])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchData() }, [bulan, tahun])

    const prevBulan = () => {
        if (bulan === 1) { setBulan(12); setTahun(y => y - 1) }
        else setBulan(b => b - 1)
    }
    const nextBulan = () => {
        if (bulan === 12) { setBulan(1); setTahun(y => y + 1) }
        else setBulan(b => b + 1)
    }

    const rekap = {
        hadir: data.filter(d => d.status === 'hadir').length,
        terlambat: data.filter(d => d.status === 'terlambat').length,
        izin: data.filter(d => d.status === 'izin').length,
        sakit: data.filter(d => d.status === 'sakit').length,
        alpha: data.filter(d => d.status === 'alpha').length,
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>📅 Riwayat Absensi</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Rekap kehadiran per bulan</p>
                </div>
                <button className="btn btn-outline btn-sm">
                    <Download size={15} /> Export PDF
                </button>
            </div>

            {/* Month Navigator */}
            <div className="card flex items-center justify-between mb-6" style={{ padding: '16px 24px' }}>
                <button className="btn btn-ghost btn-icon" onClick={prevBulan}><ChevronLeft size={18} /></button>
                <h2 style={{ fontWeight: 700, fontSize: 18, color: 'var(--matcha-dark)' }}>
                    {format(new Date(tahun, bulan - 1), 'MMMM yyyy', { locale: idLocale })}
                </h2>
                <button className="btn btn-ghost btn-icon" onClick={nextBulan}><ChevronRight size={18} /></button>
            </div>

            {/* Rekap Stats */}
            <div className="stats-grid mb-6">
                {Object.entries(rekap).map(([k, v]) => (
                    <div key={k} className="stat-card" style={{ padding: '14px 18px' }}>
                        <span className={`badge badge-${k}`} style={{ fontSize: 13 }}>
                            <span className="badge-dot" />
                            {STATUS_LABEL[k]}
                        </span>
                        <span style={{ fontWeight: 800, fontSize: 22, color: 'var(--gray-900)', fontFamily: 'Inter', marginLeft: 'auto' }}>{v}</span>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Tanggal</th>
                            <th>Status</th>
                            <th>Masuk</th>
                            <th>Pulang</th>
                            <th>Jarak</th>
                            <th>Foto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6}><div className="empty-state">Memuat data...</div></td></tr>
                        ) : data.length === 0 ? (
                            <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon">📭</div><h3>Belum ada data absensi</h3></div></td></tr>
                        ) : data.map((row) => (
                            <tr key={row.tanggal}>
                                <td style={{ fontWeight: 600 }}>
                                    {format(new Date(row.tanggal), 'EEEE, d MMMM', { locale: idLocale })}
                                </td>
                                <td>
                                    <span className={`badge ${getBadgeClass(row.status)}`}>
                                        <span className="badge-dot" />
                                        {STATUS_LABEL[row.status] || row.status}
                                    </span>
                                </td>
                                <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.waktu_masuk || '—'}</td>
                                <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.waktu_pulang || '—'}</td>
                                <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{row.jarak_masuk ? `${row.jarak_masuk}m` : '—'}</td>
                                <td>
                                    {row.foto_masuk ? (
                                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setPhotoModal(row.foto_masuk)} title="Lihat foto">
                                            <Image size={14} />
                                        </button>
                                    ) : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Photo Modal */}
            {photoModal && (
                <div className="modal-overlay" onClick={() => setPhotoModal(null)}>
                    <div className="card" style={{ maxWidth: 400, padding: 8 }} onClick={e => e.stopPropagation()}>
                        <img src={`/uploads/photos/${photoModal}`} alt="Foto absensi" style={{ width: '100%', borderRadius: 'var(--radius-lg)', objectFit: 'cover' }} />
                        <button className="btn btn-ghost w-full mt-2" onClick={() => setPhotoModal(null)}>Tutup</button>
                    </div>
                </div>
            )}
        </div>
    )
}
