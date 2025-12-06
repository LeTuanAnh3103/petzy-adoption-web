// Script để fill random thông tin chủ cho các pet cũ trong database
const mongoose = require('mongoose');
const Pet = require('../models/Pet');

// Danh sách 63 tỉnh thành
const provinces = [
    "Tỉnh Tuyên Quang",
    "Tỉnh Lào Cai",
    "Tỉnh Thái Nguyên",
    "Tỉnh Phú Thọ",
    "Tỉnh Bắc Ninh",
    "Tỉnh Hưng Yên",
    "Thành phố Hải Phòng",
    "Tỉnh Ninh Bình",
    "Tỉnh Quảng Trị",
    "Thành phố Đà Nẵng",
    "Tỉnh Quảng Ngãi",
    "Tỉnh Gia Lai",
    "Tỉnh Khánh Hòa",
    "Tỉnh Lâm Đồng",
    "Tỉnh Đắk Lắk",
    "Thành phố Hồ Chí Minh",
    "Tỉnh Đồng Nai",
    "Tỉnh Tây Ninh",
    "Thành phố Cần Thơ",
    "Tỉnh Vĩnh Long",
    "Tỉnh Đồng Tháp",
    "Tỉnh Cà Mau",
    "Tỉnh An Giang",
    "Thành phố Hà Nội",
    "Thành phố Huế",
    "Tỉnh Lai Châu",
    "Tỉnh Điện Biên",
    "Tỉnh Sơn La",
    "Tỉnh Lạng Sơn",
    "Tỉnh Quảng Ninh",
    "Tỉnh Thanh Hóa",
    "Tỉnh Nghệ An",
    "Tỉnh Hà Tĩnh",
    "Tỉnh Cao Bằng"
];

// Danh sách tên giả
const firstNames = [
    "Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng",
    "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý"
];

const lastNames = [
    "Văn An", "Thị Bình", "Minh Châu", "Thị Dung", "Văn Em",
    "Thị Giang", "Minh Hiếu", "Thị Hoa", "Văn Khoa", "Thị Lan",
    "Minh Long", "Thị Mai", "Văn Nam", "Thị Nga", "Minh Phong",
    "Thị Quyên", "Văn Sơn", "Thị Trang", "Minh Tuấn", "Thị Uyên"
];

// Hàm random
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomPhone = () => '0' + Math.floor(Math.random() * 900000000 + 100000000);
const randomEmail = (name) => {
    const cleanName = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/\s+/g, '');
    const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
    const random = Math.floor(Math.random() * 1000);
    return `${cleanName}${random}@${randomItem(domains)}`;
};

// Kết nối MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/pet_adoption_db';

const fillOwnerInfo = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Tìm TẤT CẢ pet để update province
        const allPets = await Pet.find({});

        console.log(`📋 Found ${allPets.length} pets to update province`);

        if (allPets.length === 0) {
            console.log('✨ No pets found!');
            process.exit(0);
        }

        let updated = 0;

        for (const pet of allPets) {
            const updateData = {
                province: randomItem(provinces) // Update province cho tất cả
            };

            // Nếu chưa có thông tin chủ, thêm luôn
            if (!pet.ownerName) {
                const fullName = `${randomItem(firstNames)} ${randomItem(lastNames)}`;
                updateData.ownerName = fullName;
                updateData.phone = randomPhone();
                updateData.email = randomEmail(fullName);
            }

            // Dùng updateOne để bypass validation
            await Pet.updateOne(
                { _id: pet._id },
                { $set: updateData }
            );

            updated++;
            
            console.log(`✅ Updated pet: ${pet.name} - Province: ${updateData.province}`);
        }

        console.log(`\n🎉 Successfully updated ${updated} pets with new province list!`);
        
        mongoose.connection.close();
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        mongoose.connection.close();
        process.exit(1);
    }
};

fillOwnerInfo();
