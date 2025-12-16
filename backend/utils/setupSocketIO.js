const jwt = require('jsonwebtoken');
const {
    addUserSocket,
    removeUserSocket,
    notifyUserStatus,
} = require('./socketHelper');
const { notifyMessageReceived } = require('./notificationHelpers');

const setupSocketIO = (io) => {
    // Middleware: Verify JWT token
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        
        if (!token) {
            return next(new Error('Authentication error'));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            socket.userRole = decoded.role;
            next();
        } catch (error) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        const userId = socket.userId;
        const userRole = socket.userRole;

        // Lưu socket connection
        addUserSocket(userId, socket.id);
        console.log(`✅ User connected: ${userId} (${socket.id})`);

        // Join user's personal room
        socket.join(userId);
        socket.on('join_room', (roomUserId) => {
            // Cho phép join chính room của mình
            if (userId === roomUserId) {
                socket.join(roomUserId);
                console.log(`User ${userId} joined room: ${roomUserId}`);
            }
        });
        // Join admin room nếu user là admin
        if (userRole === 'admin') {
            socket.join('admin-room');
            console.log(`Admin ${userId} joined admin-room`);
        }

        // Notify others that user is online
        notifyUserStatus(userId, 'online');

        // ========== NOTIFICATION EVENTS ==========

        // Lắng nghe khi user nhận notification
        socket.on('notification_received', (data) => {
            console.log(`Notification received by ${userId}:`, data);
            // Có thể log vào database hoặc analytics
        });

        // Lắng nghe khi user đọc notification
        socket.on('notification_read', (notificationId) => {
            console.log(`User ${userId} read notification: ${notificationId}`);
        });

        // ========== CHAT EVENTS ==========

        // User join chat room
        socket.on('join_chat', (chatRoomId) => {
            socket.join(`chat-${chatRoomId}`);
            // console.log(`User joined chat room: ${chatRoomId}`);
        });

        // User leave chat room
socket.on('leave_chat', (chatRoomId) => {
            socket.leave(`chat-${chatRoomId}`);
        });

        // Send message
        socket.on('send_message', async (data) => {
            const { chatRoomId, message, recipientId } = data;
            
            // Gửi tin nhắn ngay lập tức cho người trong phòng chat
            io.to(`chat-${chatRoomId}`).emit('receive_message', { // Frontend bạn đang nghe 'receive_message' hay 'message_received'? Check kỹ.
                sender: userId, // Frontend thường cần object hoặc ID
                content: message,
                createdAt: new Date(),
                _id: new Date().getTime().toString() // Fake ID tạm thời
            });

            // Gửi thông báo realtime (Notification)
            // Lưu ý: data phải khớp với format Frontend mong đợi
            io.to(recipientId).emit('new_notification', {
                notification: {
                    type: 'message',
                    content: `Bạn có tin nhắn mới: ${message.substring(0, 20)}...`,
                    isRead: false,
                    createdAt: new Date()
                },
                unreadCount: undefined // Hoặc tính toán nếu cần
            });
            
            // Xử lý lưu DB (Nên làm bất đồng bộ, không await để tránh block socket nếu DB chậm)
            notifyMessageReceived(recipientId, userId, message, chatRoomId).catch(err => console.error(err));
        });

        // User typing
        socket.on('user_typing', (chatRoomId) => socket.broadcast.to(`chat-${chatRoomId}`).emit('user_typing', { userId }));
        socket.on('user_stopped_typing', (chatRoomId) => socket.broadcast.to(`chat-${chatRoomId}`).emit('user_stopped_typing', { userId }));

        // ========== ADMIN EVENTS ==========

        if (userRole === 'admin') {
            // Admin join moderation room
            socket.on('join_moderation', () => {
                socket.join('moderation-room');
                console.log(`Admin ${userId} joined moderation-room`);
            });

            // Content flagged
            socket.on('content_flagged', (data) => {
                io.to('moderation-room').emit('new_flagged_content', {
                    ...data,
                    flaggedAt: new Date()
                });
            });
        }

        // ========== ADOPTION REQUEST EVENTS ==========

        // Pet owner receive adoption request notification
        socket.on('adoption_request_submitted', (data) => {
            const { petOwnerId, adopterId, petId } = data;
            
            emitUserNotification(petOwnerId, {
                type: 'adoption_request_received',
                title: 'Nhận được đơn xin nuôi',
                message: `Có người muốn xin nuôi chú chó/mèo của bạn`,
                priority: 'high',
                relatedResource: {
                    resourceType: 'adoption_request',
                    resourceId: data.adoptionRequestId
                }
            });
        });

        // ========== Q&A EVENTS ==========

        // Question answered
        socket.on('question_answered', (data) => {
            const { questionId, questionerId, answerId } = data;
            
            emitUserNotification(questionerId, {
                type: 'qa_question_answered',
                title: 'Câu hỏi được trả lời',
                message: `Câu hỏi của bạn vừa được trả lời`,
                relatedResource: {
                    resourceType: 'qa',
                    resourceId: questionId
                }
            });
        });

        // Answer marked helpful
        socket.on('answer_marked_helpful', (data) => {
            const { answerId, answererId } = data;
            
            emitUserNotification(answererId, {
                type: 'qa_answer_marked_helpful',
                title: 'Câu trả lời hữu ích',
                message: `Câu trả lời của bạn được đánh dấu hữu ích`,
                relatedResource: {
                    resourceType: 'qa',
                    resourceId: answerId
                }
            });
        });

        // ========== PET POST EVENTS ==========

        // Pet post moderation
        socket.on('pet_post_moderation_result', (data) => {
            const { posterId, postId, status } = data;
            
            const notifType = status === 'approved' 
                ? 'pet_post_approved' 
                : 'pet_post_rejected';
            
            emitUserNotification(posterId, {
                type: notifType,
                title: status === 'approved' ? 'Bài viết được duyệt' : 'Bài viết bị từ chối',
                message: status === 'approved' 
                    ? 'Bài viết của bạn đã được phê duyệt'
                    : 'Bài viết của bạn không phù hợp với quy định',
                priority: status === 'approved' ? 'normal' : 'high',
                relatedResource: {
                    resourceType: 'pet',
                    resourceId: postId
                }
            });
        });

        // ========== FOLLOW-UP EVENTS ==========

        // Schedule follow-up reminder
        socket.on('schedule_follow_up', (data) => {
            const { userId: followUpUserId, adoptionRequestId, days } = data;
            
            // Tính thời gian gửi reminder
            const reminderTime = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
            
            console.log(`Follow-up reminder scheduled for user ${followUpUserId} in ${days} days`);
            // Lưu vào database và set cron job để gửi reminder sau
        });

        // ========== DISCONNECT ==========

        socket.on('disconnect', () => {
            removeUserSocket(userId);
            notifyUserStatus(userId, 'offline');
            console.log(`User ${userId} disconnected`);
        });

        // ========== ERROR HANDLING ==========

        socket.on('error', (error) => {
            console.error(`Socket error for user ${userId}:`, error);
        });
    });
};

module.exports = setupSocketIO;
