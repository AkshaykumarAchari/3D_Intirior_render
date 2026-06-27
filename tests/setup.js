import 'vitest-canvas-mock';
import { vi } from 'vitest';

// Manually mock WebGLRenderer to prevent WebGL context errors in jsdom
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: class {
      constructor() {
        this.domElement = document.createElement('canvas');
      }
      setSize() {}
      setPixelRatio() {}
      render() {}
      dispose() {}
    }
  };
});
