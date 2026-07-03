
import { useState } from 'react';
import DashboardLayout from './components/DashboardLayout';
import CanvasViewer from './components/CanvasViewer';
import ThreeDRenderingPage from './components/ThreeDRenderingPage';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && (
        <div className="viewer-section">
          <div className="section-header">
            <h2>Live Project: Modern Living Room</h2>
            <p>Upload a 2D image to instantly swap materials using AI.</p>
          </div>

          {/* The Live Pseudo-3D Viewer */}
          <div className="viewer-content">
            <CanvasViewer />
          </div>
        </div>
      )}
      {activeTab === '3d-rendering' && <ThreeDRenderingPage />}
      {(activeTab === 'projects' || activeTab === 'settings') && (
        <div className="page-content">
          <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
          <p>This page is currently under construction.</p>
        </div>
      )}
    </DashboardLayout>
  );
}

export default App;
