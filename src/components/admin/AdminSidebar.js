import React, { useState, useEffect } from 'react';
import { LayoutDashboard, BarChart2, Gavel, ChevronDown, ArrowRight, Radio, CalendarClock, History } from 'lucide-react';
import { getRequests } from '../../store/requestsStore';
import '../../styles/shared/Sidebar.css';

const AdminSidebar = ({ activePage }) => {
  const [requestOpen, setRequestOpen] = useState(true);
  const [hasLive, setHasLive] = useState(false);

  useEffect(() => {
    const check = () => setHasLive(getRequests().some(r => r.status === 'approved'));
    check();
    window.addEventListener('requestsUpdated', check);
    return () => window.removeEventListener('requestsUpdated', check);
  }, []);

  const navigate = (page) =>
    window.dispatchEvent(new CustomEvent('navigate', { detail: page }));

  const isActive = (page) => activePage === page;

  return (
    <div className="sidebar">
      <div className="logo">
        <div className="logo-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <span className="logo-text">BrotherHood</span>
      </div>

      <div className="menu-section">
        <div className="menu-title">HOME</div>

        <div
          className={`menu-item ${isActive('admin-dashboard') ? 'active' : ''}`}
          onClick={() => navigate('admin-dashboard')}
        >
          <LayoutDashboard size={18} className="menu-icon" />
          <span>Dashboard</span>
        </div>

        <div
          className={`menu-item ${isActive('admin-analytics') ? 'active' : ''}`}
          onClick={() => navigate('admin-analytics')}
        >
          <BarChart2 size={18} className="menu-icon" />
          <span>Analytics</span>
        </div>

        <div className="menu-item" onClick={() => setRequestOpen(!requestOpen)}>
          <Gavel size={18} className="menu-icon" />
          <span>Auction</span>
          <ChevronDown size={14} className={`menu-chevron ${requestOpen ? 'open' : ''}`} />
        </div>

        {requestOpen && (
          <div className="submenu">
            <div
              className={`submenu-item ${isActive('request-new') ? 'submenu-item-active' : ''}`}
              onClick={() => navigate('request-new')}
            >
              <Radio size={14} style={{ marginRight: 6 }} />
              Live
              {hasLive && <span className="sidebar-live-dot"></span>}
            </div>
            <div
              className={`submenu-item ${isActive('request-auction') ? 'submenu-item-active' : ''}`}
              onClick={() => navigate('request-auction')}
            >
              <CalendarClock size={14} style={{ marginRight: 6 }} /> Request Slot
            </div>
            <div
              className={`submenu-item ${isActive('request-history') ? 'submenu-item-active' : ''}`}
              onClick={() => navigate('request-history')}
            >
              <History size={14} style={{ marginRight: 6 }} /> History
            </div>
          </div>
        )}
      </div>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">
          <img src="https://randomuser.me/api/portraits/men/45.jpg" alt="admin" />
          <span className="online-dot"></span>
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">Admin User</span>
          <span className="sidebar-user-role">Admin</span>
        </div>
        <ArrowRight size={16} className="sidebar-user-arrow" />
      </div>
    </div>
  );
};

export default AdminSidebar;
