// backend/routes/pets.js
const express = require('express');
const router = express.Router();

// Import Middleware
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Import Controller
const petController = require('../controllers/petController');

// @route   POST api/pets
// @desc    Đăng tin thú cưng mới
// @access  Private
router.post('/', [auth, upload.single('image')], petController.createPet);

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

module.exports = router;