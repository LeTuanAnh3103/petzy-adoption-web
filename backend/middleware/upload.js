// backend/middleware/upload.js
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const path = require('path');

const hasCloudinary = !!(
  process.env.CLOUDINARY_URL ||
  (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
);

// If Cloudinary is not configured, fall back to local disk storage
const localUploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(localUploadsDir)) {
  try { fs.mkdirSync(localUploadsDir, { recursive: true }); } catch {}
}

let avatarStorage;
let petStorage;

if (hasCloudinary) {
  // Cloudinary storage
  avatarStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'user_avatars',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      // Speed: auto quality reduces upload size
      transformation: [{ width: 500, height: 500, crop: 'limit', quality: 'auto:good' }]
    }
  });

  petStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'pet_images',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      // Speed optimization: limit quality & dimensions
      transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto:good' }]
    }
  });
} else {
  // Local disk storage
  const disk = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, localUploadsDir);
    },
    filename: function (req, file, cb) {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '.jpg';
      cb(null, unique + ext);
    }
  });
  avatarStorage = disk;
  petStorage = disk;
}

// Note: When using disk storage, req.file.path will be a local filesystem path.
// Create a small middleware to normalize `req.file.path` to a public URL under /uploads
function normalizeLocalPath(fieldName) {
  return function (req, res, next) {
    if (!hasCloudinary && req.file) {
      const filename = req.file.filename || path.basename(req.file.path || '');
      if (filename) {
        req.file.path = `/uploads/${filename}`;
      }
    }
    next();
  };
}

// Upload cho Avatar
const uploadAvatarCore = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});
const uploadAvatar = {
  single(field) {
    const runner = uploadAvatarCore.single(field);
    return (req, res, next) => {
      runner(req, res, (err) => {
        if (err) return next(err);
        if (!hasCloudinary && req.file) {
          const filename = req.file.filename || path.basename(req.file.path || '');
          if (filename) req.file.path = `/uploads/${filename}`;
        }
        next();
      });
    };
  }
};

// Upload cho Pet Images
const uploadPetCore = multer({
  storage: petStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});
// Wrap .single to optionally normalize local file path into a public URL
const uploadPet = {
  single(field) {
    const runner = uploadPetCore.single(field);
    return (req, res, next) => {
      runner(req, res, (err) => {
        if (err) return next(err);
        if (!hasCloudinary && req.file) {
          const filename = req.file.filename || path.basename(req.file.path || '');
          if (filename) req.file.path = `/uploads/${filename}`;
        }
        next();
      });
    };
  }
};

module.exports = { uploadAvatar, uploadPet };