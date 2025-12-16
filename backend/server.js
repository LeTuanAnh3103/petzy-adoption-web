// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const passport = require('passport');
const path = require('path');
const { startPetCronJobs } = require('./jobs/updateWaitingDays');
const {spawn} = require('child_process');
// Import HTTP và Socket.IO
const http = require('http');
const { Server } = require("socket.io");

// Import Swagger
const { specs, swaggerUi } = require('./swagger');

// Import Models
const User = require('./models/User');
const Message = require('./models/Message');
const Conversation = require('./models/Conversation');

// Import socket helper
const { setSocketIO } = require('./utils/socketHelper');

// Import rate limiters - TEMPORARILY DISABLED
// const { 
//   apiLimiter,
//   loginLimiter,
//   registerLimiter,
//   createPetLimiter,
//   chatLimiter,
//   postQuestionLimiter,
//   postAnswerLimiter,
//   upvoteLimiter,
//   replyLimiter,
//   reportLimiter,
//   feedbackLimiter
// } = require('./middleware/rateLimiter');

const app = express();
const server = http.createServer(app); // Tạo server HTTP

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Set io instance to socket helper for use in other modules
setSocketIO(io);

// Kết nối DB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Failed:', err.message);
        process.exit(1);
    });

// Middlewares
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://localhost'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));
app.use(express.json());
app.use(passport.initialize());
require('./config/passport')(passport);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// =====================================================
// SWAGGER UI DOCUMENTATION
// =====================================================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    swaggerOptions: {
        url: '/api-docs.json'
    }
}));

// Serve Swagger JSON
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
});

console.log('📚 API Documentation available at: http://localhost:3000/api-docs');

// Apply general API rate limiter to all routes
// TEMPORARILY DISABLED FOR DEVELOPMENT
// app.use('/api/', apiLimiter);

// Healthcheck for Render/containers
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.head('/health', (req, res) => {
    res.status(200).end();
});
// Routes API with specific rate limiters
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/feedback', require('./routes/feedback'));
// TEMPORARILY DISABLED: app.use('/api/chat', chatLimiter, require('./routes/chat'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/care-guides', require('./routes/careGuides'));
app.use('/api/qa', require('./routes/qa'));
app.use('/api/adoption-requests', require('./routes/adoptionRequests'));
app.use('/api/notifications', require('./routes/notifications'));

