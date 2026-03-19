import React from 'react';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';
import '../../styles/superadmin/PaymentsCard.css';

const data = [
  { day: 'M', value: 35 },
  { day: 'T', value: 55 },
  { day: 'W', value: 42 },
  { day: 'T', value: 65 },
  { day: 'F', value: 78 },
  { day: 'S', value: 60 },
  { day: 'S', value: 50 },
];

const PaymentsCard = () => {
  return (
    <div className="earning-card">
      <div className="earning-header">
        <div>
          <h3 className="earning-title">Earning</h3>
          <p className="earning-subtitle">Last 7 days</p>
        </div>
        <span className="earning-badge negative">-3.8%</span>
      </div>

      <div className="earning-value">12,389</div>

      <div className="earning-chart">
        <ResponsiveContainer width="100%" height={90}>
          <BarChart data={data} barSize={10}>
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={index === 4 ? '#5D87FF' : '#E8EFFF'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="earning-days">
          {data.map((d, i) => <span key={i}>{d.day}</span>)}
        </div>
      </div>

      <div className="earning-methods">
        <div className="earning-method">
          <span className="method-dot blue"></span>
          <span className="method-name">Paypal</span>
          <span className="method-pct">52%</span>
        </div>
        <div className="earning-method">
          <span className="method-dot gray"></span>
          <span className="method-name">Amazon</span>
          <span className="method-pct">48%</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentsCard;
