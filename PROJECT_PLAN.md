# Project Plan

## Phase 1: Initial Architecture & Setup
- [x] Clone the repository and review existing codebase.
- [x] Ensure base setup with React, Vite, JavaScript, and Vanilla CSS is configured.
- [x] Set global CSS variables for colors, spacing, and typography.
- [x] Validate `.env.example` exists and contains correct stubs for tenant ID and API keys in both frontend and server.

## Phase 2: Core Layout implementation
- [x] Create a clean, industry-standard SaaS dashboard layout using a mobile-first approach.
- [x] Implement centered container with a max-width of 1440px and logical height reflecting a 1280px design intent.
- [x] Update base typography (14px/0.875rem) to ensure high data density.
- [x] Integrate Lucide-react icons in the UI elements.

## Phase 3: Live Pseudo-3D Viewer (Hybrid Edge-Compute)
- [x] Prepare the Three.js Canvas (`CanvasViewer`) to handle pseudo-3D parallax rendering.
- [x] Add stubs for WebGPU-based models (Transformers.js) for depth-mapping (MiDaS) and room segmentation (SAM).
- [x] Integrate a WebSocket connection backed by Redis to receive progressive image chunks.
- [x] Implement secure API/WebSocket calls using JWT tenant contexts to ensure data isolation.

## Phase 4: Verification and Reporting
- [x] Set up automated tests (Playwright, Vitest).
- [x] Implement an automated email reporting script (`send-report.js`) using Nodemailer to dispatch updates.
- [x] Send the initial test report to confirm functionality.
- [ ] Run full test suites before submitting changes.
