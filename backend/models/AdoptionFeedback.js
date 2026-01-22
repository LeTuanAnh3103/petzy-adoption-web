// backend/models/AdoptionFeedback.js
const mongoose = require('mongoose');

const AdoptionFeedbackSchema = new mongoose.Schema({
  // Người cho nhận nuôi (chủ thú cưng)
  adopterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Người nhận nuôi (được đánh giá)
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Thú cưng được nhận nuôi
  petId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: true
  },
  // Đơn đề nghị nhận nuôi
  adoptionRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdoptionRequest'
  },
  // Đánh giá (1-5 sao)
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  // Nhận xét
  comment: {
    type: String,
    default: ''
  },
  // Các tiêu chí đánh giá
  criteria: {
    communication: { type: Number, min: 1, max: 5 }, // Giao tiếp
    responsibility: { type: Number, min: 1, max: 5 }, // Trách nhiệm
    petCare: { type: Number, min: 1, max: 5 } // Chăm sóc thú cưng
  }
}, { timestamps: true });

module.exports = mongoose.model('AdoptionFeedback', AdoptionFeedbackSchema);
