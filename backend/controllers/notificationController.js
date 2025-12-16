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
        const notifications = await Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .populate('senderId', 'name avatar')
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

        const notification = await Notification.findByIdAndUpdate(
            notificationId,
            {
                isRead: true,
                readAt: new Date()
            },
            { new: true }
        );

        // Verify ownership
        if (notification.recipientId.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized'
            });
        }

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
                isRead: true,
                readAt: new Date()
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

// Xóa thông báo
exports.deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user.id;

        const notification = await Notification.findById(notificationId);

        // Verify ownership
        if (notification.recipientId.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        await Notification.findByIdAndUpdate(notificationId, {
            isDeleted: true
        });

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
            {
                recipientId: userId
            },
            {
                isDeleted: true
            }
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

// Tạo và gửi thông báo
exports.createAndEmitNotification = async (notificationData) => {
    try {
        const notification = new Notification(notificationData);
        await notification.save();
        await notification.populate('senderId', 'name avatar');

        // Emit real-time qua Socket.IO
        const io = getSocketIO();
        if (io) {
            io.to(`user-${notificationData.recipientId}`).emit('new_notification', {
                notification,
                unreadCount: await Notification.countDocuments({
                    recipientId: notificationData.recipientId,
                    isRead: false,
                    isDeleted: false
                })
            });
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
        const notifications = await Notification.insertMany(
            recipientIds.map(id => ({
                ...notificationData,
                recipientId: id
            }))
        );

        // Emit real-time cho mỗi user
        const io = getSocketIO();
        if (io) {
            recipientIds.forEach(userId => {
                io.to(`user-${userId}`).emit('new_notification', {
                    notification: notifications[0],
                    unreadCount: recipientIds.length
                });
            });
        }

        return notifications;
    } catch (error) {
        console.error('Error creating batch notifications:', error);
    }
};
