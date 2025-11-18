// backend/seeder.js
const mongoose = require('mongoose');
const connectDB = require('./db');
const Pet = require('../models/Pet');
const { faker } = require('@faker-js/faker');

connectDB();

const importData = async () => {
    try {
        await Pet.deleteMany(); // Xóa dữ liệu cũ

        const samplePets = [];
        for (let i = 0; i < 20; i++) { // Tạo 20 thú cưng mẫu
            samplePets.push({
                name: faker.name.firstName(),
                species: faker.helpers.arrayElement(['Chó', 'Mèo']),
                breed: faker.animal.dog(),
                age: faker.datatype.number({ min: 1, max: 10 }),
                description: faker.lorem.paragraph(),
                images: [faker.image.animals(640, 480, true)],
                status: 'available',
            });
        }

        await Pet.insertMany(samplePets);
        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();