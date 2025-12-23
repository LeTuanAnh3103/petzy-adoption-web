// backend/models/Conversation.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ConversationSchema = new mongoose.Schema({
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    lastMessage: { type: String },
    lastMessageDate: { type: Date, default: Date.now },
    // --- THÊM DÒNG NÀY ---
    lastMessageSender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
    // --------------------
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet' }
}, { timestamps: true });
module.exports = mongoose.model('Conversation', ConversationSchema);