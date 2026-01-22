// backend/controllers/adoptionFeedbackController.js
const AdoptionFeedback = require('../models/AdoptionFeedback');
const User = require('../models/User');
const authController = require('./authController');

// @route   POST /api/adoption-feedback
// @desc    Tạo feedback sau khi nhận nuôi thành công
// @access  Private
exports.createFeedback = async (req, res) => {
    const { receiverId, petId, adoptionRequestId, rating, comment, criteria } = req.body;

    if (!receiverId || !petId || !rating) {
        return res.status(400).json({ msg: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ msg: 'Rating must be between 1 and 5' });
    }

    try {
        // Check if feedback already exists for this adoption request
        const existingFeedback = await AdoptionFeedback.findOne({
            adopterId: req.user.id,
            adoptionRequestId
        });

        if (existingFeedback) {
            return res.status(400).json({ msg: 'Bạn đã đánh giá cho đơn nhận nuôi này rồi' });
        }

        const feedback = new AdoptionFeedback({
            adopterId: req.user.id,
            receiverId,
            petId,
            adoptionRequestId,
            rating,
            comment,
            criteria: criteria || {}
        });

        await feedback.save();

        // Cập nhật reliability score của người được đánh giá
        await authController.calculateReliabilityScore(receiverId);

        // Cập nhật số adoption thành công nếu rating >= 4
        if (rating >= 4) {
            const receiver = await User.findById(receiverId);
            if (receiver) {
                receiver.successfulAdoptions = (receiver.successfulAdoptions || 0) + 1;
                await receiver.save();
            }
        }

        res.status(201).json({ msg: 'Feedback created successfully', feedback });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error', error: err.message });
    }
};

// @route   GET /api/adoption-feedback/:userId
// @desc    Lấy tất cả feedback của một user
// @access  Public
exports.getUserFeedbacks = async (req, res) => {
    try {
        const feedbacks = await AdoptionFeedback.find({ receiverId: req.params.userId })
            .populate('adopterId', 'name avatarUrl')
            .populate('petId', 'name')
            .sort({ createdAt: -1 });

        res.json(feedbacks);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/adoption-feedback/stats/:userId
// @desc    Lấy thống kê feedback của user
// @access  Public
exports.getUserFeedbackStats = async (req, res) => {
    try {
        const feedbacks = await AdoptionFeedback.find({ receiverId: req.params.userId });

        if (feedbacks.length === 0) {
            return res.json({
                averageRating: 5,
                totalFeedbacks: 0,
                ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
            });
        }

        const ratings = feedbacks.map(f => f.rating);
        const averageRating = (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);

        const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        ratings.forEach(r => {
            ratingBreakdown[r]++;
        });

        res.json({
            averageRating: parseFloat(averageRating),
            totalFeedbacks: feedbacks.length,
            ratingBreakdown
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/adoption-feedback/check/:userId
// @desc    Kiểm tra người dùng đã feedback cho user này chưa
// @access  Private
exports.checkIfFeedbackExists = async (req, res) => {
    try {
        const feedback = await AdoptionFeedback.findOne({
            adopterId: req.user.id,
            receiverId: req.params.userId
        });

        res.json({ hasFeedback: !!feedback });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};
