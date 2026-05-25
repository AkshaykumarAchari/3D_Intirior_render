
import DashboardLayout from './components/DashboardLayout';
import CanvasViewer from './components/CanvasViewer';

function App() {
  return (
    <DashboardLayout>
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
    </DashboardLayout>
  );
}

export default App;
