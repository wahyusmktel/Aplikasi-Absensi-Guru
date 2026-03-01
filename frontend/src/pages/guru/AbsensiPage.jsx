import { useState, useEffect, useRef, useCallback } from 'react'
import Webcam from 'react-webcam'
import { MapContainer, TileLayer, Marker, Circle, Popup } from 'react-leaflet'
import L from 'leaflet'
import { CheckCircle2, MapPin, Camera, RotateCcw, CheckCheck, AlertTriangle, Loader2, ChevronRight, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGeolocation, hitungJarak } from '../../hooks/useGeolocation'
import { absensiService } from '../../services/api'
import { useClock } from '../../hooks/useClock'

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom icons
const sekolahIcon = L.divIcon({
    html: `<div style="background: #3d7a25; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">🏫</div>`,
    className: '', iconAnchor: [16, 16],
})

const guruIcon = L.divIcon({
    html: `<div style="background: #ef4444; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">📍</div>`,
    className: '', iconAnchor: [16, 16],
})

// === Mock school config (normally from API) ===
const SEKOLAH = {
    nama: 'SMP Negeri 1 Example',
    lat: -6.2088,
    lng: 106.8456,
    radius: 150, // meter
}

const STEPS = ['Lokasi', 'Foto', 'Konfirmasi']

