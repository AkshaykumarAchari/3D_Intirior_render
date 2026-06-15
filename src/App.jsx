
import { useState } from 'react';
import DashboardLayout from './components/DashboardLayout';
import CanvasViewer from './components/CanvasViewer';
import ThreeDRenderingPage from './components/ThreeDRenderingPage';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-container">
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && (
        <div className="viewer-section" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="section-header">
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Live Project: Modern Living Room</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Upload a 2D image to instantly swap materials using AI.</p>
          </div>

          {/* The Live Pseudo-3D Viewer */}
          <div style={{ flex: 1, position: 'relative' }}>
            <CanvasViewer />
          </div>
        </div>
      )}
      {activeTab === '3d-rendering' && <ThreeDRenderingPage />}
      {(activeTab === 'projects' || activeTab === 'settings') && (
        <div style={{ padding: '2rem' }}>
          <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
          <p>This page is currently under construction.</p>
        </div>
      )}
    </DashboardLayout>
    </div>
  );
}

export default App;
