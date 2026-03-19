import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import '../../styles/superadmin/AnnualProfitCard.css';

const data = [
  { name: '2023', value: 30, color: '#E8EFFF' },
  { name: '2024', value: 35, color: '#FA5C7C' },
  { name: '2025', value: 35, color: '#5D87FF' },
];

const AnnualProfitCard = () => {
  return (
    <div className="profit-card">
      <div className="profit-header">
        <div>
          <h3 className="profit-title">Profit</h3>
          <p className="profit-subtitle">Years</p>
        </div>
        <div className="profit-right">
          <span className="profit-value">432</span>
          <span className="profit-badge positive">+26.5%</span>
        </div>
      </div>

      <div className="profit-chart">
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="profit-legend">
        {data.map((item, i) => (
          <div key={i} className="profit-legend-item">
            <span className="profit-legend-dot" style={{ background: item.color }}></span>
            <span className="profit-legend-label">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnnualProfitCard;
