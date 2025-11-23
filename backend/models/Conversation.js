// backend/models/Conversation.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ConversationSchema = new Schema({
    // Mảng chứa 2 ObjectId của 2 người tham gia
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    pet: { type: Schema.Types.ObjectId, ref: 'Pet' } // ID của thú cưng
}, { timestamps: true });

module.exports = mongoose.model('Conversation', ConversationSchema);