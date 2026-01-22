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

    // Trạng thái đơn (6 bước workflow)
    status: {
      type: String,
      enum: [
        'pending',              // 1. Chờ xử lý
        'under_review',         // 2. Đang xem xét
        'interview_scheduled',  // 3. Đã hẹn phỏng vấn
        'approved',             // 4. Đã phê duyệt
        'adopted',              // 5. Đã nhận nuôi
        'rejected'              // 6. Từ chối
      ],
      default: 'pending'
    },

    // Lịch sử thay đổi status
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: mongoose.Schema.Types.ObjectId,
        note: String
      }
    ],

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
    },

    // Meeting info (sau khi owner approved)
    meetingSchedule: {
      meetingTime: {
        type: String, // Format: "2026-01-15 14:30"
      },
      meetingLocation: {
        type: String,
      },
      contactPhone: {
        type: String,
      },
      scheduledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      scheduledDate: {
        type: Date
      }
    }
  },
  { timestamps: true }
);

// Index để query nhanh
AdoptionRequestSchema.index({ pet: 1, requester: 1 });
AdoptionRequestSchema.index({ status: 1, createdAt: -1 });
AdoptionRequestSchema.index({ petOwner: 1, status: 1 });

module.exports = mongoose.model('AdoptionRequest', AdoptionRequestSchema);
