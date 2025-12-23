const Pet = require('../models/Pet');
const AdoptionRequest = require('../models/AdoptionRequest');
const Notification = require('../models/Notification');
const User = require('../models/User'); // Import User để tìm Admin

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
    let io;
    try {
        io = require('../setupSocketIO').getIO();
    } catch (e) { console.warn("Socket not initialized"); }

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