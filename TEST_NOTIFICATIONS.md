# 🧪 Hướng dẫn Test Thông báo (Notifications)

## 1️⃣ CHUẨN BỊ

### Yêu cầu

- ✅ Backend chạy trên `http://localhost:3000`
- ✅ Frontend chạy trên `http://localhost:5173`
- ✅ MongoDB chạy
- ✅ 2 user account (hoặc tạo mới)

### Tools cần

- **Postman** hoặc **curl** (test API)
- **Chrome DevTools** (Network tab + Console)
- **MongoDB Compass** (view database)

---

## 2️⃣ TEST NHANH (5 phút)

### Step 1: Đăng nhập 2 user khác nhau

```
1. User A: http://localhost:5173 → Login
2. User B: http://localhost:5173 (tab khác) → Login
```

### Step 2: User A gửi tin nhắn cho User B

```
1. User A → Chat → Chọn User B
2. Gửi tin nhắn
3. Kiểm tra User B:
   - ✅ Thông báo realtime (nếu đang online)
   - ✅ Badge cập nhật
```

### Step 3: Kiểm tra NotificationsPage

```
1. User B → Click chuông thông báo
2. Hoặc vào /notifications
3. Xem tin nhắn notification có xuất hiện không
```

### Step 4: Kiểm tra Database

```
1. MongoDB Compass
2. Database: pet_adoption_db
3. Collection: notifications
4. Xem có record notification mới không
```

---

## 3️⃣ TEST CHI TIẾT (API)

### Test 1: Tạo Adoption Request Notification

**User: Pet Owner**

```bash
# 1. Login lấy token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d {
    "email": "owner@example.com",
    "password": "password123"
  }

# Response sẽ có token, copy token này
# TOKEN_OWNER="abc123..."
```

**User: Adopter**

```bash
# 2. Adopter submit adoption request
curl -X POST http://localhost:3000/api/adoption-requests \
  -H "Content-Type: application/json" \
  -H "x-auth-token: TOKEN_ADOPTER" \
  -d {
    "petId": "PET_ID_HERE",
    "petOwnerId": "OWNER_ID_HERE",
    "message": "I want to adopt this pet!"
  }

# Response có adoptionRequestId
```

**Owner nhận notification:**

```bash
# 3. Owner kiểm tra notifications
curl -X GET http://localhost:3000/api/notifications \
  -H "x-auth-token: TOKEN_OWNER"

# Response:
# {
#   "type": "adoption_request_received",
#   "title": "Nhận được đơn xin nuôi",
#   "status": ✅ RECEIVED!
# }
```

---

### Test 2: Tin nhắn (Message Notification)

```bash
# 1. User A lấy token
TOKEN_A="abc123..."

# 2. User B lấy token
TOKEN_B="def456..."

# 3. User A gửi tin nhắn cho User B
curl -X POST http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "x-auth-token: TOKEN_A" \
  -d {
    "recipientId": "USER_B_ID",
    "message": "Hello User B!"
  }

# 4. User B kiểm tra notifications
curl -X GET http://localhost:3000/api/notifications \
  -H "x-auth-token: TOKEN_B"

# Expected:
# {
#   "type": "message_received",
#   "title": "Tin nhắn mới",
#   "message": "Hello User B!"
# }
```

---

### Test 3: Q&A Notification

```bash
# 1. User A đặt câu hỏi
curl -X POST http://localhost:3000/api/qa \
  -H "Content-Type: application/json" \
  -H "x-auth-token: TOKEN_A" \
  -d {
    "title": "Chó của tôi ăn được gì?",
    "content": "Tôi có chó nhưng không biết nên cho nó ăn gì..."
  }

# Get questionId từ response

# 2. User B trả lời
curl -X POST http://localhost:3000/api/qa/QUESTION_ID/answers \
  -H "Content-Type: application/json" \
  -H "x-auth-token: TOKEN_B" \
  -d {
    "content": "Chó có thể ăn thịt gà, cá, rau xanh..."
  }

# 3. User A kiểm tra notifications
curl -X GET http://localhost:3000/api/notifications \
  -H "x-auth-token: TOKEN_A"

# Expected:
# {
#   "type": "qa_question_answered",
#   "title": "Câu hỏi được trả lời"
# }
```

---

## 4️⃣ TEST REALTIME (Socket.IO)

### Mở DevTools và kiểm tra

```javascript
// Mở Chrome DevTools → Console

// 1. Kiểm tra Socket.IO kết nối
// (Nên thấy log "Socket connected: socket_id_here")

// 2. Gửi event test
socket.emit("send_message", {
  chatRoomId: "room_id",
  message: "Test message",
  recipientId: "user_id",
});

// 3. Lắng nghe event
socket.on("new_notification", (data) => {
  console.log("✅ Notification received:", data);
});

// 4. Xem Network tab
// Filter: WS (WebSocket)
// Xem các message gửi/nhận realtime
```

