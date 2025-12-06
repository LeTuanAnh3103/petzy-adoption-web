// backend/models/Pet.js
const mongoose = require('mongoose');

const PetSchema = new mongoose.Schema({
    // --- Các trường người dùng sẽ nhập ---
    name: { type: String, required: true },
    species: { type: String, required: true }, // "Dog", "Cat"
    breed: { type: String },
    age: { type: String }, // "Young", "Mature"
    sex: { type: String }, // "Male", "Female", "Dont know"
    neuter: { type: Boolean, default: false },
    waiting_days: { type: Number, default: 0 },
    vaccine: { type: Boolean, default: false },
    description: { type: String, required: true },
    image_url: { type: String, required: true }, // URL ảnh

    // --- Thông tin chủ ---
    ownerName: { type: String },
    phone: { type: String },
    email: { type: String },
    province: { type: String }, // Tỉnh thành

    status: { 
        type: String, 
        enum: ['Pending', 'Approved', 'Available for adoption', 'Adopted', 'Rejected'], 
        default: 'Pending' // Đảm bảo giá trị mặc định là 'Pending'
    },
    postedBy: { // Người đăng tin
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },

    // --- Các trường AI (sẽ được cập nhật sau) ---
    energyLevel: { type: String },
    goodWith: [{ type: String }],
    size: { type: String },

    // --- Các trường từ data cào về (không dùng ở đây) ---
    // waiting_days: Number,
    // profile_url: String,

}, { timestamps: true }); // Tự động thêm createdAt và updatedAt

module.exports = mongoose.model('Pet', PetSchema);