const express = require('express');
const router = express.Router();
const { feedbackLimiter } = require('../middleware/rateLimiter');

// Import controller
const feedbackController = require('../controllers/feedbackController');

// @route   POST /api/feedback
// @desc    Gửi feedback mới
// @access  Public
router.post('/', feedbackLimiter, feedbackController.createFeedback);

module.exports = router;