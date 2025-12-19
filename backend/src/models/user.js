const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String },
  role: { type: String, enum: ['admin','manager','reviewer','client'], default: 'client' },
  createdAt: { type: Date, default: () => new Date() }
});

module.exports = mongoose.model('User', UserSchema);
