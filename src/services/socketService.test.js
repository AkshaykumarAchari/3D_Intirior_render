import { describe, it, expect, beforeEach, vi } from 'vitest';
import { socketService } from './socketService';

describe('socketService', () => {
  beforeEach(() => {
    socketService.disconnect();
    socketService.listeners = {};
    if (socketService.mockInterval) {
      clearInterval(socketService.mockInterval);
      socketService.mockInterval = null;
    }
  });

  it('should not connect without a token', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    socketService.connect(null);
    expect(socketService.connected).toBe(false);
    expect(errorSpy).toHaveBeenCalledWith('[Socket] Connection failed: Missing JWT tenant token.');
    errorSpy.mockRestore();
  });

  it('should connect with a valid token and emit connected event', async () => {
    const onConnected = vi.fn();
    socketService.on('connected', onConnected);

    vi.useFakeTimers();
    socketService.connect('mock-token');

    expect(socketService.tenantToken).toBe('mock-token');
    expect(socketService.connected).toBe(false); // before timeout

    vi.advanceTimersByTime(500);

    expect(socketService.connected).toBe(true);
    expect(onConnected).toHaveBeenCalledWith({ status: 'ok' });
    vi.useRealTimers();
  });

  it('should not request swap if not connected', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    socketService.requestMaterialSwap({ material: 'test' });
    expect(errorSpy).toHaveBeenCalledWith('[Socket] Cannot request swap: Not connected.');
    errorSpy.mockRestore();
  });

  it('should emit chunk events during a swap', async () => {
    vi.useFakeTimers();
    socketService.connect('mock-token');
    vi.advanceTimersByTime(500);

    const onChunkReceived = vi.fn();
    const onSwapComplete = vi.fn();

    socketService.on('chunk_received', onChunkReceived);
    socketService.on('swap_complete', onSwapComplete);

    socketService.requestMaterialSwap({ material: 'wood' });

    vi.advanceTimersByTime(400); // chunk 1
    expect(onChunkReceived).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1600); // fast forward to chunk 5 (400 * 4)
    expect(onChunkReceived).toHaveBeenCalledTimes(5);
    expect(onSwapComplete).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });
});