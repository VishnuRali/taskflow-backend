// ============================================================
// routes/tasks.js — Full CRUD for tasks
// All routes here require a valid JWT token (set in server.js)
//
// GET    /api/tasks          → Get all tasks (with filters)
// POST   /api/tasks          → Create a new task
// GET    /api/tasks/:id      → Get a single task
// PUT    /api/tasks/:id      → Update a task
// DELETE /api/tasks/:id      → Delete a task
// PATCH  /api/tasks/:id/status → Quick status update
// ============================================================

const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// ── GET all tasks ────────────────────────────────────────────
// Supports query params: ?status=todo&priority=high&search=text
router.get('/', async (req, res) => {
  try {
    const { status, priority, category, search } = req.query;

    // Build a filter object based on what was passed
    const filter = { createdBy: req.user._id }; // Only show the user's own tasks

    if (status)   filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (search) {
      // Search in title or description (case-insensitive)
      filter.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 }); // Newest first
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET a single task ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── CREATE a task ────────────────────────────────────────────
// POST /api/tasks
// Body: { title, description, status, priority, category, dueDate, assignedTo }
router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, category, dueDate, assignedTo } = req.body;

    if (!title) return res.status(400).json({ message: 'Title is required' });

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      category,
      dueDate,
      assignedTo,
      createdBy: req.user._id, // Link task to the logged-in user
    });

    // 🔴 Real-time: broadcast to ALL connected clients that a task was added
    req.io.emit('task:created', task);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── UPDATE a task ────────────────────────────────────────────
// PUT /api/tasks/:id
// Body: any fields you want to change
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id }, // Must belong to this user
      req.body,
      { new: true, runValidators: true } // Return updated doc, run schema validation
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    // 🔴 Real-time: broadcast to ALL clients that a task was updated
    req.io.emit('task:updated', task);

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── QUICK status update ──────────────────────────────────────
// PATCH /api/tasks/:id/status
// Body: { status: "done" }
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['todo', 'progress', 'done'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { status },
      { new: true }
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    req.io.emit('task:updated', task);
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE a task ────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // 🔴 Real-time: broadcast to ALL clients that a task was deleted
    req.io.emit('task:deleted', { _id: req.params.id });

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