---

## 5️⃣ TEST UNREAD COUNT

```bash
# Lấy số unread
curl -X GET http://localhost:3000/api/notifications/unread-count \
  -H "x-auth-token: TOKEN"

# Response:
# {
#   "count": 3
# }
```

---

## 6️⃣ TEST MARK AS READ

```bash
# Mark một notification
curl -X PUT http://localhost:3000/api/notifications/NOTIFICATION_ID/read \
  -H "x-auth-token: TOKEN"

# Mark tất cả
curl -X PUT http://localhost:3000/api/notifications/read-all \
  -H "x-auth-token: TOKEN"

# Kiểm tra lại count
curl -X GET http://localhost:3000/api/notifications/unread-count \
  -H "x-auth-token: TOKEN"
# count phải = 0
```

---

## 7️⃣ TEST DELETE NOTIFICATION

```bash
# Xóa một notification
curl -X DELETE http://localhost:3000/api/notifications/NOTIFICATION_ID \
  -H "x-auth-token: TOKEN"

# Xóa tất cả
curl -X DELETE http://localhost:3000/api/notifications \
  -H "x-auth-token: TOKEN"
```

---

## 8️⃣ KIỂM TRA DATABASE

### Mở MongoDB Compass

```
1. Connect: mongodb://localhost:27017
2. Database: pet_adoption_db
3. Collection: notifications

Xem các trường:
- type: adoption_request_received, message_received, qa_question_answered, ...
- recipientId: user nhận thông báo
- senderId: user gửi
- isRead: true/false
- priority: high, normal, low
- createdAt: timestamp
```

---

## 9️⃣ CHECKLIST TEST TOÀN BỘ

- [ ] **Tin nhắn**

  - [ ] Gửi tin nhắn → notification xuất hiện
  - [ ] Lưu vào database
  - [ ] Realtime notification (Socket.IO)
  - [ ] Mark as read → isRead = true
  - [ ] Delete → notification xóa

- [ ] **Adoption Request**

  - [ ] Submit request → owner nhận notification
  - [ ] Approve → adopter nhận notification
  - [ ] Reject → adopter nhận notification

- [ ] **Q&A**

  - [ ] Post question
  - [ ] Someone answers → question author nhận notification
  - [ ] Answer marked helpful → answerer nhận notification

- [ ] **Frontend**

  - [ ] NotificationBell component hiển thị
  - [ ] Badge count cập nhật realtime
  - [ ] Dropdown notification list
  - [ ] NotificationsPage load đúng
  - [ ] Filter hoạt động
  - [ ] Pagination hoạt động

- [ ] **Backend**
  - [ ] API endpoints trả đúng data
  - [ ] Database lưu notification
  - [ ] Socket.IO emit event
  - [ ] Error handling

---

## 🔟 TROUBLESHOOTING

### Lỗi: "socket.on is not a function"

```
✅ Đã fix: Header.jsx line 16
const { socket } = useSocket();  // ✅ Destructure đúng
```

### Lỗi: Notification không xuất hiện

```
1. Kiểm tra Network tab → WebSocket connected?
2. Kiểm tra Console → Có error?
3. Kiểm tra backend logs: docker-compose logs -f backend
4. Kiểm tra MongoDB: có record notification không?
```

### Lỗi: Notification lưu nhưng không realtime

```
Kiểm tra:
1. Socket.IO server setup đúng
2. Client connect với token đúng
3. Event name match: 'new_notification', 'message_received'
```

### Lỗi: Badge count không cập nhật

```
Kiểm tra useNotification hook:
1. fetchUnreadCount() được gọi?
2. State update chuẩn?
3. Dependency array có [socket, ...] không?
```

---

## 📊 EXPECTED FLOW

```
User A gửi tin nhắn
         ↓
Socket.IO event: send_message
         ↓
Backend: notifyMessageReceived() lưu DB
         ↓
Emit realtime: emitUserNotification()
         ↓
User B nhận:
   ├─ Realtime notification (nếu online)
   ├─ Badge update
   ├─ Database record
   └─ Thấy trong NotificationsPage
```

---

## 🎯 QUICK TEST SCRIPT

Chạy script này trong Console (DevTools):

```javascript
// Test 1: Send test notification via Socket.IO
socket.emit("send_message", {
  chatRoomId: "test-room",
  message: "Test message",
  recipientId: "test-user-id",
});
console.log("✅ Test message sent");

// Test 2: Listen for new notifications
socket.on("new_notification", (data) => {
  console.log("✅ New notification:", data);
});

// Test 3: Fetch from API
fetch("http://localhost:3000/api/notifications", {
  headers: { "x-auth-token": localStorage.getItem("token") },
})
  .then((r) => r.json())
  .then((data) => console.log("✅ Notifications:", data));
```

---

**Bắt đầu test từ Test Nhanh, sau đó xem chi tiết nếu cần! 🚀**
