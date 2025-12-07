const express = require('express');
const router = express.Router();

// Import Middlewares
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const { uploadPet } = require('../middleware/upload');

// Import Controller
const adminController = require('../controllers/adminController');

// === Dashboard Stats Route ===
router.get('/stats', [auth, adminAuth], adminController.getStats);
router.get('/notification-count', [auth, adminAuth], adminController.getNotificationCount);
router.get('/notifications', [auth, adminAuth], adminController.getNotifications);

// === Pet Management Routes ===
router.get('/all-pets', [auth, adminAuth], adminController.getAllPets);
router.get('/pending-pets', [auth, adminAuth], adminController.getPendingPets);
router.put('/approve/:petId', [auth, adminAuth], adminController.approvePet);
router.put('/reject/:petId', [auth, adminAuth], adminController.rejectPet);
router.put('/pets/:id', [auth, adminAuth, uploadPet.single('image')], adminController.updatePet);
router.delete('/pets/:id', [auth, adminAuth], adminController.deletePet);

// === User Management Routes ===
router.get('/users', [auth, adminAuth], adminController.getAllUsers);
router.put('/users/:id/role', [auth, adminAuth], adminController.updateUserRole);
router.put('/users/:id/status', [auth, adminAuth], adminController.updateUserStatus);
router.delete('/users/:id', [auth, adminAuth], adminController.deleteUser);

// === Feedback Routes ===
router.get('/feedback', [auth, adminAuth], adminController.getAllFeedback);
router.put('/feedback/:id/read', [auth, adminAuth], adminController.markFeedbackAsRead);

module.exports = router;