# Real-time Notifications Architecture Diagrams

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     PET ADOPTION PLATFORM                        │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐              ┌──────────────────────────┐
│   FRONTEND (React)       │              │    BACKEND (Node.js)     │
├──────────────────────────┤              ├──────────────────────────┤
│                          │              │                          │
│ ┌────────────────────┐   │  Socket.IO   │ ┌────────────────────┐  │
│ │ SocketContext      │   │<───────────>│ │ setupSocketIO      │  │
│ │ (WebSocket)        │   │  (Bi-dir)   │ │ (Event Handlers)   │  │
│ └────────────────────┘   │              │ └────────────────────┘  │
│           △              │              │           △              │
│           │              │              │           │              │
│ ┌────────────────────┐   │              │ ┌────────────────────┐  │
│ │ NotificationBell   │   │  REST API    │ │ Notification       │  │
│ │ (UI Component)     │───┼─────────────>│ │ Controller         │  │
│ └────────────────────┘   │              │ └────────────────────┘  │
│           △              │              │           △              │
│           │              │              │           │              │
│ ┌────────────────────┐   │              │ ┌────────────────────┐  │
│ │ useNotification    │   │              │ │ notification       │  │
│ │ (Hook)             │   │              │ │ Helpers            │  │
│ └────────────────────┘   │              │ └────────────────────┘  │
│                          │              │                          │
└──────────────────────────┘              └──────────────────────────┘
                                                      │
                                                      │
                                          ┌───────────▼───────────┐
                                          │    MongoDB            │
                                          │  ┌─────────────────┐  │
                                          │  │ Notification    │  │
                                          │  │ Collection      │  │
                                          │  └─────────────────┘  │
                                          └───────────────────────┘
```

## 2. Real-time Notification Flow

```
┌────────────────┐
│  EVENT TRIGGER │ (e.g., Adoption Request Submitted)
└────────┬───────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Backend Controller                     │
│  (petController.submitAdoptionRequest)  │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Create Document in Database            │
│  (AdoptionRequest Collection)           │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Call Notification Helper               │
│  (notifyAdoptionRequestReceived)        │
└────────┬────────────────────────────────┘
         │
         ├─────────────────────────────────┐
         │                                 │
         ▼                                 ▼
    ┌─────────────────┐          ┌──────────────────┐
    │ Save to DB      │          │ Emit Socket.IO   │
    │ Notification    │          │ Event            │
    │ Collection      │          │ (new_notification│
    └─────────────────┘          │ )                │
         │                       └────────┬─────────┘
         │                                │
         │                                ▼
         │                    ┌──────────────────────────┐
         │                    │ Socket.IO sends to      │
         │                    │ Connected Clients       │
         │                    │ (user-{userId} room)    │
         │                    └────────┬─────────────────┘
         │                             │
         │                             ▼
         │                    ┌──────────────────────────┐
         │                    │ Frontend receives event │
         │                    │ (new_notification)      │
         │                    └────────┬─────────────────┘
         │                             │
         │                             ▼
         │                    ┌──────────────────────────┐
         │                    │ Update UI               │
         │                    │ - Show badge count      │
         │                    │ - Add to notification   │
         │                    │ - Play sound (optional) │
         │                    └────────────────────────┘
         │
         ▼ (API endpoint later if needed)
    ┌─────────────────┐
    │ Client can also │
    │ fetch from API  │
    │ (pagination)    │
    └─────────────────┘
```

## 3. Adoption Request Notification Sequence

```
User A (Pet Owner)          System                    User B (Adopter)
     │                        │                             │
     │                        │      Submit Adoption        │
     │                        │<──────────Request────────────│
     │                        │                             │
     │     Notification       │                             │
     │<────Received────────────│                             │
     │ (Real-time via         │                             │
     │  Socket.IO)            │                             │
     │                        │     Create Notification     │
     │                        │──────in Database────────────│
     │                        │                             │
     │                        │     Alert Admin             │
     │                        ├─────────────────────────┐   │
     │                        │                         │   │
     │                        │                         ▼   │
     │                        │                      Admin   │
     │                        │                      ──────  │
     │                        │                      Reviews │
     │                        │                        │   │
     │                        │◄────Approve Request────┤   │
     │                        │                        │   │
     │                        │    Notification        │   │
     │                        │    Sent to Adopter     │   │
     │                        ├───────────────────────>│   │
     │                        │                        │   │
     │   Notification         │                   Notification
     │   (Pet Adopted)        │                   (Request Approved)
     │<────────────────────────│───────────────────────>│
     │                        │                        │
     ▼                        ▼                        ▼
  Updates UI              Updates DB              Updates UI
  Shows adoption       Creates/Updates       Shows approval
  status               documents              status
