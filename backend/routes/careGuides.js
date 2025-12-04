const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/careGuideController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const { uploadCareGuide } = require('../middleware/upload');

// Admin (place BEFORE parameterized routes)
router.post('/admin/upload-image', adminAuth, uploadCareGuide.single('image'), (req, res) => {
	try {
		if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });
		const imageUrl = req.file.path;
		res.json({ imageUrl });
	} catch (err) {
		res.status(500).json({ msg: 'Upload failed', error: err.message });
	}
});
router.get('/admin/all', adminAuth, ctrl.listAll);
router.post('/admin', adminAuth, ctrl.create);
router.put('/admin/:id', adminAuth, ctrl.update);
router.delete('/admin/:id', adminAuth, ctrl.remove);

// Public
router.get('/', ctrl.listApproved);
router.get('/:id', ctrl.getOne);

module.exports = router;
