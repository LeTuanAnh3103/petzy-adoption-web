// backend/controllers/petController.js
const Pet = require('../models/Pet');
const fs = require('fs');
const path = require('path');

// @route   POST api/pets
// @desc    Đăng tin thú cưng mới
// @access  Private
exports.createPet = async (req, res) => {
    const {
        name, species, breed, age, sex, 
        neuter, vaccine, description
    } = req.body;

    // Hàm an toàn để xóa file
    const deleteFile = (filePath) => {
        fs.unlink(filePath, (err) => {
            if (err) console.error("Error deleting file:", err);
        });
    };

    if (!name || !species || !description) {
        if (req.file) {
            deleteFile(req.file.path);
        }
        return res.status(400).json({ msg: 'Tên, loài, và mô tả là bắt buộc.' });
    }
    if (!req.file) {
        return res.status(400).json({ msg: 'Bạn phải tải lên một file ảnh.' });
    }

    try {
        const image_url = `/uploads/${req.file.filename}`; 
        const newPet = new Pet({
            name, species, breed, age, sex, 
            neuter: neuter === 'true',
            vaccine: vaccine === 'true',
            description,
            image_url,
            postedBy: req.user.id,
            // Status sẽ tự động là 'Pending' theo Model
        });

        const pet = await newPet.save();
        res.status(201).json(pet);

    } catch (err) {
        console.error(err.message);
        if (req.file) {
            deleteFile(req.file.path);
        }
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets
// @desc    Lấy tất cả thú cưng (CHO TRANG HOME VÀ ADOPT)
// @access  Public
exports.getAllPets = async (req, res) => {
    try {
        // Đảm bảo bạn đang dùng $in để lấy CẢ HAI status
        const pets = await Pet.find({ 
            status: { $in: ['Approved', 'Available for adoption'] } 
        }).populate('postedBy', 'name avatarUrl')
        .sort({ createdAt: -1 });
        
        res.json(pets);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets/:id
// @desc    Lấy thông tin 1 pet (CHO TRANG CHI TIẾT)
// @access  Public
exports.getPetById = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id)
        .populate('postedBy', 'name avatarUrl');;
        if (!pet) {
            return res.status(404).json({ msg: 'Pet not found' });
        }
        
        // Cân nhắc: Bạn có muốn user thường xem được pet 'Pending' nếu có link?
        // Nếu không, hãy thêm check:
        // if (pet.status !== 'Approved') {
        //     return res.status(404).json({ msg: 'Pet not available' });
        // }

        res.json(pet);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Pet not found' });
        }
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.getMyPets = async (req, res) => {
    try {
        // req.user.id đến từ middleware 'auth' đã giải mã token
        const pets = await Pet.find({ postedBy: req.user.id })
                             .sort({ createdAt: -1 });
        
        res.json(pets);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};