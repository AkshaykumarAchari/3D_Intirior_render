import '@testing-library/jest-dom';
import 'vitest-canvas-mock';
import { vi } from 'vitest';

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: class {
      setSize() {}
      setPixelRatio() {}
      render() {}
      domElement = document.createElement('canvas');
      dispose() {}
      setClearColor() {}
      clear() {}
    }
  };
});
