/**
 * Script untuk generate password hash dan update database seed
 * Jalankan: node seed.js
 */
const bcrypt = require('bcryptjs')
const db = require('./src/config/db')
require('dotenv').config()

async function seed() {
    console.log('🌱 Memulai seed database...')

    try {
        const adminHash = await bcrypt.hash('admin123', 10)
        const guruHash = await bcrypt.hash('guru123', 10)

        // Sekolah
        await db.query(`INSERT IGNORE INTO sekolah (id, nama, alamat, lat, lng, radius_meter, email, telepon) VALUES
      (1, 'SMP Negeri 1 Contoh', 'Jl. Pendidikan No. 1, Jakarta Pusat', -6.208763, 106.845599, 150, 'admin@smpn1.sch.id', '021-12345678')`)
        console.log('✅ Sekolah seeded')

        // Jam kerja
        const jamKerja = [
            ['senin', '07:00', '07:15', '15:00'],
            ['selasa', '07:00', '07:15', '15:00'],
            ['rabu', '07:00', '07:15', '15:00'],
            ['kamis', '07:00', '07:15', '15:00'],
            ['jumat', '07:00', '07:15', '11:30'],
            ['sabtu', '07:00', '07:15', '12:00'],
        ]
        for (const [hari, masuk, terlambat, pulang] of jamKerja) {
            await db.query(`INSERT IGNORE INTO jam_kerja (sekolah_id, hari, jam_masuk, batas_terlambat, jam_pulang) VALUES (1, ?, ?, ?, ?)`,
                [hari, masuk, terlambat, pulang])
        }
        console.log('✅ Jam kerja seeded')

        // Admin
        await db.query(`INSERT IGNORE INTO users (id, sekolah_id, email, password, nama, role) VALUES (1, 1, 'admin@sekolah.sch.id', ?, 'Administrator', 'admin')`, [adminHash])
        console.log('✅ Admin seeded (email: admin@sekolah.sch.id, password: admin123)')

        // Guru
        const guru = [
            ['198001012000121001', 'guru@sekolah.sch.id', 'Siti Rahayu, S.Pd', 'Wali Kelas', 'Matematika'],
            ['198102022001121001', 'budi@sekolah.sch.id', 'Budi Santoso, M.Pd', 'Guru Mapel', 'Bahasa Indonesia'],
            ['198203032002121001', 'dewi@sekolah.sch.id', 'Dewi Kusuma, S.Pd', 'Guru Mapel', 'IPA'],
            ['198304042003121001', 'ahmad@sekolah.sch.id', 'Ahmad Fauzi, S.T', 'Kepala Lab', 'TIK'],
        ]
        for (const [nip, email, nama, jabatan, mapel] of guru) {
            await db.query(`INSERT IGNORE INTO users (sekolah_id, nip, email, password, nama, role, jabatan, mata_pelajaran) VALUES (1, ?, ?, ?, ?, 'guru', ?, ?)`,
                [nip, email, guruHash, nama, jabatan, mapel])
        }
        console.log('✅ Guru seeded (password: guru123)')

        console.log('\n🎉 Seed selesai!')
        console.log('📌 Login Admin : admin@sekolah.sch.id / admin123')
        console.log('📌 Login Guru  : guru@sekolah.sch.id  / guru123')
    } catch (err) {
        console.error('❌ Seed gagal:', err.message)
        if (err.code === 'ECONNREFUSED') {
            console.error('💡 Pastikan MySQL sudah berjalan dan konfigurasi .env sudah benar')
        }
    } finally {
        process.exit(0)
    }
}

seed()
