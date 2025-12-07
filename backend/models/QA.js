const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TagSchema = new Schema({
  name: { type: String, required: true, unique: true },
});

const ReplySchema = new Schema({
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

const AnswerSchema = new Schema({
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  upvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  isApproved: { type: Boolean, default: true }, // auto-approved
  isHidden: { type: Boolean, default: false }, // hidden when resolved/dismissed
  isViolation: { type: Boolean, default: false }, // marked as violation by admin
  replies: [ReplySchema], // nested replies for each answer
});

const QuestionSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  // Allow dynamic/legacy tags; keep optional to avoid save validation issues on old records
  tags: [{ type: String }],
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [AnswerSchema],
  isApproved: { type: Boolean, default: false }, // moderation
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  subscribers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // users subscribed to email notifications
});

module.exports = {
  Question: mongoose.model('Question', QuestionSchema),
  Answer: mongoose.model('Answer', AnswerSchema),
  Tag: mongoose.model('Tag', TagSchema),
};
