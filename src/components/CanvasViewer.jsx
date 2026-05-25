import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { aiPipeline } from '../services/aiPipeline';
import { socketService } from '../services/socketService';
import { Loader2, AlertCircle } from 'lucide-react';
import './CanvasViewer.css';

// In a real application, this would be fetched from your auth provider context
const MOCK_JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJ0ZW5hbnRfaWQiOiJ0ZW5hbnRfYWNtZSJ9.mock_signature_for_testing';

const CanvasViewer = () => {
  const mountRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Idle');
  const [error, setError] = useState(null);

  // Three.js refs
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const planeRef = useRef(null);
  const animationFrameId = useRef(null);
  const textureLoader = useRef(new THREE.TextureLoader());

  // Mouse interaction state for parallax
  const mouse = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());
  const windowHalf = useRef(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2));

  useEffect(() => {
    // Initialize AI and Socket
    const initServices = async () => {
      setStatusText('Initializing Edge Models...');
      await aiPipeline.initialize();

      setStatusText('Connecting to Backend...');
      socketService.connect(MOCK_JWT_TOKEN);

      setStatusText('Ready');
    };

    initServices();

    // Setup Socket Listeners
    socketService.on('generation_progress', (data) => {
      setProgress(data.progress);
      setStatusText(`Streaming: ${data.progress}%`);

      // Update the texture progressively if a chunk is provided
      if (data.chunk && planeRef.current) {
        textureLoader.current.load(data.chunk, (texture) => {
          planeRef.current.material.map = texture;
          planeRef.current.material.needsUpdate = true;
        });
      }
    });

    socketService.on('generation_complete', (data) => {
      setIsProcessing(false);
      setProgress(0);
      setStatusText('Render Complete');
      setError(null);

      // Load the final high-res image
      if (data.finalImageUrl && planeRef.current) {
        textureLoader.current.load(data.finalImageUrl, (texture) => {
          planeRef.current.material.map = texture;
          planeRef.current.material.wireframe = false; // Turn off wireframe to show full image
          planeRef.current.material.needsUpdate = true;
        });
      }
    });

    socketService.on('generation_error', (data) => {
      console.error('Generation Error:', data.error);
      setIsProcessing(false);
      setProgress(0);
      setStatusText('Failed');
      setError(data.error || 'An error occurred during generation.');
    });

    socketService.on('error', () => {
        setStatusText('Connection Error');
        setError('Failed to connect to the rendering server.');
    });

    return () => {
      socketService.disconnect();
      socketService.off('generation_progress');
      socketService.off('generation_complete');
      socketService.off('generation_error');
      socketService.off('error');
    };
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    cameraRef.current = camera;

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Create Mock Layered Geometry (Pseudo-3D)
    const geometry = new THREE.PlaneGeometry(8, 6, 32, 32);

    // Create a base material
    const material = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true // Start as wireframe until an image loads
    });

    const plane = new THREE.Mesh(geometry, material);
    scene.add(plane);
    planeRef.current = plane;

    // 5. Animation Loop (Parallax Effect)
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);

      // Smoothly interpolate current rotation towards target
      target.current.x = (mouse.current.x - windowHalf.current.x) * 0.0005;
      target.current.y = (mouse.current.y - windowHalf.current.y) * 0.0005;

      if (planeRef.current) {
        planeRef.current.rotation.y += 0.05 * (target.current.x - planeRef.current.rotation.y);
        planeRef.current.rotation.x += 0.05 * (target.current.y - planeRef.current.rotation.x);
      }

      renderer.render(scene, camera);
    };

    animate();

    // 6. Event Listeners
    const handleResize = () => {
      if (!mountRef.current || !cameraRef.current || !rendererRef.current) return;
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;

      rendererRef.current.setSize(width, height);
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();

      windowHalf.current.set(window.innerWidth / 2, window.innerHeight / 2);
    };

    const handleMouseMove = (event) => {
      mouse.current.x = event.clientX;
      mouse.current.y = event.clientY;
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      socketService.off('generation_progress');
      socketService.off('generation_complete');
      socketService.off('generation_error');
      socketService.off('error');
      document.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      if (rendererRef.current && rendererRef.current.domElement.parentNode) {
        rendererRef.current.domElement.parentNode.removeChild(rendererRef.current.domElement);
      }
      if (geometry) geometry.dispose();
      if (material) material.dispose();
    };
  }, []);

  const handleSwapMaterial = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    setStatusText('Running Edge Segmentation...');

    try {
      // 1. Run local edge compute (still mocked for now, but logic is accurate)
      await aiPipeline.generateDepthMap('current_view.jpg');
      const segmentationData = await aiPipeline.segmentRoom('current_view.jpg');

      // 2. Dispatch real job to the backend API
      setStatusText('Queuing GPU Render...');
      await aiPipeline.requestMaterialSwap(MOCK_JWT_TOKEN, {
        text_prompt: "Change floor to dark hardwood",
        original_image_url: "https://mock-storage.com/current_view.jpg",
        mask_data: segmentationData.masks.floor
      });

      setStatusText('Waiting for worker...');

    } catch (err) {
      console.error('Failed to request material swap:', err);
      setStatusText('Error');
      setError(err.message || 'Failed to connect to the backend API.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="viewer-container">
      <div className="canvas-wrapper" ref={mountRef}></div>

      {/* Error Overlay */}
      {error && (
        <div className="error-overlay" style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', zIndex: 10 }}>
            <AlertCircle size={16} />
            <span style={{ fontSize: '0.85rem' }}>{error}</span>
        </div>
      )}

      {/* HUD Overlay */}
      <div className="viewer-hud">
        <div className="status-badge">
          <div className={`status-dot ${statusText === 'Ready' || statusText === 'Render Complete' ? 'ready' : statusText === 'Failed' || statusText === 'Error' ? 'error' : 'busy'}`}></div>
          {statusText}
        </div>

        <div className="controls">
          <button
            className="action-btn"
            onClick={handleSwapMaterial}
            disabled={isProcessing || statusText.includes('Initializing')}
          >
            {isProcessing ? (
              <><Loader2 className="spin" size={18} /> Processing</>
            ) : (
              'Swap Floors (Hardwood)'
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar Overlay */}
      {isProcessing && progress > 0 && (
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
      )}
    </div>
  );
};

export default CanvasViewer;
