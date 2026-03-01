import { useState } from 'react'
import { adminService } from '../../services/api'
import { CheckCircle, XCircle, X } from 'lucide-react'
import toast from 'react-hot-toast'

const fmtDate = (d, opts) => new Date(d).toLocaleDateString('id-ID', opts)

const mockIzin = [
    { id: 1, user: { nama: 'Dewi Kusuma, S.Pd', jabatan: 'Guru IPA' }, jenis: 'sakit', tanggal_mulai: '2026-03-03', tanggal_selesai: '2026-03-04', alasan: 'Demam tinggi dan flu', status: 'pending', created_at: '2026-03-02' },
    { id: 2, user: { nama: 'Ratna Sari, S.Pd', jabatan: 'Guru PKN' }, jenis: 'izin', tanggal_mulai: '2026-03-10', tanggal_selesai: '2026-03-10', alasan: 'Keperluan keluarga mendesak', status: 'pending', created_at: '2026-03-02' },
    { id: 3, user: { nama: 'Budi Santoso, M.Pd', jabatan: 'Guru Bahasa Indo' }, jenis: 'dinas_luar', tanggal_mulai: '2026-02-28', tanggal_selesai: '2026-02-28', alasan: 'Workshop K13 tingkat propinsi', status: 'disetujui', created_at: '2026-02-25' },
    { id: 4, user: { nama: 'Siti Rahayu, S.Pd', jabatan: 'Guru Matematika' }, jenis: 'izin', tanggal_mulai: '2026-02-20', tanggal_selesai: '2026-02-20', alasan: 'Pemeriksaan kesehatan rutin', status: 'ditolak', created_at: '2026-02-19' },
]

const JENIS_LABEL = { izin: '📋 Izin', sakit: '🤒 Sakit', dinas_luar: '🏢 Dinas Luar' }
const STATUS_B = { pending: 'badge-pending', disetujui: 'badge-disetujui', ditolak: 'badge-ditolak' }

export default function AdminIzin() {
    const [data, setData] = useState(mockIzin)
    const [filter, setFilter] = useState('pending')
    const [reviewModal, setReviewModal] = useState(null)
    const [catatan, setCatatan] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const filtered = data.filter(d => filter ? d.status === filter : true)

    const handleAction = async (action) => {
        setSubmitting(true)
        try {
            await adminService.izin.update(reviewModal.id, { status: action, catatan_admin: catatan }).catch(() => { })
            setData(prev => prev.map(d => d.id === reviewModal.id ? { ...d, status: action, catatan_admin: catatan } : d))
            toast.success(action === 'disetujui' ? '✅ Izin disetujui!' : '❌ Izin ditolak!')
            setReviewModal(null); setCatatan('')
        } catch {
            toast.error('Gagal memproses')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>📋 Pengajuan Izin</h1>
                <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Review dan kelola pengajuan izin guru</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                {['', 'pending', 'disetujui', 'ditolak'].map(s => (
                    <button key={s} onClick={() => setFilter(s)}
                        className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}>
                        {s === '' ? 'Semua' : s.charAt(0).toUpperCase() + s.slice(1)}
                        <span style={{ marginLeft: 4, background: 'rgba(255,255,255,0.25)', borderRadius: 'var(--radius-full)', padding: '1px 6px', fontSize: 11 }}>
                            {data.filter(d => s ? d.status === s : true).length}
                        </span>
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filtered.map((item) => {
                    const ini = item.user.nama.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                    return (
                        <div key={item.id} className="card" style={{ padding: '18px 22px' }}>
                            <div className="flex items-start gap-4">
                                <div className="table-avatar-placeholder" style={{ width: 44, height: 44, fontSize: 16, flexShrink: 0 }}>{ini}</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="flex items-center justify-between gap-2" style={{ flexWrap: 'wrap' }}>
                                        <div>
                                            <h3 style={{ fontWeight: 700 }}>{item.user.nama}</h3>
                                            <p style={{ fontSize: 12, color: 'var(--gray-500)' }}>{item.user.jabatan}</p>
                                        </div>
                                        <span className={`badge ${STATUS_B[item.status]}`}><span className="badge-dot" />{item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}</span>
                                    </div>
                                    <p style={{ fontSize: 13, color: 'var(--gray-700)', margin: '8px 0 4px' }}>
                                        <strong>{JENIS_LABEL[item.jenis]}</strong> — {fmtDate(item.tanggal_mulai, { day: 'numeric', month: 'short' })} s/d {fmtDate(item.tanggal_selesai, { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                    <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>{item.alasan}</p>
                                </div>
                                {item.status === 'pending' && (
                                    <button className="btn btn-primary btn-sm" onClick={() => { setReviewModal(item); setCatatan('') }} style={{ flexShrink: 0 }}>
                                        Review
                                    </button>
                                )}
                            </div>
                        </div>
                    )
                })}
                {filtered.length === 0 && <div className="empty-state"><div className="empty-state-icon">📭</div><h3>Tidak ada pengajuan</h3></div>}
            </div>

            {/* Review Modal */}
            {reviewModal && (
                <div className="modal-overlay">
                    <div className="modal" style={{ maxWidth: 460 }}>
                        <div className="modal-header">
                            <div className="modal-title">Review Pengajuan Izin</div>
                            <button className="modal-close" onClick={() => setReviewModal(null)}><X size={16} /></button>
                        </div>
                        <div className="modal-body">
                            <div style={{ padding: '14px 16px', background: 'var(--matcha-frost)', borderRadius: 'var(--radius-md)', marginBottom: 16, border: '1px solid var(--matcha-pale)' }}>
                                <p style={{ fontWeight: 700, marginBottom: 4 }}>{reviewModal.user.nama}</p>
                                <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>{JENIS_LABEL[reviewModal.jenis]} — {reviewModal.alasan}</p>
                                <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 6 }}>
                                    {fmtDate(reviewModal.tanggal_mulai, { day: 'numeric', month: 'long' })} — {fmtDate(reviewModal.tanggal_selesai, { day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Catatan Admin (opsional)</label>
                                <textarea className="form-input" rows={3} placeholder="Tambahkan catatan untuk guru..." value={catatan} onChange={e => setCatatan(e.target.value)} />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setReviewModal(null)}>Batal</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleAction('ditolak')} disabled={submitting}>
                                <XCircle size={15} /> Tolak
                            </button>
                            <button className="btn btn-primary" onClick={() => handleAction('disetujui')} disabled={submitting}>
                                <CheckCircle size={15} /> Setujui
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
