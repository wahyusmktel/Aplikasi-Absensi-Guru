const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware')
const db = require('../config/db')

router.use(authMiddleware, adminMiddleware)

// GET /admin/statistik
router.get('/statistik', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0]
        const [[totalGuru]] = await db.query('SELECT COUNT(*) as total FROM users WHERE role = "guru" AND is_active = 1')
        const [statusHariIni] = await db.query('SELECT status, COUNT(*) as jumlah FROM absensi WHERE tanggal = ? GROUP BY status', [today])
        const result = { total_guru: totalGuru.total, hadir_hari_ini: 0, terlambat_hari_ini: 0, izin_hari_ini: 0, alpha_hari_ini: 0 }
        statusHariIni.forEach(s => {
            if (s.status === 'hadir') result.hadir_hari_ini = s.jumlah
            else if (s.status === 'terlambat') result.terlambat_hari_ini = s.jumlah
            else if (s.status === 'izin' || s.status === 'sakit') result.izin_hari_ini += s.jumlah
        })
        result.alpha_hari_ini = result.total_guru - result.hadir_hari_ini - result.terlambat_hari_ini - result.izin_hari_ini
        result.persentase_hadir = result.total_guru > 0 ? Math.round(((result.hadir_hari_ini + result.terlambat_hari_ini) / result.total_guru) * 100) : 0
        res.json({ success: true, data: result })
    } catch (err) { res.status(500).json({ success: false, message: 'Server error' }) }
})

// GET /admin/absensi - semua absensi hari ini / filter
router.get('/absensi', async (req, res) => {
    const { tanggal = new Date().toISOString().split('T')[0] } = req.query
    try {
        const [rows] = await db.query(
            `SELECT a.*, u.nama, u.nip, u.jabatan, u.mata_pelajaran FROM absensi a JOIN users u ON u.id = a.user_id WHERE a.tanggal = ? ORDER BY a.waktu_masuk ASC`,
            [tanggal]
        )
        res.json({ success: true, data: rows })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// GET /admin/laporan
router.get('/laporan', async (req, res) => {
    const { bulan = new Date().getMonth() + 1, tahun = new Date().getFullYear() } = req.query
    try {
        const [rows] = await db.query(
            `SELECT u.id, u.nama, u.jabatan, u.nip,
        SUM(CASE WHEN a.status='hadir' THEN 1 ELSE 0 END) as hadir,
        SUM(CASE WHEN a.status='terlambat' THEN 1 ELSE 0 END) as terlambat,
        SUM(CASE WHEN a.status='izin' THEN 1 ELSE 0 END) as izin,
        SUM(CASE WHEN a.status='sakit' THEN 1 ELSE 0 END) as sakit,
        SUM(CASE WHEN a.status='alpha' THEN 1 ELSE 0 END) as alpha,
        COUNT(a.id) as total
       FROM users u LEFT JOIN absensi a ON a.user_id = u.id AND MONTH(a.tanggal) = ? AND YEAR(a.tanggal) = ?
       WHERE u.role = 'guru' GROUP BY u.id ORDER BY u.nama`,
            [bulan, tahun]
        )
        res.json({ success: true, data: rows })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// ===== DATA GURU =====
// GET /admin/guru
router.get('/guru', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, nama, email, nip, jabatan, mata_pelajaran, no_telepon, is_active, created_at FROM users WHERE role = "guru" ORDER BY nama')
        res.json({ success: true, data: rows })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// POST /admin/guru
router.post('/guru', async (req, res) => {
    const { nama, email, nip, jabatan, mata_pelajaran, no_telepon, password } = req.body
    if (!nama || !email || !password) return res.status(400).json({ success: false, message: 'Nama, email, password wajib' })
    try {
        const hashed = await bcrypt.hash(password, 10)
        const [result] = await db.query(
            'INSERT INTO users (nama, email, nip, jabatan, mata_pelajaran, no_telepon, password, role) VALUES (?, ?, ?, ?, ?, ?, ?, "guru")',
            [nama, email, nip, jabatan, mata_pelajaran, no_telepon, hashed]
        )
        res.status(201).json({ success: true, message: 'Guru berhasil ditambahkan', data: { id: result.insertId } })
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Email sudah terdaftar' })
        res.status(500).json({ success: false, message: 'Server error' })
    }
})

// PUT /admin/guru/:id
router.put('/guru/:id', async (req, res) => {
    const { nama, email, nip, jabatan, mata_pelajaran, no_telepon, is_active } = req.body
    try {
        await db.query('UPDATE users SET nama=?, email=?, nip=?, jabatan=?, mata_pelajaran=?, no_telepon=?, is_active=? WHERE id=? AND role="guru"',
            [nama, email, nip, jabatan, mata_pelajaran, no_telepon, is_active !== undefined ? is_active : 1, req.params.id])
        res.json({ success: true, message: 'Data guru diperbarui' })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// DELETE /admin/guru/:id
router.delete('/guru/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id = ? AND role = "guru"', [req.params.id])
        res.json({ success: true, message: 'Guru berhasil dihapus' })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// ===== IZIN =====
// GET /admin/izin
router.get('/izin', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT i.*, u.nama, u.jabatan FROM izin i JOIN users u ON u.id = i.user_id ORDER BY i.created_at DESC`
        )
        res.json({ success: true, data: rows })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// PUT /admin/izin/:id
router.put('/izin/:id', async (req, res) => {
    const { status, catatan_admin } = req.body
    try {
        await db.query('UPDATE izin SET status=?, catatan_admin=?, admin_id=? WHERE id=?', [status, catatan_admin, req.user.id, req.params.id])
        // Update absensi jika disetujui
        if (status === 'disetujui') {
            const [[izin]] = await db.query('SELECT * FROM izin WHERE id = ?', [req.params.id])
            if (izin) {
                await db.query('UPDATE absensi SET status=?, keterangan=? WHERE user_id=? AND tanggal BETWEEN ? AND ?',
                    [izin.jenis, izin.alasan, izin.user_id, izin.tanggal_mulai, izin.tanggal_selesai])
            }
        }
        res.json({ success: true, message: `Izin berhasil ${status}` })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

// ===== PENGATURAN =====
router.get('/pengaturan', async (req, res) => {
    try {
        const [[user]] = await db.query('SELECT sekolah_id FROM users WHERE id = ?', [req.user.id])
        if (!user?.sekolah_id) return res.json({ success: true, data: null })
        const [[sekolah]] = await db.query('SELECT * FROM sekolah WHERE id = ?', [user.sekolah_id])
        res.json({ success: true, data: sekolah })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

router.put('/pengaturan', async (req, res) => {
    const { nama_sekolah, alamat, lat, lng, radius_meter } = req.body
    try {
        const [[user]] = await db.query('SELECT sekolah_id FROM users WHERE id = ?', [req.user.id])
        if (user?.sekolah_id) {
            await db.query('UPDATE sekolah SET nama=?, alamat=?, lat=?, lng=?, radius_meter=? WHERE id=?',
                [nama_sekolah, alamat, lat, lng, radius_meter, user.sekolah_id])
        }
        res.json({ success: true, message: 'Pengaturan disimpan' })
    } catch { res.status(500).json({ success: false, message: 'Server error' }) }
})

module.exports = router
