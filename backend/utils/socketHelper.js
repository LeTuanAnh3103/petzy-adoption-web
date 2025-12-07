// backend/utils/socketHelper.js
let io = null;

const setSocketIO = (socketIO) => {
    io = socketIO;
};

const getSocketIO = () => {
    return io;
};

const emitAdminNotification = (notificationType, data) => {
    if (io) {
        io.to('admin-room').emit('admin_notification', {
            type: notificationType,
            data: data,
            timestamp: new Date().toISOString()
        });
    }
};

module.exports = {
    setSocketIO,
    getSocketIO,
    emitAdminNotification
};
