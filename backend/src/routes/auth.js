const express = require('express')
const router = express.Router()
const { login, me, initDemo } = require('../controllers/authController')
const { authMiddleware } = require('../middleware/authMiddleware')

router.post('/login', login)
router.get('/me', authMiddleware, me)
router.post('/logout', authMiddleware, (req, res) => {
    res.json({ success: true, message: 'Logout berhasil' })
})
// Endpoint setup demo accounts — jalankan sekali untuk fix password hash
router.post('/init-demo', initDemo)

module.exports = router
