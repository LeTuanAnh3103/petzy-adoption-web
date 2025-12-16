// backend/models/AdoptionRequest.js
const mongoose = require('mongoose');

const AdoptionRequestSchema = new mongoose.Schema(
  {
    // Pet được xin nhận nuôi
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true
    },

    // Người xin nhận nuôi
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Chủ pet
    petOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Thông tin người xin nhận nuôi
    fullName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },

    // Lý do muốn nhận nuôi
    reason: {
      type: String,
      required: true,
      maxlength: 1000
    },

    // Kinh nghiệm nuôi thú cưng
    experience: {
      type: String,
      maxlength: 1000
    },

    // Trạng thái đơn
    status: {
      type: String,
      enum: ['pending', 'admin_approved', 'admin_rejected', 'owner_approved', 'owner_rejected'],
      default: 'pending'
    },

    // Ghi chú từ admin
    adminNote: {
      type: String,
      maxlength: 500
    },

    // Admin review
    reviewedByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },

    adminReviewDate: {
      type: Date
    },

    // Pet owner review
    ownerNote: {
      type: String,
      maxlength: 500
    },

    ownerReviewDate: {
      type: Date
    }
  },
  { timestamps: true }
);

// Index để query nhanh
AdoptionRequestSchema.index({ pet: 1, requester: 1 });
AdoptionRequestSchema.index({ status: 1, createdAt: -1 });
AdoptionRequestSchema.index({ petOwner: 1, status: 1 });

module.exports = mongoose.model('AdoptionRequest', AdoptionRequestSchema);
