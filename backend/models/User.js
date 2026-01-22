// backend/models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false }, // select: false để không trả về password khi query
  googleId: { type: String },
  facebookId: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  // Email verification fields
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  verificationCode: { type: String },
  verificationCodeExpires: { type: Date },
  avatarUrl: { 
    type: String, 
    default: '/uploads/default-avatar.png' // << Bạn cần tự thêm ảnh này vào /uploads
  },
  role: {
    type: String,
    enum: ['user', 'admin'], // Chỉ cho phép 2 giá trị này
    default: 'user' // Mặc định ai đăng ký cũng là 'user'
  },
  isActive: { // Để quản lý việc cấm (ban) user
    type: Boolean,
    default: true 
  },
  reliabilityScore: {
    type: Number,
    default: 5, // Điểm từ 0-5, mặc định là 5
    min: 0,
    max: 5
  },
  successfulAdoptions: {
    type: Number,
    default: 0 // Số lần nhận nuôi pet thành công
  },
  averageFeedbackRating: {
    type: Number,
    default: 5, // Đánh giá trung bình từ người nhận nuôi
    min: 0,
    max: 5
  },
  totalFeedbacks: {
    type: Number,
    default: 0 // Số lượng feedback nhận được
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);