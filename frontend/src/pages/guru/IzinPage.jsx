import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Clock, CheckCircle, XCircle, Upload, FileText, X } from 'lucide-react'
import { izinService } from '../../services/api'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import toast from 'react-hot-toast'

const JENIS_OPTIONS = [
    { value: 'izin', label: '📋 Izin' },
    { value: 'sakit', label: '🤒 Sakit' },
    { value: 'dinas_luar', label: '🏢 Dinas Luar' },
]

const STATUS_BADGE = {
    pending: 'badge-pending',
    disetujui: 'badge-disetujui',
    ditolak: 'badge-ditolak',
}

export default function IzinPage() {
    const [list, setList] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const { register, handleSubmit, reset, formState: { errors } } = useForm()

    const fetchList = async () => {
        setLoading(true)
        try {
            const res = await izinService.list()
            setList(res.data?.data || [])
        } catch {
            setList([
                { id: 1, jenis: 'izin', tanggal_mulai: '2026-03-05', tanggal_selesai: '2026-03-05', alasan: 'Keperluan keluarga', status: 'disetujui', created_at: '2026-03-01' },
                { id: 2, jenis: 'sakit', tanggal_mulai: '2026-02-20', tanggal_selesai: '2026-02-21', alasan: 'Demam dan flu', status: 'disetujui', created_at: '2026-02-20' },
                { id: 3, jenis: 'dinas_luar', tanggal_mulai: '2026-03-10', tanggal_selesai: '2026-03-10', alasan: 'Pelatihan K13', status: 'pending', created_at: '2026-03-02' },
            ])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchList() }, [])

    const onSubmit = async (data) => {
        setSubmitting(true)
        try {
            const formData = new FormData()
            Object.entries(data).forEach(([k, v]) => {
                if (k === 'bukti' && v?.[0]) formData.append('bukti', v[0])
                else if (v) formData.append(k, v)
            })
            await izinService.create(formData)
            toast.success('Pengajuan izin berhasil dikirim!')
            reset()
            setShowForm(false)
            fetchList()
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal mengirim pengajuan')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>📋 Pengajuan Izin</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Kelola pengajuan izin, sakit, dan dinas luar</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={16} /> Ajukan Izin
                </button>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <div className="modal-title">Pengajuan Izin/Sakit</div>
                                <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>Isi formulir di bawah dengan lengkap</p>
                            </div>
                            <button className="modal-close" onClick={() => { setShowForm(false); reset() }}><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Jenis Izin</label>
                                    <select className="form-input form-select" {...register('jenis', { required: true })}>
                                        {JENIS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </div>
                                <div className="grid-2" style={{ gap: 12 }}>
                                    <div className="form-group">
                                        <label className="form-label">Tanggal Mulai</label>
                                        <input type="date" className="form-input" {...register('tanggal_mulai', { required: 'Wajib diisi' })} />
                                        {errors.tanggal_mulai && <span className="form-error">{errors.tanggal_mulai.message}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Tanggal Selesai</label>
                                        <input type="date" className="form-input" {...register('tanggal_selesai', { required: 'Wajib diisi' })} />
                                        {errors.tanggal_selesai && <span className="form-error">{errors.tanggal_selesai.message}</span>}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Alasan</label>
                                    <textarea className="form-input" placeholder="Jelaskan alasan pengajuan izin..." {...register('alasan', { required: 'Alasan wajib diisi' })} />
                                    {errors.alasan && <span className="form-error">{errors.alasan.message}</span>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Bukti (Opsional)</label>
                                    <label style={{
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        padding: '14px 16px', border: '1.5px dashed var(--gray-300)',
                                        borderRadius: 'var(--radius-md)', cursor: 'pointer',
                                        background: 'var(--gray-50)', transition: 'border-color 0.2s',
                                    }}>
                                        <Upload size={18} color="var(--gray-400)" />
                                        <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>Surat dokter / surat izin (opsional)</span>
                                        <input type="file" accept="image/*,.pdf" style={{ display: 'none' }} {...register('bukti')} />
                                    </label>
                                    <p className="form-hint">Format: JPG, PNG, PDF. Maksimal 5MB</p>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-ghost" onClick={() => { setShowForm(false); reset() }}>Batal</button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Mengirim...' : <><FileText size={15} /> Kirim Pengajuan</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* List */}
            {loading ? (
                <div className="empty-state">Memuat data...</div>
            ) : list.length === 0 ? (
                <div className="card text-center" style={{ padding: 48 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
                    <h3>Belum ada pengajuan izin</h3>
                    <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>Klik "Ajukan Izin" untuk membuat pengajuan baru</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {list.map((item) => {
                        const IconComp = item.status === 'disetujui' ? CheckCircle : item.status === 'ditolak' ? XCircle : Clock
                        const iconColor = item.status === 'disetujui' ? 'var(--matcha-primary)' : item.status === 'ditolak' ? 'var(--red)' : '#7c3aed'
                        return (
                            <div key={item.id} className="card flex items-start gap-4" style={{ padding: '18px 22px' }}>
                                <IconComp size={22} color={iconColor} style={{ flexShrink: 0, marginTop: 2 }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="flex items-center justify-between gap-3" style={{ flexWrap: 'wrap' }}>
                                        <h3 style={{ fontWeight: 700, fontSize: 14 }}>
                                            {JENIS_OPTIONS.find(o => o.value === item.jenis)?.label || item.jenis}
                                        </h3>
                                        <span className={`badge ${STATUS_BADGE[item.status]}`}>
                                            <span className="badge-dot" />
                                            {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
                                        </span>
                                    </div>
                                    <p style={{ color: 'var(--gray-600)', fontSize: 13, margin: '4px 0' }}>{item.alasan}</p>
                                    <p style={{ color: 'var(--gray-400)', fontSize: 12 }}>
                                        {format(new Date(item.tanggal_mulai), 'd MMMM', { locale: idLocale })} — {format(new Date(item.tanggal_selesai), 'd MMMM yyyy', { locale: idLocale })}
                                        <span style={{ margin: '0 8px' }}>·</span>
                                        Diajukan {format(new Date(item.created_at), 'd MMM yyyy', { locale: idLocale })}
                                    </p>
                                    {item.catatan_admin && (
                                        <p style={{ fontSize: 12, color: 'var(--matcha-primary)', marginTop: 6, padding: '6px 10px', background: 'var(--matcha-frost)', borderRadius: 8 }}>
                                            💬 Admin: {item.catatan_admin}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
