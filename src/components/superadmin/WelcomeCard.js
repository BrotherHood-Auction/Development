import React from 'react';
import '../../styles/superadmin/WelcomeCard.css';

const WelcomeCard = () => {
  return (
    <div className="congrats-card">
      <div className="congrats-left">
        <h2 className="congrats-title">Congratulations Brothers</h2>
        <p className="congrats-subtitle">You have done 38% more sales</p>

        <div className="congrats-orders">
          <div className="order-item">
            <div className="order-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
              </svg>
            </div>
            <div>
              <p className="order-count">64 new orders</p>
              <p className="order-status">Processing</p>
            </div>
          </div>

          <div className="order-item">
            <div className="order-icon orange">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
            </div>
            <div>
              <p className="order-count">4 orders</p>
              <p className="order-status">On hold</p>
            </div>
          </div>

          <div className="order-item">
            <div className="order-icon purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div>
              <p className="order-count">12 orders</p>
              <p className="order-status">Delivered</p>
            </div>
          </div>
        </div>
      </div>

      <div className="congrats-right">
        <img src="/images/Brother.png" alt="Brothers" className="congrats-img" />
      </div>
    </div>
  );
};

export default WelcomeCard;
