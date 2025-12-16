const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
    {
        // Người nhận thông báo
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        
        // Người gửi thông báo (admin hoặc hệ thống)
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null // null = system notification
        },

        // Loại thông báo
        type: {
            type: String,
            enum: [
                'adoption_request_received',      // Nhận được đơn xin nuôi
                'adoption_request_approved',       // Đơn xin nuôi được duyệt
                'adoption_request_rejected',       // Đơn xin nuôi bị từ chối
                'adoption_follow_up_reminder',     // Nhắc nhở theo dõi sau nuôi
                'qa_question_answered',            // Câu hỏi được trả lời
                'qa_answer_marked_helpful',        // Câu trả lời được đánh dấu hữu ích
                'pet_post_approved',               // Bài viết chó mèo được duyệt
                'pet_post_rejected',               // Bài viết chó mèo bị từ chối
                'message_received',                // Nhận tin nhắn
                'feedback_response',               // Admin phản hồi feedback
                'pet_adopted',                     // Chú chó/mèo được nhận nuôi
                'admin_alert',                     // Cảnh báo từ admin
                'system_alert'                     // Cảnh báo hệ thống
            ],
            required: true
        },

        // Tiêu đề thông báo
        title: {
            type: String,
            required: true
        },

        // Nội dung thông báo
        message: {
            type: String,
            required: true
        },

        // Liên kết đến resource (petId, adoptionRequestId, qaId, etc.)
        relatedResource: {
            resourceType: {
                type: String,
                enum: ['pet', 'adoption_request', 'qa', 'feedback', 'user'],
                default: null
            },
            resourceId: {
                type: mongoose.Schema.Types.ObjectId,
                default: null
            }
        },

        // Dữ liệu bổ sung (JSON)
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        // Đã đọc chưa
        isRead: {
            type: Boolean,
            default: false
        },

        // Thời gian đọc
        readAt: {
            type: Date,
            default: null
        },

        // Đã xóa chưa
        isDeleted: {
            type: Boolean,
            default: false
        },

        // Ưu tiên thông báo
        priority: {
            type: String,
            enum: ['low', 'normal', 'high', 'urgent'],
            default: 'normal'
        },

        // Action URL (nếu click thì redirect đến đây)
        actionUrl: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

// Index để query nhanh
NotificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ recipientId: 1, type: 1, isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

// Virtual: lấy thời gian từ khi tạo
NotificationSchema.virtual('timeAgo').get(function() {
    const now = new Date();
    const diffMs = now - this.createdAt;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    return `${diffDays} ngày trước`;
});

module.exports = mongoose.model('Notification', NotificationSchema);
