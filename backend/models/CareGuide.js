// backend/models/CareGuide.js
const mongoose = require('mongoose');

const ChecklistItemSchema = new mongoose.Schema({
  text: { type: String, required: true },
  category: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'initial'],
    default: 'daily'
  }
});

const CareGuideSchema = new mongoose.Schema({
  // Unique slug for SEO-friendly URLs
  slug: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  species: { type: String, required: true, enum: ['Dog', 'Cat', 'Other'] },
  breed: { type: String },
  category: {
    type: String,
    required: true,
    enum: ['nutrition', 'health', 'grooming', 'training', 'behavior', 'general']
  },
  description: { type: String, required: true },
  content: { type: String, required: true },
  checklist: [ChecklistItemSchema],
  tips: [{ type: String }],
  imageUrl: { type: String },
  // Author (admin) who created/updated this guide
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // Approval status
  isApproved: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

CareGuideSchema.index({ species: 1, breed: 1, category: 1 });

// Keep updatedAt in sync
CareGuideSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports =
  mongoose.models.CareGuide || mongoose.model('CareGuide', CareGuideSchema);
