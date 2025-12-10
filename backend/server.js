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

// Import Models
const User = require('./models/User');
const Message = require('./models/Message');
const Conversation = require('./models/Conversation');

// Import socket helper
const { setSocketIO } = require('./utils/socketHelper');

// Import rate limiters
const { 
  apiLimiter,
  loginLimiter,
  registerLimiter,
  createPetLimiter,
  chatLimiter,
  postQuestionLimiter,
  postAnswerLimiter,
  upvoteLimiter,
  replyLimiter,
  reportLimiter,
  feedbackLimiter
} = require('./middleware/rateLimiter');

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
app.use(cors());
app.use(express.json());
app.use(passport.initialize());
require('./config/passport')(passport);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Apply general API rate limiter to all routes
app.use('/api/', apiLimiter);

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
app.use('/api/chat', chatLimiter, require('./routes/chat'));
app.use('/api/care-guides', require('./routes/careGuides'));
app.use('/api/qa', require('./routes/qa'));

// --- LOGIC SOCKET.IO ---
io.on('connection', (socket) => {
    console.log(`[Socket.IO] User Connected: ${socket.id}`);

    socket.on('join_room', (userId) => {
        socket.join(userId);
        console.log(`[Socket.IO] User ${userId} joined room ${userId}`);
    });

    // Admin joins special admin room for notifications
    socket.on('join_admin_room', () => {
        socket.join('admin-room');
        console.log(`[Socket.IO] Admin joined admin-room`);
    });

socket.on('send_message', async ({ senderId, recipientId, content, petId, conversationId }) => {
        console.log(`[Socket.IO] Msg: "${content}" | Pet: ${petId} | ConvoID: ${conversationId}`);
        
        try {
            // 1. Ép kiểu String sang ObjectId để tìm kiếm chính xác
            const senderObjectId = new mongoose.Types.ObjectId(senderId);
            const recipientObjectId = new mongoose.Types.ObjectId(recipientId);
            
            let conversation;
            
            // 2. Nếu có conversationId, dùng nó trước (từ Inbox)
            if (conversationId) {
                conversation = await Conversation.findById(conversationId);
            }
            
            // 3. Nếu không có conversationId, tìm theo participants và petId
            if (!conversation) {
                let query = {
                    participants: { $all: [senderObjectId, recipientObjectId] }
                };

                if (petId) {
                    query.pet = new mongoose.Types.ObjectId(petId);
                }

                conversation = await Conversation.findOne(query);
            }

            // 4. Nếu chưa có -> TẠO MỚI
            if (!conversation) {
                console.log(`[Socket.IO] Creating NEW conversation...`);
                const newConvoData = {
                    participants: [senderObjectId, recipientObjectId],
                    lastMessage: content,
                    lastMessageDate: Date.now()
                };
                if (petId) newConvoData.pet = new mongoose.Types.ObjectId(petId);

                conversation = new Conversation(newConvoData);
                await conversation.save();
            } else {
                // 5. Nếu đã có -> CẬP NHẬT
                console.log(`[Socket.IO] Using EXISTING conversation: ${conversation._id}`);
                conversation.lastMessage = content;
                conversation.lastMessageDate = Date.now();
                await conversation.save();
            }

            // 6. Lưu tin nhắn
            const newMessage = new Message({
                conversationId: conversation._id,
                sender: senderObjectId,
                recipient: recipientObjectId,
                content: content,
                isRead: false
            });
            await newMessage.save();

            // 7. Gửi socket
            io.to(recipientId).emit('receive_message', newMessage);
            socket.emit('receive_message', newMessage);

        } catch (err) {
            console.error('!!! [Socket.IO] ERROR:', err);
        }
    });

    // Đánh dấu đã đọc
    socket.on('mark_as_read', async ({ senderId, recipientId }) => {
        try {
            await Message.updateMany(
                { sender: senderId, recipient: recipientId, isRead: false },
                { $set: { isRead: true } }
            );
            io.to(senderId).emit('messages_read', { byUser: recipientId });
        } catch (err) { console.error(err); }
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

// Centralized JSON error handler (keeps frontend from parsing HTML)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    startPetCronJobs();
});