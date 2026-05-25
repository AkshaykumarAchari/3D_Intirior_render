import { useState } from 'react';
import DashboardLayout from './components/DashboardLayout';
import CanvasViewer from './components/CanvasViewer';
import SplatViewer from './components/SplatViewer';
import { Layers, Box } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('2d'); // '2d' or '3d'

  return (
    <DashboardLayout>
      <div className="viewer-section" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Live Project: Modern Living Room</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Upload a 2D image to instantly swap materials using AI.</p>
          </div>

          {/* Viewer Toggle System */}
          <div className="view-toggle">
            <button
              className={`toggle-btn ${activeTab === '2d' ? 'active' : ''}`}
              onClick={() => setActiveTab('2d')}
            >
              <Layers size={18} />
              AI Redesign
            </button>
            <button
              className={`toggle-btn ${activeTab === '3d' ? 'active splat-active' : ''}`}
              onClick={() => setActiveTab('3d')}
            >
              <Box size={18} />
              3D Splat
            </button>
          </div>
        </div>

        {/* Dynamic Viewer Container */}
        <div style={{ flex: 1, position: 'relative' }}>
          {activeTab === '2d' ? (
            <CanvasViewer />
          ) : (
            <SplatViewer />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default App;
