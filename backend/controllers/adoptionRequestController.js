const Pet = require('../models/Pet');
const AdoptionRequest = require('../models/AdoptionRequest');
const Notification = require('../models/Notification');
const User = require('../models/User'); // Import User để tìm Admin
const { getSocketIO } = require('../utils/socketHelper'); // Socket.IO helper

exports.submitAdoptionRequest = async (req, res) => {
  try {
    const { petId, fullName, phone, address, reason, experience } = req.body;
    const requesterId = req.user.id;

    // 1. Validate Input
    if (!petId || !fullName || !phone || !address || !reason) {
      return res.status(400).json({ msg: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }

    // 2. Tìm Pet & Chủ nhân
    const pet = await Pet.findById(petId).populate('postedBy');
    if (!pet) return res.status(404).json({ msg: 'Không tìm thấy thú cưng' });
    
    // Check lỗi data (Pet mồ côi chủ)
    if (!pet.postedBy) {
        return res.status(400).json({ msg: 'Lỗi: Thú cưng này không có chủ nhân hợp lệ.' });
    }

    // Chặn tự gửi cho chính mình
    if (pet.postedBy._id.toString() === requesterId) {
        return res.status(400).json({ msg: 'Bạn không thể gửi yêu cầu cho chính thú cưng của mình.' });
    }

    // 3. Kiểm tra trạng thái Pet
    if (pet.status !== 'Approved' && pet.status !== 'Available for adoption') {
      return res.status(400).json({ msg: 'Thú cưng này không còn sẵn sàng để nhận nuôi.' });
    }

    // 4. Chặn Spam (Đã gửi rồi thì thôi)
    const existingRequest = await AdoptionRequest.findOne({
      pet: petId,
      requester: requesterId,
      status: { $in: ['pending', 'admin_approved'] }
    });
    if (existingRequest) {
      return res.status(400).json({ msg: 'Bạn đã gửi yêu cầu cho bé này rồi, vui lòng chờ phản hồi.' });
    }

    // 5. TẠO YÊU CẦU NHẬN NUÔI (Lưu vào DB)
    const adoptionRequest = new AdoptionRequest({
      pet: petId,
      requester: requesterId,
      petOwner: pet.postedBy._id, 
      fullName, phone, address, reason, experience
    });
    await adoptionRequest.save();

    // ============================================================
    // PHẦN QUAN TRỌNG: GỬI THÔNG BÁO SONG SONG
    // ============================================================
    
    // Chuẩn bị Socket
    const { getSocketIO } = require('../utils/socketHelper');
    const io = getSocketIO();

    // --- A. GỬI CHO CHỦ NUÔI (Người quyết định) ---
    const ownerNotification = new Notification({
      recipientId: pet.postedBy._id,
      senderId: requesterId,
      type: 'adoption_request_received',
      title: `Yêu cầu nhận nuôi: ${pet.name}`,
      message: `${fullName} muốn nhận nuôi bé ${pet.name}. Hãy xem xét hồ sơ!`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: adoptionRequest._id
      },
      isRead: false
    });
    await ownerNotification.save();
    
    // Bắn socket cho chủ
    if (io) {
        io.to(pet.postedBy._id.toString()).emit('new_notification', {
            notification: ownerNotification,
            unreadCount: 1 
        });
    }

    // --- B. GỬI CHO ADMIN (Để quản lý/giám sát) ---
    // Tìm tài khoản Admin trong hệ thống
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (adminUser) {
        const adminNotification = new Notification({
          recipientId: adminUser._id, // Gửi vào hộp thư Admin
          senderId: requesterId,
          type: 'admin_alert', // Loại thông báo riêng cho admin
          title: `[Giám sát] Yêu cầu nhận nuôi mới`,
          message: `User ${fullName} vừa xin nuôi bé ${pet.name} của chủ xe ${pet.postedBy.name || 'ẩn danh'}.`,
          relatedResource: {
            resourceType: 'adoption_request',
            resourceId: adoptionRequest._id
          },
          isRead: false
        });
        await adminNotification.save();

        // Bắn socket vào phòng Admin (admin-room)
        if (io) {
            io.to('admin-room').emit('new_notification', {
                notification: adminNotification,
                unreadCount: 1 
            });
        }
    }

    res.status(201).json({ 
        success: true, 
        msg: 'Đã gửi yêu cầu đến chủ nuôi thành công!', 
        data: adoptionRequest 
    });

  } catch (error) {
    console.error('Lỗi Submit Request:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- GET OWNER'S ADOPTION REQUESTS ---
exports.getOwnerAdoptionRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ petOwner: req.user.id })
      .populate('requester', 'name avatarUrl email')
      .populate('pet', 'name image')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: requests });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- OWNER REVIEW (Approve/Reject) ---
