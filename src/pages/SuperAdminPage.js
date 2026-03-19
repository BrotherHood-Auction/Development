import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Bell, Search, Settings, AlignLeft, User, LayoutDashboard, LogOut, ChevronRight, X, Check } from 'lucide-react';
import Sidebar from '../components/shared/Sidebar';
import EarningCard from '../components/superadmin/PaymentsCard';
import CongratulationsCard from '../components/superadmin/WelcomeCard';
import ProfitCard from '../components/superadmin/AnnualProfitCard';
import TotalOrdersCard from '../components/superadmin/SalesProfitChart';
import CustomersCard from '../components/superadmin/ProductSalesCard';
import LatestDealCard from '../components/superadmin/MarketingReportCard';
import IndiaMapCard from '../components/superadmin/IndiaMapCard';
import ClientsPage from './ClientsPage';
import CalendarPage from './CalendarPage';
import ApprovalPage from './ApprovalPage';
import '../styles/superadmin/SuperAdminPage.css';

/* ── Notification Dropdown ── */
const notifications = [
  { id: 1, title: 'New auction request submitted', sub: '2 minutes ago', unread: true },
  { id: 2, title: 'Client Ravi Kumar was approved', sub: '15 minutes ago', unread: true },
  { id: 3, title: 'Slot timing updated for Lot #42', sub: '1 hour ago', unread: false },
  { id: 4, title: 'New client registered', sub: '3 hours ago', unread: false },
  { id: 5, title: 'Monthly report is ready', sub: 'Yesterday', unread: false },
];

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notifications);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const unreadCount = items.filter(n => n.unread).length;
  const markAllRead = () => setItems(items.map(n => ({ ...n, unread: false })));
  return (
    <div className="hdr-dropdown-wrap" ref={ref}>
      <button className="icon-btn notification-badge" onClick={() => setOpen(o => !o)}>
        <Bell size={18} />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="hdr-dropdown hdr-dropdown--notif">
          <div className="hdr-dd-header">
            <span className="hdr-dd-title">Notifications</span>
            {unreadCount > 0 && (
              <button className="hdr-dd-action" onClick={markAllRead}>
                <Check size={12} /> Mark all read
              </button>
            )}
          </div>
          <div className="hdr-dd-list">
            {items.map(n => (
              <div key={n.id} className={`hdr-notif-item ${n.unread ? 'unread' : ''}`}>
                <div className="hdr-notif-dot" />
                <div className="hdr-notif-body">
                  <p className="hdr-notif-title">{n.title}</p>
                  <span className="hdr-notif-sub">{n.sub}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="hdr-dd-footer">
            <button className="hdr-dd-see-all">See all notifications</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Settings Dropdown ── */
const SettingsDropdown = ({ darkMode, setDarkMode }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div className="hdr-dropdown-wrap" ref={ref}>
      <button className="icon-btn" onClick={() => setOpen(o => !o)}>
        <Settings size={18} />
      </button>
      {open && (
        <div className="hdr-dropdown hdr-dropdown--settings">
          <div className="hdr-dd-header">
            <span className="hdr-dd-title">Settings</span>
          </div>
          <div className="hdr-settings-list">
            <div className="hdr-settings-item">
              <div className="hdr-settings-item-left">
                <span className="hdr-settings-label">Dark Mode</span>
                <span className="hdr-settings-sub">Switch theme appearance</span>
              </div>
              <button
                className={`hdr-toggle ${darkMode ? 'on' : ''}`}
                onClick={() => setDarkMode(d => !d)}
              >
                <span className="hdr-toggle-thumb" />
              </button>
            </div>
            <div className="hdr-settings-item">
              <div className="hdr-settings-item-left">
                <span className="hdr-settings-label">Language</span>
                <span className="hdr-settings-sub">English (Default)</span>
              </div>
              <span className="hdr-settings-badge">EN</span>
            </div>
            <div className="hdr-settings-item">
              <div className="hdr-settings-item-left">
                <span className="hdr-settings-label">Notifications</span>
                <span className="hdr-settings-sub">Email & push alerts</span>
              </div>
              <span className="hdr-settings-badge hdr-settings-badge--on">On</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Profile Dropdown ── */
const ProfileDropdown = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const menuItems = [
    { icon: <User size={15} />, label: 'My Profile', sub: 'Account settings' },
    { icon: <LayoutDashboard size={15} />, label: 'Dashboard', sub: 'Go to overview' },
  ];
  return (
    <div className="hdr-dropdown-wrap" ref={ref}>
      <div className="header-user" onClick={() => setOpen(o => !o)}>
        <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="user" className="header-avatar" />
        <div className="header-user-info">
          <span className="header-user-name">Brothers</span>
          <span className="header-user-role">Super Admin</span>
        </div>
      </div>
      {open && (
        <div className="hdr-dropdown hdr-dropdown--profile">
          <div className="hdr-profile-top">
            <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="user" className="hdr-profile-avatar" />
            <div>
              <p className="hdr-profile-name">Brothers</p>
              <span className="hdr-profile-role">Super Admin</span>
            </div>
          </div>
          <div className="hdr-dd-divider" />
          {menuItems.map((item, i) => (
            <div key={i} className="hdr-profile-item">
              <span className="hdr-profile-item-icon">{item.icon}</span>
              <div>
                <p className="hdr-profile-item-label">{item.label}</p>
                <span className="hdr-profile-item-sub">{item.sub}</span>
              </div>
              <ChevronRight size={14} className="hdr-profile-item-arrow" />
            </div>
          ))}
          <div className="hdr-dd-divider" />
          <div className="hdr-dd-footer">
            <button className="hdr-logout-btn"><LogOut size={14} /> Logout</button>
          </div>
        </div>
      )}
    </div>
  );
};

const SuperAdminPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handler = (e) => setCurrentPage(e.detail);
    window.addEventListener('navigate', handler);
    return () => window.removeEventListener('navigate', handler);
  }, []);

  const renderContent = () => {
    if (currentPage === 'create-client') return <ClientsPage view="create-client" />;
    if (currentPage === 'all-clients') return <ClientsPage view="all-clients" />;
    if (currentPage === 'calendar') return <CalendarPage />;
    if (currentPage === 'approval') return <ApprovalPage />;
    return (
      <>
        <div className="dashboard-row-3">
          <EarningCard />
          <CongratulationsCard />
          <ProfitCard />
        </div>
        <div className="dashboard-row-2">
          <TotalOrdersCard />
          <CustomersCard />
        </div>
        <div className="dashboard-row-3">
          <LatestDealCard />
          <IndiaMapCard darkMode={darkMode} />
          <div className="placeholder-card">
            <h3>Latest Products</h3>
            <p>Explore our newest arrivals</p>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className={`superadmin-container ${darkMode ? 'dark' : ''}`}>
      <Sidebar activePage={currentPage} />
      <div className="main-content">
        <div className="top-header">
          <div className="header-left">
            <button className="icon-btn"><AlignLeft size={18} /></button>
          </div>
          <div className="header-center">
            <div className="search-bar">
              <Search size={16} className="search-icon" />
              <input type="text" placeholder="Try to searching ..." />
            </div>
          </div>
          <div className="header-icons">
            <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NotificationDropdown />
            <SettingsDropdown darkMode={darkMode} setDarkMode={setDarkMode} />
            <ProfileDropdown />
          </div>
        </div>

        {renderContent()}
      </div>
    </div>
  );
};

export default SuperAdminPage;