export default function AbsensiPage() {
    const [step, setStep] = useState(0) // 0=lokasi, 1=foto, 2=konfirmasi
    const [foto, setFoto] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const [hariIni, setHariIni] = useState(null)
    const [tipeAbsen, setTipeAbsen] = useState('masuk') // 'masuk' | 'pulang'
    const { location, error: locError, loading: locLoading, getLocation } = useGeolocation()
    const { jam, tanggal } = useClock()
    const webcamRef = useRef(null)

    const jarak = location ? hitungJarak(location.lat, location.lng, SEKOLAH.lat, SEKOLAH.lng) : null
    const dalamRadius = jarak !== null && jarak <= SEKOLAH.radius

    useEffect(() => {
        absensiService.hariIni()
            .then(res => {
                const data = res.data?.data
                setHariIni(data)
                setTipeAbsen(data?.waktu_masuk ? 'pulang' : 'masuk')
            })
            .catch(() => setTipeAbsen('masuk'))
    }, [])

    const handleAmbilLokasi = async () => {
        try {
            await getLocation()
            toast.success('Lokasi berhasil dideteksi!')
        } catch (err) {
            toast.error(err.message)
        }
    }

    const handleCaptureFoto = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot()
        if (imageSrc) {
            setFoto(imageSrc)
            toast.success('Foto berhasil diambil!')
        } else {
            toast.error('Gagal mengambil foto, izinkan akses kamera')
        }
    }, [])

    const handleSubmit = async () => {
        if (!location || !foto) return
        setSubmitting(true)
        try {
            const blob = await (await fetch(foto)).blob()
            const formData = new FormData()
            formData.append('foto', blob, 'selfie.jpg')
            formData.append('lat', location.lat)
            formData.append('lng', location.lng)
            formData.append('jarak', jarak)

            if (tipeAbsen === 'masuk') {
                await absensiService.masuk(formData)
                toast.success('🎉 Absensi masuk berhasil dicatat!')
            } else {
                await absensiService.pulang(formData)
                toast.success('✅ Absensi pulang berhasil dicatat!')
            }
            // Refresh
            const res = await absensiService.hariIni()
            setHariIni(res.data?.data)
            setStep(0); setFoto(null)
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan absensi')
        } finally {
            setSubmitting(false)
        }
    }

    // Sudah lengkap absensi hari ini
    if (hariIni?.waktu_masuk && hariIni?.waktu_pulang) {
        return (
            <div className="animate-fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
                <div className="card text-center" style={{ padding: 48 }}>
                    <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
                    <h2 style={{ fontSize: 22, marginBottom: 8, color: 'var(--matcha-dark)' }}>Absensi Hari Ini Selesai!</h2>
                    <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>Terima kasih, absensi Anda sudah lengkap untuk hari ini.</p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 4 }}>Masuk</div>
                            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-primary)', fontFamily: 'Inter' }}>{hariIni.waktu_masuk}</div>
                        </div>
                        <div style={{ width: 1, background: 'var(--gray-200)' }} />
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 4 }}>Pulang</div>
                            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-primary)', fontFamily: 'Inter' }}>{hariIni.waktu_pulang}</div>
                        </div>
                    </div>
                    <span className={`badge badge-${hariIni.status}`} style={{ marginTop: 20, fontSize: 13, padding: '6px 16px' }}>
                        <span className="badge-dot" />
                        {hariIni.status?.charAt(0).toUpperCase() + hariIni.status?.slice(1)}
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--matcha-dark)' }}>
                    {tipeAbsen === 'masuk' ? '🌅 Absensi Masuk' : '🌇 Absensi Pulang'}
                </h1>
                <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>
                    {tipeAbsen === 'masuk'
                        ? 'Verifikasi lokasi dan foto untuk absensi masuk'
                        : 'Absen masuk: ' + hariIni?.waktu_masuk + ' — Sekarang absen pulang'
                    }
                </p>
            </div>

            {/* Step Indicator */}
            <div className="step-indicator">
                {STEPS.map((label, i) => (
                    <div key={label} className={`step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                        <div className="step-num">
                            {i < step ? <CheckCircle2 size={16} /> : i + 1}
                        </div>
                        <div className="step-label">{label}</div>
                    </div>
                ))}
            </div>

            {/* === STEP 0: LOKASI === */}
            {step === 0 && (
                <div className="card animate-fade-in">
                    <h2 style={{ marginBottom: 20, fontWeight: 700 }}>
                        <MapPin size={18} style={{ display: 'inline', marginRight: 8, color: 'var(--matcha-primary)' }} />
                        Verifikasi Lokasi
                    </h2>

                    {/* Map */}
                    {location && (
                        <div className="map-container mb-4" style={{ height: 260, marginBottom: 16 }}>
                            <MapContainer
                                center={[location.lat, location.lng]}
                                zoom={17}
                                style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-xl)' }}
                            >
                                <TileLayer
                                    attribution='&copy; OpenStreetMap'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                {/* Radius lingkaran sekolah */}
                                <Circle
                                    center={[SEKOLAH.lat, SEKOLAH.lng]}
                                    radius={SEKOLAH.radius}
                                    color={dalamRadius ? '#3d7a25' : '#ef4444'}
                                    fillColor={dalamRadius ? '#3d7a25' : '#ef4444'}
                                    fillOpacity={0.08}
                                    weight={2}
                                />
                                {/* Marker sekolah */}
                                <Marker position={[SEKOLAH.lat, SEKOLAH.lng]} icon={sekolahIcon}>
                                    <Popup>{SEKOLAH.nama}</Popup>
                                </Marker>
                                {/* Marker user */}
                                <Marker position={[location.lat, location.lng]} icon={guruIcon}>
                                    <Popup>Posisi Anda (akurasi ±{location.accuracy}m)</Popup>
                                </Marker>
                            </MapContainer>
                        </div>
                    )}

                    {/* Location Status */}
                    {location ? (
                        <div className="location-card">
                            <div className={`location-status-icon ${dalamRadius ? 'ok' : 'warning'}`}>
                                {dalamRadius ? '✅' : '⚠️'}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: 15, fontWeight: 700, color: dalamRadius ? 'var(--matcha-dark)' : '#c2410c' }}>
                                    {dalamRadius ? 'Anda berada dalam area sekolah' : 'Di luar area sekolah!'}
                                </h3>
                                <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>
                                    Jarak ke sekolah: <strong>{jarak}m</strong> (Batas: {SEKOLAH.radius}m)
                                </p>
                                <p style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>
                                    Akurasi GPS: ±{location.accuracy}m
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            padding: '24px',
                            textAlign: 'center',
                            background: 'var(--matcha-frost)',
                            borderRadius: 'var(--radius-xl)',
                            border: '1px dashed var(--matcha-pale)',
                        }}>
                            <MapPin size={36} color="var(--matcha-light)" style={{ marginBottom: 12 }} />
                            <p style={{ color: 'var(--gray-600)', fontSize: 14 }}>Klik tombol di bawah untuk mendeteksi lokasi Anda</p>
                        </div>
                    )}

                    {locError && (
                        <div style={{ display: 'flex', gap: 10, padding: 14, background: '#fef2f2', borderRadius: 'var(--radius-md)', marginTop: 12, border: '1px solid #fecaca' }}>
                            <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
                            <p style={{ fontSize: 13, color: '#991b1b' }}>{locError}</p>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                        <button
                            className="btn btn-secondary"
                            onClick={handleAmbilLokasi}
                            disabled={locLoading}
                        >
                            {locLoading ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
                            {locLoading ? 'Mendeteksi...' : location ? 'Refresh Lokasi' : 'Deteksi Lokasi'}
                        </button>
                        {location && dalamRadius && (
                            <button className="btn btn-primary" onClick={() => setStep(1)}>
                                Lanjut <ChevronRight size={16} />
                            </button>
                        )}
                        {location && !dalamRadius && (
                            <div style={{ fontSize: 13, color: '#c2410c', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <AlertTriangle size={14} />
                                Tidak dapat absen di luar area sekolah
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* === STEP 1: FOTO === */}
            {step === 1 && (
                <div className="card animate-fade-in">
                    <h2 style={{ marginBottom: 20, fontWeight: 700 }}>
                        <Camera size={18} style={{ display: 'inline', marginRight: 8, color: 'var(--matcha-primary)' }} />
                        Foto Selfie
                    </h2>

                    {!foto ? (
                        <>
                            <div className="camera-container">
                                <Webcam
                                    ref={webcamRef}
                                    audio={false}
                                    screenshotFormat="image/jpeg"
                                    screenshotQuality={0.85}
                                    videoConstraints={{ facingMode: 'user', width: 640, height: 480 }}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div className="camera-overlay">
                                    <div className="camera-frame" />
                                </div>
                                {/* Time overlay */}
                                <div style={{
                                    position: 'absolute', top: 12, left: 12,
                                    background: 'rgba(0,0,0,0.5)', color: 'white',
                                    padding: '4px 10px', borderRadius: 'var(--radius-full)',
                                    fontSize: 12, backdropFilter: 'blur(4px)',
                                    display: 'flex', alignItems: 'center', gap: 6,
                                }}>
                                    <Clock size={12} /> {jam}
                                </div>
                            </div>
                            <p style={{ textAlign: 'center', color: 'var(--gray-500)', fontSize: 13, margin: '12px 0 20px' }}>
                                📸 Pastikan wajah terlihat jelas & pencahayaan cukup
                            </p>
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                                <button className="btn btn-ghost" onClick={() => setStep(0)}>← Kembali</button>
                                <button className="btn btn-primary btn-lg" onClick={handleCaptureFoto}>
                                    <Camera size={20} /> Ambil Foto
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="photo-preview">
                                <img src={foto} alt="Foto selfie" />
                                <div className="photo-preview-overlay">
                                    <button
                                        className="btn btn-ghost btn-sm"
                                        onClick={() => setFoto(null)}
                                        style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
                                    >
                                        <RotateCcw size={14} /> Ambil Ulang
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'center' }}>
                                <button className="btn btn-ghost" onClick={() => setFoto(null)}>
                                    <RotateCcw size={16} /> Retake
                                </button>
                                <button className="btn btn-primary" onClick={() => setStep(2)}>
                                    Gunakan Foto Ini <ChevronRight size={16} />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* === STEP 2: KONFIRMASI === */}
            {step === 2 && (
                <div className="card animate-fade-in">
                    <h2 style={{ marginBottom: 24, fontWeight: 700 }}>
                        <CheckCheck size={18} style={{ display: 'inline', marginRight: 8, color: 'var(--matcha-primary)' }} />
                        Konfirmasi Absensi
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                        {/* Foto */}
                        <div>
                            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Foto Selfie</p>
                            <img src={foto} alt="selfie" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--radius-lg)', border: '2px solid var(--matcha-pale)' }} />
                        </div>
                        {/* Info */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Waktu</p>
                                <p style={{ fontWeight: 700, fontSize: 20, color: 'var(--matcha-dark)', fontFamily: 'Inter' }}>{jam}</p>
                                <p style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>{tanggal}</p>
                            </div>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lokasi</p>
                                <p style={{ fontSize: 13, color: 'var(--gray-700)', fontWeight: 600 }}>
                                    <span style={{ color: 'var(--matcha-primary)' }}>✅ Dalam area sekolah</span>
                                </p>
                                <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>Jarak {jarak}m dari {SEKOLAH.nama}</p>
                            </div>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Koordinat</p>
                                <p style={{ fontSize: 11, color: 'var(--gray-400)', fontFamily: 'monospace' }}>
                                    {location?.lat?.toFixed(6)}, {location?.lng?.toFixed(6)}
                                </p>
                            </div>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tipe Absensi</p>
                                <span className={`badge ${tipeAbsen === 'masuk' ? 'badge-hadir' : 'badge-izin'}`} style={{ fontSize: 13, padding: '5px 14px' }}>
                                    {tipeAbsen === 'masuk' ? '🌅 Absen Masuk' : '🌇 Absen Pulang'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div style={{ padding: '14px 16px', background: 'var(--matcha-frost)', borderRadius: 'var(--radius-md)', marginBottom: 20, border: '1px solid var(--matcha-pale)' }}>
                        <p style={{ fontSize: 13, color: 'var(--matcha-dark)' }}>
                            ⚠️ Pastikan data di atas benar sebelum konfirmasi. Absensi yang sudah dikonfirmasi tidak bisa diubah sendiri.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost" onClick={() => setStep(1)} disabled={submitting}>
                            ← Kembali
                        </button>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <><Loader2 size={18} className="animate-spin" /> Menyimpan...</>
                            ) : (
                                <><CheckCircle2 size={18} /> Konfirmasi Absensi</>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