exports.ownerReviewRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, ownerNote } = req.body;

    console.log('ownerReviewRequest received:', { status, ownerNote, id });

    // New status values: 'approved', 'interview_scheduled', 'adopted', or 'rejected' at owner level
    if (!['approved', 'interview_scheduled', 'adopted', 'rejected'].includes(status)) {
      console.log('Invalid status:', status, 'allowed:', ['approved', 'interview_scheduled', 'adopted', 'rejected']);
      return res.status(400).json({ msg: 'Trạng thái không hợp lệ' });
    }

    const request = await AdoptionRequest.findById(id).populate('requester').populate('pet');
    if (!request) {
      return res.status(404).json({ msg: 'Không tìm thấy đơn xin' });
    }

    // Kiểm tra quyền (phải là chủ thú cưng)
    if (request.petOwner.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Bạn không có quyền xử lý đơn này' });
    }

    // Cập nhật status
    request.status = status;
    request.ownerNote = ownerNote || '';
    request.ownerReviewDate = new Date();
    
    // Add to statusHistory
    if (!request.statusHistory) {
      request.statusHistory = [];
    }
    request.statusHistory.push({
      status: status,
      changedAt: new Date(),
      changedBy: req.user.id,
      note: ownerNote || ''
    });
    
    await request.save();

    // Gửi thông báo cho người xin nuôi
    let notificationType, title, message;
    
    if (status === 'approved') {
      notificationType = 'adoption_request_approved';
      title = '✓ Chủ thú cưng đã chấp nhận đơn của bạn';
      message = `Chúc mừng! Chủ ${request.pet.name} đã chấp nhận đơn xin của bạn. Hãy liên hệ để xác nhận chi tiết giao nhận.`;
    } else if (status === 'interview_scheduled') {
      notificationType = 'adoption_request_interview_scheduled';
      title = '📋 Hẹn phỏng vấn';
      message = `Pet owner đã xác nhận sẽ phỏng vấn bạn về việc nhận nuôi bé ${request.pet.name}. Hãy chuẩn bị!`;
    } else if (status === 'adopted') {
      notificationType = 'adoption_request_adopted';
      title = '❤️ Thú cưng đã được giao cho bạn';
      message = `Chúc mừng! Bạn đã nhận nuôi được bé ${request.pet.name}. Hãy yêu thương nó!`;
    } else {
      notificationType = 'adoption_request_rejected';
      title = '✗ Đơn xin của bạn đã bị từ chối';
      message = `Xin lỗi, chủ ${request.pet.name} không thể nhận nuôi cho bạn.`;
    }
    
    const notification = new Notification({
      recipientId: request.requester._id,
      senderId: req.user.id,
      type: notificationType,
      title: title,
      message: message,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      }
    });
    
    try {
      await notification.save();
    } catch (notifError) {
      console.error('Lỗi lưu notification:', notifError);
      // Không throw, vẫn tiếp tục
    }

    // Socket notification
    try {
      const io = getSocketIO();
      if (io) {
        io.to(request.requester._id.toString()).emit('new_notification', { notification });
      }
    } catch (socketError) {
      console.error('Lỗi socket:', socketError);
      // Không throw, vẫn tiếp tục
    }

    res.json({ success: true, msg: 'Cập nhật thành công', data: request });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- GET ALL ADOPTION REQUESTS (Admin) ---
exports.getAllAdoptionRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;

    const requests = await AdoptionRequest.find(query)
      .populate('requester', 'name avatarUrl email')
      .populate('petOwner', 'name')
      .populate('pet', 'name image')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AdoptionRequest.countDocuments(query);

    res.json({ 
      success: true, 
      data: requests,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- ADMIN APPROVE REQUEST ---
exports.adminApproveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNote } = req.body;

    const request = await AdoptionRequest.findById(id)
      .populate('requester')
      .populate('pet')
      .populate('petOwner');
    
    if (!request) {
      return res.status(404).json({ msg: 'Không tìm thấy đơn xin' });
    }

    // Cập nhật status
    request.status = 'admin_approved';
    request.adminNote = adminNote || '';
    request.reviewedByAdmin = req.user.id;
    request.adminReviewDate = new Date();
    await request.save();

    // Gửi thông báo cho chủ thú cưng
    const ownerNotification = new Notification({
      recipientId: request.petOwner._id,
      senderId: req.user.id,
      type: 'adoption_request_approved',
      title: 'Admin đã phê duyệt đơn xin nuôi',
      message: `Đơn xin nuôi cho ${request.pet.name} từ ${request.requester.name} đã được admin phê duyệt. Hãy xem xét và quyết định.`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      }
    });
    await ownerNotification.save();

    // Gửi thông báo cho người xin nuôi
    const requesterNotification = new Notification({
      recipientId: request.requester._id,
      senderId: req.user.id,
      type: 'adoption_request_approved',
      title: 'Admin đã phê duyệt đơn xin nuôi của bạn',
      message: `Đơn xin nuôi ${request.pet.name} của bạn đã được admin phê duyệt. Vui lòng chờ chủ thú cưng xem xét.`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      }
    });
    await requesterNotification.save();

    // Socket
    const io = getSocketIO();
    if (io) {
      io.to(request.petOwner._id.toString()).emit('new_notification', { notification: ownerNotification });
      io.to(request.requester._id.toString()).emit('new_notification', { notification: requesterNotification });
    }

    res.json({ success: true, msg: 'Phê duyệt thành công', data: request });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- ADMIN REJECT REQUEST ---
