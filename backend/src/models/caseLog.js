
const mongoose = require('mongoose');

const CaseLogSchema = new mongoose.Schema({
  caseId: { type: mongoose.Types.ObjectId, ref: 'Case', index: true },
  action: { type: String },
  oldValue: { type: mongoose.Schema.Types.Mixed },
  newValue: { type: mongoose.Schema.Types.Mixed },
  createdBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: () => new Date() }
});

module.exports = mongoose.model('CaseLog', CaseLogSchema);
