const Pet = require('../models/Pet');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const { Question } = require('../models/QA');
const Report = require('../models/Report');
const Notification = require('../models/Notification');
const axios = require('axios');
const cloudinary = require('../config/cloudinary');
const { getSocketIO } = require('../utils/socketHelper');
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
        ).populate('postedBy', 'name email');
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });
        
        // Gọi AI Refresh để cập nhật recommender sau khi approve
        axios.get('http://127.0.0.1:5001/refresh').catch((err) => {
            console.log('⚠️ AI Refresh failed:', err.message);
        });
        if (pet.postedBy) {
            try {
                // Tạo data thông báo
                const notificationData = {
                    recipientId: pet.postedBy._id,
                    senderId: req.user.id, // Admin thực hiện
                    type: 'pet_post_approved',
                    title: 'Bài viết đã được duyệt ✅',
                    message: `Bài đăng về bé "${pet.name}" của bạn đã được admin duyệt và hiển thị công khai.`,
                    relatedResource: {
                        resourceType: 'pet',
                        resourceId: pet._id
                    },
                    isRead: false
                };

                // Lưu vào DB
                const newNotification = new Notification(notificationData);
                await newNotification.save();

                // Gửi Socket Real-time
                const io = getSocketIO();
                const socketPayload = {
                    ...newNotification.toObject(),
                    sender: {
                        _id: req.user.id,
                        name: 'Admin System',
                        avatarUrl: 'https://cdn-icons-png.flaticon.com/512/2942/2942813.png'
                    },
                    petImage: pet.image_url,
                    timeAgo: 'vừa xong'
                };

                io.to(pet.postedBy._id.toString()).emit('new_notification', socketPayload);
                console.log(`🔔 Sent approval notification to user ${pet.postedBy._id}`);

            } catch (notifyErr) {
                console.error("⚠️ Lỗi tạo thông báo (Approve):", notifyErr.message);
                // Không throw error để code vẫn chạy tiếp trả về response success
            }
        }
        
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
        ).populate('postedBy', 'name email');
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });

        if (pet.postedBy) {
            try {
                const notificationData = {
                    recipientId: pet.postedBy._id,
                    senderId: req.user.id,
                    type: 'pet_post_rejected',
                    title: 'Bài viết bị từ chối ❌',
                    message: `Rất tiếc, bài đăng thú cưng "${pet.name}" không phù hợp với quy định.`,
                    relatedResource: {
                        resourceType: 'pet',
                        resourceId: pet._id
                    },
                    priority: 'high'
                };

                const newNotification = new Notification(notificationData);
                await newNotification.save();

                const io = getSocketIO();
                io.to(pet.postedBy._id.toString()).emit('new_notification', {
                    ...newNotification.toObject(),
                    sender: { name: 'Admin System' },
                    petImage: pet.image_url,
                    timeAgo: 'vừa xong'
                });
                console.log(`🔔 Sent rejection notification to user ${pet.postedBy._id}`);

            } catch (notifyErr) {
                console.error("⚠️ Lỗi tạo thông báo (Reject):", notifyErr.message);
            }
        }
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

// @route   GET /api/admin/notification-count
exports.getNotificationCount = async (req, res) => {
    try {
        const { since } = req.query;
        const sinceDate = since ? new Date(since) : null;

        const petQuery = { status: 'Pending' };
        if (sinceDate) petQuery.createdAt = { $gt: sinceDate };

        const userQuery = sinceDate ? { createdAt: { $gt: sinceDate } } : {};

        const feedbackQuery = { isRead: false };
        if (sinceDate) feedbackQuery.createdAt = { $gt: sinceDate };

        const qaQuery = { isApproved: false };
        if (sinceDate) qaQuery.createdAt = { $gt: sinceDate };

        const reportQuery = { status: 'pending' };
        if (sinceDate) reportQuery.createdAt = { $gt: sinceDate };

        const [
            pendingPetsCount,
            newUsersCount,
            unreadFeedbackCount,
            pendingQuestionsCount,
            pendingReportsCount
        ] = await Promise.all([
            Pet.countDocuments(petQuery),
            User.countDocuments(userQuery),
            Feedback.countDocuments(feedbackQuery),
            Question.countDocuments(qaQuery),
            Report.countDocuments(reportQuery),
        ]);

        const totalCount = pendingPetsCount + newUsersCount + unreadFeedbackCount + pendingQuestionsCount + pendingReportsCount;
        res.json({ count: totalCount });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get detailed notifications for admin (merged list)
exports.getNotifications = async (req, res) => {
    try {
        const limitPerType = 20;

        const [pendingPets, newUsers, unreadFeedback, pendingQuestions, pendingReports] = await Promise.all([
            Pet.find({ status: 'Pending' })
                .populate('postedBy', 'name email')
                .sort({ createdAt: -1 })
                .limit(limitPerType),
            User.find()
                .sort({ createdAt: -1 })
                .limit(limitPerType),
            Feedback.find({ isRead: false })
                .sort({ createdAt: -1 })
                .limit(limitPerType),
            Question.find({ isApproved: false })
                .populate('author', 'name email')
                .sort({ createdAt: -1 })
                .limit(limitPerType),
            Report.find({ status: 'pending' })
                .populate('reporter', 'name email')
                .sort({ createdAt: -1 })
                .limit(limitPerType)
        ]);

        const mapPet = pendingPets.map(pet => ({
            _id: pet._id,
            type: 'pet',
            title: `New ${pet.species || 'pet'} pending approval`,
            description: `${pet.name} posted by ${pet.postedBy?.name || 'Unknown user'}`,
            time: getTimeAgo(pet.createdAt),
            createdAt: pet.createdAt,
            link: '/admin/pending-pets'
        }));

        const mapUser = newUsers.map(u => ({
            _id: u._id,
            type: 'user',
            title: 'New user registered',
            description: `${u.name} (${u.email})`,
            time: getTimeAgo(u.createdAt),
            createdAt: u.createdAt,
            link: '/admin/users'
        }));

        const mapFeedback = unreadFeedback.map(fb => ({
            _id: fb._id,
            type: 'feedback',
            title: 'New feedback received',
            description: `${fb.fullName || 'Anonymous'}: ${fb.message?.slice(0, 80) || ''}`,
            time: getTimeAgo(fb.createdAt),
            createdAt: fb.createdAt,
            link: '/admin/feedback'
        }));

        const mapQuestions = pendingQuestions.map(q => ({
            _id: q._id,
            type: 'qa',
            title: 'New Q&A pending approval',
            description: `${q.title} by ${q.author?.name || 'Unknown user'}`,
            time: getTimeAgo(q.createdAt),
            createdAt: q.createdAt,
            link: '/admin/qa-moderation'
        }));

        const mapReports = pendingReports.map(r => ({
            _id: r._id,
            type: 'report',
            title: 'New content report',
            description: `${r.reason?.slice(0, 80) || ''} (by ${r.reporter?.name || 'Unknown'})`,
            time: getTimeAgo(r.createdAt),
            createdAt: r.createdAt,
            link: '/admin/reports'
        }));

        const merged = [...mapPet, ...mapUser, ...mapFeedback, ...mapQuestions, ...mapReports]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 40); // cap total returned

        res.json(merged);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Helper function to calculate time ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + (interval === 1 ? ' year ago' : ' years ago');
    
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + (interval === 1 ? ' month ago' : ' months ago');
    
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + (interval === 1 ? ' day ago' : ' days ago');
    
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + (interval === 1 ? ' hour ago' : ' hours ago');
    
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + (interval === 1 ? ' minute ago' : ' minutes ago');
    
    return 'Just now';
}
