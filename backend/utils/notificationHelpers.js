// backend/utils/notificationHelpers.js
const Notification = require('../models/Notification');
const { emitUserNotification, emitMultipleNotifications, notifyUserStatus } = require('./socketHelper');

/**
 * Adoption Request Notifications
 */
exports.notifyAdoptionRequestReceived = async (petOwnerId, adopterId, petId, adoptionRequestId) => {
  return await Notification.create({
    recipientId: petOwnerId,
    senderId: adopterId,
    type: 'adoption_request_received',
    title: 'Nhận được đơn xin nuôi',
    message: 'Có người muốn xin nuôi chú chó/mèo của bạn',
    priority: 'high',
    relatedResource: {
      resourceType: 'adoption_request',
      resourceId: adoptionRequestId
    },
    actionUrl: `/adoption-requests/${adoptionRequestId}`,
    metadata: {
      petId,
      adopterId
    }
  });
};

exports.notifyAdoptionRequestApproved = async (adopterId, adoptionRequestId, petId) => {
  return await Notification.create({
    recipientId: adopterId,
    type: 'adoption_request_approved',
    title: 'Đơn xin nuôi được chấp nhận',
    message: 'Chúc mừng! Đơn xin nuôi của bạn đã được chấp nhận',
    priority: 'high',
    relatedResource: {
      resourceType: 'adoption_request',
      resourceId: adoptionRequestId
    },
    actionUrl: `/adoption-requests/${adoptionRequestId}`,
    metadata: {
      petId
    }
  });
};

exports.notifyAdoptionRequestRejected = async (adopterId, adoptionRequestId, reason = '') => {
  return await Notification.create({
    recipientId: adopterId,
    type: 'adoption_request_rejected',
    title: 'Đơn xin nuôi bị từ chối',
    message: reason || 'Xin lỗi, đơn xin nuôi của bạn không được phê duyệt',
    priority: 'high',
    relatedResource: {
      resourceType: 'adoption_request',
      resourceId: adoptionRequestId
    },
    actionUrl: `/adoption-requests/${adoptionRequestId}`,
    metadata: {
      reason
    }
  });
};

/**
 * Adoption Follow-up Notifications
 */
exports.notifyAdoptionFollowUp = async (adopterId, adoptionRequestId, daysSinceAdoption = 7) => {
  return await Notification.create({
    recipientId: adopterId,
    type: 'adoption_follow_up_reminder',
    title: `Kiểm tra tình hình sau ${daysSinceAdoption} ngày`,
    message: `Vui lòng cập nhật tình hình của chú chó/mèo sau ${daysSinceAdoption} ngày nhận nuôi`,
    priority: 'normal',
    relatedResource: {
      resourceType: 'adoption_request',
      resourceId: adoptionRequestId
    },
    actionUrl: `/adoption-requests/${adoptionRequestId}/follow-up`
  });
};

/**
 * Q&A Notifications
 */
exports.notifyQuestionAnswered = async (questionerId, questionId, answererId) => {
  return await Notification.create({
    recipientId: questionerId,
    senderId: answererId,
    type: 'qa_question_answered',
    title: 'Câu hỏi của bạn được trả lời',
    message: 'Có người trả lời câu hỏi của bạn',
    priority: 'normal',
    relatedResource: {
      resourceType: 'qa',
      resourceId: questionId
    },
    actionUrl: `/qa/${questionId}`,
    metadata: {
      answererId
    }
  });
};

exports.notifyAnswerMarkedHelpful = async (answererId, answerId, questionId, markerId) => {
  return await Notification.create({
    recipientId: answererId,
    senderId: markerId,
    type: 'qa_answer_marked_helpful',
    title: 'Câu trả lời của bạn được đánh giá hữu ích',
    message: 'Câu trả lời của bạn đã được ai đó đánh dấu là hữu ích',
    priority: 'low',
    relatedResource: {
      resourceType: 'qa',
      resourceId: questionId
    },
    actionUrl: `/qa/${questionId}`,
    metadata: {
      answerId,
      markerId
    }
  });
};

/**
 * Pet Post Moderation Notifications
 */
exports.notifyPetPostApproved = async (posterId, petId, postTitle) => {
  return await Notification.create({
    recipientId: posterId,
    type: 'pet_post_approved',
    title: 'Bài viết được phê duyệt',
    message: `Bài viết "${postTitle}" đã được phê duyệt và hiển thị công khai`,
    priority: 'normal',
    relatedResource: {
      resourceType: 'pet',
      resourceId: petId
    },
    actionUrl: `/pets/${petId}`,
    metadata: {
      postTitle
    }
  });
};

