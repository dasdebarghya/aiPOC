const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  stage: { type: String, enum: ['assigned','gathering-info','conclusion','completed'], default: 'assigned', index: true },
  status: { type: String, enum: ['open','in-progress','waiting','closed'], default: 'open' },
  reason: { type: String },
  priority: { type: String, enum: ['high','medium','low'], default: 'medium' },
  assignedTo: { type: mongoose.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: () => new Date() },
  updatedAt: { type: Date, default: () => new Date() }
});

CaseSchema.pre('save', function(next){ this.updatedAt = new Date(); next(); });

module.exports = mongoose.model('Case', CaseSchema);
