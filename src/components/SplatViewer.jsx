import { useRef, useEffect, useState } from 'react';
import { Loader2, Play, Upload } from 'lucide-react';
import './SplatViewer.css';

/**
 * SplatViewer
 * Foundational container for Gaussian Splatting ("Level 3 Wow Feature").
 * Mirrors architecture needed to eventually load .ply or .splat files
 * (e.g., using PlayCanvas SuperSplat or similar WebGL splat renderers).
 */
const SplatViewer = () => {
  const containerRef = useRef(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [statusText, setStatusText] = useState('Initializing WebGL context...');

  useEffect(() => {
    // 1. Simulate WebGL Context Initialization
    const initTimer = setTimeout(() => {
      setIsInitializing(false);
      setStatusText('Ready for .splat upload');
    }, 1200);

    return () => clearTimeout(initTimer);
  }, []);

  const handleLoadMockSplat = () => {
    setIsInitializing(true);
    setStatusText('Parsing Gaussian Splat data...');

    // Simulate loading a heavy .ply/.splat file into the WebGL context
    setTimeout(() => {
      setIsInitializing(false);
      setIsLoaded(true);
      setStatusText('True 3D Walkthrough Active');
    }, 2500);
  };

  return (
    <div className="splat-container">
      <div className="splat-viewport" ref={containerRef}>
        {!isLoaded && !isInitializing && (
          <div className="splat-placeholder">
            <Upload size={48} className="placeholder-icon" />
            <h3>Upload .splat or .ply file</h3>
            <p>Experience true 3D volumetric walkthroughs of your scanned rooms.</p>
          </div>
        )}

        {isLoaded && (
          <div className="splat-mock-render">
            {/* Future implementation: <canvas> element rendering the splat */}
            <div className="mock-3d-grid"></div>
            <div className="splat-nav-hint">Use mouse to orbit. Scroll to zoom.</div>
          </div>
        )}
      </div>

      {/* Loading Overlay */}
      {isInitializing && (
        <div className="splat-loading-overlay">
          <Loader2 className="spin-fast" size={32} />
          <span>{statusText}</span>
        </div>
      )}

      {/* HUD Controls */}
      <div className="splat-hud">
        <div className="status-badge splat-badge">
          <div className={`status-dot ${isLoaded ? 'ready' : isInitializing ? 'busy' : 'idle'}`}></div>
          {statusText}
        </div>

        <div className="controls">
          <button
            className="action-btn splat-btn"
            onClick={handleLoadMockSplat}
            disabled={isInitializing || isLoaded}
          >
            <Play size={16} /> Load Demo Walkthrough
          </button>
        </div>
      </div>
    </div>
  );
};

export default SplatViewer;
