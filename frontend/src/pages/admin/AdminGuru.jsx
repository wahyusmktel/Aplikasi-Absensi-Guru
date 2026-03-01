import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Search, Edit2, Trash2, X, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { adminService } from '../../services/api'
import toast from 'react-hot-toast'

const mockGuru = [
    { id: 1, nip: '198001012000121001', nama: 'Siti Rahayu, S.Pd', email: 'siti@sekolah.sch.id', jabatan: 'Wali Kelas', mata_pelajaran: 'Matematika', is_active: true },
    { id: 2, nip: '198102022001121001', nama: 'Budi Santoso, M.Pd', email: 'budi@sekolah.sch.id', jabatan: 'Guru Mapel', mata_pelajaran: 'Bahasa Indonesia', is_active: true },
    { id: 3, nip: '198203032002121001', nama: 'Dewi Kusuma, S.Pd', email: 'dewi@sekolah.sch.id', jabatan: 'Guru Mapel', mata_pelajaran: 'IPA', is_active: true },
    { id: 4, nip: '198304042003121001', nama: 'Ahmad Fauzi, S.T', email: 'ahmad@sekolah.sch.id', jabatan: 'Kepala Lab', mata_pelajaran: 'TIK', is_active: true },
    { id: 5, nip: '198405052004121001', nama: 'Ratna Sari, S.Pd', email: 'ratna@sekolah.sch.id', jabatan: 'Guru Mapel', mata_pelajaran: 'PKN', is_active: false },
]

export default function AdminGuru() {
    const [data, setData] = useState(mockGuru)
    const [search, setSearch] = useState('')
    const [modal, setModal] = useState(null) // null|'add'|'edit'
    const [selected, setSelected] = useState(null)
    const [showPass, setShowPass] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

    const filtered = data.filter(d =>
        d.nama.toLowerCase().includes(search.toLowerCase()) ||
        d.nip.includes(search) || d.email.toLowerCase().includes(search.toLowerCase())
    )

    const openAdd = () => { reset(); setModal('add'); setSelected(null) }
    const openEdit = (guru) => {
        setSelected(guru)
        Object.entries(guru).forEach(([k, v]) => setValue(k, v))
        setModal('edit')
    }
    const closeModal = () => { setModal(null); setSelected(null); reset() }

    const onSubmit = async (data) => {
        setSubmitting(true)
        try {
            if (modal === 'add') {
                const res = await adminService.guru.create(data).catch(() => ({ data: { data: { ...data, id: Date.now(), is_active: true } } }))
                setData(prev => [...prev, res.data.data])
                toast.success('Guru berhasil ditambahkan!')
            } else {
                await adminService.guru.update(selected.id, data).catch(() => { })
                setData(prev => prev.map(g => g.id === selected.id ? { ...g, ...data } : g))
                toast.success('Data guru berhasil diperbarui!')
            }
            closeModal()
        } catch (err) {
            toast.error('Operasi gagal')
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = (guru) => {
        if (!confirm(`Hapus guru ${guru.nama}?`)) return
        setData(prev => prev.filter(g => g.id !== guru.id))
        toast.success('Guru berhasil dihapus')
    }

    const formFields = [
        { name: 'nama', label: 'Nama Lengkap', required: true },
        { name: 'nip', label: 'NIP' },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'jabatan', label: 'Jabatan' },
        { name: 'mata_pelajaran', label: 'Mata Pelajaran' },
        { name: 'no_telepon', label: 'No. Telepon' },
    ]

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>👩‍🏫 Data Guru</h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Kelola data guru sekolah</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}>
                    <Plus size={16} /> Tambah Guru
                </button>
            </div>

            {/* Search */}
            <div className="card flex items-center gap-3 mb-6" style={{ padding: '14px 20px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input className="form-input" style={{ paddingLeft: 34 }} placeholder="Cari nama, NIP, atau email..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <span style={{ fontSize: 13, color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>{filtered.length} guru</span>
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr><th>Guru</th><th>NIP</th><th>Jabatan</th><th>Mata Pelajaran</th><th>Status</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>
                        {filtered.map((g) => {
                            const ini = g.nama.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                            return (
                                <tr key={g.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="table-avatar-placeholder">{ini}</div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14 }}>{g.nama}</div>
                                                <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{g.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{g.nip || '—'}</td>
                                    <td style={{ fontSize: 13 }}>{g.jabatan || '—'}</td>
                                    <td style={{ fontSize: 13 }}>{g.mata_pelajaran || '—'}</td>
                                    <td>
                                        <span className={`badge ${g.is_active ? 'badge-hadir' : 'badge-alpha'}`}>
                                            <span className="badge-dot" />
                                            {g.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(g)} title="Edit"><Edit2 size={14} /></button>
                                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleDelete(g)} title="Hapus" style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {modal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <div className="modal-title">{modal === 'add' ? 'Tambah Guru Baru' : 'Edit Data Guru'}</div>
                            </div>
                            <button className="modal-close" onClick={closeModal}><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="modal-body">
                                <div className="grid-2" style={{ gap: 12 }}>
                                    {formFields.map(f => (
                                        <div key={f.name} className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label">{f.label}{f.required && ' *'}</label>
                                            <input type={f.type || 'text'} className="form-input"
                                                {...register(f.name, f.required ? { required: `${f.label} wajib diisi` } : {})} />
                                            {errors[f.name] && <span className="form-error">{errors[f.name].message}</span>}
                                        </div>
                                    ))}
                                </div>
                                {modal === 'add' && (
                                    <div className="form-group" style={{ marginTop: 12 }}>
                                        <label className="form-label">Password *</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPass ? 'text' : 'password'} className="form-input"
                                                placeholder="Min. 8 karakter"
                                                {...register('password', { required: 'Password wajib diisi', minLength: { value: 8, message: 'Min 8 karakter' } })}
                                                style={{ paddingRight: 40 }}
                                            />
                                            <button type="button" onClick={() => setShowPass(!showPass)}
                                                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer' }}>
                                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                        {errors.password && <span className="form-error">{errors.password.message}</span>}
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-ghost" onClick={closeModal}>Batal</button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Menyimpan...' : modal === 'add' ? 'Tambah Guru' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
