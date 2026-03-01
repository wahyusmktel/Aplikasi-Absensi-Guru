const db = require('../config/db')
const path = require('path')
const fs = require('fs')

// Haversine formula server-side
function hitungJarak(lat1, lon1, lat2, lon2) {
    const R = 6371000
    const toRad = d => d * (Math.PI / 180)
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

// GET /api/absensi/hari-ini
const hariIni = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0]
        const [rows] = await db.query(
            'SELECT * FROM absensi WHERE user_id = ? AND tanggal = ?',
            [req.user.id, today]
        )
        res.json({ success: true, data: rows[0] || null })
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// POST /api/absensi/masuk
const masuk = async (req, res) => {
    const { lat, lng, jarak: jarakClient } = req.body
    const foto = req.file?.filename

    if (!lat || !lng || !foto) {
        if (foto) fs.unlinkSync(path.join(__dirname, '../../uploads/photos', foto))
        return res.status(400).json({ success: false, message: 'Data tidak lengkap (lokasi dan foto wajib)' })
    }

    try {
        const today = new Date().toISOString().split('T')[0]
        const now = new Date()

        // Cek sudah absen hari ini
        const [exist] = await db.query('SELECT id FROM absensi WHERE user_id = ? AND tanggal = ?', [req.user.id, today])
        if (exist.length > 0) {
            return res.status(400).json({ success: false, message: 'Anda sudah absen masuk hari ini' })
        }

        // Ambil data sekolah untuk validasi radius server-side
        const [sekolah] = await db.query('SELECT lat, lng, radius_meter FROM sekolah s JOIN users u ON u.sekolah_id = s.id WHERE u.id = ?', [req.user.id])
        let status = 'hadir'
        let jarak = parseInt(jarakClient)

        if (sekolah.length > 0) {
            const s = sekolah[0]
            jarak = hitungJarak(parseFloat(lat), parseFloat(lng), parseFloat(s.lat), parseFloat(s.lng))
            if (jarak > s.radius_meter) {
                if (foto) fs.unlinkSync(path.join(__dirname, '../../uploads/photos', foto))
                return res.status(400).json({ success: false, message: `Lokasi Anda di luar area sekolah (jarak: ${jarak}m)` })
            }

            // Cek jam kerja
            const hari = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'][now.getDay()]
            const [jamKerja] = await db.query('SELECT batas_terlambat FROM jam_kerja WHERE sekolah_id = ? AND hari = ?', [s.sekolah_id, hari])
            if (jamKerja.length > 0) {
                const [jam, menit] = jamKerja[0].batas_terlambat.split(':').map(Number)
                const batas = new Date(now); batas.setHours(jam, menit, 0, 0)
                if (now > batas) status = 'terlambat'
            }
        }

        const waktuMasuk = now.toTimeString().slice(0, 5)
        await db.query(
            'INSERT INTO absensi (user_id, tanggal, waktu_masuk, foto_masuk, lat_masuk, lng_masuk, jarak_masuk, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, today, waktuMasuk, foto, lat, lng, jarak, status]
        )

        res.json({ success: true, message: `Absensi masuk berhasil! Status: ${status}`, data: { waktu_masuk: waktuMasuk, status, jarak } })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// PATCH /api/absensi/pulang
const pulang = async (req, res) => {
    const { lat, lng } = req.body
    const foto = req.file?.filename

    if (!lat || !lng || !foto) {
        if (foto) fs.unlinkSync(path.join(__dirname, '../../uploads/photos', foto))
        return res.status(400).json({ success: false, message: 'Lokasi dan foto wajib diisi' })
    }

    try {
        const today = new Date().toISOString().split('T')[0]
        const now = new Date()

        const [absensi] = await db.query('SELECT id, waktu_pulang FROM absensi WHERE user_id = ? AND tanggal = ?', [req.user.id, today])
        if (absensi.length === 0) return res.status(400).json({ success: false, message: 'Belum ada data absensi masuk hari ini' })
        if (absensi[0].waktu_pulang) return res.status(400).json({ success: false, message: 'Anda sudah absen pulang hari ini' })

        const waktuPulang = now.toTimeString().slice(0, 5)
        await db.query(
            'UPDATE absensi SET waktu_pulang = ?, foto_pulang = ?, lat_pulang = ?, lng_pulang = ? WHERE id = ?',
            [waktuPulang, foto, lat, lng, absensi[0].id]
        )

        res.json({ success: true, message: 'Absensi pulang berhasil!', data: { waktu_pulang: waktuPulang } })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// GET /api/absensi/riwayat
const riwayat = async (req, res) => {
    const { bulan = new Date().getMonth() + 1, tahun = new Date().getFullYear() } = req.query
    try {
        const [rows] = await db.query(
            `SELECT * FROM absensi WHERE user_id = ? AND MONTH(tanggal) = ? AND YEAR(tanggal) = ? ORDER BY tanggal ASC`,
            [req.user.id, bulan, tahun]
        )
        res.json({ success: true, data: rows })
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// GET /api/absensi/rekap
const rekap = async (req, res) => {
    const { bulan = new Date().getMonth() + 1, tahun = new Date().getFullYear() } = req.query
    try {
        const [rows] = await db.query(
            `SELECT status, COUNT(*) as jumlah FROM absensi WHERE user_id = ? AND MONTH(tanggal) = ? AND YEAR(tanggal) = ? GROUP BY status`,
            [req.user.id, bulan, tahun]
        )
        const result = { hadir: 0, terlambat: 0, izin: 0, sakit: 0, alpha: 0, total_hari: 0 }
        rows.forEach(r => { result[r.status] = r.jumlah; result.total_hari += r.jumlah })
        res.json({ success: true, data: result })
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

module.exports = { hariIni, masuk, pulang, riwayat, rekap }
