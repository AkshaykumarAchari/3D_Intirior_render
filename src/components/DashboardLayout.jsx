import { useState } from 'react';
import { Menu, LayoutDashboard, FolderOpen, Settings, User, LogOut, X } from 'lucide-react';
import './DashboardLayout.css';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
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
            <li className="nav-item active">
              <a href="#">
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </a>
            </li>
            <li className="nav-item">
              <a href="#">
                <FolderOpen size={20} />
                <span>Projects</span>
              </a>
            </li>
            <li className="nav-item">
              <a href="#">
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
          <button className="logout-button">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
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
  );
};

export default DashboardLayout;
