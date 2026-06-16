import { test, expect } from '@playwright/test';
import { aiPipeline } from '../src/services/aiPipeline.js';

test.describe('AIPipeline generateDepthMap', () => {
  test('should throw error if not initialized', async () => {
    aiPipeline.isInitialized = false; // Reset state
    await expect(aiPipeline.generateDepthMap('test.jpg')).rejects.toThrow('AI Pipeline not initialized');
  });

  test('should return mock depth map data when initialized', async () => {
    await aiPipeline.initialize();
    const result = await aiPipeline.generateDepthMap('test.jpg');
    expect(result).toHaveProperty('type', 'depth_map');
    expect(result).toHaveProperty('model', 'midas-v3');
    expect(result).toHaveProperty('resolution', '512x512');
    expect(result.data).toBeInstanceOf(Float32Array);
    expect(result.data.length).toBe(512 * 512);
    expect(result.data[0]).toBe(0.5);
  });
});
