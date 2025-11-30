const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TagSchema = new Schema({
  name: { type: String, required: true, unique: true },
});

const AnswerSchema = new Schema({
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  upvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  isBest: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false }, // moderation
});

const QuestionSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  tags: [{ type: String, enum: ['health', 'behavior', 'training', 'other'], required: true }],
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [AnswerSchema],
  upvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  bestAnswer: { type: Schema.Types.ObjectId },
  isApproved: { type: Boolean, default: false }, // moderation
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = {
  Question: mongoose.model('Question', QuestionSchema),
  Answer: mongoose.model('Answer', AnswerSchema),
  Tag: mongoose.model('Tag', TagSchema),
};
