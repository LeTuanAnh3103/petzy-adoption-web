const mongoose = require('mongoose');
require('dotenv').config();

// Use localhost instead of petzy-mongo when running outside Docker
const MONGO_URI = process.env.MONGO_URI?.replace('petzy-mongo', 'localhost') || 'mongodb://localhost:27017/pet_adoption_db';

async function removeUpvoteField() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Remove upvote field from all questions
    const result = await mongoose.connection.db.collection('questions').updateMany(
      {},
      { $unset: { upvote: "", upvotes: "" } }
    );

    console.log(`Updated ${result.modifiedCount} questions`);
    console.log('Upvote field removed from all questions');

    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

removeUpvoteField();
