import React, { useState, useEffect } from 'react';
import { Moon, Sun, Bell, Search, Settings, AlignLeft } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import BuyerManagement from '../../components/admin/secondary/BuyerManagement';
import { getRequests } from '../../store/requestsStore';
import '../../styles/superadmin/SuperAdminPage.css';

const SecondaryAdminPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState('buyers');
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [approvedAuctions, setApprovedAuctions] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const load = () => {
      const reqs = getRequests();
      const approved = reqs.filter(r => r.status === 'approved');
      setApprovedAuctions(approved);
      setPendingCount(reqs.filter(r => r.status === 'pending').length);
      if (!selectedAuction && approved.length > 0) setSelectedAuction(approved[0]);
    };
    load();
    window.addEventListener('requestsUpdated', load);
    return () => window.removeEventListener('requestsUpdated', load);
  }, [selectedAuction]);

  useEffect(() => {
    const handler = (e) => setCurrentPage(e.detail);
    window.addEventListener('navigate', handler);
    return () => window.removeEventListener('navigate', handler);
  }, []);

  const isLive = (auction) => {
    if (!auction) return false;
    return new Date(`${auction.date}T${auction.time || '00:00'}`) <= new Date();
  };

  const formatDate = (d) =>
    d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  return (
    <div className={`superadmin-container ${darkMode ? 'dark' : ''}`}>
      <AdminSidebar activePage={currentPage} />
      <div className="main-content">

        {/* Header */}
        <div className="top-header">
          <div className="header-left">
            <button className="icon-btn"><AlignLeft size={18} /></button>
          </div>
          <div className="header-center">
            {/* Auction selector */}
            {approvedAuctions.length > 0 && (
              <select
                style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#0f172a', background: '#f8fafc', outline: 'none', cursor: 'pointer' }}
                value={selectedAuction?.id || ''}
                onChange={e => setSelectedAuction(approvedAuctions.find(a => String(a.id) === e.target.value))}
              >
                {approvedAuctions.map(a => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
            )}
          </div>
          <div className="header-icons">
            <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-btn notification-badge">
              <Bell size={18} />
              {pendingCount > 0 && <span className="badge">{pendingCount}</span>}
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

        {/* Content */}
        {selectedAuction ? (
          <BuyerManagement
            auctionId={selectedAuction.id}
            auctionTitle={selectedAuction.title}
            auctionDate={formatDate(selectedAuction.date)}
            isLive={isLive(selectedAuction)}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 40, color: '#94a3b8', gap: 8 }}>
            <Search size={40} strokeWidth={1.2} />
            <p style={{ fontSize: 16, fontWeight: 600, color: '#64748b', margin: 0 }}>No approved auctions yet</p>
            <p style={{ fontSize: 13, margin: 0 }}>Auctions approved by SuperAdmin will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecondaryAdminPage;
