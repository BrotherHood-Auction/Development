import React, { useState } from 'react';
import { LayoutDashboard, Users, BookOpen, Calendar, ChevronDown, ArrowRight, CheckSquare, UserPlus, UserCircle } from 'lucide-react';
import '../../styles/shared/Sidebar.css';

const Sidebar = ({ activePage }) => {
  const [clientsOpen, setClientsOpen] = useState(false);
  const [blogsOpen, setBlogsOpen] = useState(false);

  const nav = (page) => window.dispatchEvent(new CustomEvent('navigate', { detail: page }));
  const isActive = (page) => activePage === page ? 'active' : '';
  const isClientsActive = ['create-client', 'all-clients'].includes(activePage);

  return (
    <div className="sidebar">
      <div className="logo">
        <div className="logo-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <span className="logo-text">BrotherHood</span>
      </div>

      <div className="menu-section">
        <div className="menu-title">HOME</div>
        <div className={`menu-item ${isActive('dashboard')}`} onClick={() => nav('dashboard')}>
          <LayoutDashboard size={18} className="menu-icon" />
          <span>Dashboard</span>
        </div>
        <div className={`menu-item ${isActive('approval')}`} onClick={() => nav('approval')}>
          <CheckSquare size={18} className="menu-icon" />
          <span>Approval</span>
        </div>
        <div className={`menu-item ${isClientsActive ? 'active' : ''}`} onClick={() => setClientsOpen(!clientsOpen)}>
          <Users size={18} className="menu-icon" />
          <span>Clients</span>
          <ChevronDown size={14} className={`menu-chevron ${clientsOpen ? 'open' : ''}`} />
        </div>
        {clientsOpen && (
          <div className="submenu">
            <div className={`submenu-item ${isActive('create-client')}`} onClick={() => nav('create-client')}>
              <UserPlus size={14} style={{ marginRight: 6 }} /> Create Client
            </div>
            <div className={`submenu-item ${isActive('all-clients')}`} onClick={() => nav('all-clients')}>
              <UserCircle size={14} style={{ marginRight: 6 }} /> All Clients
            </div>
          </div>
        )}
      </div>

      <div className="menu-section">
        <div className="menu-title">APPS</div>
        <div className="menu-item">
          <Users size={18} className="menu-icon" />
          <span>Contacts</span>
        </div>
        <div className="menu-item" onClick={() => setBlogsOpen(!blogsOpen)}>
          <BookOpen size={18} className="menu-icon" />
          <span>Blogs</span>
          <ChevronDown size={14} className={`menu-chevron ${blogsOpen ? 'open' : ''}`} />
        </div>
        {blogsOpen && (
          <div className="submenu">
            <div className="submenu-item">Blog Posts</div>
            <div className="submenu-item">Blog Details</div>
          </div>
        )}
        <div className={`menu-item ${isActive('calendar')}`} onClick={() => nav('calendar')}>
          <Calendar size={18} className="menu-icon" />
          <span>Calendar</span>
        </div>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">
          <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="user" />
          <span className="online-dot"></span>
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">Brothers</span>
          <span className="sidebar-user-role">Super Admin</span>
        </div>
        <ArrowRight size={16} className="sidebar-user-arrow" />
      </div>
    </div>
  );
};

export default Sidebar;
