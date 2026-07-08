import { useState } from 'react';
import { Menu, Home, Image as ImageIcon, Settings, User, X, Orbit } from 'lucide-react';
import './DashboardLayout.css';

const DashboardLayout = ({ children, activeTab, onTabChange }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleTabClick = (tabId, e) => {
    e.preventDefault();
    if (onTabChange) {
      onTabChange(tabId);
    }
    setSidebarOpen(false); // Close sidebar on mobile after clicking
  };

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        {/* Mobile Header */}
        <div className="mobile-header">
          <button className="icon-button" onClick={toggleSidebar} aria-label="Toggle Menu">
            <Menu size={24} />
          </button>
          <div className="logo">AI Design Studio</div>
          <div className="avatar">
            <User size={20} />
          </div>
        </div>

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <div className="logo desktop-only">AI Design Studio</div>
            <button className="icon-button close-sidebar" onClick={toggleSidebar} aria-label="Close Menu">
              <X size={24} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <ul>
              <li className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}>
                <a href="#" onClick={(e) => handleTabClick('dashboard', e)}>
                  <Home size={20} />
                  <span>Dashboard</span>
                </a>
              </li>
              <li className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`}>
                <a href="#" onClick={(e) => handleTabClick('projects', e)}>
                  <ImageIcon size={20} />
                  <span>Projects</span>
                </a>
              </li>
              <li className={`nav-item ${activeTab === '3d-rendering' ? 'active' : ''}`}>
                <a href="#" onClick={(e) => handleTabClick('3d-rendering', e)}>
                  <Orbit size={20} />
                  <span>3D Rendering</span>
                </a>
              </li>
              <li className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}>
                <a href="#" onClick={(e) => handleTabClick('settings', e)}>
                  <Settings size={20} />
                  <span>Settings</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="sidebar-footer">
            <div className="tenant-info">
              <div className="tenant-name">Acme Interiors</div>
              <div className="tenant-role">Admin</div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

        {/* Main Content */}
        <main className="main-content">
          <header className="desktop-header">
            <div className="header-title">Dashboard</div>
            <div className="header-actions">
              <div className="user-profile">
                <span className="user-name">Jane Doe</span>
                <div className="avatar">
                  <User size={20} />
                </div>
              </div>
            </div>
          </header>
          <div className="content-area">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
