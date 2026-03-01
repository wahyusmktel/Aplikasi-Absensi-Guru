const express = require('express')
const router = express.Router()
const { hariIni, masuk, pulang, riwayat, rekap } = require('../controllers/absensiController')
const { authMiddleware } = require('../middleware/authMiddleware')
const upload = require('../config/multer')

router.use(authMiddleware)
router.get('/hari-ini', hariIni)
router.post('/masuk', upload.single('foto'), masuk)
router.patch('/pulang', upload.single('foto'), pulang)
router.get('/riwayat', riwayat)
router.get('/rekap', rekap)

module.exports = router