// --- LOGIC SOCKET.IO ---
io.on('connection', (socket) => {
    console.log(`[Socket.IO] User Connected: ${socket.id}`);

    // 1. Join Room (ĐÚNG - Đây là chìa khóa để real-time hoạt động)
socket.on('join_room', (userId) => {
        // 2. Log khi nhận lệnh join
        console.log(`📥 [DEBUG] Received 'join_room' request from Socket ${socket.id}`);
        console.log(`   👉 Requesting to join ID: ${userId} (Type: ${typeof userId})`);

        if (!userId) {
            console.log("   ❌ ERROR: UserId is missing or null!");
            return;
        }

        // Thực hiện Join
        socket.join(userId);

        // 3. KIỂM TRA LẠI xem đã vào chưa (Quan trọng nhất)
        // Lấy danh sách các phòng mà socket này đang tham gia
        const rooms = Array.from(socket.rooms);
        console.log(`   ✅ [DEBUG] Socket ${socket.id} is now in rooms:`, rooms);

        // Kiểm tra xem phòng userId có tồn tại trong hệ thống không
        const roomSize = io.sockets.adapter.rooms.get(userId)?.size || 0;
        console.log(`   📊 [DEBUG] Room '${userId}' has ${roomSize} active sockets.`);
    });

    socket.on('join_admin_room', () => {
        socket.join('admin-room');
        console.log(`[Socket.IO] Admin joined admin-room`);
    });

    // 2. Xử lý gửi tin nhắn
    socket.on('send_message', async ({ senderId, recipientId, content, petId, conversationId }) => {
        console.log(`[Socket.IO] Msg from ${senderId} to ${recipientId}`);

        try {
            // --- VALIDATION: Tránh crash server ---
            if (!mongoose.Types.ObjectId.isValid(senderId) || !mongoose.Types.ObjectId.isValid(recipientId)) {
                console.error("❌ Invalid ID provided");
                return;
            }

            const senderObjectId = new mongoose.Types.ObjectId(senderId);
            const recipientObjectId = new mongoose.Types.ObjectId(recipientId);

            let conversation;

            // A. Tìm hoặc Tạo Conversation
            if (conversationId && mongoose.Types.ObjectId.isValid(conversationId)) {
                conversation = await Conversation.findById(conversationId);
            }

            if (!conversation) {
                let query = { participants: { $all: [senderObjectId, recipientObjectId] } };
                if (petId && mongoose.Types.ObjectId.isValid(petId)) {
                    query.pet = new mongoose.Types.ObjectId(petId);
                }
                conversation = await Conversation.findOne(query);
            }

            if (!conversation) {
                const newConvoData = {
                    participants: [senderObjectId, recipientObjectId],
                    lastMessage: content,
                    lastMessageDate: Date.now()
                };
                if (petId && mongoose.Types.ObjectId.isValid(petId)) {
                    newConvoData.pet = new mongoose.Types.ObjectId(petId);
                }
                conversation = new Conversation(newConvoData);
                await conversation.save();
            } else {
                conversation.lastMessage = content;
                conversation.lastMessageDate = Date.now();
                await conversation.save();
            }

            // B. Lưu Message
            const newMessage = new Message({
                conversationId: conversation._id,
                sender: senderObjectId,
                recipient: recipientObjectId,
                content: content,
                isRead: false
            });
            await newMessage.save();

            // C. Populate thông tin Sender để hiển thị đẹp ở Frontend
            // (Frontend cần avatar, name của người gửi ngay lập tức)
            const populatedMessage = await newMessage.populate('sender', 'name avatarUrl');

            // D. Socket: Gửi tin nhắn
            // Gửi cho người nhận
            io.to(recipientId).emit('receive_message', populatedMessage);
            // Gửi lại cho người gửi (để xác nhận đã lưu thành công và cập nhật UI chính xác)
            socket.emit('receive_message', populatedMessage);

            // E. Xử lý Notification (Chạy song song không cần await để tin nhắn đi nhanh hơn)
            (async () => {
                const senderInfo = await User.findById(senderObjectId).select('name');
                const notification = new Notification({
                    recipientId: recipientObjectId,
                    senderId: senderObjectId,
                    type: 'message_received',
                    title: `Tin nhắn mới từ ${senderInfo?.name || 'Người dùng'}`,
                    message: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
                    relatedResource: { resourceType: 'Conversation', resourceId: conversation._id },
                    actionUrl: `/chat`, // Frontend sẽ dùng cái này để redirect
                    isRead: false
                });
                await notification.save();

                const unreadNotifCount = await Notification.countDocuments({
                    recipientId: recipientObjectId, isRead: false
                });

                // Bắn thông báo real-time
                io.to(recipientId).emit('new_notification', {
                    notification: notification,
                    unreadCount: unreadNotifCount
                });

                // Cập nhật list chat bên trái
                io.to(recipientId).emit('conversation_updated', {
                    conversationId: conversation._id,
                    lastMessage: content,
                    lastMessageDate: conversation.lastMessageDate,
                    senderId: senderObjectId // Để biết ai vừa nhắn mà bold lên
                });
                
                // Cập nhật list chat cho chính mình (để nó nhảy lên đầu)
                socket.emit('conversation_updated', {
                    conversationId: conversation._id,
                    lastMessage: content,
                    lastMessageDate: conversation.lastMessageDate
                });
            })().catch(err => console.error("Notification Error:", err));

        } catch (err) {
            console.error('!!! [Socket.IO] ERROR:', err);
        }
    });

    // Đánh dấu đã đọc
    socket.on('mark_as_read', async ({ senderId, recipientId }) => {
        console.log(`\n3️⃣ [DEBUG SERVER] Nhận lệnh 'mark_as_read'`);
    console.log(`   👉 Người đọc (Recipient): ${recipientId}`);
    console.log(`   👉 Người cần báo tin (Sender): ${senderId}`);
       try {
        const Message = require('./models/Message'); // Import model

        // 1. Cập nhật DB: Tìm tất cả tin nhắn từ Sender gửi cho Recipient mà chưa đọc -> set đã đọc
        await Message.updateMany(
            { sender: senderId, recipient: recipientId, isRead: false },
            { $set: { isRead: true } }
        );

        console.log(`[Socket] User ${recipientId} marked messages from ${senderId} as read`);

        // 2. Báo ngược lại cho người Gửi (Sender) biết là tin nhắn đã được đọc
        // gửi kèm 'byUser' là ID của người vừa đọc
        io.to(senderId).emit('messages_read', { byUser: recipientId });

    } catch (err) {
        console.error("Error marking as read:", err);
    }
    });

    socket.on('disconnect', () => {
        // console.log(`[Socket.IO] Disconnected: ${socket.id}`);
    });
});
// --- KẾT THÚC LOGIC SOCKET.IO ---

// ======================================================
// 🚀 TÍCH HỢP TỰ ĐỘNG CHẠY PYTHON AI SERVICE
// ======================================================
let pythonProcess = null;

const startPythonService = () => {
    console.log("🤖 Đang khởi động AI Service (Python)...");

    // Lệnh chạy: python ai_service.py
    // Lưu ý: Nếu máy bạn dùng lệnh 'python3' thì sửa chữ 'python' thành 'python3'
    const scriptPath = path.join(__dirname, 'ai_services.py');
    pythonProcess = spawn('python', [scriptPath]);

    // 1. Lắng nghe Log từ Python in ra (print)
    pythonProcess.stdout.on('data', (data) => {
        console.log(`[AI Service]: ${data.toString().trim()}`);
    });

    // 2. Lắng nghe Lỗi từ Python
    pythonProcess.stderr.on('data', (data) => {
        const message = data.toString().trim();
        // Nếu là thông báo khởi động của Flask thì in log thường, không báo lỗi
        if (message.includes('Running on') || message.includes('Debugger') || message.includes('Restarting')) {
            console.log(`[AI Info]: ${message}`);
        } else {
            console.error(`[AI Error]: ${message}`);
        }
    });

    // 3. Xử lý khi Python bị tắt bất ngờ
    pythonProcess.on('close', (code) => {
        console.log(`⚠️ AI Service đã tắt với mã: ${code}`);
    });
};

// Gọi hàm khởi động
startPythonService();

// QUAN TRỌNG: Tự động giết process Python khi tắt Node.js
// Nếu không có đoạn này, khi bạn tắt server, Python vẫn chạy ngầm gây tốn RAM
const cleanup = () => {
    if (pythonProcess) {
        console.log('\n🛑 Đang tắt AI Service...');
        pythonProcess.kill();
    }
    process.exit();
};

// Lắng nghe lệnh tắt (Ctrl + C)
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// ======================================================

// 404 handler - Must come before error handler
app.use((req, res) => {
  res.status(404).json({ msg: 'Route not found' });
});

// Centralized JSON error handler (keeps frontend from parsing HTML)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    startPetCronJobs();
});