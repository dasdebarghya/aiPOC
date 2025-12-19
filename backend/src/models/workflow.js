const mongoose = require('mongoose');

const WorkflowSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  businessUnit: { type: String, required: true },
  mailbox: { type: String, required: true },
  objective: { type: String },
  steps: [{ type: String }], // store step identifiers or names
  users: [{ type: String }], // store user group ids or names
  createdBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  tenantId: { type: String },
  createdAt: { type: Date, default: () => new Date() },
  updatedAt: { type: Date, default: () => new Date() }
});

WorkflowSchema.pre('save', function(next){ this.updatedAt = new Date(); next(); });

module.exports = mongoose.model('Workflow', WorkflowSchema);
