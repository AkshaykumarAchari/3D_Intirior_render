import { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './TourViewer.css';
// Note: We need placeholder images for panoramas, we can generate a basic one with canvas or use a color to start
// We will generate a procedural texture in Three.js for now just so it doesn't fail.

const MOCK_ROOMS = [
  { id: 'room1', name: 'Living Room', color: 0x88ccff },
  { id: 'room2', name: 'Kitchen', color: 0xffcc88 },
  { id: 'room3', name: 'Bedroom', color: 0xccff88 },
];

const MOCK_HOTSPOTS = {
  room1: [
    { id: 'hs1', targetRoomId: 'room2', position: new THREE.Vector3(10, -2, -5).normalize().multiplyScalar(10) }
  ],
  room2: [
    { id: 'hs2', targetRoomId: 'room1', position: new THREE.Vector3(-10, -1, 5).normalize().multiplyScalar(10) },
    { id: 'hs3', targetRoomId: 'room3', position: new THREE.Vector3(5, 0, 10).normalize().multiplyScalar(10) }
  ],
  room3: [
    { id: 'hs4', targetRoomId: 'room2', position: new THREE.Vector3(-5, 0, -10).normalize().multiplyScalar(10) }
  ]
};

const MOCK_PINS = {
  room2: [
    {
      id: 'pin1',
      position: new THREE.Vector3(0, -3, 8).normalize().multiplyScalar(10),
      title: 'Kitchen Counter',
      description: 'White Marble with grey veins.',
      materialUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2RkZCIvPjwvc3ZnPg=='
    }
  ]
};

const TourViewer = ({ editMode }) => {
  const mountRef = useRef(null);
  const containerRef = useRef(null);
  const [currentRoom, setCurrentRoom] = useState(MOCK_ROOMS[0]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activePin, setActivePin] = useState(null);
  const [projectedHotspots, setProjectedHotspots] = useState([]);
  const [projectedPins, setProjectedPins] = useState([]);

  // Three.js instances
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const sphereRef = useRef(null);

  // Project 3D positions to 2D screen coordinates
  const updateProjections = useCallback(() => {
    if (!cameraRef.current || !mountRef.current) return;

    const camera = cameraRef.current;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;
    const widthHalf = width / 2;
    const heightHalf = height / 2;

    const hotspots = MOCK_HOTSPOTS[currentRoom.id] || [];
    const pins = MOCK_PINS[currentRoom.id] || [];

    const projectedHs = hotspots.map(hs => {
      const vector = hs.position.clone();
      vector.project(camera);

      // Check if point is behind camera
      if (vector.z > 1) {
        return { ...hs, visible: false, x: 0, y: 0 };
      }

      return {
        ...hs,
        visible: true,
        x: (vector.x * widthHalf) + widthHalf,
        y: -(vector.y * heightHalf) + heightHalf
      };
    });

    const projectedPs = pins.map(pin => {
      const vector = pin.position.clone();
      vector.project(camera);

      if (vector.z > 1) {
        return { ...pin, visible: false, x: 0, y: 0 };
      }

      return {
        ...pin,
        visible: true,
        x: (vector.x * widthHalf) + widthHalf,
        y: -(vector.y * heightHalf) + heightHalf
      };
    });

    setProjectedHotspots(projectedHs);
    setProjectedPins(projectedPs);
  }, [currentRoom.id]);

  // Initialize Three.js scene
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.1); // Slightly off center so OrbitControls works
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = -0.3; // Invert controls for looking around inside sphere
    controlsRef.current = controls;

    // Geometry: Inverted Sphere
    const geometry = new THREE.SphereGeometry(10, 64, 64);
    geometry.scale(-1, 1, 1); // Invert x-axis to look inside

    // Generate procedural texture for placeholder
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    // For initialization, we use the currentRoom.color. But to fix exhaustive-deps,
    // it's better to provide a default starting color, or include it in dependency array if we want this hook to re-run.
    // However, the component relies on the *other* useEffect to update the material dynamically.
    // We disable the exhaustive-deps check here or pass a fixed color.
    context.fillStyle = '#' + currentRoom.color.toString(16).padStart(6, '0');
    context.fillRect(0, 0, canvas.width, canvas.height);
    // Draw grid to visualize 3d better
    context.strokeStyle = 'rgba(0,0,0,0.2)';
    for(let i=0; i<1024; i+=64) {
      context.beginPath(); context.moveTo(i,0); context.lineTo(i,512); context.stroke();
    }
    for(let i=0; i<512; i+=64) {
      context.beginPath(); context.moveTo(0,i); context.lineTo(1024,i); context.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    // Material
    const material = new THREE.MeshBasicMaterial({ map: texture });

    // Mesh
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);
    sphereRef.current = sphere;

    // Handle Resize
    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Render loop
    let animationFrameId;
    let lastCameraPos = new THREE.Vector3();
    let lastCameraRot = new THREE.Euler();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);

      // Only update projections if camera moved or rotated
      if (!camera.position.equals(lastCameraPos) || !camera.rotation.equals(lastCameraRot)) {
         updateProjections();
         lastCameraPos.copy(camera.position);
         lastCameraRot.copy(camera.rotation);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateProjections]);

  // Update room texture when currentRoom changes
  useEffect(() => {
    if (!sphereRef.current) return;
    const currentColor = currentRoom.color;

    setIsTransitioning(true);
    setActivePin(null);

    // Simulate loading texture
    const timer = setTimeout(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      const context = canvas.getContext('2d');
      context.fillStyle = '#' + currentColor.toString(16).padStart(6, '0');
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = 'rgba(0,0,0,0.2)';
      for(let i=0; i<1024; i+=64) {
        context.beginPath(); context.moveTo(i,0); context.lineTo(i,512); context.stroke();
      }
      for(let i=0; i<512; i+=64) {
        context.beginPath(); context.moveTo(0,i); context.lineTo(1024,i); context.stroke();
      }
      const newTexture = new THREE.CanvasTexture(canvas);
      newTexture.colorSpace = THREE.SRGBColorSpace;

      if (sphereRef.current) {
        const oldTexture = sphereRef.current.material.map;
        sphereRef.current.material.map = newTexture;
        if (oldTexture) oldTexture.dispose();
        sphereRef.current.material.needsUpdate = true;
      }
      setIsTransitioning(false);
    }, 500); // 500ms transition
    return () => clearTimeout(timer);
  }, [currentRoom.color]);

  const handleCanvasClick = (e) => {
    if (!editMode || !cameraRef.current || !mountRef.current) return;

    const rect = mountRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);

    if (sphereRef.current) {
      const intersects = raycaster.intersectObject(sphereRef.current);
      if (intersects.length > 0) {
        const point = intersects[0].point;
        console.log("Clicked Coordinates:", point);
        // In a real app, we would prompt the user to create a hotspot or pin here
        alert(`Captured Coordinates: x: ${point.x.toFixed(2)}, y: ${point.y.toFixed(2)}, z: ${point.z.toFixed(2)}`);
      }
    }
  };

  const handleHotspotClick = (targetRoomId) => {
    const targetRoom = MOCK_ROOMS.find(r => r.id === targetRoomId);
    if (targetRoom) {
      setCurrentRoom(targetRoom);
    }
  };

  return (
    <div className="tour-viewer-container" ref={containerRef}>
      <div
        className={`tour-canvas-container ${isTransitioning ? 'transitioning' : ''}`}
        ref={mountRef}
        onClick={handleCanvasClick}
        style={{ cursor: editMode ? 'crosshair' : 'grab' }}
      />

      {/* Overlays */}
      <div className="overlays-container">
        {projectedHotspots.map(hs => (
          hs.visible && (
            <div
              key={hs.id}
              className={`hotspot-ring ${editMode ? 'edit-mode' : ''}`}
              style={{ left: hs.x, top: hs.y }}
              onClick={(e) => {
                e.stopPropagation();
                if (!editMode) handleHotspotClick(hs.targetRoomId);
              }}
            >
              <div className="ring-inner"></div>
            </div>
          )
        ))}

        {projectedPins.map(pin => (
          pin.visible && (
            <div
              key={pin.id}
              className={`info-pin-marker ${editMode ? 'edit-mode' : ''}`}
              style={{ left: pin.x, top: pin.y }}
              onClick={(e) => {
                e.stopPropagation();
                if (!editMode) setActivePin(pin === activePin ? null : pin);
              }}
            >
              <div className="pin-dot"></div>
              {activePin === pin && (
                <div className="info-popup">
                  <div className="popup-header">
                    <h4>{pin.title}</h4>
                    <button className="close-btn" onClick={(e) => { e.stopPropagation(); setActivePin(null); }}>×</button>
                  </div>
                  <div className="popup-body">
                    <p>{pin.description}</p>
                    <img src={pin.materialUrl} alt={pin.title} className="material-preview" />
                  </div>
                </div>
              )}
            </div>
          )
        ))}
      </div>

      {/* Thumbnail Carousel Tray */}
      <div className="thumbnail-tray">
        {MOCK_ROOMS.map(room => (
          <div
            key={room.id}
            className={`thumbnail-item ${currentRoom.id === room.id ? 'active' : ''}`}
            onClick={() => setCurrentRoom(room)}
          >
            <div
              className="thumbnail-preview"
              style={{ backgroundColor: '#' + room.color.toString(16).padStart(6, '0') }}
            ></div>
            <span className="thumbnail-label">{room.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TourViewer;
