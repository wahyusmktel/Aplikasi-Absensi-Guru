import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    CheckCircle2, Clock, XCircle, AlertCircle, ArrowRight,
    TrendingUp, Calendar, MapPin, Camera
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { absensiService } from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useClock } from '../../hooks/useClock'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

const STATUS_CONFIG = {
    hadir: { label: 'Hadir', color: 'var(--matcha-primary)', bg: 'var(--matcha-frost)', icon: CheckCircle2 },
    terlambat: { label: 'Terlambat', color: '#f97316', bg: '#fff7ed', icon: AlertCircle },
    izin: { label: 'Izin', color: '#3b82f6', bg: '#eff6ff', icon: Clock },
    sakit: { label: 'Sakit', color: '#f59e0b', bg: '#fef3c7', icon: Clock },
    alpha: { label: 'Alpha', color: '#ef4444', bg: '#fef2f2', icon: XCircle },
}

export default function GuruDashboard() {
    const { user } = useAuthStore()
    const { jam, tanggal } = useClock()
    const [hariIni, setHariIni] = useState(null)
    const [rekap, setRekap] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [h, r] = await Promise.all([
                    absensiService.hariIni(),
                    absensiService.rekap({
                        bulan: new Date().getMonth() + 1,
                        tahun: new Date().getFullYear()
                    })
                ])
                setHariIni(h.data?.data)
                setRekap(r.data?.data)
            } catch {
                // Use mock data for demo
                setHariIni(null)
                setRekap({
                    hadir: 18, terlambat: 2, izin: 1, sakit: 0, alpha: 0,
                    total_hari: 21,
                    chart: [
                        { week: 'Mg 1', hadir: 5, terlambat: 0 },
                        { week: 'Mg 2', hadir: 4, terlambat: 1 },
                        { week: 'Mg 3', hadir: 5, terlambat: 0 },
                        { week: 'Mg 4', hadir: 4, terlambat: 1 },
                    ]
                })
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const sudahMasuk = hariIni?.waktu_masuk
    const sudahPulang = hariIni?.waktu_pulang
    const status = hariIni?.status || null
    const StatusIcon = status ? STATUS_CONFIG[status]?.icon || CheckCircle2 : Clock

    const rekapData = rekap || { hadir: 0, terlambat: 0, izin: 0, sakit: 0, alpha: 0, total_hari: 0 }
    const persentaseHadir = rekapData.total_hari > 0
        ? Math.round(((rekapData.hadir + rekapData.terlambat) / rekapData.total_hari) * 100)
        : 0

    return (
        <div className="animate-fade-in">
            {/* Hero Clock */}
            <div className="absensi-hero">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="absensi-clock">{jam}</div>
                        <div className="absensi-date">{tanggal}</div>
                        <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
                            {!sudahMasuk ? (
                                <Link to="/absensi" className="btn btn-lg" style={{
                                    background: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    border: '1.5px solid rgba(255,255,255,0.4)',
                                    backdropFilter: 'blur(8px)',
                                }}>
                                    <Camera size={20} />
                                    Absen Masuk Sekarang
                                    <ArrowRight size={18} />
                                </Link>
                            ) : !sudahPulang ? (
                                <Link to="/absensi" className="btn btn-lg" style={{
                                    background: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    border: '1.5px solid rgba(255,255,255,0.4)',
                                    backdropFilter: 'blur(8px)',
                                }}>
                                    <Clock size={20} />
                                    Absen Pulang
                                    <ArrowRight size={18} />
                                </Link>
                            ) : (
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    background: 'rgba(255,255,255,0.15)',
                                    padding: '12px 20px', borderRadius: 'var(--radius-lg)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                }}>
                                    <CheckCircle2 size={22} color="white" />
                                    <span style={{ color: 'white', fontWeight: 600 }}>Absensi Hari Ini Selesai ✅</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div style={{ opacity: 0.15, fontSize: 100, position: 'relative', zIndex: 1 }}>🌿</div>
                </div>
            </div>

            {/* Status Absensi Hari Ini */}
            <div className="attendance-status-card mb-6">
                <div className={`attendance-check ${sudahMasuk ? 'done' : 'pending'}`}>
                    {sudahMasuk ? '✅' : <Clock size={28} color="var(--gray-400)" />}
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 16, marginBottom: 4 }}>
                        {!sudahMasuk ? 'Belum Absen Masuk' : `Absen Masuk: ${hariIni.waktu_masuk}`}
                    </h3>
                    <p style={{ color: 'var(--gray-500)', fontSize: 13 }}>
                        {!sudahMasuk
                            ? 'Segera lakukan absensi masuk sebelum jam 07:15'
                            : sudahPulang
                                ? `Pulang: ${hariIni.waktu_pulang} — Selesai!`
                                : 'Jangan lupa absen pulang setelah jam kerja selesai'
                        }
                    </p>
                    {status && (
                        <span className={`badge badge-${status}`} style={{ marginTop: 8 }}>
                            <span className="badge-dot" />
                            {STATUS_CONFIG[status]?.label}
                        </span>
                    )}
                </div>
                {!sudahMasuk && (
                    <Link to="/absensi" className="btn btn-primary">
                        <MapPin size={16} />
                        Absen Sekarang
                    </Link>
                )}
            </div>

            {/* Stats Bulan Ini */}
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--matcha-dark)' }}>
                📊 Rekap {format(new Date(), 'MMMM yyyy', { locale: idLocale })}
            </h2>

            <div className="stats-grid mb-6">
                {[
                    { label: 'Hari Hadir', value: rekapData.hadir, icon: '✅', color: 'green' },
                    { label: 'Terlambat', value: rekapData.terlambat, icon: '⏰', color: 'orange' },
                    { label: 'Izin', value: rekapData.izin, icon: '📋', color: 'blue' },
                    { label: 'Alpha', value: rekapData.alpha, icon: '❌', color: 'red' },
                ].map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className={`stat-icon ${s.color}`} style={{ fontSize: 22 }}>{s.icon}</div>
                        <div className="stat-info">
                            <div className="stat-value">{loading ? '—' : s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Chart + Persentase */}
            <div className="grid-2">
                {/* Chart */}
                <div className="card">
                    <h3 style={{ marginBottom: 20, fontWeight: 700, fontSize: 15 }}>
                        <span style={{ color: 'var(--matcha-primary)' }}>📈</span> Kehadiran per Minggu
                    </h3>
                    {rekap?.chart ? (
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={rekap.chart} barGap={4}>
                                <XAxis dataKey="week" tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: 'var(--gray-500)' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', fontSize: 13 }}
                                />
                                <Bar dataKey="hadir" fill="var(--matcha-primary)" radius={[6, 6, 0, 0]} name="Hadir" />
                                <Bar dataKey="terlambat" fill="var(--orange)" radius={[6, 6, 0, 0]} name="Terlambat" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state">
                            <div>📊</div>
                            <p>Data chart belum tersedia</p>
                        </div>
                    )}
                </div>

                {/* Persentase */}
                <div className="card flex flex-col items-center justify-center text-center">
                    <div style={{
                        width: 130, height: 130,
                        borderRadius: '50%',
                        background: `conic-gradient(var(--matcha-primary) 0% ${persentaseHadir}%, var(--gray-200) ${persentaseHadir}% 100%)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        position: 'relative',
                        marginBottom: 16,
                        boxShadow: 'var(--shadow-md)',
                    }}>
                        <div style={{
                            width: 90, height: 90,
                            borderRadius: '50%',
                            background: 'white',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexDirection: 'column',
                        }}>
                            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--matcha-primary)', fontFamily: 'Inter' }}>{persentaseHadir}%</span>
                        </div>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>Tingkat Kehadiran</h3>
                    <p style={{ color: 'var(--gray-500)', fontSize: 13, marginTop: 4 }}>
                        {rekapData.hadir + rekapData.terlambat} dari {rekapData.total_hari} hari kerja
                    </p>
                    <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                            <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--matcha-primary)', display: 'inline-block' }} />
                            <span style={{ color: 'var(--gray-600)' }}>Hadir</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                            <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--gray-200)', display: 'inline-block' }} />
                            <span style={{ color: 'var(--gray-600)' }}>Tidak hadir</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: '24px 0 16px', color: 'var(--matcha-dark)' }}>
                ⚡ Aksi Cepat
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                {[
                    { to: '/absensi', icon: '📍', label: 'Absen Sekarang', desc: 'Masuk / Pulang', color: 'var(--matcha-primary)' },
                    { to: '/riwayat', icon: '📅', label: 'Riwayat Absensi', desc: 'Lihat rekap harian', color: '#3b82f6' },
                    { to: '/izin', icon: '📋', label: 'Ajukan Izin', desc: 'Izin / Sakit / Dinas', color: '#f97316' },
                    { to: '/profil', icon: '👤', label: 'Profil Saya', desc: 'Edit data diri', color: '#7c3aed' },
                ].map((item) => (
                    <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ cursor: 'pointer', padding: '18px 20px' }}>
                            <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                            <h3 style={{ fontSize: 14, fontWeight: 700, color: item.color }}>{item.label}</h3>
                            <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{item.desc}</p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
