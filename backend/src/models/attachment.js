// backend/src/models/Attachment.js
const mongoose = require('mongoose');

const AttachmentSchema = new mongoose.Schema({
  caseId: { type: mongoose.Types.ObjectId, ref: 'Case', index: true },
  fileUrl: { type: String, required: true },        // URL provided after direct-to-storage upload
  mimeType: { type: String },
  uploadedBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  uploadedAt: { type: Date, default: () => new Date() },
  meta: { type: mongoose.Schema.Types.Mixed }       // optional metadata: originalName, size, checksum, etc.
});

module.exports = mongoose.model('Attachment', AttachmentSchema);
