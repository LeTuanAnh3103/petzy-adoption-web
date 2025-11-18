// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const passport = require('passport');
const path = require('path');
const { startPetCronJobs } = require('./jobs/updateWaitingDays');

// === SỬA LỖI 1: Import HTTP và Socket.IO ===
const http = require('http');
const { Server } = require("socket.io");

// Import Models cho Socket.IO
const User = require('./models/User');
const Message = require('./models/Message');
const Conversation = require('./models/Conversation');

const app = express();

// === SỬA LỖI 2: Tạo server HTTP từ app Express ===
const server = http.createServer(app);

// === SỬA LỖI 3: Khởi tạo Socket.IO server (io) ===
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // URL của frontend
        methods: ["GET", "POST"]
    }
});

// Kết nối DB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Middlewares
app.use(cors());
app.use(express.json());
app.use(passport.initialize());
require('./config/passport')(passport);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/chat', require('./routes/chat'));

// --- LOGIC SOCKET.IO ---
// Code này bây giờ sẽ hoạt động vì 'io' đã được định nghĩa đúng
io.on('connection', (socket) => {
    console.log(`[Socket.IO] User Connected: ${socket.id}`);

    socket.on('join_room', (userId) => {
        socket.join(userId);
        console.log(`[Socket.IO] User ${userId} joined room ${userId}`);
    });

    socket.on('send_message', async ({ senderId, recipientId, content }) => {
        console.log(`[Socket.IO] Event 'send_message' received:`, { senderId, recipientId, content });
        try {
            let conversation = await Conversation.findOne({
                participants: { $all: [senderId, recipientId] }
            });

            if (!conversation) {
                console.log(`[Socket.IO] No conversation found. Creating new one...`);
                conversation = new Conversation({
                    participants: [senderId, recipientId]
                });
                await conversation.save();
            }
            
            const newMessage = new Message({
                conversationId: conversation._id,
                sender: senderId,
                recipient: recipientId,
                content: content
            });
            await newMessage.save();

            io.to(recipientId).emit('receive_message', newMessage);
            socket.emit('receive_message', newMessage);

        } catch (err) {
            console.error('!!! [Socket.IO] CRITICAL ERROR handling message:', err);
        }
    });

    socket.on('disconnect', () => {
        console.log(`[Socket.IO] User Disconnected: ${socket.id}`);
    });
});
// --- KẾT THÚC LOGIC SOCKET.IO ---

const PORT = process.env.PORT || 5000;

// === SỬA LỖI 4: Dùng server.listen thay vì app.listen ===
server.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    startPetCronJobs();
});