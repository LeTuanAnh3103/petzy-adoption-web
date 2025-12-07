const Feedback = require('../models/Feedback');
const { emitAdminNotification } = require('../utils/socketHelper');

// @route   POST /api/feedback
// @desc    Gửi feedback mới
// @access  Public
exports.createFeedback = async (req, res) => {
    // === SỬA DÒNG NÀY ===
    const { fullName, phone, email, message } = req.body;
    
    try {
        const newFeedback = new Feedback({
            // === VÀ SỬA DÒNG NÀY ===
            fullName, phone, email, message 
        });
        await newFeedback.save();
        emitAdminNotification('new_feedback', {
            feedbackId: newFeedback._id,
            fullName: newFeedback.fullName,
            email: newFeedback.email,
            message: newFeedback.message
        });
        res.status(201).json({ msg: 'Feedback submitted successfully' });
    } catch (err) {
        console.error(err.message);
        // Đảm bảo trả về JSON khi lỗi
        res.status(500).json({ msg: 'Server error', error: err.message });
    }
};