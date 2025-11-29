const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Prefer CLOUDINARY_URL if provided; otherwise use individual keys.
const hasUrl = !!process.env.CLOUDINARY_URL;
const hasKeys = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasUrl) {
  // cloudinary sdk auto-reads CLOUDINARY_URL; we just ensure secure URLs
  cloudinary.config({ secure: true });
} else if (hasKeys) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  console.warn('[cloudinary] Missing credentials. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET.');
}

module.exports = cloudinary;