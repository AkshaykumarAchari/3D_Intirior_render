import { io } from 'socket.io-client';

/**
 * Real WebSocket Service
 * Connects to the Node.js WebSocket backend to receive fast,
 * progressive image chunks from serverless GPU workers.
 */

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = {};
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

    console.log(`[Socket] Connecting with tenant token...`);

    // Connect to the actual Node.js backend
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

    this.socket = io(BACKEND_URL, {
      auth: {
        token: token
      }
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected successfully to backend.');
      this.emit('connected', { status: 'ok' });
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket] Disconnected from backend.');
      this.emit('disconnected');
    });

    this.socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
      this.emit('error', err);
    });

    // Listen for progress chunks from the AI worker
    this.socket.on('generation_progress', (data) => {
      this.emit('generation_progress', data);
    });

    // Listen for completion
    this.socket.on('generation_complete', (data) => {
      this.emit('generation_complete', data);
    });

    // Listen for errors from the worker
    this.socket.on('generation_error', (data) => {
      this.emit('generation_error', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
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
