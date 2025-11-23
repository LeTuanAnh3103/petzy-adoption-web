const Pet = require('../models/Pet');
const fs = require('fs');
const path = require('path');
const axios = require('axios'); // <-- Đã thêm thư viện axios
const WHITELIST = [
    'chó cái', 'mèo cái', 'heo nái', 'phối giống', 'chó cỏ', 
    'chó mực', 'chó đẻ', 'mèo mướp', 'chó mẹ', 'chó con'
].map(word => word.normalize('NFC'));
// 2. BLACKLIST (Cấm tuyệt đối)
const BLACKLIST = [
    'thịt chó', 'tiểu hổ', 'cầy tơ', 'đập chết', 'làm lông', 
    'mắm tôm', 'nhậu', 'giết', 'chặt chân', 'đồ chó'
].map(word => word.normalize('NFC'));
// @route   POST api/pets
// @desc    Đăng tin thú cưng mới
// @access  Private
exports.createPet = async (req, res) => {
    const {
        name, species, breed, age, sex, 
        neuter, vaccine, description
    } = req.body;

    // Hàm xóa file ảnh nếu lỗi
    const deleteFile = (filePath) => {
        fs.unlink(filePath, (err) => {
            if (err) console.error("Error deleting file:", err);
        });
    };

    // Validate cơ bản
    if (!name || !species || !description) {
        if (req.file) deleteFile(req.file.path);
        return res.status(400).json({ msg: 'Thiếu thông tin bắt buộc!' });
    }
    if (!req.file) {
        return res.status(400).json({ msg: 'Thiếu ảnh!' });
    }

    // ============================================================
    // 🕵️‍♂️ KHU VỰC DEBUG (BẮT LỖI TẠI ĐÂY)
    // ============================================================
    
    // 1. Gộp nội dung
    // Chuyển hết về chữ thường để so sánh
    const content = `${name} ${description} ${breed || ''} ${species}`
        .toLowerCase()
        .normalize('NFC');
    
    console.log("\n---------------------------------------------------");
    console.log("🛑 [DEBUG] KIỂM TRA (Đã chuẩn hóa NFC):");
    console.log(`👉 Nội dung: "${content}"`);

    // 2. Kiểm tra Blacklist
    const foundBadWord = BLACKLIST.find(word => content.includes(word));
    
    console.log(`👉 Check Blacklist: ${foundBadWord ? '❌ CẤM (' + foundBadWord + ')' : '✅ SẠCH'}`);

    if (foundBadWord) {
        console.log("🚫 CHẶN DO BLACKLIST!");
        if (req.file) deleteFile(req.file.path);
        return res.status(400).json({ 
            msg: `Nội dung chứa từ cấm: "${foundBadWord}".` 
        });
    }

    // 3. Kiểm tra Whitelist
    const isSafe = WHITELIST.some(word => content.includes(word));
    console.log(`👉 Check Whitelist: ${isSafe ? 'CÓ (Bỏ qua AI)' : 'KHÔNG'}`);
    
    // 4. Gọi AI (Nếu không an toàn)
    if (!isSafe) {
        console.log("🤖 Đang gọi AI...");
        try {
            const aiRes = await axios.post('http://127.0.0.1:5001/moderate', {
                text: content
            });

            console.log(`🤖 AI trả về: Toxic=${aiRes.data.is_toxic}, Score=${aiRes.data.score}`);

            if (aiRes.data.is_toxic) {
                console.log("🚫 AI CHẶN!");
                if (req.file) deleteFile(req.file.path);
                return res.status(400).json({ 
                    msg: 'AI phát hiện ngôn từ không phù hợp/thô tục.',
                    score: aiRes.data.score
                });
            }
        } catch (e) {
            console.log("⚠️ Lỗi gọi AI:", e.message);
        }
    }

    console.log("✅ DUYỆT THÀNH CÔNG! ĐANG LƯU VÀO DB...");
    console.log("---------------------------------------------------\n");

    // ============================================================

    // Lưu vào DB
    try {
        const image_url = `/uploads/${req.file.filename}`; 
        const newPet = new Pet({
            name, species, breed, age, sex, 
            neuter: neuter === 'true',
            vaccine: vaccine === 'true',
            description,
            image_url,
            postedBy: req.user.id,
        });

        const pet = await newPet.save();
        
        // Gọi refresh AI (không chờ)
        axios.get('http://127.0.0.1:5001/refresh').catch(() => {});

        res.status(201).json(pet);

    } catch (err) {
        console.error("Lỗi lưu DB:", err.message);
        if (req.file) deleteFile(req.file.path);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets
// @desc    Lấy tất cả thú cưng
// @access  Public
exports.getAllPets = async (req, res) => {
    try {
        const pets = await Pet.find({ 
            status: { $in: ['Approved', 'Available for adoption', 'Adopted'] } 
        }).populate('postedBy', 'name avatarUrl')
        .sort({ createdAt: -1 });
        
        res.json(pets);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets/:id
// @desc    Lấy thông tin 1 pet + GỢI Ý AI
// @access  Public
exports.getPetById = async (req, res) => {
    try {
        const petId = req.params.id;
        const pet = await Pet.findById(petId)
            .populate('postedBy', 'name avatarUrl');

        if (!pet) {
            return res.status(404).json({ msg: 'Pet not found' });
        }

        // --- PHẦN GỢI Ý (AI) ---
        let recommendations = [];
        try {
            // Gọi sang Python port 5001
            const aiResponse = await axios.post('http://127.0.0.1:5001/recommend', {
                pet_id: petId
            });
            const listIds = aiResponse.data.recommended_ids;

            if (listIds && listIds.length > 0) {
                recommendations = await Pet.find({
                    '_id': { $in: listIds }
                }).select('name breed image_url species age sex status'); 
            }
        } catch (aiError) {
            // Bỏ qua lỗi nếu AI chưa bật
        }

        // TRẢ VỀ KẾT QUẢ (Bao gồm cả recommendations)
        res.json({
            ...pet.toObject(), // Convert mongoose doc sang object thường
            recommendations: recommendations 
        });

    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Pet not found' });
        }
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   PUT /api/pets/:id/mark-adopted
// @desc    Đánh dấu đã nhận nuôi
// @access  Private
exports.markAsAdopted = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });

        if (pet.postedBy.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        pet.status = 'Adopted';
        await pet.save();
        res.json(pet);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets/my-pets
// @desc    Lấy pet của tôi
// @access  Private
exports.getMyPets = async (req, res) => {
    try {
        const pets = await Pet.find({ postedBy: req.user.id })
                             .sort({ createdAt: -1 });
        res.json(pets);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};