const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/careGuideController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Admin (place BEFORE parameterized routes)
router.get('/admin/pending', adminAuth, ctrl.listPending);
router.get('/admin/all', adminAuth, ctrl.listAll);
router.post('/admin', adminAuth, ctrl.create);
router.put('/admin/:id', adminAuth, ctrl.update);
router.delete('/admin/:id', adminAuth, ctrl.remove);
router.post('/admin/:id/approve', adminAuth, ctrl.approve);

// Public
router.get('/', ctrl.listApproved);
router.get('/:id', ctrl.getOne);

module.exports = router;
