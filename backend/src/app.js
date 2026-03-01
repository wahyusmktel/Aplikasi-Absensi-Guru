const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const path = require('path')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const absensiRoutes = require('./routes/absensi')
const izinRoutes = require('./routes/izin')
const adminRoutes = require('./routes/admin')

const app = express()
const PORT = process.env.PORT || 3001

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Static files (foto absensi)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/absensi', absensiRoutes)
app.use('/api/izin', izinRoutes)
app.use('/api/admin', adminRoutes)

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'AbsensiGuru API' })
})

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' })
})

app.listen(PORT, () => {
    console.log(`🍃 AbsensiGuru API berjalan di http://localhost:${PORT}`)
})

module.exports = app
