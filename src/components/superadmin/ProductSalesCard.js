import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import '../../styles/superadmin/ProductSalesCard.css';

const data = [
  { name: 'Modernize', value: 36 },
  { name: 'Ample', value: 22 },
  { name: 'Spike', value: 17 },
  { name: 'MaterialM', value: 31 }
];

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#ec4899'];

const ProductSalesCard = () => {
  return (
    <div className="product-sales-card">
      <div className="product-sales-header">
        <h3 className="product-sales-title">Product Sales</h3>
        <button className="more-btn">⋮</button>
      </div>

      <div className="product-chart-container">
        <div className="product-chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="product-chart-center">
            <div className="product-chart-value">8364</div>
            <div className="best-seller-badge">🏆 Best Seller</div>
          </div>
        </div>

        <div className="product-legend">
          <div className="legend-item">
            <span className="legend-dot blue"></span>
            <span className="legend-text"><span className="legend-value">36%</span> Modernize</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot green"></span>
            <span className="legend-text"><span className="legend-value">17%</span> Spike</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot purple"></span>
            <span className="legend-text"><span className="legend-value">22%</span> Ample</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot pink"></span>
            <span className="legend-text"><span className="legend-value">31%</span> MaterialM</span>
          </div>
        </div>
      </div>

      <p className="product-note">
        This is overview of the sales happened this month for the material website
      </p>
    </div>
  );
};

export default ProductSalesCard;