```

## 4. Socket.IO Event Flow Diagram

```
FRONTEND CONNECTION
═══════════════════

┌─────────────────────────────────┐
│ Browser Connect to Socket.IO    │
│ with JWT Token                  │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Server Verifies JWT             │
│ (setupSocketIO middleware)      │
└────────┬────────────────────────┘
         │
         ▼ (Auth Success)
┌─────────────────────────────────┐
│ Socket Connected                │
│ Join user-{userId} room         │
│ If admin: join admin-room       │
└────────┬────────────────────────┘
         │
         ▼
    SERVER SENDS EVENTS TO CLIENT
    ════════════════════════════════

    1. new_notification
       ├─ Socket: io.to(`user-${userId}`).emit(...)
       └─ Frontend: socket.on('new_notification', (data) => {...})

    2. message_received
       ├─ Socket: io.to(`chat-${roomId}`).emit(...)
       └─ Frontend: socket.on('message_received', (data) => {...})

    3. user_typing / user_stopped_typing
       ├─ Socket: socket.broadcast.to(...).emit(...)
       └─ Frontend: socket.on('user_typing', (data) => {...})

    4. admin_notification
       ├─ Socket: io.to('admin-room').emit(...)
       └─ Frontend: socket.on('admin_notification', (data) => {...})

    5. user_status_changed
       ├─ Socket: io.emit('user_status_changed', {...})
       └─ Frontend: socket.on('user_status_changed', (data) => {...})


DISCONNECT
═════════════

┌─────────────────────────────────┐
│ User Closes Tab/Goes Offline    │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Socket Disconnect Event         │
│ (setupSocketIO disconnect)      │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Remove User from socketMap      │
│ Notify Others (user_offline)    │
└─────────────────────────────────┘
```

## 5. Notification Database Schema

```
┌─────────────────────────────────────────────────────────────┐
│                   NOTIFICATION DOCUMENT                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  {                                                           │
│    _id: ObjectId,                                            │
│    recipientId: ObjectId (User),              ◄── WHO GETS  │
│    senderId: ObjectId | null,                 ◄── WHO SENDS │
│    type: "adoption_request_received",         ◄── TYPE      │
│    title: "Nhận được đơn xin nuôi",           ◄── TITLE     │
│    message: "Có người muốn xin nuôi...",      ◄── CONTENT   │
│    isRead: false,                             ◄── STATUS    │
│    readAt: null | Date,                       ◄── READ TIME  │
│    isDeleted: false,                                         │
│    priority: "high",                          ◄── PRIORITY  │
│    actionUrl: "/adoption-requests/123",       ◄── LINK      │
│    relatedResource: {                         ◄── REFERENCE │
│      resourceType: "adoption_request",                       │
│      resourceId: ObjectId                                    │
│    },                                                        │
│    metadata: {                                ◄── EXTRA DATA│
│      petId: ObjectId,                                        │
│      adopterId: ObjectId,                                    │
│      ...custom fields                                        │
│    },                                                        │
│    createdAt: Date,                           ◄── TIMESTAMP │
│    updatedAt: Date                                           │
│  }                                                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘

INDEXES (for performance)
════════════════════════
1. { recipientId: 1, isRead: 1, createdAt: -1 }
   └─ Fast query: Get unread notifications for a user

2. { recipientId: 1, type: 1, isRead: 1 }
   └─ Fast filter: Get notifications by type

3. { createdAt: -1 }
   └─ Archive/cleanup: Delete old notifications
```

## 6. Notification Lifecycle

```
┌──────────────┐
│  CREATED     │ ← Notification first created in DB + Socket.IO emitted
└──────┬───────┘
       │ Time: 0ms (real-time via WebSocket)
       │
       ▼
┌──────────────────────┐
│  RECEIVED by Client  │ ← User sees in NotificationBell
└──────┬───────────────┘
       │ Time: varies (user interaction)
       │
       ▼
