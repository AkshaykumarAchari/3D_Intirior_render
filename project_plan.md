# Project Architecture & Plan

## Overview
This document outlines the architecture and execution plan for the high-performance, multi-tenant AI SaaS designed for interior designers and real estate firms.

## Architecture Pipeline
1. Local Edge Compute: WebGPU-based models (Transformers.js) for depth-mapping (MiDaS) and room segmentation (SAM).
2. Canvas Rendering: Three.js canvas layering segmented masks for pseudo-3D parallax effects.
3. WebSocket Streaming: Redis-backed WebSocket backend receiving progressive image chunks from GPU workers (FLUX.1 Schnell/LCM).
4. Tenant Security: JWT tenant context strictly passed for data isolation.

## Execution Plan
1. Initialize Project & Clone Repository.
2. Setup React + Vite + Vanilla CSS stack.
3. Implement Dashboard UI matching SaaS design standards.
4. Integrate Three.js & WebGPU mock pipeline.
5. Setup automated reporting.
