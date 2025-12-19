// backend/src/models/workflow.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const StepSchema = new Schema({
  id: { type: String, required: true },         // client-generated id (uid)
  title: { type: String, required: true },
  type: { type: String, default: 'task' },      // e.g., task, decision, start, end
  order: { type: Number, required: true },
  meta: { type: Schema.Types.Mixed, default: {} }
}, { _id: false });

const WorkflowSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  businessUnit: { type: String, required: true },
  mailbox: { type: String, required: true },
  objective: { type: String },
  steps: { type: [StepSchema], default: [] },
  status: { type: String, enum: ['draft','active','archived'], default: 'draft' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// auto-update updatedAt
WorkflowSchema.pre('save', function(next){
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Workflow', WorkflowSchema);
