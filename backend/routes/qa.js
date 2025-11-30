const express = require('express');
const router = express.Router();
const qaController = require('../controllers/qaController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Admin pending (must be before /:id)
router.get('/admin/pending', adminAuth, qaController.getPendingQuestions);

// Public
router.get('/', qaController.getQuestions);
router.get('/:id', qaController.getQuestionById);

// Authenticated
router.post('/', auth, qaController.createQuestion);
router.post('/:id/answer', auth, qaController.answerQuestion);
router.post('/:id/upvote', auth, qaController.upvoteQuestion);
router.post('/:qid/answers/:aid/upvote', auth, qaController.upvoteAnswer);
router.post('/:qid/answers/:aid/best', auth, qaController.markBestAnswer);

// Moderation (admin/mod)
router.post('/:id/approve', adminAuth, qaController.approveQuestion);
router.post('/:qid/answers/:aid/approve', adminAuth, qaController.approveAnswer);

module.exports = router;
