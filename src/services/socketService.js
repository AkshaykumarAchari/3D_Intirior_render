/**
 * Mock WebSocket Service
 * Simulates connecting to a Redis-backed WebSocket backend to receive fast,
 * progressive image chunks from serverless GPU workers.
 */

class SocketService {
  constructor() {
    this.connected = false;
    this.tenantToken = null;
    this.listeners = {};
    this.mockInterval = null;
  }

  /**
   * Connects to the WebSocket server using a JWT tenant token for isolation.
   * @param {string} token - JWT tenant token
   */
  connect(token) {
    if (!token) {
      console.error('[Socket] Connection failed: Missing JWT tenant token.');
      return;
    }

    this.tenantToken = token;
    console.log(`[Socket] Connecting with tenant token: ${token.substring(0, 10)}...`);

    // Simulate connection delay
    setTimeout(() => {
      this.connected = true;
      console.log('[Socket] Connected successfully.');
      this.emit('connected', { status: 'ok' });
    }, 500);
  }

  disconnect() {
    this.connected = false;
    this.tenantToken = null;
    if (this.mockInterval) clearInterval(this.mockInterval);
    console.log('[Socket] Disconnected.');
    this.emit('disconnected');
  }

  /**
   * Simulates requesting a material swap and receiving progressive image chunks.
   * @param {object} payload - The swap request details (e.g., target material)
   */
  requestMaterialSwap(payload) {
    if (!this.connected) {
      console.error('[Socket] Cannot request swap: Not connected.');
      return;
    }

    console.log('[Socket] Requesting material swap:', payload);
    this.emit('swap_started');

    let chunkCount = 0;
    const totalChunks = 5;

    // Simulate progressive streaming of image chunks
    this.mockInterval = setInterval(() => {
      chunkCount++;
      const progress = (chunkCount / totalChunks) * 100;

      this.emit('chunk_received', {
        chunkId: chunkCount,
        progress: progress,
        // In reality, this would be a binary chunk or base64 partial image
        data: `mock_image_data_chunk_${chunkCount}`
      });

      if (chunkCount >= totalChunks) {
        clearInterval(this.mockInterval);
        this.emit('swap_complete', {
          finalImage: 'https://via.placeholder.com/800x600?text=Rendered+Room'
        });
      }
    }, 400); // Send a chunk every 400ms
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event, callback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }
}

export const socketService = new SocketService();
