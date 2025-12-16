// backend/controllers/adoptionRequestController.js
const AdoptionRequest = require('../models/AdoptionRequest');
const Pet = require('../models/Pet');
const Notification = require('../models/Notification');
const { getSocketIO } = require('../utils/socketHelper');

// Submit adoption request
exports.submitAdoptionRequest = async (req, res) => {
  try {
    const { petId, fullName, phone, address, reason, experience } = req.body;
    const requesterId = req.user.id;

    // Validate
    if (!petId || !fullName || !phone || !address || !reason) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }

    // Get pet info
    const pet = await Pet.findById(petId).populate('postedBy');
    if (!pet) {
      return res.status(404).json({ msg: 'Pet not found' });
    }

    // Check if pet is available
    if (pet.status !== 'Approved' && pet.status !== 'Available for adoption') {
      return res.status(400).json({ msg: 'Pet is not available for adoption' });
    }

    // Check if user already submitted request for this pet
    const existingRequest = await AdoptionRequest.findOne({
      pet: petId,
      requester: requesterId,
      status: { $in: ['pending', 'admin_approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ msg: 'You already have a pending request for this pet' });
    }

    // Create request
    const adoptionRequest = new AdoptionRequest({
      pet: petId,
      requester: requesterId,
      petOwner: pet.postedBy._id,
      fullName,
      phone,
      address,
      reason,
      experience: experience || ''
    });

    await adoptionRequest.save();

    // Create notification for admin
    const adminNotification = new Notification({
      recipientId: null, // Will be sent to admin room
      senderId: requesterId,
      type: 'adoption_request_received',
      title: `New adoption request for ${pet.name}`,
      message: `${fullName} wants to adopt ${pet.name}`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: adoptionRequest._id
      },
      priority: 'high',
      actionUrl: '/admin/adoption-requests'
    });
    await adminNotification.save();

    // Emit to admin room
    const io = getSocketIO();
    if (io) {
      io.to('admin-room').emit('new_notification', {
        notification: adminNotification,
        unreadCount: 1
      });
    }

    res.json({
      success: true,
      msg: 'Adoption request submitted successfully',
      data: adoptionRequest
    });
  } catch (error) {
    console.error('Error submitting adoption request:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get all adoption requests (Admin)
exports.getAllAdoptionRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let filter = {};
    if (status) {
      filter.status = status;
    }

    const total = await AdoptionRequest.countDocuments(filter);
    const requests = await AdoptionRequest.find(filter)
      .populate('pet', 'name species breed imageUrl')
      .populate('requester', 'name email avatarUrl')
      .populate('petOwner', 'name email')
      .populate('reviewedByAdmin', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: requests,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error getting adoption requests:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get user's adoption requests
exports.getUserAdoptionRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await AdoptionRequest.find({ requester: userId })
      .populate('pet', 'name species breed imageUrl')
      .populate('petOwner', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error('Error getting user adoption requests:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Admin approve adoption request
exports.adminApproveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNote } = req.body;
    const adminId = req.user.id;

    const request = await AdoptionRequest.findById(id)
      .populate('pet', 'name')
      .populate('requester', 'name')
      .populate('petOwner', '_id name');

    if (!request) {
      return res.status(404).json({ msg: 'Request not found' });
    }

    request.status = 'admin_approved';
    request.adminNote = adminNote || '';
    request.reviewedByAdmin = adminId;
    request.adminReviewDate = new Date();
    await request.save();

    // Notify pet owner
    const ownerNotification = new Notification({
      recipientId: request.petOwner._id,
      senderId: adminId,
      type: 'adoption_request_approved',
      title: `Adoption request approved for ${request.pet.name}`,
      message: `Admin approved ${request.requester.name}'s adoption request. Please review.`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      },
      priority: 'high',
      actionUrl: '/profile/adoption-requests'
    });
    await ownerNotification.save();

    // Emit socket
    const io = getSocketIO();
    if (io) {
      const unreadCount = await Notification.countDocuments({
        recipientId: request.petOwner._id,
        isRead: false,
        isDeleted: false
      });

      io.to(request.petOwner._id.toString()).emit('new_notification', {
        notification: ownerNotification,
        unreadCount
      });
    }

    res.json({
      success: true,
      msg: 'Request approved and forwarded to pet owner',
      data: request
    });
  } catch (error) {
    console.error('Error approving request:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Admin reject adoption request
exports.adminRejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNote } = req.body;
    const adminId = req.user.id;

    const request = await AdoptionRequest.findById(id)
      .populate('pet', 'name')
      .populate('requester', '_id name');

    if (!request) {
      return res.status(404).json({ msg: 'Request not found' });
    }

    request.status = 'admin_rejected';
    request.adminNote = adminNote || 'Does not meet requirements';
    request.reviewedByAdmin = adminId;
    request.adminReviewDate = new Date();
    await request.save();

    // Notify requester
    const requesterNotification = new Notification({
      recipientId: request.requester._id,
      senderId: adminId,
      type: 'adoption_request_rejected',
      title: `Adoption request rejected`,
      message: `Your adoption request for ${request.pet.name} was rejected by admin.`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      },
      priority: 'normal',
      actionUrl: '/profile/my-requests'
    });
    await requesterNotification.save();

    // Emit socket
    const io = getSocketIO();
    if (io) {
      const unreadCount = await Notification.countDocuments({
        recipientId: request.requester._id,
        isRead: false,
        isDeleted: false
      });

      io.to(request.requester._id.toString()).emit('new_notification', {
        notification: requesterNotification,
        unreadCount
      });
    }

    res.json({
      success: true,
      msg: 'Request rejected',
      data: request
    });
  } catch (error) {
    console.error('Error rejecting request:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get adoption requests for pet owner
exports.getOwnerAdoptionRequests = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const requests = await AdoptionRequest.find({
      petOwner: ownerId,
      status: { $in: ['admin_approved', 'owner_approved', 'owner_rejected'] }
    })
      .populate('pet', 'name species breed imageUrl')
      .populate('requester', 'name email phone avatarUrl')
      .populate('reviewedByAdmin', 'name')
      .sort({ adminReviewDate: -1 });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error('Error getting owner requests:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Pet owner approve/reject
exports.ownerReviewRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, ownerNote } = req.body; // action: 'approve' or 'reject'
    const ownerId = req.user.id;

    const request = await AdoptionRequest.findById(id)
      .populate('pet', 'name')
      .populate('requester', '_id name');

    if (!request) {
      return res.status(404).json({ msg: 'Request not found' });
    }

    // Verify owner
    if (request.petOwner.toString() !== ownerId) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }

    if (request.status !== 'admin_approved') {
      return res.status(400).json({ msg: 'Request must be admin approved first' });
    }

    request.status = action === 'approve' ? 'owner_approved' : 'owner_rejected';
    request.ownerNote = ownerNote || '';
    request.ownerReviewDate = new Date();
    await request.save();

    // Notify requester
    const requesterNotification = new Notification({
      recipientId: request.requester._id,
      senderId: ownerId,
      type: action === 'approve' ? 'adoption_request_approved' : 'adoption_request_rejected',
      title: action === 'approve' 
        ? `Your adoption request approved!` 
        : `Adoption request not approved`,
      message: action === 'approve'
        ? `Congratulations! The owner approved your request for ${request.pet.name}.`
        : `The owner decided not to proceed with your request for ${request.pet.name}.`,
      relatedResource: {
        resourceType: 'adoption_request',
        resourceId: request._id
      },
      priority: 'high',
      actionUrl: '/profile/my-requests'
    });
    await requesterNotification.save();

    // Emit socket
    const io = getSocketIO();
    if (io) {
      const unreadCount = await Notification.countDocuments({
        recipientId: request.requester._id,
        isRead: false,
        isDeleted: false
      });

      io.to(request.requester._id.toString()).emit('new_notification', {
        notification: requesterNotification,
        unreadCount
      });
    }

    res.json({
      success: true,
      msg: `Request ${action === 'approve' ? 'approved' : 'rejected'}`,
      data: request
    });
  } catch (error) {
    console.error('Error reviewing request:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};
