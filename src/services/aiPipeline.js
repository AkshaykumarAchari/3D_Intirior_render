/**
 * Edge Compute AI Pipeline & Backend API Integration
 */

class AIPipeline {
  constructor() {
    this.isInitialized = false;
    this.models = {};
  }

  /**
   * Simulates loading models into WebGPU
   */
  async initialize() {
    console.log('[AI Pipeline] Initializing WebGPU models...');
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isInitialized = true;
        this.models = {
          depth: 'midas-v3',
          segmentation: 'sam-vit-b'
        };
        console.log('[AI Pipeline] Models loaded successfully.');
        resolve(true);
      }, 1500); // Simulate load time
    });
  }

  /**
   * Simulates running depth mapping (MiDaS) on an image
   */
  async generateDepthMap(imageSrc) {
    if (!this.isInitialized) throw new Error('AI Pipeline not initialized');

    console.log(`[AI Pipeline] Generating depth map for ${imageSrc}...`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          type: 'depth_map',
          model: this.models.depth,
          resolution: '512x512',
          data: new Float32Array(512 * 512).fill(0.5)
        });
      }, 800);
    });
  }

  /**
   * Simulates running room segmentation (SAM) on an image
   */
  async segmentRoom(imageSrc) {
    if (!this.isInitialized) throw new Error('AI Pipeline not initialized');

    console.log(`[AI Pipeline] Segmenting room for ${imageSrc}...`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          type: 'segmentation_masks',
          model: this.models.segmentation,
          masks: {
            floor: 'mock_floor_mask_data',
            walls: 'mock_walls_mask_data',
            furniture: 'mock_furniture_mask_data'
          }
        });
      }, 1200);
    });
  }

  /**
   * Triggers the backend AI Worker queue via authenticated API request
   */
  async requestMaterialSwap(token, payload) {
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

    console.log('[AI Pipeline] Dispatching generation job to backend queue...');

    const response = await fetch(`${BACKEND_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        text_prompt: payload.text_prompt,
        original_image_url: payload.original_image_url,
        mask_data: payload.mask_data
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to queue generation task');
    }

    return await response.json();
  }
}

export const aiPipeline = new AIPipeline();
