// ============================================================
// models/Task.js — Task database schema
// Defines what a "task" looks like in MongoDB
// ============================================================

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['todo', 'progress', 'done'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    category: {
      type: String,
      enum: ['Frontend', 'Backend', 'Design', 'Testing', 'DevOps', 'Docs'],
      default: 'Frontend',
    },
    dueDate: {
      type: Date,
    },
    assignedTo: {
      type: String,
      trim: true,
      default: '',
    },
    // Each task belongs to the user who created it
    createdBy: {
      type: mongoose.Schema.Types.ObjectId, // Links to a User document
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
