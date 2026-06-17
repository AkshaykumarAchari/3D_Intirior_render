import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { aiPipeline } from '../services/aiPipeline';
import { socketService } from '../services/socketService';
import { Loader2, UploadCloud } from 'lucide-react';
import './CanvasViewer.css';

const CanvasViewer = () => {
  const mountRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Idle');
  const [selectedMaterial, setSelectedMaterial] = useState('hardwood_floor');

  // Three.js refs
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const planeRef = useRef(null);
  const animationFrameId = useRef(null);

  // Mouse interaction state for parallax
  const mouse = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());
  const windowHalf = useRef(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2));

  useEffect(() => {
    // Initialize AI and Socket
    const initServices = async () => {
      setStatusText('Initializing Edge Models...');
      await aiPipeline.initialize();

      setStatusText('Connecting to WebSocket...');
      // Mock JWT token
      socketService.connect('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tenant_acme');

      setStatusText('Ready');
    };

    initServices();

    // Setup Socket Listeners
    socketService.on('chunk_received', (data) => {
      setProgress(data.progress);
      setStatusText(`Streaming: ${Math.round(data.progress)}%`);
    });

    socketService.on('swap_complete', (data) => {
      setIsProcessing(false);
      setProgress(0);
      setStatusText('Render Complete');

      // Update the texture here with data.finalImage
      if (data && data.finalImage && planeRef.current) {
        new THREE.TextureLoader().load(data.finalImage, (texture) => {
          planeRef.current.material.map = texture;
          planeRef.current.material.wireframe = false;
          planeRef.current.material.color.setHex(0xffffff); // reset color to white to show texture
          planeRef.current.material.needsUpdate = true;
        });
      }
    });

    return () => {
      socketService.disconnect();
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
    // We use a basic plane, but in reality, this would use a custom shader
    // taking the original image and the depth map from WebGPU.
    const geometry = new THREE.PlaneGeometry(8, 6, 32, 32);

    // Create a mock material
    const material = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true // Use wireframe to make it look "techy" before image load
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
    setStatusText('Running Edge Segmentation...');

    try {
      // 1. Run local edge compute
      await aiPipeline.generateDepthMap('current_view.jpg');
      await aiPipeline.segmentRoom('current_view.jpg');

      // 2. Request fast render from GPU worker via WebSocket
      setStatusText('Requesting GPU Render...');
      socketService.requestMaterialSwap({ material: selectedMaterial });

    } catch (error) {
      console.error(error);
      setStatusText('Error occurred');
      setIsProcessing(false);
    }
  };

  return (
    <div className="viewer-container">
      <div className="canvas-wrapper" ref={mountRef}></div>

      {/* HUD Overlay */}
      <div className="viewer-hud">
        <div className="status-badge">
          <div className={`status-dot ${statusText === 'Ready' ? 'ready' : 'busy'}`}></div>
          {statusText}
        </div>

        <div className="controls">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden-file-input"
            accept="image/*"
            onChange={(e) => {
              if(e.target.files && e.target.files[0]) {
                setStatusText('Image Uploaded (Mock)');
                // In a real app, we would load this image onto the canvas
              }
            }}
          />
          <button
            className="action-btn upload-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <UploadCloud size={18} /> Upload Image
          </button>

          <select
            className="material-select"
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            disabled={isProcessing}
          >
            <option value="hardwood_floor">Hardwood Floor</option>
            <option value="marble_floor">Marble Floor</option>
            <option value="tile_floor">Tile Floor</option>
          </select>

          <button
            className="action-btn"
            onClick={handleSwapMaterial}
            disabled={isProcessing || statusText.includes('Initializing')}
          >
            {isProcessing ? (
              <><Loader2 className="spin" size={18} /> Processing</>
            ) : (
              'Swap Material'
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
