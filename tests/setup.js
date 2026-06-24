import '@testing-library/jest-dom'
import 'vitest-canvas-mock'

// Manually mock WebGLRenderer to prevent WebGL context errors in Three.js
class MockWebGLRenderer {
  constructor() {
    this.domElement = document.createElement('canvas');
    this.info = {
      memory: { geometries: 0, textures: 0 },
      render: { calls: 0, triangles: 0, points: 0, lines: 0 }
    };
    this.capabilities = {
      isWebGL2: false,
      getMaxAnisotropy: () => 1
    };
  }

  /* eslint-disable no-unused-vars */
  setSize(width, height) {}
  setPixelRatio(ratio) {}
  render(scene, camera) {}
  dispose() {}
  clear() {}
  setAnimationLoop() {}
  /* eslint-enable no-unused-vars */
}

import * as THREE from 'three';
/* eslint-disable no-import-assign */
THREE.WebGLRenderer = MockWebGLRenderer;
/* eslint-enable no-import-assign */
