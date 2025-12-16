# 📋 Real-time Notifications Implementation Checklist

## ✅ Backend Setup

### Core Files Created

- [x] `backend/models/Notification.js` - Database schema
- [x] `backend/controllers/notificationController.js` - API endpoints
- [x] `backend/routes/notifications.js` - Routes
- [x] `backend/utils/socketHelper.js` - Socket helper functions (UPDATED)
- [x] `backend/utils/setupSocketIO.js` - Socket event handlers (NEW)
- [x] `backend/utils/notificationHelpers.js` - Notification creation helpers

### Dependencies to Install

```bash
npm install socket.io socket.io-client
npm install node-cron  # Optional: for scheduled notifications
```

### server.js Updates Needed

```javascript
// 1. Change from Express to HTTP server
const http = require('http');
const socketIO = require('socket.io');

// 2. Setup Socket.IO
const io = socketIO(server, { cors: {...} });
setupSocketIO(io);
setSocketIO(io);

// 3. Add notification routes
app.use('/api/notifications', require('./routes/notifications'));

// 4. Listen on server, not app
server.listen(PORT);
```

### Database Indexes

Run once in MongoDB:

```javascript
db.notifications.createIndex({ recipientId: 1, isRead: 1, createdAt: -1 });
db.notifications.createIndex({ recipientId: 1, type: 1, isRead: 1 });
db.notifications.createIndex({ createdAt: -1 });
```

## ✅ Frontend Setup

### Core Files Created

- [x] `frontend/src/context/SocketContext.jsx` - UPDATED with proper Socket.IO setup
- [x] `frontend/src/hooks/useNotification.js` - Notification hook
- [x] `frontend/src/components/NotificationBell.jsx` - Bell component
- [x] `frontend/src/components/NotificationBell.css` - Bell styling
- [x] `frontend/src/pages/NotificationsPage.jsx` - Full notifications page
- [x] `frontend/src/styles/NotificationsPage.css` - Page styling

### App.jsx Updates

```jsx
import { SocketProvider } from "./context/SocketContext";
import { NotificationBell } from "./components/NotificationBell";

// Wrap App with SocketProvider
// Add <NotificationBell /> to Header
```

### .env Updates

```env
REACT_APP_API_URL=http://localhost:3000
```

## 🔌 Integration Tasks (Per Feature)

### Task 1: Adoption Request Notifications ⭐ HIGH PRIORITY

**Backend:**

- [ ] Update `petController.js` - `submitAdoptionRequest()`

  ```javascript
  // Add after creating adoptionRequest:
  const {
    notifyAdoptionRequestReceived,
    notifyAdminNewAdoptionRequest,
  } = require("../utils/notificationHelpers");
  await notifyAdoptionRequestReceived(
    petOwnerId,
    adopterId,
    petId,
    adoptionRequest._id
  );
  await notifyAdminNewAdoptionRequest(adoptionRequest._id);
  ```

- [ ] Update `adminController.js` - `approveAdoptionRequest()`

  ```javascript
  // Add after approval:
  const {
    notifyAdoptionRequestApproved,
  } = require("../utils/notificationHelpers");
  await notifyAdoptionRequestApproved(
    adoptionRequest.adopterId,
    adoptionRequest._id,
    adoptionRequest.petId
  );
  ```

- [ ] Update `adminController.js` - `rejectAdoptionRequest()`
  ```javascript
  // Add after rejection:
  const {
    notifyAdoptionRequestRejected,
  } = require("../utils/notificationHelpers");
  await notifyAdoptionRequestRejected(
    adoptionRequest.adopterId,
    adoptionRequest._id,
    reason
  );
  ```

**Frontend:**

- [ ] Update Adoption Request Detail Page to listen for real-time updates
- [ ] Test end-to-end

### Task 2: Q&A Notifications ⭐ MEDIUM PRIORITY

**Backend:**

- [ ] Update `qaController.js` - `answerQuestion()`

  ```javascript
  const { notifyQuestionAnswered } = require("../utils/notificationHelpers");
  await notifyQuestionAnswered(question.userId, questionId, userId);
  ```

- [ ] Update `qaController.js` - `markAnswerHelpful()`
  ```javascript
  const { notifyAnswerMarkedHelpful } = require("../utils/notificationHelpers");
  await notifyAnswerMarkedHelpful(
    answer.userId,
    answerId,
    answer.parentId,
    userId
  );
  ```

**Frontend:**

- [ ] Update Q&A page to show notifications
- [ ] Test

### Task 3: Pet Post Moderation ⭐ MEDIUM PRIORITY

**Backend:**

- [ ] Update `adminController.js` - Pet post approval

  ```javascript
  const { notifyPetPostApproved } = require("../utils/notificationHelpers");
  await notifyPetPostApproved(posterId, petId, petName);
  ```

- [ ] Update `adminController.js` - Pet post rejection
  ```javascript
  const { notifyPetPostRejected } = require("../utils/notificationHelpers");
  await notifyPetPostRejected(posterId, petId, petName, reason);
  ```

**Frontend:**

- [ ] Test moderation notifications

### Task 4: Chat Notifications ⭐ MEDIUM PRIORITY

**Backend:**

- [ ] Already implemented in `setupSocketIO.js`
- [ ] Just ensure `Chat` routes/controller are using it

**Frontend:**

- [ ] Test message notifications via Socket.IO

