// backend/jobs/updateWaitingDays.js
const cron = require('node-cron');
const Pet = require('../models/Pet');

// Hàm cập nhật waiting_days
const updateWaitingDays = async () => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Running daily job: Updating waiting_days...`);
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

    console.log(`[${timestamp}] ✅ Job finished. Updated ${result.modifiedCount} pets.`);
  } catch (err) {
    console.error(`[${timestamp}] ❌ Error running updateWaitingDays job:`, err);
  }
};

// Lên lịch cho tác vụ chạy mỗi ngày vào lúc 00:01 (1 phút sau nửa đêm)
// Timezone: Asia/Ho_Chi_Minh (Vietnam) = UTC+7
// Cron format: 'minute hour day month dayOfWeek'
// '1 0 * * *' = 00:01 mỗi ngày
const startPetCronJobs = () => {
  // Production: Chạy mỗi ngày lúc 00:01 (Vietnam time UTC+7)
  cron.schedule('1 0 * * *', () => {
    updateWaitingDays();
  }, {
    timezone: 'Asia/Ho_Chi_Minh'
  });

  console.log('✅ Cron job for updating waiting_days is scheduled (Daily at 00:01 Vietnam time).');
};

module.exports = { startPetCronJobs };