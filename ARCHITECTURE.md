# System Architecture & Documentation

## Overview
This document outlines the foundational architecture of our high-performance, multi-tenant AI SaaS designed for interior designers and real estate firms. The system is designed to allow users to upload a 2D image of a room and instantly swap materials (floors, walls, furniture) using AI, resulting in a live pseudo-3D environment.

The architecture is divided into a frontend Edge-Compute UI (React + Three.js), a secure Node.js backend (Express + Socket.io + BullMQ), and a multi-tenant PostgreSQL database (Supabase).

---

## 1. Hybrid Edge-Compute Pipeline
The core value proposition relies on balancing zero-cost local compute with high-speed serverless GPU processing.

**Current Implementation:**
*   **Edge Compute (Frontend):** The `src/services/aiPipeline.js` acts as the interface for local WebGPU-based models (e.g., Transformers.js). It is currently structured to run instant depth-mapping (MiDaS) and room segmentation (SAM) directly in the browser.
*   **Canvas Rendering:** The `CanvasViewer.jsx` uses Three.js to layer these segmented masks. By tracking mouse movement, it simulates a pseudo-3D parallax effect over the 2D image.
*   **Serverless GPUs (Backend):** The backend queue worker (`server/aiWorker.js`) handles the heavy-lifting image generation (e.g., via Fal.ai or RunPod). It consumes jobs and simulates high-speed generation, acting as the bridge to external GPU providers.

---

## 2. Multi-Tenant Security Architecture
A critical requirement is strict data isolation between different interior design agencies.

**Current Implementation:**
*   **Database (Supabase Row-Level Security):** The `supabase/migrations/00001_initial_schema.sql` establishes `tenants`, `profiles`, and `projects` tables. We leverage a custom Postgres function (`auth.tenant_id()`) that extracts the `tenant_id` from the JWT `app_metadata`. RLS policies are strictly enforced so users can *only* perform CRUD operations on rows that match their exact `tenant_id`.
*   **API & Socket Security:** Every interaction with the Node.js backend requires authentication. The `server/auth.js` middleware intercepts both Express HTTP requests and Socket.io handshakes. It verifies the Supabase JWT signature and explicitly confirms the presence of a `tenant_id` before allowing the connection or API call to proceed.
*   **Data Saving:** When the AI Worker completes a job, it uses a secure Service Role Key to bypass RLS for writing, but explicitly assigns the payload's `tenant_id` to the record, ensuring the generated image is securely locked to the correct tenant upon retrieval.

---

## 3. Queue & WebSocket Streaming System
To maintain a fast, responsive UI during heavy AI processing, the system utilizes progressive streaming.

**Current Implementation:**
*   **Job Queuing:** When a request is made to `/api/generate`, the Express server pushes the payload (prompt, images, masks) to a Redis-backed BullMQ queue (`server/queue.js`). This protects the server from crashing under high-volume concurrent requests.
*   **Progressive Streaming:** The `aiWorker.js` processes the queue. As the GPU model generates the image, the worker receives partial base64 chunks.
*   **Targeted WebSockets:** Using `Socket.io`, the backend isolates users into specific rooms (`user_${userId}`). The AI Worker streams `generation_progress` events (containing the image chunks) directly to the specific user who requested the swap.
*   **Frontend Mock:** The frontend `CanvasViewer.jsx` is currently wired to a mocked `socketService.js` that simulates receiving these chunks to drive a progress bar and state updates.

---

## 4. Missing Connections & Next Steps
While both the frontend and backend architectures are successfully staged in the codebase, they are not yet connected to each other.

**Immediate Action Items:**
1.  **Replace Frontend Mocks:** The `src/services/socketService.js` is currently a localized mock. It must be refactored to use the real `socket.io-client` library and connect to `http://localhost:3001` (the Node backend).
2.  **Wire Up API Calls:** The frontend `CanvasViewer.jsx` currently triggers mock logic on click. It needs to make an actual authenticated HTTP POST request to the backend's `/api/generate` endpoint, passing the real Supabase JWT, `tenant_id`, and image payload.
3.  **Real Model Integration:** Both the frontend WebGPU logic (`aiPipeline.js`) and the backend GPU worker (`aiWorker.js`) are currently running `setTimeout` simulations. We must integrate the actual Transformers.js library on the frontend and the real external API calls (e.g., Fal.ai) on the backend.