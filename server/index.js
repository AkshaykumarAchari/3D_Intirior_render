require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { verifyToken, verifySocketToken } = require('./auth');
const { addGenerationJob } = require('./queue');
const { initializeAiWorker } = require('./aiWorker');

const app = express();
const server = http.createServer(app);

// Enable CORS for the frontend application
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST']
  }
});

// Middleware: Authenticate all WebSocket connections
io.use(verifySocketToken);

// Handle WebSocket connections
io.on('connection', (socket) => {
  const { id: userId, tenantId } = socket.user;
  console.log(`User ${userId} connected for tenant ${tenantId}`);

  // Join a room specific to the user to stream progressive chunks directly to them
  const userRoom = `user_${userId}`;
  socket.join(userRoom);

  // Optional: Also join a tenant room for tenant-wide broadcasts
  const tenantRoom = `tenant_${tenantId}`;
  socket.join(tenantRoom);

  socket.on('disconnect', () => {
    console.log(`User ${userId} disconnected`);
  });
});

// API Routes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Protected route to start an AI generation job
app.post('/api/generate', verifyToken, async (req, res) => {
  try {
    const { id: userId, tenantId } = req.user;
    const { text_prompt, original_image_url, mask_data } = req.body;

    if (!text_prompt || !original_image_url) {
      return res.status(400).json({ error: 'Missing required parameters (text_prompt, original_image_url)' });
    }

    // Add job to BullMQ, passing the exact required payload structure
    const job = await addGenerationJob({
      userId: userId,
      tenant_id: tenantId,
      text_prompt,
      original_image_url,
      mask_data: mask_data || null, // Optional, depending on if SAM ran successfully
      timestamp: Date.now()
    });

    res.status(202).json({
      message: 'Generation task queued',
      jobId: job.id
    });
  } catch (error) {
    console.error('Error queuing generation task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Initialize the robust AI worker and pass the Socket.io instance for direct event emission
initializeAiWorker(io);

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
