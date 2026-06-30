import 'vitest-canvas-mock';
import { vi } from 'vitest';

// Mock WebGLRenderer to prevent WebGL context errors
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
