-- ============================================================
-- AbsensiGuru — Database Schema MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS absensi_guru CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE absensi_guru;

-- Tabel sekolah
CREATE TABLE IF NOT EXISTS sekolah (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(255) NOT NULL,
  alamat TEXT,
  lat DECIMAL(10,8) NOT NULL DEFAULT -6.2088,
  lng DECIMAL(11,8) NOT NULL DEFAULT 106.8456,
  radius_meter INT DEFAULT 150,
  logo VARCHAR(255),
  email VARCHAR(100),
  telepon VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sekolah_id INT,
  nip VARCHAR(20) UNIQUE,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nama VARCHAR(255) NOT NULL,
  foto_profil VARCHAR(255),
  role ENUM('admin','guru') DEFAULT 'guru',
  jabatan VARCHAR(100),
  mata_pelajaran VARCHAR(150),
  no_telepon VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sekolah_id) REFERENCES sekolah(id) ON DELETE SET NULL
);

-- Tabel jam kerja
CREATE TABLE IF NOT EXISTS jam_kerja (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sekolah_id INT,
  hari ENUM('senin','selasa','rabu','kamis','jumat','sabtu') NOT NULL,
  jam_masuk TIME NOT NULL DEFAULT '07:00:00',
  batas_terlambat TIME NOT NULL DEFAULT '07:15:00',
  jam_pulang TIME NOT NULL DEFAULT '15:00:00',
  FOREIGN KEY (sekolah_id) REFERENCES sekolah(id) ON DELETE CASCADE,
  UNIQUE KEY (sekolah_id, hari)
);

-- Tabel absensi
CREATE TABLE IF NOT EXISTS absensi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  tanggal DATE NOT NULL,
  waktu_masuk TIME,
  foto_masuk VARCHAR(255),
  lat_masuk DECIMAL(10,8),
  lng_masuk DECIMAL(11,8),
  jarak_masuk INT,
  waktu_pulang TIME,
  foto_pulang VARCHAR(255),
  lat_pulang DECIMAL(10,8),
  lng_pulang DECIMAL(11,8),
  jarak_pulang INT,
  status ENUM('hadir','terlambat','izin','sakit','alpha') DEFAULT 'hadir',
  keterangan TEXT,
  verifikasi_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_absensi (user_id, tanggal),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tanggal (tanggal),
  INDEX idx_user_tanggal (user_id, tanggal)
);

-- Tabel izin
CREATE TABLE IF NOT EXISTS izin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  tanggal_mulai DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  jenis ENUM('izin','sakit','dinas_luar') NOT NULL,
  alasan TEXT NOT NULL,
  bukti_file VARCHAR(255),
  status ENUM('pending','disetujui','ditolak') DEFAULT 'pending',
  admin_id INT,
  catatan_admin TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel hari libur
CREATE TABLE IF NOT EXISTS hari_libur (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sekolah_id INT,
  tanggal DATE NOT NULL,
  keterangan VARCHAR(255),
  FOREIGN KEY (sekolah_id) REFERENCES sekolah(id) ON DELETE CASCADE
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Sekolah
INSERT INTO sekolah (nama, alamat, lat, lng, radius_meter, email, telepon) VALUES
('SMP Negeri 1 Contoh', 'Jl. Pendidikan No. 1, Jakarta Pusat', -6.208763, 106.845599, 150, 'admin@smpn1.sch.id', '021-12345678');

-- Jam kerja default
INSERT INTO jam_kerja (sekolah_id, hari, jam_masuk, batas_terlambat, jam_pulang) VALUES
(1, 'senin',  '07:00', '07:15', '15:00'),
(1, 'selasa', '07:00', '07:15', '15:00'),
(1, 'rabu',   '07:00', '07:15', '15:00'),
(1, 'kamis',  '07:00', '07:15', '15:00'),
(1, 'jumat',  '07:00', '07:15', '11:30'),
(1, 'sabtu',  '07:00', '07:15', '12:00');

-- Admin user (password: admin123)
INSERT INTO users (sekolah_id, email, password, nama, role) VALUES
(1, 'admin@sekolah.sch.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');

-- Guru sample (password: guru123)
INSERT INTO users (sekolah_id, nip, email, password, nama, role, jabatan, mata_pelajaran) VALUES
(1, '198001012000121001', 'guru@sekolah.sch.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Siti Rahayu, S.Pd', 'guru', 'Wali Kelas', 'Matematika'),
(1, '198102022001121001', 'budi@sekolah.sch.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Budi Santoso, M.Pd', 'guru', 'Guru Mapel', 'Bahasa Indonesia'),
(1, '198203032002121001', 'dewi@sekolah.sch.id', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dewi Kusuma, S.Pd', 'guru', 'Guru Mapel', 'IPA');

/* NOTE: Password hash di atas adalah hash dari 'password' (contoh demo).
   Untuk produksi, buat hash baru menggunakan script: node -e "const b=require('bcryptjs');b.hash('password',10).then(console.log)"
   Password admin: admin123, Password guru: guru123 - ubah hash di atas yang sesuai */
