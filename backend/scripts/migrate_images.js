const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
// 1. Thay đổi: Import Model User
const User = require('./models/User'); // Đảm bảo đường dẫn đúng tới Model User

// 1. Load biến môi trường
dotenv.config();

// 2. Cấu hình Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 3. Kết nối Database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Đã kết nối MongoDB để chuẩn bị migrate...');
  } catch (err) {
    console.error('❌ Lỗi kết nối DB:', err.message);
    process.exit(1);
  }
};

const migrateImages = async () => {
  await connectDB();

  try {
    // 4. Thay đổi: Tìm tất cả User có ảnh đang lưu ở Local, dùng trường 'avatar_url'
    const users = await User.find({
      $or: [
        { avatar_url: { $regex: /^\/uploads/ } }, // Thay 'image_url' bằng 'avatar_url'
        { avatar_url: { $not: /^http/ } }       // Thay 'image_url' bằng 'avatar_url'
      ]
    });

    console.log(`📦 Tìm thấy ${users.length} ảnh avatar cần chuyển lên Cloudinary...`);

    // Lặp qua từng user
    for (const user of users) {
      // Kiểm tra xem avatarUrl có tồn tại không
      if (!user.avatarUrl) {
        console.warn(`   ⚠️  User ID ${user._id} không có avatarUrl (Bỏ qua)`);
        continue;
      }

      // Lấy tên file từ đường dẫn cũ (dùng user.avatarUrl)
      const filename = path.basename(user.avatarUrl); 
      
      // Tạo đường dẫn tuyệt đối tới file trên máy tính của bạn
      const localFilePath = path.join(__dirname, 'uploads', filename);

      console.log(`🔄 Đang xử lý: ${filename} (User ID: ${user._id})...`);      if (fs.existsSync(localFilePath)) {
        try {
          // 5. Upload lên Cloudinary
          const result = await cloudinary.uploader.upload(localFilePath, {
            // Thay đổi (Tùy chọn): Tên folder trên mây
            folder: 'user_avatars', 
            use_filename: true,
            unique_filename: false,
          });

          // 6. Cập nhật link mới vào Database (dùng user.avatarUrl)
          user.avatarUrl = result.secure_url; // Link https://res.cloudinary...
          await user.save();          console.log(`   ✅ Thành công! Link mới: ${result.secure_url}`);
        } catch (uploadErr) {
          console.error(`   ❌ Lỗi upload lên Cloudinary: ${uploadErr.message}`);
        }
      } else {
        console.warn(`   ⚠️  Không tìm thấy file gốc trên máy: ${localFilePath} (Bỏ qua)`);
        // Tùy chọn: Có thể gán ảnh mặc định nếu muốn
      }
    }

    console.log('\n🎉 HOÀN TẤT QUÁ TRÌNH MIGRATE AVATAR!');
    process.exit();

  } catch (err) {
    console.error('❌ Lỗi script:', err);
    process.exit(1);
  }
};

// Chạy hàm
migrateImages();