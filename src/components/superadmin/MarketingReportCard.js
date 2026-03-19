import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import '../../styles/superadmin/MarketingReportCard.css';

const data = [
  { name: 'Google Ads', value: 24.3 },
  { name: 'Others', value: 75.7 }
];

const COLORS = ['#0ea5e9', '#e0f2fe'];

const MarketingReportCard = () => {
  return (
    <div className="marketing-card">
      <div className="marketing-header">
        <h3 className="marketing-title">Marketing Report</h3>
        <button className="more-btn">⋮</button>
      </div>

      <div className="marketing-stats">
        <div className="marketing-stat-item">
          <div className="marketing-icon pink">📢</div>
          <div className="marketing-stat-info">
            <h4>Google Ads</h4>
            <p>+2.9k</p>
          </div>
        </div>
        <div className="marketing-stat-item">
          <div className="marketing-icon cyan">🔗</div>
          <div className="marketing-stat-info">
            <h4>Referral</h4>
            <p>1.22</p>
          </div>
        </div>
        <div className="marketing-stat-item">
          <div className="marketing-icon blue">🌐</div>
          <div className="marketing-stat-info">
            <h4>Organic</h4>
            <p>24.3K</p>
          </div>
        </div>
      </div>

      <div className="marketing-chart-container">
        <ResponsiveContainer width={180} height={180}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          marginTop: '25px'
        }}>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>24.3k</div>
        </div>
      </div>

      <div className="marketing-footer">
        <span className="marketing-footer-text">Learn insigt how to manage</span>
        <button className="marketing-footer-btn">
          →
        </button>
      </div>
    </div>
  );
};

export default MarketingReportCard;
