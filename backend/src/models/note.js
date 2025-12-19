const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  caseId: { type: mongoose.Types.ObjectId, ref: 'Case', index: true },
  text: { type: String, required: true },
  createdBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: () => new Date() }
});

module.exports = mongoose.model('Note', NoteSchema);
