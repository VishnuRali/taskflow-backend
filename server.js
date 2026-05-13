// ============================================================
// server.js — Main entry point
// This file starts the server and connects to MongoDB
// ============================================================

require('dotenv').config(); // Load .env variables
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

// Import route files
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

// Import the auth middleware
const { protect } = require('./middleware/auth');

const app = express();
const httpServer = http.createServer(app); // Wrap express in http server (needed for Socket.io)

// ── Socket.io setup ─────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Make io accessible in route handlers via req.io
app.use((req, _res, next) => {
  req.io = io;
  next();
});

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json()); // Parse JSON request bodies

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes);       // /api/auth/register, /api/auth/login
app.use('/api/tasks', protect, taskRoutes); // All task routes require login

// Health check
app.get('/', (_req, res) => res.json({ message: 'TaskFlow API is running ✓' }));

// ── Socket.io events ─────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

// ── Connect to MongoDB, then start server ────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
