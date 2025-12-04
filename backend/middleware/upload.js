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
let careGuideStorage;

if (hasCloudinary) {
  // Cloudinary storage
  avatarStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'user_avatars',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 500, height: 500, crop: 'limit', quality: 'auto:good' }]
    }
  });

  petStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'pet_images',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto:good' }]
    }
  });

  careGuideStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'care_guides',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 1200, height: 800, crop: 'limit', quality: 'auto:good' }]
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
  careGuideStorage = disk;
}

// Normalize local path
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

// Upload cho Pet
const uploadPetCore = multer({
  storage: petStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});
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

// Upload cho CareGuide
const uploadCareGuideCore = multer({
  storage: careGuideStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});
const uploadCareGuide = {
  single(field) {
    const runner = uploadCareGuideCore.single(field);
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

module.exports = { uploadAvatar, uploadPet, uploadCareGuide };
