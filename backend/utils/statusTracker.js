/**
 * Status Tracker Utility
 * Quản lý status workflow của adoption request
 */

const STATUS_DEFINITIONS = {
  pending: {
    label: 'Chờ xử lý',
    description: 'Đơn đã được gửi thành công',
    color: '#FFA500',
    icon: 'Clock',
    step: 1,
    allowed_next: ['under_review', 'rejected']
  },
  under_review: {
    label: 'Đang xem xét',
    description: 'Pet owner đang kiểm tra thông tin',
    color: '#2196F3',
    icon: 'Eye',
    step: 2,
    allowed_next: ['interview_scheduled', 'rejected']
  },
  interview_scheduled: {
    label: 'Đã hẹn phỏng vấn',
    description: 'Ngày giờ gặp mặt đã được xác định',
    color: '#9C27B0',
    icon: 'Calendar',
    step: 3,
    allowed_next: ['approved', 'rejected']
  },
  approved: {
    label: 'Đã phê duyệt',
    description: 'Chúc mừng! Bạn đã đủ điều kiện',
    color: '#4CAF50',
    icon: 'CheckCircle',
    step: 4,
    allowed_next: ['adopted']
  },
  adopted: {
    label: 'Đã nhận nuôi',
    description: 'Thú cưng đã được giao cho bạn',
    color: '#00BCD4',
    icon: 'Heart',
    step: 5,
    allowed_next: []
  },
  rejected: {
    label: 'Từ chối',
    description: 'Đơn không phù hợp',
    color: '#F44336',
    icon: 'XCircle',
    step: 0,
    allowed_next: []
  }
};

exports.getStatusInfo = (status) => {
  return STATUS_DEFINITIONS[status] || null;
};

exports.getAllStatuses = () => {
  return STATUS_DEFINITIONS;
};

exports.getStatusProgress = (status) => {
  const info = STATUS_DEFINITIONS[status];
  if (!info || !info.step) return 0;
  return (info.step / 5) * 100;
};

exports.getFormattedStatus = (adoptionRequest) => {
  // Default to 'pending' if no status is set (old records)
  const status = adoptionRequest.status || 'pending';
  const info = STATUS_DEFINITIONS[status];

  return {
    current: status,
    label: info?.label || status,
    description: info?.description || '',
    color: info?.color || '#999',
    icon: info?.icon || 'AlertCircle',
    progress: exports.getStatusProgress(status),
    step: info?.step || 0,
    history: adoptionRequest.statusHistory || []
  };
};

exports.getNextStatuses = (currentStatus) => {
  const allowed = STATUS_DEFINITIONS[currentStatus]?.allowed_next || [];
  return allowed.map((s) => ({
    status: s,
    ...STATUS_DEFINITIONS[s]
  }));
};

exports.isValidTransition = (fromStatus, toStatus) => {
  const allowed = STATUS_DEFINITIONS[fromStatus]?.allowed_next || [];
  return allowed.includes(toStatus);
};
