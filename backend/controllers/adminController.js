const Pet = require('../models/Pet');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const axios = require('axios');
const cloudinary = require('../config/cloudinary');

// @route   GET /api/admin/all-pets
exports.getAllPets = async (req, res) => {
    try {
        const pets = await Pet.find()
                                 .populate('postedBy', 'name email')
                                 .sort({ createdAt: -1 });
        res.json(pets);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
    try {
        // 1. Thống kê nhanh
        const totalUsers = await User.countDocuments();
        const totalPets = await Pet.countDocuments();
        const pendingPetsCount = await Pet.countDocuments({ status: 'Pending' });
        const adoptedPetsCount = await Pet.countDocuments({ status: 'Adopted' });

        const stats = { totalUsers, totalPets, pendingPetsCount, adoptedPetsCount };

        // 2. Dữ liệu biểu đồ (User đăng ký trong 30 ngày qua)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        
        const chartData = await User.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } }, // Lọc user trong 30 ngày
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } } // Sắp xếp theo ngày
        ]);

        // 3. Hoạt động gần đây (5 pet chờ duyệt mới nhất)
        const recentPendingPets = await Pet.find({ status: 'Pending' })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('postedBy', 'name'); // Lấy tên người đăng

        // Trả về tất cả dữ liệu
        res.json({ stats, chartData, recentPendingPets });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/admin/pending-pets
exports.getPendingPets = async (req, res) => {
    try {
        const pendingPets = await Pet.find({ status: 'Pending' })
                                         .populate('postedBy', 'name email')
                                         .sort({ createdAt: -1 });
        res.json(pendingPets);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/approve/:petId
exports.approvePet = async (req, res) => {
    try {
        const pet = await Pet.findByIdAndUpdate(
            req.params.petId,
            { status: 'Approved' },
            { new: true }
        );
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });
        
        // Gọi AI Refresh để cập nhật recommender sau khi approve
        axios.get('http://127.0.0.1:5001/refresh').catch((err) => {
            console.log('⚠️ AI Refresh failed:', err.message);
        });
        
        res.json(pet);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/reject/:petId
exports.rejectPet = async (req, res) => {
    try {
        const pet = await Pet.findByIdAndUpdate(
            req.params.petId,
            { status: 'Rejected' },
            { new: true }
        );
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });
        res.json(pet);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res) => {
    const { role } = req.body;
    if (role !== 'user' && role !== 'admin') {
        return res.status(400).json({ msg: 'Invalid role' });
    }
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        user.role = role;
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        user.isActive = !user.isActive; 
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        // await Pet.deleteMany({ postedBy: req.params.id });
        
        await User.findByIdAndDelete(req.params.id); // Dùng lệnh này

        res.json({ msg: 'User deleted' });
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/pets/:id
exports.updatePet = async (req, res) => {
    const { name, species, breed, age, sex, neuter, vaccine, description, status } = req.body;
    
    const petFields = {};
    if (name) petFields.name = name;
    if (species) petFields.species = species;
    if (breed) petFields.breed = breed;
    if (age) petFields.age = age;
    if (sex) petFields.sex = sex;
    if (description) petFields.description = description;
    if (status) petFields.status = status;
    petFields.neuter = (neuter === 'true');
    petFields.vaccine = (vaccine === 'true');

    if (req.file) {
        // Ảnh mới đã được upload lên Cloudinary bởi middleware
        petFields.image_url = req.file.path;
    }

    try {
        let pet = await Pet.findById(req.params.id);
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });

        // Nếu có ảnh mới, xóa ảnh cũ trên Cloudinary
        if (req.file && pet.image_url && pet.image_url.includes('cloudinary.com')) {
            try {
                const urlParts = pet.image_url.split('/');
                const filename = urlParts[urlParts.length - 1].split('.')[0];
                const folder = urlParts[urlParts.length - 2];
                const publicId = `${folder}/${filename}`;
                
                await cloudinary.uploader.destroy(publicId);
            } catch (err) {
                console.error('⚠️ Failed to delete old image:', err);
            }
        }

        pet = await Pet.findByIdAndUpdate(
            req.params.id,
            { $set: petFields },
            { new: true }
        );
        res.json(pet);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   DELETE /api/admin/pets/:id
exports.deletePet = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });

        // Xóa ảnh trên Cloudinary nếu có
        if (pet.image_url && pet.image_url.includes('cloudinary.com')) {
            try {
                const urlParts = pet.image_url.split('/');
                const filename = urlParts[urlParts.length - 1].split('.')[0];
                const folder = urlParts[urlParts.length - 2];
                const publicId = `${folder}/${filename}`;
                
                await cloudinary.uploader.destroy(publicId);
                console.log(`✅ Deleted image from Cloudinary: ${publicId}`);
            } catch (err) {
                console.error('⚠️ Failed to delete image from Cloudinary:', err);
            }
        }

        await Pet.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Pet removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET /api/admin/feedback
exports.getAllFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find().sort({ createdAt: -1 });
        res.json(feedback);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/admin/feedback/:id/read
exports.markFeedbackAsRead = async (req, res) => {
    try {
        const feedback = await Feedback.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );
        if (!feedback) return res.status(404).json({ msg: 'Feedback not found' });
        res.json(feedback);
    } catch (err) {
        res.status(500).json({ msg: 'Server error' });
    }
};