import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { aiPipeline } from './aiPipeline';

describe('aiPipeline', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Reset state before each test
    aiPipeline.isInitialized = false;
    aiPipeline.models = {};
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('initialize()', () => {
    it('should set isInitialized to true and load models after 1500ms', async () => {
      // Ensure initial state is false
      expect(aiPipeline.isInitialized).toBe(false);
      expect(aiPipeline.models).toEqual({});

      // Start initialization
      const initPromise = aiPipeline.initialize();

      // Fast-forward time by 1499ms
      vi.advanceTimersByTime(1499);

      // Still false right before 1500ms
      expect(aiPipeline.isInitialized).toBe(false);

      // Fast-forward the rest of the way
      vi.advanceTimersByTime(1);

      // Wait for promise to resolve
      const result = await initPromise;

      // Verify the state after initialization
      expect(result).toBe(true);
      expect(aiPipeline.isInitialized).toBe(true);
      expect(aiPipeline.models).toEqual({
        depth: 'midas-v3',
        segmentation: 'sam-vit-b',
      });
    });
  });
});
