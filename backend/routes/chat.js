// backend/routes/chat.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

// @route   GET /api/chat/conversations
// @desc    Lấy tất cả các cuộc hội thoại của user
// @access  Private
router.get('/conversations', auth, async (req, res) => {
    try {
        const conversations = await Conversation.find({ participants: req.user.id })
            .populate('participants', 'name avatarUrl')
            .populate('pet', 'name photos'); // Lấy thêm thông tin pet nếu có
        res.json(conversations);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET /api/chat/conversations/:conversationId
// @desc    Lấy thông tin một conversation cụ thể
// @access  Private
router.get('/conversations/:conversationId', auth, async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.conversationId)
            .populate('participants', 'name avatarUrl');
        
        if (!conversation) {
            return res.status(404).json({ msg: 'Conversation not found' });
        }

        // Kiểm tra user có phải là thành viên không
        if (!conversation.participants.some(p => p._id.toString() === req.user.id)) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        res.json(conversation);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET /api/chat/conversations/:conversationId/messages
// @desc    Lấy tất cả tin nhắn theo conversationId
// @access  Private
router.get('/conversations/:conversationId/messages', auth, async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.conversationId);
        
        if (!conversation) {
            return res.status(404).json({ msg: 'Conversation not found' });
        }

        // Kiểm tra user có phải là thành viên của conversation không
        if (!conversation.participants.includes(req.user.id)) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        const messages = await Message.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 }); // Sắp xếp từ cũ đến mới

        res.json(messages);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET /api/chat/messages/:otherUserId
// @desc    Lấy tất cả tin nhắn với một user khác
// @access  Private
router.get('/messages/:otherUserId', auth, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            participants: { $all: [req.user.id, req.params.otherUserId] }
        });

        if (!conversation) {
            return res.json([]); // Chưa có tin nhắn nào
        }

        const messages = await Message.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 }); // Sắp xếp từ cũ đến mới

        res.json(messages);
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

router.get('/unread-count', auth, async (req, res) => {
    try {
        const count = await Message.countDocuments({
            recipient: req.user.id,
            isRead: false
        });
        res.json({ count });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});
router.put('/mark-read/:otherUserId', auth, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            participants: { $all: [req.user.id, req.params.otherUserId] }
        });

        if (!conversation) {
            return res.status(404).json({ msg: 'Conversation not found' });
        }

        // Cập nhật tất cả tin nhắn trong convo này MÀ BẠN LÀ NGƯỜI NHẬN
        await Message.updateMany(
            { 
                conversationId: conversation._id, 
                recipient: req.user.id, // Chỉ đánh dấu tin nhắn GỬI CHO BẠN
                isRead: false 
            },
            { $set: { isRead: true } }
        );

        res.json({ msg: 'Messages marked as read' });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});
module.exports = router;