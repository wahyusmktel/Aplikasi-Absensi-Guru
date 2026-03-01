import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Leaf, LogIn, Lock, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { authService } from '../../services/api'
import { useAuthStore } from '../../store/authStore'

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const { setAuth } = useAuthStore()
    const navigate = useNavigate()

    const { register, handleSubmit, formState: { errors } } = useForm()

    const onSubmit = async (data) => {
        setLoading(true)
        try {
            const res = await authService.login(data.email, data.password)
            // Backend returns: { success: true, data: { user, token } }
            const { user, token } = res.data.data
            setAuth(user, token)
            toast.success(`Selamat datang, ${user.nama.split(' ')[0]}! 👋`)
            navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
        } catch (err) {
            const msg = err.response?.data?.message || 'Email atau password salah'
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="login-page">
            {/* Decorative circles */}
            <div className="login-bg-decoration" style={{ width: 600, height: 600, top: -200, right: -200 }} />
            <div className="login-bg-decoration" style={{ width: 400, height: 400, bottom: -150, left: -100 }} />
            <div className="login-bg-decoration" style={{ width: 200, height: 200, top: '40%', left: '20%', opacity: 0.5 }} />

            <div className="login-card animate-slide-up">
                {/* Logo */}
                <div className="login-logo">
                    <div className="login-logo-icon">
                        <Leaf size={30} color="white" />
                    </div>
                    <h1>AbsensiGuru</h1>
                    <span>Sistem Presensi Digital Sekolah</span>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Email */}
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                            <input
                                id="email"
                                type="email"
                                placeholder="email@sekolah.sch.id"
                                className={`form-input ${errors.email ? 'error' : ''}`}
                                style={{ paddingLeft: 40 }}
                                {...register('email', {
                                    required: 'Email wajib diisi',
                                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid' }
                                })}
                            />
                        </div>
                        {errors.email && <span className="form-error">{errors.email.message}</span>}
                    </div>

                    {/* Password */}
                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Masukkan password"
                                className={`form-input ${errors.password ? 'error' : ''}`}
                                style={{ paddingLeft: 40, paddingRight: 44 }}
                                {...register('password', { required: 'Password wajib diisi' })}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer' }}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && <span className="form-error">{errors.password.message}</span>}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="btn btn-primary w-full btn-lg"
                        style={{ marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2.5px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%' }} />
                                Memproses...
                            </>
                        ) : (
                            <>
                                <LogIn size={18} />
                                Masuk
                            </>
                        )}
                    </button>
                </form>

                {/* Demo Info */}
                <div style={{
                    marginTop: 24,
                    padding: '14px 16px',
                    background: 'var(--matcha-frost)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--matcha-pale)',
                    fontSize: 12,
                    color: 'var(--gray-600)',
                    lineHeight: 1.7
                }}>
                    <strong style={{ color: 'var(--matcha-primary)', display: 'block', marginBottom: 4 }}>🍃 Demo Login</strong>
                    <div><strong>Admin:</strong> admin@sekolah.sch.id / admin123</div>
                    <div><strong>Guru:</strong> guru@sekolah.sch.id / guru123</div>
                </div>

                <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--gray-400)', marginTop: 20 }}>
                    &copy; {new Date().getFullYear()} AbsensiGuru — Sistem Presensi Digital
                </p>
            </div>
        </div>
    )
}
