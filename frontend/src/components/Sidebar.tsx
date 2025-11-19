import React from 'react';

interface SidebarProps {
  activeTab: 'tasks' | 'logs';
  onTabChange: (tab: 'tasks' | 'logs') => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, onLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">T</div>
        <span className="sidebar__logo-text">Task Manager</span>
      </div>
      
      <nav className="sidebar__nav">
        <button
          type="button"
          className={`nav-item ${activeTab === 'tasks' ? 'nav-item--active' : ''}`}
          onClick={() => onTabChange('tasks')}
        >
          <div className="nav-item__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="11" y="3" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="3" y="11" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="11" y="11" width="6" height="6" rx="1" fill="currentColor" />
            </svg>
          </div>
          <span className="nav-item__text">Tasks</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'logs' ? 'nav-item--active' : ''}`}
          onClick={() => onTabChange('logs')}
        >
          <div className="nav-item__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 4h14M3 8h14M3 12h10M3 16h8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="nav-item__text">Audit Logs</span>
        </button>
      </nav>

      <div className="sidebar__footer">
        <button 
          type="button" 
          className="nav-item nav-item--logout"
          onClick={onLogout}
        >
          <div className="nav-item__icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M7 17l5-5-5-5M12 12h-9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="nav-item__text">Logout</span>
        </button>
      </div>
    </aside>
  );
};