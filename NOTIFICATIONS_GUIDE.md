# Real-time Notifications System với Socket.IO

## 📋 Tổng Quan

Hệ thống thông báo thời gian thực cho Pet Adoption Platform, cho phép users nhận được cập nhật ngay lập tức về:

- Đơn xin nuôi mới
- Duyệt/từ chối bài viết
- Phản hồi Q&A
- Tin nhắn từ users khác
- Nhắc nhở theo dõi sau nhận nuôi
- Cảnh báo từ admin

## 🏗️ Architecture

### Backend Structure

```
backend/
├── models/
│   └── Notification.js          # Database schema
├── controllers/
│   └── notificationController.js # API endpoints
├── routes/
│   └── notifications.js          # Routes
├── utils/
│   ├── socketHelper.js          # Socket.IO helpers
│   ├── setupSocketIO.js         # Socket.IO event handlers
│   └── notificationHelpers.js   # Notification creation helpers
└── jobs/
    └── (Scheduled notifications)
```

### Frontend Structure

```
frontend/src/
├── context/
│   └── SocketContext.jsx         # Socket.IO context
├── hooks/
│   └── useNotification.js        # Notification hook
├── components/
│   ├── NotificationBell.jsx      # Bell icon with dropdown
│   └── NotificationBell.css      # Styling
├── pages/
│   └── NotificationsPage.jsx     # Full notifications page
└── styles/
    └── NotificationsPage.css     # Page styling
```

## 🚀 Quick Start

### 1. Backend Setup

#### Cài đặt dependencies

```bash
npm install socket.io socket.io-client
npm install node-cron  # Nếu dùng scheduled notifications
```

#### Update server.js

```javascript
const express = require("express");
const http = require("http");
const socketIO = require("socket.io");
const setupSocketIO = require("./utils/setupSocketIO");
const { setSocketIO } = require("./utils/socketHelper");

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});

// Setup Socket.IO
setupSocketIO(io);
setSocketIO(io);

// Mount notification routes
app.use("/api/notifications", require("./routes/notifications"));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} with Socket.IO`);
});
```

#### Database Migration (MongoDB)

```bash
# Notification model sẽ tự tạo collection khi dùng
# Không cần migration thêm
```

### 2. Frontend Setup

#### Add Socket Provider vào App.jsx

```jsx
import { SocketProvider } from "./context/SocketContext";
import { NotificationBell } from "./components/NotificationBell";

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Header>
          {/* Thêm notification bell */}
          <NotificationBell />
        </Header>

        <Routes>
          <Route path="/notifications" element={<NotificationsPage />} />
          {/* ... other routes */}
        </Routes>
      </SocketProvider>
    </AuthProvider>
  );
}
```

#### Update .env

```env
REACT_APP_API_URL=http://localhost:3000
```

## 📡 API Endpoints

### Get Notifications

```bash
GET /api/notifications?page=1&limit=20&isRead=false&type=adoption_request_received

Response:
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "recipientId": "...",
      "type": "adoption_request_received",
      "title": "Nhận được đơn xin nuôi",
      "message": "...",
      "isRead": false,
      "priority": "high",
      "createdAt": "2025-12-15T10:30:00Z",
      "timeAgo": "2 giờ trước"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "limit": 20,
    "pages": 1
  }
}
```

### Get Unread Count

```bash
GET /api/notifications/unread-count

Response:
{
  "success": true,
  "unreadCount": 5
}
```

### Mark as Read

```bash
PUT /api/notifications/:notificationId/read

Response:
{
  "success": true,
  "data": { /* updated notification */ }
}
```

### Mark All as Read

```bash
PUT /api/notifications/read-all

Response:
{
  "success": true,
  "message": "Đã đánh dấu tất cả thông báo là đã đọc"
}
```

### Delete Notification

```bash
DELETE /api/notifications/:notificationId

Response:
{
  "success": true,
  "message": "Thông báo đã bị xóa"
}
```

### Delete All Notifications

```bash
DELETE /api/notifications

Response:
{
  "success": true,
  "message": "Tất cả thông báo đã bị xóa"
}
```

## 🔌 Socket.IO Events

### Client → Server Events

#### send_message

```javascript
socket.emit("send_message", {
  chatRoomId: "room123",
  message: "Hello!",
  recipientId: "user456",
});
```

#### user_typing

```javascript
socket.emit("user_typing", "room123");
```

#### user_stopped_typing

```javascript
socket.emit("user_stopped_typing", "room123");
```

#### question_answered

```javascript
socket.emit("question_answered", {
  questionId: "qa123",
  questionerId: "user456",
  answerId: "answer123",
});
```

#### pet_post_moderation_result

```javascript
socket.emit("pet_post_moderation_result", {
  posterId: "user123",
  postId: "pet456",
  status: "approved", // 'approved' | 'rejected'
});
```

### Server → Client Events

#### new_notification

```javascript
socket.on("new_notification", (data) => {
  console.log("New notification:", data.notification);
  console.log("Unread count:", data.unreadCount);
});
```

#### message_received

```javascript
socket.on("message_received", (data) => {
  console.log("New message from:", data.senderId);
  console.log("Message:", data.message);
});
```

#### user_typing / user_stopped_typing

```javascript
socket.on("user_typing", (data) => {
  console.log(`User ${data.userId} is typing...`);
});
```

#### user_joined_chat / user_left_chat

```javascript
socket.on("user_joined_chat", (data) => {
  console.log(`User ${data.userId} joined chat`);
});

