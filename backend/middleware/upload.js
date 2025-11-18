// backend/middleware/upload.js
const multer = require('multer');
const path = require('path');

// Cấu hình lưu trữ cho Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Ảnh sẽ được lưu vào thư mục 'uploads/'
  },
  filename: (req, file, cb) => {
    // Đặt tên file là: fieldname-timestamp.ext
    // Ví dụ: image-1678888888888.jpeg
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

// Cấu hình lọc file (chỉ cho phép ảnh)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/gif') {
    cb(null, true); // Cho phép file
  } else {
    cb(new Error('Chỉ cho phép file ảnh (JPEG, PNG, GIF)!'), false); // Từ chối file
  }
};

// Khởi tạo Multer với cấu hình
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // Giới hạn kích thước file 5MB
});

module.exports = upload;