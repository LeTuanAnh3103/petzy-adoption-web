// backend/jobs/updateWaitingDays.js
const cron = require('node-cron');
const Pet = require('../models/Pet');

// Hàm cập nhật waiting_days
const updateWaitingDays = async () => {
  console.log('Running daily job: Updating waiting_days...');
  try {
    // Tìm tất cả thú cưng có status là 'Approved' hoặc 'Available for adoption'
    const petsToUpdate = {
      status: { $in: ['Approved', 'Available for adoption'] }
    };

    // Tăng trường waiting_days của tất cả các pet tìm thấy lên 1
    const result = await Pet.updateMany(
      petsToUpdate,
      { $inc: { waiting_days: 1 } }
    );

    console.log(`Job finished. Updated ${result.nModified} pets.`);
  } catch (err) {
    console.error('Error running updateWaitingDays job:', err);
  }
};

// Lên lịch cho tác vụ chạy mỗi ngày vào lúc 00:01 (1 phút sau nửa đêm)
const startPetCronJobs = () => {
  cron.schedule('1 0 * * *', () => {
    updateWaitingDays();
  });

  console.log('✅ Cron job for updating waiting_days is scheduled.');
};

module.exports = { startPetCronJobs };