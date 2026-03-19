import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../../styles/superadmin/ChartCard.css';

const data = [
  { month: 'Aug', value: 30 },
  { month: 'Sep', value: 25 },
  { month: 'Oct', value: 20 },
  { month: 'Nov', value: 35 },
  { month: 'Dec', value: 45 },
  { month: 'Jan', value: 60 },
  { month: 'Feb', value: 65 },
  { month: 'Mar', value: 55 },
  { month: 'Apr', value: 50 }
];

const SalesProfitChart = () => {
  const [activeTab, setActiveTab] = useState('profit');

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">Sales Profit</h3>
        <div className="chart-tabs">
          <button 
            className={`tab-btn ${activeTab === 'profit' ? 'active' : ''}`}
            onClick={() => setActiveTab('profit')}
          >
            Profit
          </button>
          <button 
            className={`tab-btn ${activeTab === 'expenses' ? 'active' : ''}`}
            onClick={() => setActiveTab('expenses')}
          >
            Expenses
          </button>
        </div>
      </div>

      <div className="chart-content">
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" stroke="#94a3b8" style={{ fontSize: '12px' }} />
            <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
            <Tooltip />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#0ea5e9" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorValue)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer">
        <div className="chart-stat">
          <div className="chart-stat-icon blue">💰</div>
          <div className="chart-stat-info">
            <h4>$63,489.50 <span className="chart-stat-change">+8%</span></h4>
            <p>Profit this year</p>
          </div>
        </div>
        <div className="chart-stat">
          <div className="chart-stat-icon gray">💵</div>
          <div className="chart-stat-info">
            <h4>$38,496.00</h4>
            <p>Profit this year</p>
          </div>
        </div>
        <button className="view-details-btn">View Details</button>
      </div>
    </div>
  );
};

export default SalesProfitChart;