### Task 5: Feedback Notifications (OPTIONAL)

**Backend:**

- [ ] Update `feedbackController.js` - `respondToFeedback()`
  ```javascript
  const { notifyFeedbackResponse } = require("../utils/notificationHelpers");
  await notifyFeedbackResponse(feedback.userId, feedbackId, response);
  ```

### Task 6: Follow-up Reminders (OPTIONAL)

**Backend:**

- [ ] Create `backend/jobs/scheduleFollowUpReminders.js`
- [ ] Add to server.js: `require('./jobs/scheduleFollowUpReminders');`
- [ ] Install node-cron: `npm install node-cron`

## 🧪 Testing Checklist

### Unit Tests

- [ ] Notification model saves to DB correctly
- [ ] Helper functions create notifications
- [ ] Socket.IO events emit correctly

### Integration Tests

- [ ] End-to-end: Submit adoption request → Notification created → Received in real-time
- [ ] Admin approval → Adopter gets notification
- [ ] Chat message → Recipient gets notification
- [ ] Q&A answer → Questioner gets notification

### UI/UX Tests

- [ ] NotificationBell displays unread count
- [ ] Dropdown shows notifications
- [ ] Clicking notification marks as read
- [ ] NotificationsPage filters work
- [ ] Pagination works
- [ ] Real-time updates on new notification
- [ ] Delete functionality works
- [ ] Mobile responsive

### Manual Testing

```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
npm run dev

# Browser Testing:
1. Open 2 browser windows (User A & User B)
2. User A: Log in as pet owner
3. User B: Log in as adopter
4. User B: Submit adoption request
5. Check User A: Should see notification in real-time
6. User B: Should see notification count
7. Click notification → marks as read
8. Navigate to /notifications → See full list
9. Admin: Approve request
10. User B: Should see approval notification in real-time
```

## 🚀 Deployment Checklist

### Before Production

- [ ] All notification routes have auth middleware
- [ ] JWT verification in Socket.IO
- [ ] Error handling for failed notifications
- [ ] Rate limiting for notification creation
- [ ] Database indexes created
- [ ] Environment variables set
- [ ] CORS configured for Socket.IO

### Production Setup

- [ ] Deploy backend with Socket.IO
- [ ] Deploy frontend with SocketContext
- [ ] Update API URL in .env
- [ ] Monitor WebSocket connections
- [ ] Setup Redis for Socket.IO scaling (if needed)

## 📚 Documentation Checklist

- [x] `NOTIFICATIONS_GUIDE.md` - Complete guide
- [x] `NOTIFICATION_INTEGRATION_GUIDE.md` - Integration steps
- [x] `NOTIFICATIONS_EXAMPLE_INTEGRATION.js` - Real examples
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Frontend component documentation
- [ ] Socket.IO event documentation

## 🎯 Phase-wise Implementation Recommended

### Phase 1 (Week 1): Core Setup ✅ DONE

- [x] Create models, controllers, routes
- [x] Setup Socket.IO
- [x] Create frontend context & hook
- [x] Create NotificationBell component
- [x] Create NotificationsPage

### Phase 2 (Week 2): Integration

- [ ] Integrate adoption request notifications
- [ ] Integrate Q&A notifications
- [ ] Integrate moderation notifications
- [ ] Test end-to-end flows

### Phase 3 (Week 3): Polish & Optimization

- [ ] Performance optimization
- [ ] Error handling
- [ ] Edge cases
- [ ] Documentation

### Phase 4 (Week 4): Advanced Features

- [ ] Scheduled notifications (follow-ups)
- [ ] Notification preferences/settings
- [ ] Email notifications (optional)
- [ ] Push notifications (optional)

## 💡 Quick Reference

### Files to Update

1. `backend/server.js` - Socket.IO setup
2. `backend/controllers/petController.js` - Adoption requests
3. `backend/controllers/adminController.js` - Approvals/rejections
4. `backend/controllers/qaController.js` - Q&A answers
5. `backend/controllers/feedbackController.js` - Feedback responses
6. `frontend/src/App.jsx` - Add SocketProvider & NotificationBell

### Key Commands

```bash
# Install dependencies
npm install socket.io socket.io-client

# Start backend (with Socket.IO)
npm run dev

# Start frontend
npm run dev

# Test notifications
curl -X POST http://localhost:3000/admin/test-notification \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"user_id","type":"adoption_request_received"}'
```

### Debugging

```javascript
// Backend - Log all socket events
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("*", (event, ...args) => {
    console.log("Event:", event, args);
  });
});

// Frontend - Log all notifications
const { socket } = useSocket();
useEffect(() => {
  if (!socket) return;
  socket.on("new_notification", (data) => {
    console.log("New notification:", data);
  });
}, [socket]);
```

## ✨ Success Criteria

- ✅ Notifications appear in real-time on screen
- ✅ Notifications persist in database
- ✅ Users can view notification history
- ✅ Users can mark notifications as read
- ✅ Users can delete notifications
- ✅ Admin can see alerts
- ✅ Notifications show correct priority/color
- ✅ NotificationBell badge updates in real-time
- ✅ Mobile responsive
- ✅ No TypeScript/JavaScript errors

---

**Status:** Ready to implement  
**Complexity:** Medium  
**Time Estimate:** 2-4 weeks for full integration  
**Dependencies:** socket.io, socket.io-client, Node.js, MongoDB
