import React from 'react';
import { ShoppingCart, RotateCcw, DollarSign } from 'lucide-react';
import '../../styles/superadmin/StatCard.css';

const iconMap = {
  ShoppingCart,
  RotateCcw,
  DollarSign
};

const StatCard = ({ icon, value, change, label, color }) => {
  const IconComponent = iconMap[icon];
  
  return (
    <div className="stat-card">
      <div className="stat-header">
        <div className="stat-info">
          <h5 className="stat-label">{label}</h5>
          <span className="stat-subtitle">Number of {label.toLowerCase()}</span>
        </div>
        <div className={`stat-icon-wrapper ${color}`}>
          {IconComponent && <IconComponent size={24} />}
        </div>
      </div>
      <h5 className="stat-value">{value}</h5>
    </div>
  );
};

export default StatCard;
