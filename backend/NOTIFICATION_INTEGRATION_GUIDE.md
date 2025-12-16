// HƯỚNG DẪN TÍCH HỢP NOTIFICATIONS VÀO BACKEND

/\*\*

- 1.  ADOPTION REQUEST - petController.js
-
- Khi user submit adoption request:
  \*/

// Thêm vào file: backend/controllers/petController.js
// const { notifyAdoptionRequestReceived, notifyAdminNewAdoptionRequest } = require('../utils/notificationHelpers');

// Ví dụ trong submitAdoptionRequest function:
/\*
exports.submitAdoptionRequest = async (req, res) => {
try {
const { petId } = req.params;
const adopterId = req.user.id;

    // Tạo adoption request
    const adoptionRequest = await AdoptionRequest.create({
      petId,
      adopterId,
      ...req.body
    });

    // Lấy pet owner
    const pet = await Pet.findById(petId).populate('owner');

    // Gửi notification tới pet owner
    await notifyAdoptionRequestReceived(
      pet.owner._id,
      adopterId,
      petId,
      adoptionRequest._id
    );

    // Gửi alert tới admin
    await notifyAdminNewAdoptionRequest(adoptionRequest._id);

    res.json({ success: true, data: adoptionRequest });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};
\*/

/\*\*

- 2.  ADOPTION REQUEST APPROVAL - adminController.js
-
- Khi admin duyệt/từ chối adoption request:
  \*/

// Thêm vào file: backend/controllers/adminController.js
// const { notifyAdoptionRequestApproved, notifyAdoptionRequestRejected } = require('../utils/notificationHelpers');

/\*
exports.approveAdoptionRequest = async (req, res) => {
try {
const { adoptionRequestId } = req.params;
const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
adoptionRequestId,
{ status: 'approved', approvedAt: new Date() },
{ new: true }
);

    // Gửi notification tới adopter
    await notifyAdoptionRequestApproved(
      adoptionRequest.adopterId,
      adoptionRequest._id,
      adoptionRequest.petId
    );

    res.json({ success: true, data: adoptionRequest });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};

exports.rejectAdoptionRequest = async (req, res) => {
try {
const { adoptionRequestId } = req.params;
const { reason } = req.body;

    const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
      adoptionRequestId,
      { status: 'rejected', rejectionReason: reason },
      { new: true }
    );

    // Gửi notification tới adopter
    await notifyAdoptionRequestRejected(
      adoptionRequest.adopterId,
      adoptionRequest._id,
      reason
    );

    res.json({ success: true, data: adoptionRequest });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};
\*/

/\*\*

- 3.  Q&A NOTIFICATIONS - qaController.js
      \*/

// const { notifyQuestionAnswered, notifyAnswerMarkedHelpful } = require('../utils/notificationHelpers');

/\*
exports.answerQuestion = async (req, res) => {
try {
const { questionId } = req.params;
const { content } = req.body;
const userId = req.user.id;

    const question = await QA.findById(questionId);

    const answer = await QA.create({
      parentId: questionId,
      userId,
      content,
      type: 'answer'
    });

    // Gửi notification tới người hỏi
    await notifyQuestionAnswered(
      question.userId,
      questionId,
      userId
    );

    res.json({ success: true, data: answer });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};

exports.markAnswerHelpful = async (req, res) => {
try {
const { answerId } = req.params;
const userId = req.user.id;

    const answer = await QA.findByIdAndUpdate(
      answerId,
      { $push: { helpfulMarks: userId } },
      { new: true }
    );

    // Gửi notification tới người trả lời
    await notifyAnswerMarkedHelpful(
      answer.userId,
      answerId,
      answer.parentId,
      userId
    );

    res.json({ success: true, data: answer });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};
\*/

/\*\*

- 4.  PET POST MODERATION - adminController.js
      \*/

// const { notifyPetPostApproved, notifyPetPostRejected, notifyAdminContentFlagged } = require('../utils/notificationHelpers');

/\*
exports.approvePetPost = async (req, res) => {
try {
const { petId } = req.params;

    const pet = await Pet.findByIdAndUpdate(
      petId,
      { status: 'approved', moderatedAt: new Date() },
      { new: true }
    );

    // Gửi notification tới pet owner
    await notifyPetPostApproved(
      pet.owner,
      petId,
      pet.name
    );

    res.json({ success: true, data: pet });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};

exports.rejectPetPost = async (req, res) => {
try {
const { petId } = req.params;
const { reason } = req.body;

    const pet = await Pet.findByIdAndUpdate(
      petId,
      { status: 'rejected', rejectionReason: reason, moderatedAt: new Date() },
      { new: true }
    );

    // Gửi notification tới pet owner
    await notifyPetPostRejected(
      pet.owner,
      petId,
      pet.name,
      reason
    );

    res.json({ success: true, data: pet });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};
\*/

/\*\*

- 5.  CHAT NOTIFICATIONS - trong Socket.IO event 'send_message'
      \*/

// Đã được implement trong setupSocketIO.js
// File: backend/utils/setupSocketIO.js
// Event: send_message → emitUserNotification(recipientId, ...)

/\*\*

- 6.  FEEDBACK NOTIFICATIONS - feedbackController.js
      \*/

// const { notifyFeedbackResponse } = require('../utils/notificationHelpers');

/\*
exports.respondToFeedback = async (req, res) => {
try {
const { feedbackId } = req.params;
const { response } = req.body;

    const feedback = await Feedback.findByIdAndUpdate(
      feedbackId,
      {
        adminResponse: response,
        respondedAt: new Date(),
        respondedBy: req.user.id
      },
      { new: true }
    );

    // Gửi notification tới người submit feedback
    await notifyFeedbackResponse(
      feedback.userId,
      feedbackId,
      response
    );

    res.json({ success: true, data: feedback });

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
};
\*/

/\*\*

- 7.  SERVER.JS SETUP - Tích hợp Socket.IO vào Express server
      \*/

// Thêm vào file: backend/server.js

/\*
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const setupSocketIO = require('./utils/setupSocketIO');
const { setSocketIO } = require('./utils/socketHelper');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
cors: {
origin: process.env.CLIENT_URL || 'http://localhost:5173',
credentials: true
}
});

// Setup Socket.IO
setupSocketIO(io);
setSocketIO(io);

// Routes
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/auth', require('./routes/auth'));
// ... other routes

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
console.log(`Socket.IO listening on http://localhost:${PORT}`);
});

module.exports = server;
\*/

/\*\*

- 8.  FRONTEND INTEGRATION - Trong App.jsx hoặc main layout
      \*/

// Thêm vào App.jsx:

/\*
import { SocketProvider } from './context/SocketContext';
import { NotificationBell } from './components/NotificationBell';
import { AuthProvider } from './context/AuthContext';

function App() {
return (
<AuthProvider>
<SocketProvider>
<Header>
<NotificationBell /> {/_ Thêm notification bell vào header _/}
</Header>

        {/* Routes */}
        <Routes>
          <Route path="/notifications" element={<NotificationsPage />} />
          {/* ... other routes */}
        </Routes>
      </SocketProvider>
    </AuthProvider>

);
}

export default App;
\*/

/\*\*

- 9.  SCHEDULE FOLLOW-UP REMINDERS (Cron Job)
-
- Tạo file: backend/jobs/scheduleFollowUpReminders.js
  \*/

// const cron = require('node-cron');
// const AdoptionRequest = require('../models/AdoptionRequest');
// const { notifyAdoptionFollowUp } = require('../utils/notificationHelpers');

// // Chạy mỗi ngày lúc 9 sáng
// cron.schedule('0 9 \* \* \*', async () => {
// try {
// console.log('Running follow-up reminder job...');

// // Tìm adoption requests được approve 7 ngày trước
// const sevenDaysAgo = new Date(Date.now() - 7 _ 24 _ 60 _ 60 _ 1000);
// const requests = await AdoptionRequest.find({
// status: 'approved',
// approvedAt: {
// $gte: new Date(sevenDaysAgo.getTime() - 1000),
// $lt: new Date(sevenDaysAgo.getTime() + 1000)
// }
// });

// for (const request of requests) {
// await notifyAdoptionFollowUp(request.adopterId, request.\_id, 7);
// }

// console.log(`Sent ${requests.length} follow-up reminders`);
// } catch (error) {
// console.error('Error in follow-up reminder job:', error);
// }
// });

// module.exports = cron;

// // Thêm vào server.js:
// // require('./jobs/scheduleFollowUpReminders');

/\*\*

- 10. TEST NOTIFICATIONS - Endpoint để test
      \*/

// Thêm vào admin routes (backend/routes/admin.js):

/\*
router.post('/test-notification', auth, adminAuth, async (req, res) => {
try {
const { userId, type } = req.body;

    const testNotifications = {
      adoption_request_received: () => notifyAdoptionRequestReceived(userId, req.user.id, 'pet123', 'request123'),
      pet_post_approved: () => notifyPetPostApproved(userId, 'pet123', 'Cute Dog'),
      qa_question_answered: () => notifyQuestionAnswered(userId, 'question123', req.user.id)
    };

    if (testNotifications[type]) {
      const notification = await testNotifications[type]();
      res.json({ success: true, data: notification });
    } else {
      res.status(400).json({ success: false, message: 'Invalid notification type' });
    }

} catch (error) {
res.status(500).json({ success: false, message: error.message });
}
});
\*/
