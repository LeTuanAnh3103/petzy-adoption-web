// backend/routes/pets.js
const express = require('express');
const router = express.Router();
const { uploadPet } = require('../middleware/upload');
// Import Middleware
const auth = require('../middleware/auth');
const { createPetLimiter } = require('../middleware/rateLimiter');

// Import Controller
const petController = require('../controllers/petController');

// @route   POST api/pets
// @desc    Đăng tin thú cưng mới
// @access  Private
router.post('/', [auth, createPetLimiter, uploadPet.single('image')], petController.createPet);

// @route   GET api/pets
// @desc    Lấy tất cả thú cưng (CHO TRANG HOME VÀ ADOPT)
// @access  Public
router.get('/', petController.getAllPets);
// @route   GET api/pets/myposts (Private)
router.get('/myposts', auth, petController.getMyPets);
// @route   GET api/pets/:id
// @desc    Lấy thông tin 1 pet (CHO TRANG CHI TIẾT)
// @access  Public
router.get('/:id', petController.getPetById);

router.put('/:id/mark-adopted', auth, petController.markAsAdopted);

// Owner update: allow editing non-sensitive fields
router.put('/:id', [auth, uploadPet.single('image')], petController.updateOwnPet);

module.exports = router;