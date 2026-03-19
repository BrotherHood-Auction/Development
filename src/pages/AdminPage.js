import React, { useState, useEffect } from 'react';
import { Moon, Sun, Bell, Search, Settings, AlignLeft, Clock, CheckCircle, XCircle } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar';
import RequestForm from '../components/admin/RequestForm';
import RequestHistory from '../components/admin/RequestHistory';
import LivePage from '../components/admin/LivePage';
import AdminEarningsCard from '../components/admin/AdminEarningsCard';
import { getRequests } from '../store/requestsStore';
import '../styles/superadmin/SuperAdminPage.css';
import '../styles/admin/AdminPage.css';
import '../styles/admin/AdminWelcomeCard.css';

const AdminPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState('admin-dashboard');
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handler = (e) => setCurrentPage(e.detail);
    window.addEventListener('navigate', handler);
    return () => window.removeEventListener('navigate', handler);
  }, []);

  useEffect(() => {
    const calcStats = () => {
      const reqs = getRequests();
      setStats({
        pending: reqs.filter((r) => r.status === 'pending').length,
        approved: reqs.filter((r) => r.status === 'approved').length,
        rejected: reqs.filter((r) => r.status === 'rejected').length,
      });
    };
    calcStats();
    window.addEventListener('requestsUpdated', calcStats);
    return () => window.removeEventListener('requestsUpdated', calcStats);
  }, []);

  const renderContent = () => {
    if (currentPage === 'request-new') return <LivePage />;
    if (currentPage === 'request-auction') return <RequestForm type="auction" userName="Admin User" />;
    if (currentPage === 'request-history') return <RequestHistory />;
    // dashboard & analytics both show the main dashboard layout
    return (
      <div className="dashboard-row-2" style={{ padding: 'clamp(12px, 2vw, 24px)', paddingBottom: 24, gridTemplateColumns: '1fr 2fr' }}>
        <AdminEarningsCard />
        <AdminWelcomeCardWithStats stats={stats} />
      </div>
    );
  };

  return (
    <div className={`superadmin-container ${darkMode ? 'dark' : ''}`}>
      <AdminSidebar activePage={currentPage} />
      <div className="main-content">
        <div className="top-header">
          <div className="header-left">
            <button className="icon-btn"><AlignLeft size={18} /></button>
          </div>
          <div className="header-center">
            <div className="search-bar">
              <Search size={16} className="search-icon" />
              <input type="text" placeholder="Search requests..." />
            </div>
          </div>
          <div className="header-icons">
            <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-btn notification-badge">
              <Bell size={18} />
              {stats.pending > 0 && <span className="badge">{stats.pending}</span>}
            </button>
            <button className="icon-btn"><Settings size={18} /></button>
            <div className="header-user">
              <img src="https://randomuser.me/api/portraits/men/45.jpg" alt="admin" className="header-avatar" />
              <div className="header-user-info">
                <span className="header-user-name">Admin User</span>
                <span className="header-user-role">Admin</span>
              </div>
            </div>
          </div>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

const AdminWelcomeCardWithStats = ({ stats }) => (
  <div className="admin-congrats-card">
    <div className="admin-congrats-left">
      <h2 className="admin-congrats-title">Welcome Back, Admin!</h2>
      <p className="admin-congrats-subtitle">Manage your requests and track approvals</p>
      <div className="admin-congrats-stats">
        <div className="admin-stat-item">
          <div className="admin-stat-icon pending">
            <Clock size={20} />
          </div>
          <div>
            <p className="admin-stat-val">{stats.pending} pending</p>
            <p className="admin-stat-lbl">Awaiting approval</p>
          </div>
        </div>
        <div className="admin-stat-item">
          <div className="admin-stat-icon approved">
            <CheckCircle size={20} />
          </div>
          <div>
            <p className="admin-stat-val">{stats.approved} approved</p>
            <p className="admin-stat-lbl">Completed</p>
          </div>
        </div>
        <div className="admin-stat-item">
          <div className="admin-stat-icon rejected">
            <XCircle size={20} />
          </div>
          <div>
            <p className="admin-stat-val">{stats.rejected} rejected</p>
            <p className="admin-stat-lbl">Declined</p>
          </div>
        </div>
      </div>
    </div>
    <div className="admin-congrats-right">
      <img src="/images/Auction.png" alt="Auction" className="admin-congrats-img" />
    </div>
  </div>
);

export default AdminPage;
