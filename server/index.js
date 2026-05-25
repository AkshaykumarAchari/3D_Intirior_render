require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { verifyToken, verifySocketToken } = require('./auth');
const { addGenerationJob, initializeWorker } = require('./queue');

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

// Map to keep track of tenant rooms
// Using rooms allows us to broadcast updates specifically to a tenant's users
io.on('connection', (socket) => {
  const { id: userId, tenantId } = socket.user;
  console.log(`User ${userId} connected for tenant ${tenantId}`);

  // Join a room specific to the tenant to isolate events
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
    const { tenantId } = req.user;
    const { imageId, targetMaterial } = req.body;

    if (!imageId || !targetMaterial) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // Add job to BullMQ
    const job = await addGenerationJob({
      userId: req.user.id,
      tenantId: tenantId,
      imageId,
      targetMaterial,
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

// Initialize the BullMQ worker
// In a real production setup, workers might run in separate Node processes,
// but for this architecture, we run it in the same process for simplicity.
const updateProgressCallback = (jobId, tenantId, progress, data) => {
  const tenantRoom = `tenant_${tenantId}`;

  if (progress === 100) {
    io.to(tenantRoom).emit('swap_complete', {
      jobId,
      finalImage: `https://mock-storage.com/${tenantId}/render.jpg`
    });
  } else {
    io.to(tenantRoom).emit('chunk_received', {
      jobId,
      progress,
      data
    });
  }
};

initializeWorker(updateProgressCallback);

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
