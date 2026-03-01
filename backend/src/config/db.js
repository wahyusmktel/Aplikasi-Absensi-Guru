const mysql = require('mysql2/promise')

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'absensi_guru',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: '+07:00',
})

// Test connection on startup
pool.getConnection()
    .then(conn => {
        console.log('✅ Database MySQL terkoneksi')
        conn.release()
    })
    .catch(err => {
        console.error('❌ Koneksi database gagal:', err.message)
    })

module.exports = pool