socket.on("user_left_chat", (data) => {
  console.log(`User ${data.userId} left chat`);
});
```

#### admin_notification

```javascript
socket.on("admin_notification", (data) => {
  console.log("Admin alert:", data.type, data.data);
});
```

#### user_status_changed

```javascript
socket.on("user_status_changed", (data) => {
  console.log(`User ${data.userId} is now ${data.status}`);
});
```

## 🪝 Using useNotification Hook

```javascript
import { useNotification } from "../hooks/useNotification";

function MyComponent() {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotification();

  useEffect(() => {
    // Fetch khi mount
    fetchNotifications(1, 20);
  }, []);

  return (
    <div>
      <h2>Notifications ({unreadCount})</h2>

      {notifications.map((notif) => (
        <div key={notif._id}>
          <h3>{notif.title}</h3>
          <p>{notif.message}</p>

          {!notif.isRead && (
            <button onClick={() => markAsRead(notif._id)}>
              Đánh dấu đã đọc
            </button>
          )}

          <button onClick={() => deleteNotification(notif._id)}>Xóa</button>
        </div>
      ))}
    </div>
  );
}
```

## 📨 Sending Notifications

### Từ Controllers

```javascript
const { notifyAdoptionRequestReceived } = require('../utils/notificationHelpers');

// Khi adoption request được submit
const adoptionRequest = await AdoptionRequest.create({...});
await notifyAdoptionRequestReceived(
  petOwnerId,
  adopterId,
  petId,
  adoptionRequest._id
);
```

### List các helper functions

| Function                        | Usage                            |
| ------------------------------- | -------------------------------- |
| `notifyAdoptionRequestReceived` | Pet owner nhận adoption request  |
| `notifyAdoptionRequestApproved` | Adopter - request được approve   |
| `notifyAdoptionRequestRejected` | Adopter - request bị reject      |
| `notifyAdoptionFollowUp`        | Follow-up reminder sau nhận nuôi |
| `notifyQuestionAnswered`        | Question được trả lời            |
| `notifyAnswerMarkedHelpful`     | Answer được mark helpful         |
| `notifyPetPostApproved`         | Pet post được approve            |
| `notifyPetPostRejected`         | Pet post bị reject               |
| `notifyMessageReceived`         | Tin nhắn mới                     |
| `notifyFeedbackResponse`        | Admin phản hồi feedback          |
| `notifyPetAdopted`              | Pet được nhận nuôi               |
| `notifyAdminContentFlagged`     | Content flagged alert            |
| `notifyAdminNewAdoptionRequest` | New adoption request alert       |

## ⏰ Scheduled Notifications (Cron Job)

Tạo file `backend/jobs/scheduleFollowUpReminders.js`:

```javascript
const cron = require("node-cron");
const AdoptionRequest = require("../models/AdoptionRequest");
const { notifyAdoptionFollowUp } = require("../utils/notificationHelpers");

// Chạy mỗi ngày lúc 9 sáng
cron.schedule("0 9 * * *", async () => {
  console.log("Running follow-up reminder job...");

  // Tìm requests được approve 7 ngày trước
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const requests = await AdoptionRequest.find({
    status: "approved",
    approvedAt: {
      $gte: new Date(sevenDaysAgo.getTime() - 1000),
      $lt: new Date(sevenDaysAgo.getTime() + 1000),
    },
  });

  for (const request of requests) {
    await notifyAdoptionFollowUp(request.adopterId, request._id, 7);
  }
});
```

Thêm vào server.js:

```javascript
require("./jobs/scheduleFollowUpReminders");
```

## 🔐 Security & Authentication

### Socket.IO JWT Verification

```javascript
// setupSocketIO.js - middleware tự động verify JWT token
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (error) {
    next(new Error("Authentication error"));
  }
});
```

### API Route Protection

```javascript
// Tất cả notification endpoints require auth middleware
router.use(auth);
```

## 🎨 Notification UI Customization

### Priority Colors

- `urgent`: Red (#dc3545)
- `high`: Orange (#fd7e14)
- `normal`: Blue (#0d6efd)
- `low`: Gray (#6c757d)

### Customize NotificationBell Component

```jsx
// Change bell icon
<svg>...</svg>

