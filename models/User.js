// ============================================================
// models/User.js — User database schema
// Defines what a "user" looks like in MongoDB
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,           // No two users can have the same email
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,          // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true } // Adds createdAt and updatedAt automatically
);

// ── Hash password before saving ──────────────────────────────
// This runs automatically every time a user is saved
userSchema.pre('save', async function (next) {
  // Only hash if password was changed (not on other updates)
  if (!this.isModified('password')) return next();

  // bcrypt turns "password123" into "$2a$10$xK..." (unreadable)
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Method to check password at login ───────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
