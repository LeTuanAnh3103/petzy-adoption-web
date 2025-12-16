// backend/utils/socketHelper.js
let io = null;
const userSockets = {}; // Map userId -> socketId

const setSocketIO = (socketIO) => {
    io = socketIO;
};

const getSocketIO = () => {
    return io;
};

// Lưu connection của user
const addUserSocket = (userId, socketId) => {
    userSockets[userId] = socketId;
};

// Xóa connection của user
const removeUserSocket = (userId) => {
    delete userSockets[userId];
};

// Lấy socketId của user
const getUserSocket = (userId) => {
    return userSockets[userId];
};

// Check user online
const isUserOnline = (userId) => {
    return !!userSockets[userId];
};

// Emit notification đến user cụ thể
const emitUserNotification = (userId, notificationData) => {
    if (io) {
        io.to(`user-${userId}`).emit('new_notification', notificationData);
    }
};

// Emit notification tới admin
const emitAdminNotification = (notificationType, data) => {
    if (io) {
        io.to('admin-room').emit('admin_notification', {
            type: notificationType,
            data: data,
            timestamp: new Date().toISOString()
        });
    }
};

// Emit notification tới nhiều users
const emitMultipleNotifications = (userIds, notificationData) => {
    if (io) {
        userIds.forEach(userId => {
            io.to(`user-${userId}`).emit('new_notification', notificationData);
        });
    }
};

// Notify user joined/left
const notifyUserStatus = (userId, status) => {
    if (io) {
        io.emit('user_status_changed', {
            userId,
            status, // 'online' | 'offline'
            timestamp: new Date()
        });
    }
};

module.exports = {
    setSocketIO,
    getSocketIO,
    addUserSocket,
    removeUserSocket,
    getUserSocket,
    isUserOnline,
    emitUserNotification,
    emitAdminNotification,
    emitMultipleNotifications,
    notifyUserStatus
};
