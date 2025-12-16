const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');

// Tất cả routes cần auth
router.use(auth);

// GET /api/notifications - Lấy danh sách thông báo
router.get('/', notificationController.getNotifications);

// GET /api/notifications/unread-count - Lấy số lượng chưa đọc
router.get('/unread-count', notificationController.getUnreadCount);

// PUT /api/notifications/:notificationId/read - Đánh dấu đã đọc
router.put('/:notificationId/read', notificationController.markAsRead);

// PUT /api/notifications/read-all - Đánh dấu tất cả đã đọc
router.put('/read-all', notificationController.markAllAsRead);

// DELETE /api/notifications/:notificationId - Xóa thông báo
router.delete('/:notificationId', notificationController.deleteNotification);

// DELETE /api/notifications/delete-all - Xóa tất cả thông báo
router.delete('/', notificationController.deleteAllNotifications);

module.exports = router;
