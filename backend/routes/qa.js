const express = require('express');
const router = express.Router();
const qaController = require('../controllers/qaController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
// const { 
//   postQuestionLimiter, 
//   postAnswerLimiter, 
//   upvoteLimiter, 
//   replyLimiter, 
//   reportLimiter 
// } = require('../middleware/rateLimiter');

// Admin pending (must be before /:id)
router.get('/admin/pending', adminAuth, qaController.getPendingQuestions);
router.get('/admin/reports', adminAuth, qaController.getReports);
router.patch('/admin/reports/:id', adminAuth, qaController.updateReportStatus);

// Public
router.get('/', qaController.getQuestions);

// Authenticated (routes with /answers must be before /:id)
router.post('/', auth, qaController.createQuestion);
router.post('/:id/answer', auth, qaController.answerQuestion);
router.post('/:id/answers/:aid/reply', auth, qaController.replyToAnswer);
router.post('/:id/answers/:aid/upvote', auth, qaController.upvoteAnswer);
router.post('/:id/answers/:aid/report', auth, qaController.reportAnswer);
router.put('/:id/answers/:aid', auth, qaController.editAnswer);
router.delete('/:id/answers/:aid', auth, qaController.deleteAnswer);

// Public (must be after /answers routes)
router.get('/:id', qaController.getQuestionById);

// Moderation (admin/mod)
router.post('/:id/approve', adminAuth, qaController.approveQuestion);

module.exports = router;
