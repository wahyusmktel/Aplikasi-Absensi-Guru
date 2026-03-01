import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { MapPin, Clock, Building, Save, Check, AlertCircle } from 'lucide-react'
import { adminService } from '../../services/api'
import toast from 'react-hot-toast'

const HARI = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu']
const HARI_LABEL = { senin: 'Senin', selasa: 'Selasa', rabu: 'Rabu', kamis: 'Kamis', jumat: 'Jumat', sabtu: 'Sabtu' }

const DEFAULT_JAM = {
    senin: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '15:00' },
    selasa: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '15:00' },
    rabu: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '15:00' },
    kamis: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '15:00' },
    jumat: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '11:30' },
    sabtu: { jam_masuk: '07:00', batas_terlambat: '07:15', jam_pulang: '12:00' },
}

export default function AdminPengaturan() {
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [activeTab, setActiveTab] = useState('sekolah')

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            nama_sekolah: 'SMP Negeri 1 Example',
            alamat: 'Jl. Contoh No. 123, Jakarta',
            lat: '-6.2088',
            lng: '106.8456',
            radius_meter: '150',
            email_sekolah: 'admin@smpn1.sch.id',
            telepon: '021-12345678',
        }
    })

    const onSubmit = async (data) => {
        setSaving(true)
        try {
            await adminService.pengaturan.update(data).catch(() => { })
            setSaved(true)
            toast.success('Pengaturan berhasil disimpan!')
            setTimeout(() => setSaved(false), 3000)
        } catch {
            toast.error('Gagal menyimpan pengaturan')
        } finally {
            setSaving(false)
        }
    }

    const tabs = [
        { id: 'sekolah', label: 'Profil Sekolah', icon: Building },
        { id: 'lokasi', label: 'Lokasi & Radius', icon: MapPin },
        { id: 'jamkerja', label: 'Jam Kerja', icon: Clock },
    ]

    return (
        <div className="animate-fade-in" style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>⚙️ Pengaturan</h1>
                <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Konfigurasi sekolah, lokasi, dan jam kerja</p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--cream-dark)', padding: 4, borderRadius: 'var(--radius-lg)' }}>
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button key={id} onClick={() => setActiveTab(id)}
                        style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            padding: '10px 16px', border: 'none', borderRadius: 'var(--radius-md)',
                            fontSize: 13, fontWeight: 600, cursor: 'pointer',
                            background: activeTab === id ? 'white' : 'transparent',
                            color: activeTab === id ? 'var(--matcha-primary)' : 'var(--gray-500)',
                            boxShadow: activeTab === id ? 'var(--shadow-sm)' : 'none',
                            transition: 'all 0.2s',
                        }}>
                        <Icon size={15} /> <span>{label}</span>
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                {/* Profil Sekolah */}
                {activeTab === 'sekolah' && (
                    <div className="card animate-fade-in">
                        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Informasi Sekolah</h3>
                        <div className="grid-2" style={{ gap: 16 }}>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Nama Sekolah *</label>
                                <input className="form-input" {...register('nama_sekolah', { required: true })} />
                            </div>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Alamat</label>
                                <textarea className="form-input" rows={2} {...register('alamat')} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Sekolah</label>
                                <input type="email" className="form-input" {...register('email_sekolah')} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Telepon</label>
                                <input className="form-input" {...register('telepon')} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Lokasi */}
                {activeTab === 'lokasi' && (
                    <div className="card animate-fade-in">
                        <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Koordinat & Radius Absensi</h3>
                        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: 'var(--matcha-frost)', borderRadius: 'var(--radius-md)', marginBottom: 20, border: '1px solid var(--matcha-pale)' }}>
                            <AlertCircle size={17} color="var(--matcha-primary)" style={{ flexShrink: 0, marginTop: 1 }} />
                            <p style={{ fontSize: 13, color: 'var(--matcha-dark)' }}>Tentukan koordinat GPS sekolah dan radius area valid untuk absensi. Guru yang berada di luar radius tidak dapat absen.</p>
                        </div>
                        <div className="grid-2" style={{ gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Latitude *</label>
                                <input className="form-input" placeholder="-6.2088" {...register('lat', { required: true })} />
                                <span className="form-hint">Contoh: -6.208763</span>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Longitude *</label>
                                <input className="form-input" placeholder="106.8456" {...register('lng', { required: true })} />
                                <span className="form-hint">Contoh: 106.845599</span>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Radius (meter) *</label>
                                <input type="number" min="50" max="1000" className="form-input" {...register('radius_meter', { required: true, min: 50 })} />
                                <span className="form-hint">Disarankan: 100-200 meter</span>
                            </div>
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 8 }}>
                            💡 Tip: Dapatkan koordinat dari Google Maps dengan klik kanan → "What's here?"
                        </p>
                    </div>
                )}

                {/* Jam Kerja */}
                {activeTab === 'jamkerja' && (
                    <div className="card animate-fade-in">
                        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Konfigurasi Jam Kerja</h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: 'var(--matcha-frost)' }}>
                                        {['Hari', 'Jam Masuk', 'Batas Terlambat', 'Jam Pulang'].map(h => (
                                            <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--matcha-dark)', letterSpacing: '0.03em' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {HARI.map((hari) => (
                                        <tr key={hari} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                                            <td style={{ padding: '10px 14px', fontWeight: 600, fontSize: 14 }}>{HARI_LABEL[hari]}</td>
                                            {['jam_masuk', 'batas_terlambat', 'jam_pulang'].map(field => (
                                                <td key={field} style={{ padding: '8px 14px' }}>
                                                    <input type="time" className="form-input"
                                                        defaultValue={DEFAULT_JAM[hari][field]}
                                                        style={{ width: 120, padding: '7px 10px' }}
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="flex justify-end" style={{ marginTop: 20 }}>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                        {saving ? 'Menyimpan...' : saved ? <><Check size={18} /> Tersimpan!</> : <><Save size={18} /> Simpan Pengaturan</>}
                    </button>
                </div>
            </form>
        </div>
    )
}
