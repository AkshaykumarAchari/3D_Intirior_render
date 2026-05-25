const { io } = require('socket.io-client');
const jwt = require('jsonwebtoken');

// Generate a valid mock token for testing
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || 'test-secret-that-must-be-very-long';
const token = jwt.sign({
  sub: '1234567890',
  tenant_id: 'tenant_acme'
}, JWT_SECRET, { algorithm: 'HS256' });

const socket = io('http://localhost:3001', {
  auth: {
    token: token
  }
});

let timeout;

socket.on('connect', () => {
  console.log('✅ Successfully connected to WebSocket server!');

  // Simulate a generation request via API to trigger progress events
  console.log('Dispatching generation job...');
  fetch('http://localhost:3001/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      text_prompt: 'Test generation',
      original_image_url: 'test.jpg'
    })
  }).catch(err => console.error('API Error:', err));
});

socket.on('generation_progress', (data) => {
  console.log(`📦 Received chunk for job ${data.jobId}: ${data.progress}% complete`);
});

socket.on('generation_complete', (data) => {
  console.log(`🎉 Generation complete! Final image: ${data.finalImageUrl}`);
  clearTimeout(timeout);
  socket.disconnect();
  process.exit(0);
});

socket.on('connect_error', (err) => {
  console.error('❌ Connection error:', err.message);
  process.exit(1);
});

// Timeout after 10 seconds if no completion event is received
timeout = setTimeout(() => {
  console.error('❌ Test timed out waiting for generation_complete');
  socket.disconnect();
  process.exit(1);
}, 10000);
