# 🍃 AbsensiGuru

<div align="center">

![AbsensiGuru Banner](https://img.shields.io/badge/AbsensiGuru-Sistem%20Presensi%20Digital-3d7a25?style=for-the-badge&logo=leaf&logoColor=white)

**Sistem Presensi Digital Guru Berbasis Lokasi & Foto**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql)](https://mysql.com)
[![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF?logo=vite)](https://vitejs.dev)

</div>

---

## 📖 Tentang Aplikasi

**AbsensiGuru** adalah aplikasi presensi digital modern untuk guru sekolah yang memanfaatkan teknologi GPS dan kamera untuk memverifikasi kehadiran secara real-time. Dibangun dengan antarmuka yang profesional dan intuitif menggunakan tema *Matcha Gradient*.

### ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 📍 **Verifikasi Lokasi** | Absensi hanya bisa dilakukan dalam radius yang ditentukan dari sekolah menggunakan GPS |
| 📸 **Foto Selfie** | Bukti kehadiran berupa selfie yang diambil melalui kamera perangkat |
| 🗺️ **Peta Interaktif** | Tampilan peta Leaflet menunjukkan lokasi guru dan area sekolah |
| 📊 **Dashboard Statistik** | Grafik dan statistik kehadiran harian, mingguan, dan bulanan |
| 📋 **Manajemen Izin** | Pengajuan dan persetujuan izin (Izin, Sakit, Dinas Luar) |
| 👑 **Panel Admin** | Monitoring real-time, laporan, CRUD data guru, dan pengaturan sekolah |
| 🔐 **JWT Authentication** | Keamanan berbasis token dengan role-based access control |
| 📱 **Responsive Design** | Tampilan optimal di desktop dan mobile |

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + Vite 5
- **React Router v6** — Client-side routing
- **Zustand** — State management (persistency via localStorage)
- **Axios** — HTTP client dengan interceptor JWT
- **Leaflet** + React Leaflet — Interactive maps
- **React Webcam** — Selfie capture
- **Recharts** — Data visualization
- **React Hook Form** — Form handling
- **React Hot Toast** — Notifications
- **Lucide React** — Icons
- **CSS Custom Properties** — Matcha gradient design system

### Backend
- **Node.js** + **Express.js**
- **MySQL 2** (Promise-based)
- **JWT** (jsonwebtoken) — Authentication
- **Bcrypt.js** — Password hashing
- **Multer** — File upload (foto absensi)
- **Morgan** — Request logging
- **Dotenv** — Environment config

### Database
- **MySQL 8+**

---

## 🚀 Cara Menjalankan

### Prasyarat
- Node.js ≥ 18.x
- MySQL ≥ 8.x
- npm ≥ 9.x

### 1. Clone Repository
```bash
git clone git@github.com:wahyusmktel/Aplikasi-Absensi-Guru.git
cd absensi-guru
```

### 2. Setup Database
```bash
# Import schema ke MySQL
mysql -u root -p < database/schema.sql

# Atau jalankan seeder (pastikan backend sudah dikonfigurasi):
cd backend
node seed.js
```

### 3. Konfigurasi Backend
```bash
cd backend
cp .env.example .env   # Edit sesuai kebutuhan
```

Edit `backend/.env`:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=absensi_guru
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

### 4. Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 5. Jalankan Aplikasi
```bash
# Terminal 1 — Backend API (port 3001)
cd backend && npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

Buka di browser: **http://localhost:5173**

### 6. Setup Akun Demo (Pertama Kali)
Setelah backend berjalan, panggil endpoint init-demo satu kali:
```bash
curl -X POST http://localhost:3001/api/auth/init-demo
```

---

## 🔑 Akun Demo

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@sekolah.sch.id | admin123 |
| **Guru** | guru@sekolah.sch.id | guru123 |

---

## 📁 Struktur Project

```
absensi-guru/
├── frontend/                  # React + Vite
│   └── src/
│       ├── pages/
│       │   ├── auth/          # Login
│       │   ├── guru/          # Dashboard, Absensi, Riwayat, Izin, Profil
│       │   └── admin/         # Dashboard, Absensi, Guru, Laporan, Izin, Pengaturan
│       ├── components/layout/ # GuruLayout, AdminLayout
│       ├── hooks/             # useGeolocation, useClock
│       ├── store/             # Zustand authStore
│       └── services/          # Axios API service
│
├── backend/                   # Node.js + Express
│   └── src/
│       ├── config/            # DB, Multer
│       ├── middleware/        # Auth JWT
│       ├── controllers/       # Auth, Absensi
│       └── routes/            # auth, absensi, izin, admin
│
└── database/
    └── schema.sql             # MySQL DDL + Seed data
```

---

## 🌿 Tentang Pengembang

<div align="center">

Dikembangkan dengan ❤️ oleh **[@wahyusmktel](https://github.com/wahyusmktel)**

*SMK Telkom — Web Developer*

</div>

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan manajemen presensi sekolah.  
© 2026 **AbsensiGuru** by [@wahyusmktel](https://github.com/wahyusmktel)
