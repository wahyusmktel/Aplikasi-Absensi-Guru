import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
    baseURL: '/api',
    timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Handle 401 globally — skip logout for /auth/login itself
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const isLoginEndpoint = err.config?.url?.includes('/auth/login')
        if (err.response?.status === 401 && !isLoginEndpoint) {
            useAuthStore.getState().logout()
        }
        return Promise.reject(err)
    }
)

export default api

// --- Auth ---
export const authService = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    logout: () => api.post('/auth/logout'),
    me: () => api.get('/auth/me'),
}

// --- Absensi ---
export const absensiService = {
    masuk: (formData) => api.post('/absensi/masuk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    pulang: (formData) => api.patch('/absensi/pulang', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    hariIni: () => api.get('/absensi/hari-ini'),
    riwayat: (params) => api.get('/absensi/riwayat', { params }),
    rekap: (params) => api.get('/absensi/rekap', { params }),
}

// --- Izin ---
export const izinService = {
    list: () => api.get('/izin'),
    create: (formData) => api.post('/izin', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
}

// --- Admin ---
export const adminService = {
    statistik: () => api.get('/admin/statistik'),
    absensiHariIni: (params) => api.get('/admin/absensi', { params }),
    laporan: (params) => api.get('/admin/laporan', { params }),
    exportLaporan: (params) => api.get('/admin/laporan/export', { params, responseType: 'blob' }),
    guru: {
        list: () => api.get('/admin/guru'),
        create: (data) => api.post('/admin/guru', data),
        update: (id, data) => api.put(`/admin/guru/${id}`, data),
        delete: (id) => api.delete(`/admin/guru/${id}`),
        resetPassword: (id) => api.post(`/admin/guru/${id}/reset-password`),
    },
    izin: {
        list: () => api.get('/admin/izin'),
        update: (id, data) => api.put(`/admin/izin/${id}`, data),
    },
    pengaturan: {
        get: () => api.get('/admin/pengaturan'),
        update: (data) => api.put('/admin/pengaturan', data),
    },
}
