// backend/scripts/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Pet = require('../models/Pet');

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // 1) Ensure an admin/user account
    const email = 'admin@example.com';
    const plain = 'Admin1234!';
    let admin = await User.findOne({ email }).select('+password');
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(plain, salt);
      admin = await User.create({
        name: 'Admin',
        email,
        password: hash,
        role: 'admin',
        isActive: true,
        isEmailVerified: true,
      });
      console.log(`Created admin user: ${email} / ${plain}`);
    } else {
      if (!admin.isEmailVerified || !admin.isActive || admin.role !== 'admin') {
        admin.isEmailVerified = true;
        admin.isActive = true;
        admin.role = 'admin';
        await admin.save();
        console.log(`Updated admin user: ${email}`);
      }
      console.log(`Admin exists: ${email}`);
    }

    // 2) Seed some pets if none
    const count = await Pet.countDocuments();
    if (count === 0) {
      const demoPets = [
        {
          name: 'Buddy',
          species: 'Dog',
          breed: 'Labrador',
          age: 'Young',
          sex: 'Male',
          neuter: true,
          vaccine: true,
          description: 'Friendly and energetic.',
          image_url: 'https://placehold.co/600x400?text=Buddy',
          postedBy: admin._id,
          status: 'Approved',
        },
        {
          name: 'Mimi',
          species: 'Cat',
          breed: 'Tabby',
          age: 'Mature',
          sex: 'Female',
          neuter: true,
          vaccine: true,
          description: 'Calm and cuddly.',
          image_url: 'https://placehold.co/600x400?text=Mimi',
          postedBy: admin._id,
          status: 'Approved',
        },
      ];
      await Pet.insertMany(demoPets);
      console.log('Seeded demo pets.');
    } else {
      console.log(`Pets already present: ${count}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