exports.adminRejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNote } = req.body;

    const request = await AdoptionRequest.findById(id)
      .populate('requester')
      .populate('pet')
      .populate('petOwner');
    
    if (!request) {
      return res.status(404).json({ msg: 'Không tìm thấy đơn xin' });
    }

    // Cập nhật status
    request.status = 'admin_rejected';
    request.adminNote = adminNote || '';
    request.reviewedByAdmin = req.user.id;
    request.adminReviewDate = new Date();
    await request.save();

    // Gửi thông báo cho người xin nuôi
    const notification = new Notification({
      recipientId: request.requester._id,
      senderId: req.user.id,
      type: 'adoption_request_rejected',
      title: 'Đơn xin nuôi bị từ chối',
      message: `Xin lỗi, đơn xin nuôi ${request.pet.name} của bạn không đáp ứng tiêu chí. ${adminNote ? `Lý do: ${adminNote}` : ''}`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      }
    });
    await notification.save();

    // Socket
    const io = getSocketIO();
    if (io) {
      io.to(request.requester._id.toString()).emit('new_notification', { notification });
    }

    res.json({ success: true, msg: 'Từ chối thành công', data: request });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- GET REQUESTER'S OWN ADOPTION REQUESTS ---
exports.getMyAdoptionRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ requester: req.user.id })
      .populate('petOwner', 'name avatarUrl')
      .populate('pet', 'name image')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: requests });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};

// --- SCHEDULE MEETING (Gửi thông tin lịch hẹn qua email) ---
exports.scheduleMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const { meetingTime, meetingLocation, contactPhone } = req.body;

    if (!meetingTime || !meetingLocation || !contactPhone) {
      return res.status(400).json({ msg: 'Vui lòng điền đầy đủ thông tin' });
    }

    const request = await AdoptionRequest.findById(id)
      .populate('requester', 'name email')
      .populate('petOwner', 'name email')
      .populate('pet', 'name');

    if (!request) {
      return res.status(404).json({ msg: 'Không tìm thấy đơn xin' });
    }

    // Kiểm tra quyền (phải là chủ thú cưng hoặc người xin nuôi)
    const isOwner = request.petOwner._id.toString() === req.user.id;
    const isRequester = request.requester._id.toString() === req.user.id;
    
    if (!isOwner && !isRequester) {
      return res.status(403).json({ msg: 'Bạn không có quyền tác động đơn này' });
    }

    // Cập nhật meeting info
    request.meetingSchedule = {
      meetingTime,
      meetingLocation,
      contactPhone,
      scheduledBy: req.user.id,
      scheduledDate: new Date()
    };
    await request.save();

    // Gửi email cho cả hai bên
    const { sendEmail } = require('../utils/emailService');
    const recipient = isOwner ? request.requester : request.petOwner;
    const sender = isOwner ? request.petOwner : request.requester;

    const emailContent = `
      <h2>Thông báo lịch hẹn nhận nuôi</h2>
      <p>Xin chào ${recipient.name},</p>
      <p>${sender.name} đã xác nhận lịch hẹn để giao nhận bé <strong>${request.pet.name}</strong>.</p>
      <hr/>
      <h3>Thông tin lịch hẹn:</h3>
      <ul>
        <li><strong>Thời gian:</strong> ${meetingTime}</li>
        <li><strong>Địa điểm:</strong> ${meetingLocation}</li>
        <li><strong>Số điện thoại liên hệ:</strong> ${contactPhone}</li>
      </ul>
      <hr/>
      <p>Vui lòng xác nhận khi nhận được email này.</p>
      <p>Cảm ơn bạn đã sử dụng Petzy!</p>
    `;

    await sendEmail(recipient.email, `Lịch hẹn nhận nuôi - ${request.pet.name}`, emailContent);

    res.json({ success: true, msg: 'Đã gửi lịch hẹn thành công', data: request });
  } catch (error) {
    console.error('Lỗi:', error);
    res.status(500).json({ msg: 'Lỗi server', error: error.message });
  }
};