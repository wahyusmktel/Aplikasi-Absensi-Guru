const express = require('express')
const router = express.Router()
const { authMiddleware } = require('../middleware/authMiddleware')
const db = require('../config/db')

router.use(authMiddleware)

// GET - list izin user
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM izin WHERE user_id = ? ORDER BY created_at DESC', [req.user.id])
        res.json({ success: true, data: rows })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// POST - create izin
router.post('/', async (req, res) => {
    const { jenis, tanggal_mulai, tanggal_selesai, alasan } = req.body
    if (!jenis || !tanggal_mulai || !tanggal_selesai || !alasan)
        return res.status(400).json({ success: false, message: 'Data tidak lengkap' })
    try {
        const [result] = await db.query(
            'INSERT INTO izin (user_id, jenis, tanggal_mulai, tanggal_selesai, alasan) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, jenis, tanggal_mulai, tanggal_selesai, alasan]
        )
        res.status(201).json({ success: true, message: 'Pengajuan izin berhasil dikirim', data: { id: result.insertId } })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

module.exports = router