exports.notifyPetPostRejected = async (posterId, petId, postTitle, reason = '') => {
  return await Notification.create({
    recipientId: posterId,
    type: 'pet_post_rejected',
    title: 'Bài viết bị từ chối',
    message: reason || `Bài viết "${postTitle}" không phù hợp với quy định của cộng đồng`,
    priority: 'high',
    relatedResource: {
      resourceType: 'pet',
      resourceId: petId
    },
    actionUrl: `/pets/${petId}/edit`,
    metadata: {
      postTitle,
      reason
    }
  });
};

/**
 * Chat Notifications
 */
exports.notifyMessageReceived = async (recipientId, senderId, messagePreview, conversationId) => {
  return await Notification.create({
    recipientId,
    senderId,
    type: 'message_received',
    title: 'Tin nhắn mới',
    message: messagePreview.substring(0, 100),
    priority: 'normal',
    relatedResource: {
      resourceType: 'conversation',
      resourceId: conversationId
    },
    actionUrl: `/chat/${conversationId}`
  });
};

/**
 * Feedback Notifications
 */
exports.notifyFeedbackResponse = async (feedbackSubmitterId, feedbackId, responseMessage) => {
  return await Notification.create({
    recipientId: feedbackSubmitterId,
    type: 'feedback_response',
    title: 'Phản hồi từ admin',
    message: responseMessage.substring(0, 100),
    priority: 'normal',
    relatedResource: {
      resourceType: 'feedback',
      resourceId: feedbackId
    },
    actionUrl: `/feedback/${feedbackId}`
  });
};

/**
 * Pet Adopted Notifications
 */
exports.notifyPetAdopted = async (petOwnerId, petId, petName) => {
  return await Notification.create({
    recipientId: petOwnerId,
    type: 'pet_adopted',
    title: 'Chú chó/mèo được nhận nuôi',
    message: `Chúc mừng! ${petName} đã tìm được gia đình yêu thương`,
    priority: 'high',
    relatedResource: {
      resourceType: 'pet',
      resourceId: petId
    },
    actionUrl: `/pets/${petId}`,
    metadata: {
      petName
    }
  });
};

/**
 * Admin Alerts
 */
exports.notifyAdminContentFlagged = async (contentType, contentId, reason, flaggerId) => {
  const User = require('../models/User');
  const admins = await User.find({ role: 'admin' }, '_id');

  return await Notification.insertMany(
    admins.map(admin => ({
      recipientId: admin._id,
      type: 'admin_alert',
      title: `Nội dung ${contentType} bị báo cáo`,
      message: reason,
      priority: 'high',
      relatedResource: {
        resourceType: contentType,
        resourceId: contentId
      },
      actionUrl: `/admin/moderation/${contentType}/${contentId}`,
      metadata: {
        contentType,
        flaggerId,
        reason
      }
    }))
  );
};

exports.notifyAdminNewAdoptionRequest = async (adoptionRequestId) => {
  const User = require('../models/User');
  const admins = await User.find({ role: 'admin' }, '_id');

  return await Notification.insertMany(
    admins.map(admin => ({
      recipientId: admin._id,
      type: 'admin_alert',
      title: 'Đơn xin nuôi mới cần xét duyệt',
      message: 'Có đơn xin nuôi mới chờ xét duyệt',
      priority: 'high',
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: adoptionRequestId
      },
      actionUrl: `/admin/adoption-requests/${adoptionRequestId}`
    }))
  );
};

/**
 * Emit notifications qua Socket.IO
 */
exports.emitNotificationToUser = async (userId, notificationData) => {
  const notification = await Notification.create({
    recipientId: userId,
    ...notificationData
  });

  emitUserNotification(userId, {
    notification,
    unreadCount: await Notification.countDocuments({
      recipientId: userId,
      isRead: false,
      isDeleted: false
    })
  });

  return notification;
};

exports.emitNotificationToMultipleUsers = async (userIds, notificationData) => {
  const notifications = await Promise.all(
    userIds.map(userId =>
      Notification.create({
        recipientId: userId,
        ...notificationData
      })
    )
  );

  emitMultipleNotifications(userIds, {
    notifications,
    timestamp: new Date()
  });

  return notifications;
};
