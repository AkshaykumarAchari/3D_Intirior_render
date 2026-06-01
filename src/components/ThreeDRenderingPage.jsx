import { useState } from 'react';
import './ThreeDRenderingPage.css';
import TourViewer from './TourViewer';

const ThreeDRenderingPage = () => {
  const [editMode, setEditMode] = useState(false);

  return (
    <div className="three-d-rendering-page">
      <div className="three-d-header">
        <div>
          <h2 className="three-d-title">360° 3D Visualization</h2>
          <p className="three-d-subtitle">Explore realistic 3D renderings of the space</p>
        </div>
        <div className="three-d-actions">
           <button
             className={`btn ${editMode ? 'btn-primary' : 'btn-secondary'}`}
             onClick={() => setEditMode(!editMode)}
           >
             {editMode ? 'Finish Editing' : 'Edit Hotspots'}
           </button>
        </div>
      </div>
      <div className="three-d-workspace">
        <TourViewer editMode={editMode} />
      </div>
    </div>
  );
};

export default ThreeDRenderingPage;
