const Notification = require('../models/Notification');
const { getSocketIO } = require('../utils/socketHelper');

// Lấy danh sách thông báo của user (có phân trang)
exports.getNotifications = async (req, res) => {
    try {
        const { page = 1, limit = 20, isRead = null, type = null } = req.query;
        const userId = req.user.id;

        let filter = { 
            recipientId: userId, 
            isDeleted: false 
        };

        // Lọc theo isRead
        if (isRead !== null) {
            filter.isRead = isRead === 'true';
        }

        // Lọc theo type
        if (type) {
            filter.type = type;
        }

        const total = await Notification.countDocuments(filter);
        
        // --- SỬA QUAN TRỌNG: Thêm 'avatarUrl' vào populate ---
        const notifications = await Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .populate('senderId', 'name avatarUrl avatar email') // Lấy cả avatarUrl để khớp với frontend
            .populate('relatedResource.resourceId');

        res.json({
            success: true,
            data: notifications,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Get Notifications Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Lấy số lượng thông báo chưa đọc
exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;
        const unreadCount = await Notification.countDocuments({
            recipientId: userId,
            isRead: false,
            isDeleted: false
        });

        res.json({
            success: true,
            count: unreadCount, // Frontend thường gọi là count hoặc unreadCount, giữ cả 2 cho chắc
            unreadCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Đánh dấu thông báo đã đọc
exports.markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user.id;

        const notification = await Notification.findOne({ _id: notificationId, recipientId: userId });

        if (!notification) {
             return res.status(404).json({ success: false, message: 'Notification not found or unauthorized' });
        }

        notification.isRead = true;
        notification.readAt = new Date();
        await notification.save();

        res.json({
            success: true,
            data: notification
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Đánh dấu tất cả thông báo của user đã đọc
exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await Notification.updateMany(
            {
                recipientId: userId,
                isRead: false,
                isDeleted: false
            },
            {
                $set: { 
                    isRead: true, 
                    readAt: new Date() 
                }
            }
        );

        res.json({
            success: true,
            message: 'Đã đánh dấu tất cả thông báo là đã đọc'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Xóa thông báo (Soft delete)
exports.deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user.id;

        const notification = await Notification.findOne({ _id: notificationId, recipientId: userId });

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        notification.isDeleted = true;
        await notification.save();

        res.json({
            success: true,
            message: 'Thông báo đã bị xóa'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Xóa tất cả thông báo của user
exports.deleteAllNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        await Notification.updateMany(
            { recipientId: userId },
            { $set: { isDeleted: true } }
        );

        res.json({
            success: true,
            message: 'Tất cả thông báo đã bị xóa'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * UTILITY FUNCTIONS - dùng trong các controller khác
 */

// Tạo và gửi thông báo (Quan trọng cho Realtime)
exports.createAndEmitNotification = async (notificationData) => {
    try {
        const notification = new Notification(notificationData);
        await notification.save();

        // --- SỬA QUAN TRỌNG: Populate đầy đủ trước khi emit ---
        // Nếu không populate ở đây, frontend nhận được tin mới sẽ bị trắng avatar
        await notification.populate('senderId', 'name avatarUrl avatar email');
        
        // Emit real-time qua Socket.IO
        const io = getSocketIO();
        if (io) {
            // Lưu ý: Room socket phải khớp với logic join room ở client
            // Client của bạn join room bằng user._id
            // Nếu client join: socket.emit('join_room', userId) -> Server join room tên là userId
            // Thì ở đây chỉ cần .to(recipientId)
            // Nếu Server socket code của bạn prefix thêm "user-", thì giữ nguyên code dưới.
            
            // Mình gửi cả 2 trường hợp room để đảm bảo client nhận được
            const recipientIdStr = notificationData.recipientId.toString();
            
            // Tính lại số chưa đọc để update badge đỏ
            const unreadCount = await Notification.countDocuments({
                recipientId: notificationData.recipientId,
                isRead: false,
                isDeleted: false
            });

            const socketData = {
                notification, // Object này đã có senderId full thông tin
                unreadCount
            };

            // Gửi vào room userId (hoặc user-userId tùy setup socket server của bạn)
            io.to(recipientIdStr).emit('new_notification', socketData);
        }

        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

// Thông báo cho admin (multi-recipient)
exports.notifyAdmins = async (notificationData) => {
    try {
        const User = require('../models/User');
        const admins = await User.find({ role: 'admin' });

        if (!admins.length) return;

        const notifications = await Promise.all(
            admins.map(admin =>
                Notification.create({
                    ...notificationData,
                    recipientId: admin._id
                })
            )
        );

        // Emit real-time
        const io = getSocketIO();
        if (io) {
            io.to('admin-room').emit('admin_notification', {
                notifications,
                timestamp: new Date()
            });
        }

        return notifications;
    } catch (error) {
        console.error('Error notifying admins:', error);
    }
};

// Batch create notifications
exports.createBatchNotifications = async (recipientIds, notificationData) => {
    try {
        // Tạo DB Records
        const notifications = await Notification.insertMany(
            recipientIds.map(id => ({
                ...notificationData,
                recipientId: id
            }))
        );

        // Emit real-time cho mỗi user
        const io = getSocketIO();
        if (io) {
            // Cần lấy sender info để gửi kèm, tránh query DB n lần
            let senderInfo = null;
            if (notificationData.senderId) {
                const User = require('../models/User');
                senderInfo = await User.findById(notificationData.senderId).select('name avatarUrl avatar email');
            }

            // Gửi loop
            for (let i = 0; i < recipientIds.length; i++) {
                const userId = recipientIds[i];
                const notif = notifications[i].toObject();
                if (senderInfo) notif.senderId = senderInfo; // Gán thủ công info người gửi

                const unreadCount = await Notification.countDocuments({ recipientId: userId, isRead: false, isDeleted: false });

                io.to(userId.toString()).emit('new_notification', {
                    notification: notif,
                    unreadCount
                });
            }
        }

        return notifications;
    } catch (error) {
        console.error('Error creating batch notifications:', error);
    }
};