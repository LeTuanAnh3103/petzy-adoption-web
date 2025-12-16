/**
 * EXAMPLE: Tích hợp Notifications vào Adoption Request Flow
 * File này cho thấy cách implement trong thực tế
 */

// ====== BACKEND EXAMPLE ======

// File: backend/controllers/petController.js (Adoption Request Submission)

const Pet = require('../models/Pet');
const AdoptionRequest = require('../models/AdoptionRequest');
const { notifyAdoptionRequestReceived, notifyAdminNewAdoptionRequest } = require('../utils/notificationHelpers');
const User = require('../models/User');

exports.submitAdoptionRequest = async (req, res) => {
  try {
    const { petId } = req.params;
    const adopterId = req.user.id;
    const { 
      fullName, 
      email, 
      phone, 
      address, 
      experience, 
      reason,
      familyInfo 
    } = req.body;

    // Validate pet exists
    const pet = await Pet.findById(petId).populate('owner');
    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    // Check if user already has pending request for this pet
    const existingRequest = await AdoptionRequest.findOne({
      petId,
      adopterId,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({ 
        success: false, 
        message: 'Bạn đã gửi đơn xin nuôi cho chú chó/mèo này rồi' 
      });
    }

    // Create adoption request
    const adoptionRequest = await AdoptionRequest.create({
      petId,
      adopterId,
      fullName,
      email,
      phone,
      address,
      experience,
      reason,
      familyInfo,
      status: 'pending',
      submittedAt: new Date()
    });

    // ✅ SEND NOTIFICATION TO PET OWNER
    const petOwner = pet.owner;
    const notification = await notifyAdoptionRequestReceived(
      petOwner._id,
      adopterId,
      petId,
      adoptionRequest._id
    );

    console.log(`✓ Notification sent to pet owner: ${petOwner._id}`);

    // ✅ SEND ALERT TO ADMINS
    await notifyAdminNewAdoptionRequest(adoptionRequest._id);
    console.log(`✓ Admin alert sent for adoption request: ${adoptionRequest._id}`);

    res.status(201).json({
      success: true,
      message: 'Đơn xin nuôi đã được gửi thành công',
      data: adoptionRequest
    });

  } catch (error) {
    console.error('Error submitting adoption request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ====== ADMIN CONTROLLER EXAMPLE ======

// File: backend/controllers/adminController.js (Adoption Request Approval)

const { 
  notifyAdoptionRequestApproved, 
  notifyAdoptionRequestRejected,
  notifyPetAdopted 
} = require('../utils/notificationHelpers');
const { getSocketIO } = require('../utils/socketHelper');

exports.approveAdoptionRequest = async (req, res) => {
  try {
    const { adoptionRequestId } = req.params;

    // Validate adoption request exists
    const adoptionRequest = await AdoptionRequest.findById(adoptionRequestId);
    if (!adoptionRequest) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Update request status
    adoptionRequest.status = 'approved';
    adoptionRequest.approvedAt = new Date();
    adoptionRequest.approvedBy = req.user.id;
    await adoptionRequest.save();

    // Update pet status to adopted
    await Pet.findByIdAndUpdate(
      adoptionRequest.petId,
      { 
        status: 'adopted',
        adoptedBy: adoptionRequest.adopterId,
        adoptedAt: new Date()
      }
    );

    // ✅ SEND NOTIFICATION TO ADOPTER
    await notifyAdoptionRequestApproved(
      adoptionRequest.adopterId,
      adoptionRequest._id,
      adoptionRequest.petId
    );

    console.log(`✓ Approval notification sent to adopter: ${adoptionRequest.adopterId}`);

    // ✅ GET PET INFO & NOTIFY OWNER
    const pet = await Pet.findById(adoptionRequest.petId).populate('owner');
    if (pet && pet.owner) {
      await notifyPetAdopted(pet.owner._id, pet._id, pet.name);
      console.log(`✓ Pet adopted notification sent to owner: ${pet.owner._id}`);
    }

    // ✅ BROADCAST VIA SOCKET.IO (Real-time update)
    const io = getSocketIO();
    if (io) {
      io.emit('adoption_request_updated', {
        adoptionRequestId,
        status: 'approved',
        adopterId: adoptionRequest.adopterId,
        petId: adoptionRequest.petId
      });
    }

    res.json({
      success: true,
      message: 'Đơn xin nuôi đã được duyệt',
      data: adoptionRequest
    });

  } catch (error) {
    console.error('Error approving adoption request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.rejectAdoptionRequest = async (req, res) => {
  try {
    const { adoptionRequestId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ 
        success: false, 
        message: 'Reason for rejection is required' 
      });
    }

    // Update request status
    const adoptionRequest = await AdoptionRequest.findByIdAndUpdate(
      adoptionRequestId,
      {
        status: 'rejected',
        rejectionReason: reason,
        rejectedAt: new Date(),
        rejectedBy: req.user.id
      },
      { new: true }
    );

    // ✅ SEND REJECTION NOTIFICATION TO ADOPTER
    await notifyAdoptionRequestRejected(
      adoptionRequest.adopterId,
      adoptionRequest._id,
      reason
    );

    console.log(`✓ Rejection notification sent to adopter: ${adoptionRequest.adopterId}`);

    res.json({
      success: true,
      message: 'Đơn xin nuôi đã bị từ chối',
      data: adoptionRequest
    });

  } catch (error) {
    console.error('Error rejecting adoption request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ====== FRONTEND EXAMPLE ======

// File: frontend/src/pages/AdoptionRequestDetailPage.jsx

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNotification } from '../hooks/useNotification';
import { useSocket } from '../hooks/useSocket';

export const AdoptionRequestDetailPage = () => {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const { fetchNotifications, markAsRead } = useNotification();
  const { socket } = useSocket();

  useEffect(() => {
    // Fetch adoption request details
    const fetchRequest = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/api/adoption-requests/${requestId}`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
        const result = await response.json();
        setRequest(result.data);
      } catch (error) {
        console.error('Error fetching request:', error);
      }
    };

    fetchRequest();
  }, [requestId]);

  // Listen for real-time updates via Socket.IO
  useEffect(() => {
    if (!socket) return;

    socket.on('adoption_request_updated', (data) => {
      if (data.adoptionRequestId === requestId) {
        console.log('Adoption request updated:', data);
        // Refresh request details
        fetchRequest();
        
        // Refresh notifications
        fetchNotifications(1, 20);
      }
    });

    return () => {
      socket.off('adoption_request_updated');
    };
  }, [socket, requestId]);

  if (!request) return <div>Loading...</div>;

  return (
    <div className="adoption-request-detail">
      <h1>Chi tiết đơn xin nuôi</h1>

      <div className="request-status">
        <span className={`status-badge ${request.status}`}>
          {request.status === 'pending' && 'Đang chờ xét duyệt'}
          {request.status === 'approved' && '✓ Đã duyệt'}
          {request.status === 'rejected' && '✗ Bị từ chối'}
        </span>
      </div>

      <div className="request-details">
        <h2>Thông tin người xin nuôi</h2>
        <p><strong>Tên:</strong> {request.fullName}</p>
        <p><strong>Email:</strong> {request.email}</p>
        <p><strong>Điện thoại:</strong> {request.phone}</p>
        <p><strong>Địa chỉ:</strong> {request.address}</p>
        <p><strong>Kinh nghiệm:</strong> {request.experience}</p>
        <p><strong>Lý do:</strong> {request.reason}</p>

        {request.status === 'rejected' && (
          <div className="rejection-reason">
            <p><strong>Lý do từ chối:</strong> {request.rejectionReason}</p>
          </div>
        )}

        {request.status === 'approved' && (
          <div className="approved-message">
            <p>✓ Bạn đã được chấp nhận nhận nuôi chú chó/mèo này!</p>
            <p>Vui lòng liên hệ với chủ nhân để xác nhận chi tiết giao nhận.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ====== SOCKET.IO EVENT HANDLER ======

// File: backend/utils/setupSocketIO.js (Already implemented)
// Khi admin submit approval/rejection, event handler sẽ:
// 1. Create notification vào database
// 2. Emit via Socket.IO tới adopter (real-time)
// 3. Adopter receives socket event 'adoption_request_updated'
// 4. Frontend re-fetches data & displays updated status

// ====== DATABASE FLOW ======

/*
1. User submits adoption request
   ↓
2. Create AdoptionRequest document
   ↓
3. Call notifyAdoptionRequestReceived()
   → Creates Notification in DB
   → Emits Socket.IO event 'new_notification' to pet owner
   ↓
4. Call notifyAdminNewAdoptionRequest()
   → Creates Notifications for all admins
   → Emits Socket.IO event 'admin_notification' to admin room
   ↓
5. Admin receives notification in real-time
6. Admin approves/rejects in dashboard
   ↓
7. Call notifyAdoptionRequestApproved/Rejected()
   → Creates Notification in DB
   → Emits Socket.IO event 'new_notification' to adopter
   ↓
8. Adopter receives notification in real-time
9. Frontend shows updated status in NotificationBell & NotificationsPage
*/

// ====== TESTING ======

/*
Test Flow:

1. User A (Pet Owner) có 1 con chó
2. User B (Adopter) gửi adoption request
3. Notification xuất hiện ở User A (real-time via Socket.IO)
4. Admin xem notification, duyệt request
5. Notification xuất hiện ở User B (real-time)
6. User B thấy đơn của mình được duyệt
7. User A thấy chú chó của mình được nhận nuôi

Tất cả events đều real-time thông qua Socket.IO + Notifications API
*/
