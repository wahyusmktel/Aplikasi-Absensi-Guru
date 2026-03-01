const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')

// POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' })
    }

    try {
        const [rows] = await db.query(
            'SELECT id, email, password, nama, role, nip, jabatan, mata_pelajaran, foto_profil, sekolah_id FROM users WHERE email = ? AND is_active = 1',
            [email]
        )

        if (rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Email atau password salah' })
        }

        const user = rows[0]
        const validPass = await bcrypt.compare(password, user.password)
        if (!validPass) {
            return res.status(401).json({ success: false, message: 'Email atau password salah' })
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, nama: user.nama },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
        )

        const { password: _, ...userWithoutPass } = user
        res.json({ success: true, data: { user: userWithoutPass, token } })
    } catch (err) {
        console.error('Login error:', err)
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// GET /api/auth/me
const me = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, email, nama, role, nip, jabatan, mata_pelajaran, foto_profil, no_telepon FROM users WHERE id = ?',
            [req.user.id]
        )
        if (rows.length === 0) return res.status(404).json({ success: false, message: 'User tidak ditemukan' })
        res.json({ success: true, data: rows[0] })
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

// POST /api/auth/init-demo
// Endpoint sekali pakai untuk setup/fix akun demo di database
const initDemo = async (req, res) => {
    try {
        const adminHash = await bcrypt.hash('admin123', 10)
        const guruHash = await bcrypt.hash('guru123', 10)

        // Pastikan sekolah ada
        const [existSekolah] = await db.query('SELECT id FROM sekolah LIMIT 1')
        let sekolahId = 1
        if (existSekolah.length === 0) {
            const [s] = await db.query(
                `INSERT INTO sekolah (nama, alamat, lat, lng, radius_meter, email, telepon) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                ['SMP Negeri 1 Contoh', 'Jl. Pendidikan No. 1, Jakarta Pusat', -6.208763, 106.845599, 150, 'admin@smpn1.sch.id', '021-12345678']
            )
            sekolahId = s.insertId
        } else {
            sekolahId = existSekolah[0].id
        }

        // Jam kerja default
        const jamKerja = [
            ['senin', '07:00', '07:15', '15:00'],
            ['selasa', '07:00', '07:15', '15:00'],
            ['rabu', '07:00', '07:15', '15:00'],
            ['kamis', '07:00', '07:15', '15:00'],
            ['jumat', '07:00', '07:15', '11:30'],
            ['sabtu', '07:00', '07:15', '12:00'],
        ]
        for (const [hari, masuk, terlambat, pulang] of jamKerja) {
            await db.query(
                `INSERT INTO jam_kerja (sekolah_id, hari, jam_masuk, batas_terlambat, jam_pulang) VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE jam_masuk=VALUES(jam_masuk), batas_terlambat=VALUES(batas_terlambat), jam_pulang=VALUES(jam_pulang)`,
                [sekolahId, hari, masuk, terlambat, pulang]
            )
        }

        // Upsert Admin (INSERT atau UPDATE password hash)
        const [existAdmin] = await db.query('SELECT id FROM users WHERE email = ?', ['admin@sekolah.sch.id'])
        if (existAdmin.length > 0) {
            await db.query('UPDATE users SET password = ?, nama = ?, role = "admin", sekolah_id = ?, is_active = 1 WHERE email = ?',
                [adminHash, 'Administrator', sekolahId, 'admin@sekolah.sch.id'])
        } else {
            await db.query(
                'INSERT INTO users (sekolah_id, email, password, nama, role) VALUES (?, ?, ?, ?, "admin")',
                [sekolahId, 'admin@sekolah.sch.id', adminHash, 'Administrator']
            )
        }

        // Upsert Guru demo
        const guruList = [
            ['198001012000121001', 'guru@sekolah.sch.id', 'Siti Rahayu, S.Pd', 'Wali Kelas', 'Matematika'],
            ['198102022001121001', 'budi@sekolah.sch.id', 'Budi Santoso, M.Pd', 'Guru Mapel', 'Bahasa Indonesia'],
            ['198203032002121001', 'dewi@sekolah.sch.id', 'Dewi Kusuma, S.Pd', 'Guru Mapel', 'IPA'],
            ['198304042003121001', 'ahmad@sekolah.sch.id', 'Ahmad Fauzi, S.T', 'Kepala Lab', 'TIK'],
        ]

        for (const [nip, email, nama, jabatan, mapel] of guruList) {
            const [existGuru] = await db.query('SELECT id FROM users WHERE email = ?', [email])
            if (existGuru.length > 0) {
                await db.query('UPDATE users SET password = ?, nip = ?, nama = ?, jabatan = ?, mata_pelajaran = ?, sekolah_id = ?, is_active = 1 WHERE email = ?',
                    [guruHash, nip, nama, jabatan, mapel, sekolahId, email])
            } else {
                await db.query(
                    'INSERT INTO users (sekolah_id, nip, email, password, nama, role, jabatan, mata_pelajaran) VALUES (?, ?, ?, ?, ?, "guru", ?, ?)',
                    [sekolahId, nip, email, guruHash, nama, jabatan, mapel]
                )
            }
        }

        res.json({
            success: true,
            message: 'Demo accounts berhasil disetup!',
            accounts: [
                { role: 'admin', email: 'admin@sekolah.sch.id', password: 'admin123' },
                { role: 'guru', email: 'guru@sekolah.sch.id', password: 'guru123' },
            ]
        })
    } catch (err) {
        console.error('Init demo error:', err)
        res.status(500).json({ success: false, message: 'Gagal setup demo: ' + err.message })
    }
}

module.exports = { login, me, initDemo }
