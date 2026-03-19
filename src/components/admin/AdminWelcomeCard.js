import React from 'react';
import '../../styles/admin/AdminWelcomeCard.css';

const AdminWelcomeCard = () => (
  <div className="admin-congrats-card">
    <div className="admin-congrats-left">
      <h2 className="admin-congrats-title">Welcome Back, Admin!</h2>
      <p className="admin-congrats-subtitle">Manage your requests and track approvals</p>
      <div className="admin-congrats-stats">
        <div className="admin-stat-item">
          <div className="admin-stat-dot pending"></div>
          <div>
            <p className="admin-stat-val" id="stat-pending">—</p>
            <p className="admin-stat-lbl">Pending</p>
          </div>
        </div>
        <div className="admin-stat-item">
          <div className="admin-stat-dot approved"></div>
          <div>
            <p className="admin-stat-val" id="stat-approved">—</p>
            <p className="admin-stat-lbl">Approved</p>
          </div>
        </div>
        <div className="admin-stat-item">
          <div className="admin-stat-dot rejected"></div>
          <div>
            <p className="admin-stat-val" id="stat-rejected">—</p>
            <p className="admin-stat-lbl">Rejected</p>
          </div>
        </div>
      </div>
    </div>
    <div className="admin-congrats-right">
      <img src="/images/Brother.png" alt="Admin" className="admin-congrats-img" />
    </div>
  </div>
);

export default AdminWelcomeCard;
