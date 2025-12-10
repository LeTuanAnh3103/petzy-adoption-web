// backend/models/Feedback.js
const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  // === SỬA DÒNG NÀY ===
  fullName: { type: String, required: true },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Link tới bảng Users
    default: null // Cho phép null nếu là khách vãng lai
  },
  phone: { type: String },
  email: { type: String },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Feedback', FeedbackSchema);