const Pet = require('../models/Pet');
const axios = require('axios'); 
const { emitAdminNotification } = require('../utils/socketHelper');
// Lưu ý: Đã bỏ 'fs' và 'path' vì Cloudinary tự quản lý file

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
// @desc    Đăng tin thú cưng mới (Có Cloudinary & AI Check)
// @access  Private
exports.createPet = async (req, res) => {
    const {
        name, species, breed, age, sex, 
        neuter, vaccine, description,
        ownerName, phone, email, province
    } = req.body;

    // --- 1. VALIDATE CƠ BẢN ---
    if (!name || !species || !description) {
        return res.status(400).json({ msg: 'Thiếu thông tin bắt buộc!' });
    }
    
    if (!req.file) {
        return res.status(400).json({ msg: 'Thiếu ảnh!' });
    }

    // LẤY LINK ẢNH TỪ CLOUDINARY
    // Cloudinary Middleware đã upload ảnh và trả về link trong req.file.path
    const image_url = req.file.path;

    // --- 2. KIỂM DUYỆT NỘI DUNG (Gộp text để check) ---
    const content = `${name} ${description} ${breed || ''} ${species}`
        .toLowerCase()
        .normalize('NFC');
    
    console.log("\n---------------------------------------------------");
    console.log("🛑 [DEBUG] CHECKING CONTENT:", content);

    // A. Kiểm tra Blacklist
    const foundBadWord = BLACKLIST.find(word => content.includes(word));
    
    if (foundBadWord) {
        console.log(`🚫 CHẶN DO BLACKLIST: ${foundBadWord}`);
        // (Tùy chọn) Bạn có thể gọi Cloudinary API để xóa ảnh vừa up nếu muốn tiết kiệm
        return res.status(400).json({ 
            msg: `Nội dung vi phạm chính sách bảo vệ động vật (Từ khóa: "${foundBadWord}").` 
        });
    }

    // B. Kiểm tra Whitelist
    const isSafe = WHITELIST.some(word => content.includes(word));
    
    // C. Gọi AI (Nếu không nằm trong whitelist)
    if (!isSafe) {
        console.log("🤖 Calling AI Service...");
        try {
            const aiRes = await axios.post('http://127.0.0.1:5001/moderate', {
                text: content
            });

            if (aiRes.data.is_toxic) {
                console.log("🚫 AI BLOCKED!");
                return res.status(400).json({ 
                    msg: 'AI phát hiện ngôn từ không phù hợp/thô tục. Vui lòng sửa lại.',
                    score: aiRes.data.score
                });
            }
        } catch (e) {
            console.log("⚠️ AI Service Error (Skipping):", e.message);
        }
    }

    console.log("✅ CONTENT APPROVED! SAVING TO DB...");
    console.log("---------------------------------------------------\n");

    // --- 3. LƯU VÀO DATABASE ---
    try {
        const newPet = new Pet({
            name, species, breed, age, sex, 
            neuter: neuter === 'true',
            vaccine: vaccine === 'true',
            description,
            image_url, // Link Cloudinary (https://res.cloudinary.com/...)
            postedBy: req.user.id,
            ownerName,
            phone,
            email,
            province,
            // status: 'Pending' (mặc định, chờ admin duyệt)
        });

        const pet = await newPet.save();

        // Emit real-time notification to admin
        emitAdminNotification('new_pending_pet', {
            petId: pet._id,
            petName: pet.name,
            species: pet.species,
            postedBy: req.user.name
        });

        res.status(201).json(pet);

    } catch (err) {
        console.error("Database Error:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// @route   GET api/pets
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
exports.getPetById = async (req, res) => {
    try {
        const petId = req.params.id;
        const pet = await Pet.findById(petId)
            .populate('postedBy', 'name avatarUrl');

        if (!pet) {
            return res.status(404).json({ msg: 'Pet not found' });
        }

        // Gọi AI Suggestion
        let recommendations = [];
        try {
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
            // Ignore AI error
        }

        res.json({
            ...pet.toObject(), 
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

// @route   PUT api/pets/:id
// @desc    Chủ bài đăng cập nhật thông tin không nhạy cảm
// @access  Private (owner only)
exports.updateOwnPet = async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);
        if (!pet) return res.status(404).json({ msg: 'Pet not found' });

        // Chỉ chủ bài đăng mới được chỉnh sửa
        if (pet.postedBy.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        // Chỉ cho phép các trường không nhạy cảm
        const {
            name, breed, age, sex, neuter, vaccine, description
        } = req.body;

        const updateFields = {};
        if (name) updateFields.name = name;
        if (breed) updateFields.breed = breed;
        if (age) updateFields.age = age;
        if (sex) updateFields.sex = sex;
        if (typeof neuter !== 'undefined') updateFields.neuter = (neuter === 'true' || neuter === true);
        if (typeof vaccine !== 'undefined') updateFields.vaccine = (vaccine === 'true' || vaccine === true);
        if (description) updateFields.description = description;

        // Không cho phép sửa các trường nhạy cảm (status, species)
        if (req.body.status || req.body.species) {
            return res.status(403).json({ msg: 'Restricted fields: status/species require admin.' });
        }

        // Ảnh mới nếu có
        if (req.file && req.file.path) {
            updateFields.image_url = req.file.path;
        }

        const updated = await Pet.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        );

        res.json(updated);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};