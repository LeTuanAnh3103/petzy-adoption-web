// backend/scripts/verifyAllUsers.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function verifyAllUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const result = await User.updateMany(
      {},
      { $set: { isEmailVerified: true } }
    );

    console.log(`✅ Updated ${result.modifiedCount} users to verified`);
    console.log(`ℹ️  Matched ${result.matchedCount} users total`);

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

verifyAllUsers();
