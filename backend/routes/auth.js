const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const passport = require('passport');
const { uploadAvatar } = require('../middleware/upload');

// Import controller
const authController = require('../controllers/authController');

// --- GOOGLE OAUTH ROUTES ---
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login', session: false }),
    authController.googleCallback
);

// --- ĐĂNG KÝ BẰNG EMAIL ---
router.post('/register', authController.register);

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

module.exports = router;