┌──────────────────────┐
│  VIEWED/READ         │ ← User opens NotificationsPage or marks as read
└──────┬───────────────┘
       │ API call: PUT /notifications/{id}/read
       │
       ▼
┌──────────────────────┐
│  ACTIONED            │ ← User clicks actionUrl or performs action
└──────┬───────────────┘
       │ Time: varies
       │
       ▼
┌──────────────────────┐
│  DELETED/ARCHIVED    │ ← User deletes or auto-archive after 90 days
└──────────────────────┘

STATUS TRACKING
═══════════════
- isRead: false → true (when marked as read)
- readAt: null → Date (when marked as read)
- isDeleted: false → true (when deleted)
- createdAt: immutable (creation time)
```

## 7. Priority & Badge System

```
NOTIFICATION PRIORITIES
═══════════════════════

┌────────┐     ┌──────────┐     ┌──────────┐
│ URGENT │     │   HIGH   │     │  NORMAL  │     ┌───────┐
│  Red   │     │  Orange  │     │   Blue   │────▶│  LOW  │
│ #dc354 │     │  #fd7e14 │     │ #0d6efd │     │ Gray  │
└────────┘     └──────────┘     └──────────┘     └───────┘
  1 min           5 min            30 min           Never

BADGE DISPLAY
═════════════

No notifications      1-9 notifications      10+ notifications
       ───────              ┌─────┐               ┌─────┐
      (no badge)            │  3  │               │ 9+  │
                            └─────┘               └─────┘

Badge updates in real-time when new notification arrives
```

## 8. Error Handling Flow

```
┌────────────────────────┐
│  User Action Triggered │
└────────┬───────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Attempt Create Notification         │
│  (notificationHelpers)               │
└────────┬─────────────────────────────┘
         │
         ├──────────────────────────────────────┐
         │                                      │
         ▼ SUCCESS                              ▼ FAILURE
    ┌─────────────┐                    ┌──────────────────────┐
    │ Save to DB  │                    │ Log Error            │
    │ Emit Socket │                    │ Return Error Response│
    │ Return Data │                    │ Show UI Error        │
    └─────────────┘                    └──────────────────────┘
         │                                    │
         ▼                                    ▼
    User sees                            User informed
    notification                         with error message
    in real-time                         Retry available
```

## 9. Notification Types Mapping

```
┌─────────────────────────────────────────────────────────────────┐
│              NOTIFICATION TYPE ROUTING                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Adoption Flow                                                   │
│  ├─ adoption_request_received    → petController               │
│  ├─ adoption_request_approved    → adminController             │
│  ├─ adoption_request_rejected    → adminController             │
│  ├─ adoption_follow_up_reminder  → scheduleFollowUpReminders  │
│  └─ pet_adopted                  → adminController             │
│                                                                  │
│  Q&A Flow                                                        │
│  ├─ qa_question_answered         → qaController               │
│  └─ qa_answer_marked_helpful     → qaController               │
│                                                                  │
│  Moderation Flow                                                 │
│  ├─ pet_post_approved            → adminController            │
│  └─ pet_post_rejected            → adminController            │
│                                                                  │
│  Chat Flow                                                       │
│  └─ message_received             → socketHelper/chat.js       │
│                                                                  │
│  Feedback Flow                                                   │
│  └─ feedback_response            → feedbackController         │
│                                                                  │
│  Admin Alerts                                                    │
│  ├─ admin_alert                  → various controllers        │
│  └─ system_alert                 → system jobs               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 10. Real-time Update Timeline

```
EXAMPLE: Adoption Request Approval

Time    Frontend                    Socket.IO              Backend/DB
────────────────────────────────────────────────────────────────────

0ms     User waits
        (Adoption Request Page)
          │
          │ Admin approves in different browser
          │
1ms                                                    Admin submits
                                                      approval form
                                                            │
2ms                                                   Create Notification
                                                       in MongoDB
                                                            │
3ms                                                   Call notifyAdoptionRequest
                                                       Approved()
                                                            │
4ms                             emit('new_notification')
                                  with adopter ID
                                      │
5ms     socket.on('new_notification')
        triggered
          │
6ms     Update state:
        - Add notification to list
        - Increment unreadCount
        - Show badge
        - Show toast/sound
          │
7ms     NotificationBell updates
        with new notification
          │
8ms     User sees notification
        in real-time
        (≤ 10ms latency typical)
```

---

**All diagrams are ASCII art for easy viewing in any editor**
