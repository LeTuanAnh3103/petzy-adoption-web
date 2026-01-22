const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const passport = require('passport');
const { uploadAvatar } = require('../middleware/upload');
// const { loginLimiter, registerLimiter } = require('../middleware/rateLimiter');

// Import controller
const authController = require('../controllers/authController');

// --- GOOGLE OAUTH ROUTES ---
const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

router.get('/google', (req, res, next) => {
    if (!googleEnabled) {
        return res.status(503).json({ msg: 'Google OAuth not configured' });
    }
    return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
    if (!googleEnabled) {
        return res.status(503).json({ msg: 'Google OAuth not configured' });
    }
    return passport.authenticate('google', { failureRedirect: '/login', session: false })(req, res, next);
}, authController.googleCallback);

// --- ĐĂNG KÝ BẰNG EMAIL ---
router.post('/register', authController.register);

// --- EMAIL VERIFICATION ---
router.post('/verify-email', authController.verifyEmail);
router.post('/resend-verification', authController.resendVerification);

// --- ĐĂNG NHẬP BẰNG EMAIL ---
router.post('/login', authController.login);

// --- QUÊN MẬT KHẨU ---
router.post('/forgot-password', authController.forgotPassword);

// --- LẤY THÔNG TIN USER ---
router.get('/me', auth, authController.getMe);

// --- RESET MẬT KHẨU ---
router.post('/reset-password/:token', authController.resetPassword);

// --- CẬP NHẬT THÔNG TIN & AVATAR ---
router.put('/me', [auth, uploadAvatar.single('avatar')], authController.updateProfile);

// --- ĐỔI MẬT KHẨU ---
router.post('/change-password', auth, authController.changePassword);

// --- LẤY PROFILE PUBLIC CỦA USER (xem người khác) ---
router.get('/:id', authController.getUserProfile);

module.exports = router;