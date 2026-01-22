// backend/routes/adoptionRequests.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const adoptionRequestController = require('../controllers/adoptionRequestController');

// @route   POST /api/adoption-requests
// @desc    Submit adoption request
// @access  Private
router.post('/', auth, adoptionRequestController.submitAdoptionRequest);

// @route   GET /api/adoption-requests/owner-requests
// @desc    Get adoption requests for pet owner
// @access  Private
router.get('/owner-requests', auth, adoptionRequestController.getOwnerAdoptionRequests);

// @route   GET /api/adoption-requests/my-requests
// @desc    Get user's adoption requests
// @access  Private
router.get('/my-requests', auth, adoptionRequestController.getMyAdoptionRequests);

// @route   POST /api/adoption-requests/:id/schedule-meeting
// @desc    Schedule meeting and send email
// @access  Private
router.post('/:id/schedule-meeting', auth, adoptionRequestController.scheduleMeeting);

// @route   PUT /api/adoption-requests/:id/owner-review
// @desc    Pet owner approve/reject request
// @access  Private
router.put('/:id/owner-review', auth, adoptionRequestController.ownerReviewRequest);

// @route   GET /api/adoption-requests (Admin)
// @desc    Get all adoption requests
// @access  Admin
router.get('/', auth, adminAuth, adoptionRequestController.getAllAdoptionRequests);

// @route   PUT /api/adoption-requests/:id/approve (Admin)
// @desc    Admin approve adoption request
// @access  Admin
router.put('/:id/approve', auth, adminAuth, adoptionRequestController.adminApproveRequest);

// @route   PUT /api/adoption-requests/:id/reject (Admin)
// @desc    Admin reject adoption request
// @access  Admin
router.put('/:id/reject', auth, adminAuth, adoptionRequestController.adminRejectRequest);

module.exports = router;