// Change dropdown width
.notification-dropdown {
  width: 500px; // Tăng từ 400px
}

// Change colors
.notification-badge {
  background-color: #your-color;
}
```

## 🧪 Testing

### Test endpoint (Admin only)

```bash
POST /admin/test-notification
Body: {
  "userId": "user_id",
  "type": "adoption_request_received"
}
```

### Test Socket.IO Events

```javascript
// Browser console
const socket = io("http://localhost:3000", {
  auth: {
    token: localStorage.getItem("token"),
  },
});

socket.on("new_notification", (data) => {
  console.log("Received notification:", data);
});

// Trigger test
fetch("/api/admin/test-notification", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
  body: JSON.stringify({
    userId: "your_user_id",
    type: "adoption_request_received",
  }),
});
```

## 📊 Database Schema

### Notification Model

```javascript
{
  _id: ObjectId,
  recipientId: ObjectId,           // User nhận notification
  senderId: ObjectId | null,       // User gửi (null = system)
  type: String,                    // Loại notification
  title: String,                   // Tiêu đề
  message: String,                 // Nội dung
  isRead: Boolean,                 // Đã đọc chưa
  readAt: Date | null,            // Thời gian đọc
  isDeleted: Boolean,              // Đã xóa chưa
  priority: String,                // urgent | high | normal | low
  actionUrl: String | null,        // Click redirect đến đây
  relatedResource: {
    resourceType: String,          // pet | adoption_request | qa | ...
    resourceId: ObjectId
  },
  metadata: Mixed,                 // Dữ liệu bổ sung (JSON)
  createdAt: Date,
  updatedAt: Date
}

// Indexes
- { recipientId: 1, isRead: 1, createdAt: -1 }
- { recipientId: 1, type: 1, isRead: 1 }
- { createdAt: -1 }
```

## 🐛 Troubleshooting

### Socket.IO không kết nối

```javascript
// Check console for errors
// Verify token is passed correctly
const socket = io("http://localhost:3000", {
  auth: {
    token: localStorage.getItem("token"),
  },
});

// Check CORS settings in server
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});
```

### Notifications không show up

1. Check Browser DevTools > Network > WebSocket
2. Verify user is logged in and has valid token
3. Check database có notification được tạo
4. Check Socket event handler được attached

### Performance Issues

- Paginate notifications query (default 20 per page)
- Add indexes trên frequently queried fields (done ✓)
- Consider archiving old notifications

## 📝 Notification Types

| Type                          | Recipient       | Priority | When                           |
| ----------------------------- | --------------- | -------- | ------------------------------ |
| `adoption_request_received`   | Pet owner       | high     | New adoption request submitted |
| `adoption_request_approved`   | Adopter         | high     | Admin approved request         |
| `adoption_request_rejected`   | Adopter         | high     | Admin rejected request         |
| `adoption_follow_up_reminder` | Adopter         | normal   | 7/30 days after adoption       |
| `qa_question_answered`        | Questioner      | normal   | Answer posted                  |
| `qa_answer_marked_helpful`    | Answerer        | low      | Answer marked helpful          |
| `pet_post_approved`           | Pet owner       | normal   | Post approved                  |
| `pet_post_rejected`           | Pet owner       | high     | Post rejected                  |
| `message_received`            | Recipient       | normal   | New message                    |
| `feedback_response`           | Feedback author | normal   | Admin responds                 |
| `pet_adopted`                 | Pet owner       | high     | Pet adopted                    |
| `admin_alert`                 | Admin           | high     | Needs action                   |
| `system_alert`                | User            | normal   | System message                 |

## 🚀 Production Deployment

### Environment Variables

```env
# Backend
NODE_ENV=production
SOCKET_IO_CORS_ORIGIN=https://yourdomain.com
JWT_SECRET=your_secret_key
DB_URL=mongodb+srv://...

# Frontend
REACT_APP_API_URL=https://api.yourdomain.com
```

### Database Indexes (Run once)

```javascript
db.notifications.createIndex({ recipientId: 1, isRead: 1, createdAt: -1 });
db.notifications.createIndex({ recipientId: 1, type: 1, isRead: 1 });
db.notifications.createIndex({ createdAt: -1 });
```

### Scale Socket.IO with Redis

```javascript
const redisAdapter = require("@socket.io/redis-adapter");
const { createClient } = require("redis");

const pubClient = createClient({ host: "redis-server" });
const subClient = pubClient.duplicate();

io.adapter(redisAdapter(pubClient, subClient));
```

## 📚 Additional Resources

- [Socket.IO Documentation](https://socket.io/docs)
- [MongoDB Notifications Patterns](https://docs.mongodb.com/manual/)
- [Real-time Web Apps Best Practices](https://www.ably.io/)

---

**Version:** 1.0.0  
**Last Updated:** 2025-12-15  
**Maintained by:** Pet Adoption Platform Team
