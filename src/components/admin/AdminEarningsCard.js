import React, { useState } from 'react';
import { BarChart, Bar, ResponsiveContainer, Cell, XAxis } from 'recharts';
import '../../styles/admin/AdminEarningsCard.css';

const getWednesdays = (year, month) => {
  const days = [];
  const date = new Date(year, month, 1);
  while (date.getMonth() === month) {
    if (date.getDay() === 3) days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const seededVal = (seed) => Math.floor(((Math.sin(seed) * 9301 + 49297) % 233280) / 233280 * 80 + 20);

const buildMonthlyData = (year, month) =>
  getWednesdays(year, month).map((d, i) => {
    const base = seededVal(year * 12 + month + i * 7);
    const min  = Math.round(base * 0.62);
    const max  = Math.round(base * 1.38);
    return { shortLabel: `${d.getDate()}`, value: base, min, avg: Math.round((min + max) / 2), max };
  });

const buildYearlyData = (year) =>
  MONTHS.map((m, i) => {
    const base = seededVal(year * 100 + i * 13);
    const min  = Math.round(base * 0.62);
    const max  = Math.round(base * 1.38);
    return { shortLabel: m, value: base, min, avg: Math.round((min + max) / 2), max };
  });

const AdminEarningsCard = () => {
  const now = new Date();
  const [view, setView]       = useState('monthly');
  const [month, setMonth]     = useState(now.getMonth());
  const [year]                = useState(now.getFullYear());
  const [selected, setSelected] = useState(null);

  const monthlyData = buildMonthlyData(year, month);
  const yearlyData  = buildYearlyData(year);
  const data        = view === 'monthly' ? monthlyData : yearlyData;
  const maxIdx      = data.reduce((mi, d, i, arr) => d.value > arr[mi].value ? i : mi, 0);

  const total     = data.reduce((s, d) => s + d.value, 0);
  const prevTotal = (view === 'monthly'
    ? buildMonthlyData(year, month === 0 ? 11 : month - 1)
    : buildYearlyData(year - 1)
  ).reduce((s, d) => s + d.value, 0);
  const pct        = prevTotal ? (((total - prevTotal) / prevTotal) * 100).toFixed(1) : 0;
  const isPositive = pct >= 0;

  // Price stats source
  const yearAvgSource = {
    min: Math.round(yearlyData.reduce((s, d) => s + d.min, 0) / yearlyData.length),
    avg: Math.round(yearlyData.reduce((s, d) => s + d.avg, 0) / yearlyData.length),
    max: Math.round(yearlyData.reduce((s, d) => s + d.max, 0) / yearlyData.length),
  };
  const overallSource = {
    min: Math.min(...data.map(d => d.min)),
    avg: Math.round(data.reduce((s, d) => s + d.avg, 0) / data.length),
    max: Math.max(...data.map(d => d.max)),
  };

  const priceSource = selected
    ? selected
    : view === 'yearly' ? yearAvgSource : overallSource;

  const priceLabel = selected
    ? (view === 'monthly' ? `Wed ${selected.shortLabel}, ${MONTHS[month]} ${year}` : `${selected.shortLabel} ${year}`)
    : view === 'yearly' ? `${year} — Year Average` : `${MONTHS[month]} — Overall`;

  const handleBarClick = (data) => {
    if (!data) return;
    const bar = { shortLabel: data.shortLabel, min: data.min, avg: data.avg, max: data.max };
    setSelected(prev => prev && prev.shortLabel === bar.shortLabel ? null : bar);
  };

  const handleViewChange = (v) => { setView(v); setSelected(null); };
  const handleMonthChange = (fn) => { setMonth(fn); setSelected(null); };

  return (
    <div className="aec-card">
      {/* Header */}
      <div className="aec-header">
        <div>
          <h3 className="aec-title">Auction Earnings</h3>
          <p className="aec-subtitle">
            {view === 'monthly' ? `Wednesdays · ${MONTHS[month]} ${year}` : `All months · ${year}`}
          </p>
        </div>
        <div className="aec-header-right">
          <span className={`aec-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? '+' : ''}{pct}%
          </span>
          <div className="aec-toggle">
            <button className={view === 'monthly' ? 'active' : ''} onClick={() => handleViewChange('monthly')}>Monthly</button>
            <button className={view === 'yearly'  ? 'active' : ''} onClick={() => handleViewChange('yearly')}>Yearly</button>
          </div>
        </div>
      </div>

      {/* Month nav */}
      {view === 'monthly' && (
        <div className="aec-month-nav">
          <button className="aec-nav-btn" onClick={() => handleMonthChange(m => m === 0 ? 11 : m - 1)}>‹</button>
          <span className="aec-month-label">{MONTHS[month]} {year}</span>
          <button className="aec-nav-btn" onClick={() => handleMonthChange(m => m === 11 ? 0 : m + 1)}>›</button>
        </div>
      )}

      <div className="aec-value">₹{total.toLocaleString()}</div>

      {/* Chart — click to select */}
      <div className="aec-chart">
        <ResponsiveContainer width="100%" height={100} tabIndex={-1}>
          <BarChart
            data={data}
            barSize={view === 'yearly' ? 14 : 22}
            margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
          >
            <XAxis dataKey="shortLabel" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} onClick={(barData) => handleBarClick(barData)} cursor="pointer">
              {data.map((d, i) => (
                <Cell
                  key={i}
                  fill={
                    selected && selected.shortLabel === d.shortLabel
                      ? '#4570EA'
                      : i === maxIdx ? '#5D87FF' : '#E8EFFF'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="aec-click-hint">Click a bar to see its prices</p>
      </div>

      {/* Price stats */}
      <div className="aec-price-stats">
        <div className="aec-price-header">
          <span className="aec-price-period">{priceLabel}</span>
          {selected && (
            <button className="aec-clear-btn" onClick={() => setSelected(null)}>✕ Clear</button>
          )}
        </div>
        <div className="aec-price-row">
          <div className="aec-price-item min">
            <span className="aec-price-label">Min Price</span>
            <span className="aec-price-val">₹{priceSource.min.toLocaleString()}</span>
          </div>
          <div className="aec-price-divider" />
          <div className="aec-price-item avg">
            <span className="aec-price-label">Avg Price</span>
            <span className="aec-price-val">₹{priceSource.avg.toLocaleString()}</span>
          </div>
          <div className="aec-price-divider" />
          <div className="aec-price-item max">
            <span className="aec-price-label">Max Price</span>
            <span className="aec-price-val">₹{priceSource.max.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEarningsCard;
