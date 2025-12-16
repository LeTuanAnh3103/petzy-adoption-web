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
            .populate('participants', 'name avatarUrl _id')
            .populate('pet', 'name photos')
            .sort({ updatedAt: -1 }); // Mới nhất lên đầu
        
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
            .populate('sender', 'name avatarUrl _id')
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

// Mark single message as read
router.put('/mark-read-message/:messageId', auth, async (req, res) => {
    try {
        const message = await Message.findById(req.params.messageId);

        if (!message) {
            return res.status(404).json({ msg: 'Message not found' });
        }

        // Check if user is the recipient
        if (message.recipient.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }

        // Mark as read
        message.isRead = true;
        await message.save();

        res.json({ msg: 'Message marked as read' });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   PUT /api/chat/mark-read/:messageId
// @desc    Mark một message cụ thể là đã đọc
// @access  Private
router.put('/mark-read/:messageId', auth, async (req, res) => {
    try {
        const message = await Message.findById(req.params.messageId);

        if (!message) {
            return res.status(404).json({ msg: 'Message not found' });
        }

        // Chỉ cho phép recipient mark message as read
        if (message.recipient.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        message.isRead = true;
        await message.save();

        res.json({ msg: 'Message marked as read' });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   POST /api/chat/send
// @desc    Gửi tin nhắn cho user khác
// @access  Private
router.post('/send', auth, async (req, res) => {
    try {
        const { recipientId, content } = req.body;

        if (!recipientId || !content || !content.trim()) {
            return res.status(400).json({ msg: 'Recipient ID and message content are required' });
        }

        // Kiểm tra recipient tồn tại
        const recipient = await require('../models/User').findById(recipientId);
        if (!recipient) {
            return res.status(404).json({ msg: 'Recipient not found' });
        }

        // Tìm hoặc tạo conversation
        let conversation = await Conversation.findOne({
            participants: { $all: [req.user.id, recipientId] }
        });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [req.user.id, recipientId]
            });
        }

        // Tạo message
        const message = await Message.create({
            conversationId: conversation._id,
            sender: req.user.id,
            recipient: recipientId,
            content: content,
            isRead: false
        });

        // Populate sender info
        await message.populate('sender', 'name avatarUrl');

        // Update lastMessage in conversation
        conversation.lastMessage = content;
        conversation.lastMessageTime = new Date();
        await conversation.save();

        res.json(message);

    } catch (err) {
        console.error('Error sending message:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});

module.exports = router;