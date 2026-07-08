import { vi } from 'vitest';
import '@testing-library/jest-dom';

vi.mock('three', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    WebGLRenderer: vi.fn().mockImplementation(() => ({
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
      domElement: document.createElement('canvas'),
    })),
  };
});
