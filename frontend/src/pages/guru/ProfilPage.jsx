import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { User, Lock, Camera, Save, Check } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function ProfilPage() {
    const { user, updateUser } = useAuthStore()
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            nama: user?.nama || '',
            email: user?.email || '',
            nip: user?.nip || '',
            jabatan: user?.jabatan || '',
            mata_pelajaran: user?.mata_pelajaran || '',
            no_telepon: user?.no_telepon || '',
        }
    })

    const initials = user?.nama?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'G'

    const onSubmit = async (data) => {
        setSaving(true)
        try {
            await new Promise(r => setTimeout(r, 800)) // simulate API
            updateUser(data)
            setSaved(true)
            toast.success('Profil berhasil diperbarui!')
            setTimeout(() => setSaved(false), 3000)
        } catch {
            toast.error('Gagal memperbarui profil')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="animate-fade-in" style={{ maxWidth: 720 }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>👤 Profil Saya</h1>
                <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Kelola informasi akun dan data diri Anda</p>
            </div>

            {/* Profile Photo Card */}
            <div className="card flex items-center gap-6 mb-6">
                <div style={{ position: 'relative' }}>
                    <div style={{
                        width: 80, height: 80,
                        borderRadius: '50%',
                        background: 'var(--gradient-matcha-soft)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 28, fontWeight: 800, color: 'white',
                        border: '3px solid var(--matcha-pale)',
                        boxShadow: 'var(--shadow-md)',
                    }}>{initials}</div>
                    <label style={{
                        position: 'absolute', bottom: 0, right: 0,
                        width: 26, height: 26,
                        background: 'var(--matcha-primary)', color: 'white',
                        borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', border: '2px solid white',
                    }}>
                        <Camera size={13} />
                        <input type="file" accept="image/*" style={{ display: 'none' }} />
                    </label>
                </div>
                <div>
                    <h2 style={{ fontWeight: 700, fontSize: 18 }}>{user?.nama}</h2>
                    <p style={{ color: 'var(--gray-500)', fontSize: 13, marginTop: 2 }}>{user?.email}</p>
                    <span className="badge badge-hadir" style={{ marginTop: 8, fontSize: 11 }}>
                        <span className="badge-dot" />
                        {user?.role === 'admin' ? 'Administrator' : 'Guru'}
                    </span>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="card mb-4">
                    <div className="flex items-center gap-3 mb-20px" style={{ marginBottom: 20 }}>
                        <div style={{ width: 36, height: 36, background: 'var(--matcha-frost)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={18} color="var(--matcha-primary)" />
                        </div>
                        <h3 style={{ fontWeight: 700 }}>Informasi Pribadi</h3>
                    </div>

                    <div className="grid-2" style={{ gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Nama Lengkap</label>
                            <input className="form-input" {...register('nama', { required: 'Nama wajib diisi' })} />
                            {errors.nama && <span className="form-error">{errors.nama.message}</span>}
                        </div>
                        <div className="form-group">
                            <label className="form-label">NIP</label>
                            <input className="form-input" placeholder="19XXXXXXXXXXXXXXXX" {...register('nip')} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-input" {...register('email', { required: 'Email wajib diisi' })} />
                            {errors.email && <span className="form-error">{errors.email.message}</span>}
                        </div>
                        <div className="form-group">
                            <label className="form-label">No. Telepon</label>
                            <input className="form-input" placeholder="08xxxxxxxxx" {...register('no_telepon')} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Jabatan</label>
                            <input className="form-input" placeholder="Wali Kelas, Guru Mapel, dll" {...register('jabatan')} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Mata Pelajaran</label>
                            <input className="form-input" placeholder="Matematika, Bahasa Indonesia, dll" {...register('mata_pelajaran')} />
                        </div>
                    </div>
                </div>

                {/* Change Password */}
                <div className="card mb-6">
                    <div className="flex items-center gap-3" style={{ marginBottom: 20 }}>
                        <div style={{ width: 36, height: 36, background: 'var(--matcha-frost)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Lock size={18} color="var(--matcha-primary)" />
                        </div>
                        <div>
                            <h3 style={{ fontWeight: 700 }}>Ubah Password</h3>
                            <p style={{ fontSize: 12, color: 'var(--gray-500)' }}>Kosongkan jika tidak ingin mengubah password</p>
                        </div>
                    </div>
                    <div className="grid-2" style={{ gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Password Baru</label>
                            <input type="password" className="form-input" placeholder="Min. 8 karakter" {...register('password_baru')} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Konfirmasi Password</label>
                            <input type="password" className="form-input" placeholder="Ulangi password baru" {...register('konfirmasi_password')} />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                        {saving ? 'Menyimpan...' : saved ? <><Check size={18} /> Tersimpan!</> : <><Save size={18} /> Simpan Perubahan</>}
                    </button>
                </div>
            </form>
        </div>
    )
}
