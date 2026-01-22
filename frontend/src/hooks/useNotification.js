// frontend/src/hooks/useNotification.js
import { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';

export const useNotification = () => {
  const { socket } = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // 1. Fetch initial notifications on mount
  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [user]);

  // 2. Listen for real-time notifications via socket
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (data) => {
      const { notification, unreadCount: newUnreadCount } = data || {};
      console.log('📢 Socket.IO new_notification received:', notification); // Debug
      
      // Cập nhật danh sách thông báo
      if (notification) {
        setNotifications((prev) => [notification, ...prev]);
      }

      // Cập nhật số lượng chưa đọc
      if (typeof newUnreadCount === 'number') {
        setUnreadCount(newUnreadCount);
      } else if (notification) {
        setUnreadCount((prev) => prev + 1);
      }
      
      playNotificationSound();
    };

    const handleAdminNotification = (data) => {
      console.log('Admin notification:', data);
      // Có thể thêm logic xử lý riêng cho admin nếu cần
    };

    socket.on('new_notification', handleNewNotification);
    socket.on('admin_notification', handleAdminNotification);

    return () => {
      socket.off('new_notification', handleNewNotification);
      socket.off('admin_notification', handleAdminNotification);
    };
  }, [socket]);

  // 3. API Functions
  
  // Fetch notifications list
  const fetchNotifications = async (page = 1, limit = 20) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications?page=${page}&limit=${limit}`,
        { headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        console.log('✅ Fetched notifications with type:', result.data); // Debug
        setNotifications(result.data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications/unread-count`,
        { headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        setUnreadCount(result.unreadCount);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Mark single notification as read
  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications/${notificationId}/read`,
        { method: 'PUT', headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === notificationId ? { ...n, isRead: true, readAt: new Date() } : n))
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications/read-all`,
        { method: 'PUT', headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications/${notificationId}`,
        { method: 'DELETE', headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== notificationId));
        fetchUnreadCount(); // Cập nhật lại số lượng sau khi xóa
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Delete all notifications
  const deleteAllNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/api/notifications`,
        { method: 'DELETE', headers: { 'x-auth-token': token } }
      );
      const result = await response.json();
      if (result.success) {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error deleting all notifications:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  };
};

// Helper: Play sound notification
const playNotificationSound = () => {
  try {
    const audio = new Audio('/notification-sound.mp3');
    audio.play().catch((error) => {
      // Autoplay policy của trình duyệt có thể chặn âm thanh nếu user chưa tương tác
      console.log('Could not play notification sound (user interaction needed first):', error);
    });
  } catch (e) {
    console.error(e);
  }
};