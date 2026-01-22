// backend/routes/adoptionFeedback.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adoptionFeedbackController = require('../controllers/adoptionFeedbackController');

// @route   POST /api/adoption-feedback
// @desc    Tạo feedback mới
// @access  Private
router.post('/', auth, adoptionFeedbackController.createFeedback);

// @route   GET /api/adoption-feedback/:userId
// @desc    Lấy tất cả feedback của user
// @access  Public
router.get('/:userId', adoptionFeedbackController.getUserFeedbacks);

// @route   GET /api/adoption-feedback/stats/:userId
// @desc    Lấy thống kê feedback của user
// @access  Public
router.get('/stats/:userId', adoptionFeedbackController.getUserFeedbackStats);

// @route   GET /api/adoption-feedback/check/:userId
// @desc    Kiểm tra đã feedback chưa
// @access  Private
router.get('/check/:userId', auth, adoptionFeedbackController.checkIfFeedbackExists);

module.exports = router;
