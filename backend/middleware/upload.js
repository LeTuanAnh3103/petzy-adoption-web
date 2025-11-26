// backend/middleware/upload.js
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// Cấu hình Cloudinary Storage cho Avatar
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'user_avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }]
  }
});

// Cấu hình Cloudinary Storage cho Pet Images
const petStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'pet_images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  }
});

// Upload cho Avatar
const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Upload cho Pet Images
const uploadPet = multer({
  storage: petStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

module.exports = { uploadAvatar, uploadPet };