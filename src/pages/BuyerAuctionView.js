import React, { useState, useEffect } from 'react';
import './BuyerAuctionView.css';

/* ── Mock live data (replace with real socket/polling later) ── */
const MOCK_AUCTION = {
  companyName: 'BrotherHood Auctions',
  streamer: 19,
  totalLots: 95,
  remainingLots: 87,
  withdrawnLots: 0,
  totalQty: 21816.1,
  minPrice: 2183,
  maxPrice: 3319,
  avgPrice: 2500.57,
};

const MOCK_LOT = {
  lotNumber: 13,
  company: 'BHA',
  grades: [
    { grade: '8+ mm',  clean: '--', sick: '--', split: '--', total: '--' },
    { grade: '7-8 mm', clean: '--', sick: '--', split: '--', total: '--' },
    { grade: '6-7 mm', clean: '--', sick: '--', split: '--', total: '--' },
    { grade: '<6 mm',  clean: '--', sick: '--', split: '--', total: '--' },
    { grade: 'Total %',clean: '--', sick: '--', split: '--', total: '--', isTotal: true },
  ],
  quality: { green: '--', average: '--', fruit: '--', belowAverage: '--' },
  weight: { literWeight: 370, moisture: '--', bags: 6, netWeight: 273.6 },
  currentBid: 2109,
  image: null,
};

/* ── Stat Card ── */
const StatCard = ({ label, value, accent, large }) => (
  <div className={`bav-stat ${accent ? 'bav-stat--accent' : ''} ${large ? 'bav-stat--large' : ''}`}>
    <span className="bav-stat-label">{label}</span>
    <span className="bav-stat-value">{value}</span>
  </div>
);

/* ── Pulse dot ── */
const LiveDot = () => <span className="bav-live-dot" />;

const BuyerAuctionView = ({ auction, buyer, roomCode }) => {
  const [currentBid, setCurrentBid] = useState(MOCK_LOT.currentBid);
  const [prevBid, setPrevBid] = useState(null);
  const [flash, setFlash] = useState(false);
  const [lot] = useState(MOCK_LOT);
  const [meta] = useState(MOCK_AUCTION);
  const [time, setTime] = useState(new Date());

  /* live clock */
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* simulate bid updates every 4s for demo */
  useEffect(() => {
    const t = setInterval(() => {
      setCurrentBid(prev => {
        const next = prev + Math.floor(Math.random() * 50 + 10);
        setPrevBid(prev);
        setFlash(true);
        setTimeout(() => setFlash(false), 600);
        return next;
      });
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const fmt = (n) => Number(n).toLocaleString('en-IN');

  return (
    <div className="bav-root">

      {/* ══ TOP NAVBAR ══ */}
      <header className="bav-navbar">
        <div className="bav-navbar-left">
          <LiveDot />
          <span className="bav-navbar-title">Live Auction</span>
          <span className="bav-navbar-sub">· {auction?.date ? new Date(auction.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span>
        </div>
        <div className="bav-navbar-center">
          <span className="bav-navbar-brand">BrotherHood</span>
        </div>
        <div className="bav-navbar-right">
          <span className="bav-navbar-time">{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          <div className="bav-navbar-user">
            <span className="bav-navbar-name">{buyer?.name}</span>
            <span className="bav-navbar-phone">{buyer?.phone}</span>
          </div>
          <div className="bav-navbar-code">#{roomCode}</div>
        </div>
      </header>

      {/* ══ SUMMARY STRIP ══ */}
      <section className="bav-summary">
        <div className="bav-summary-logo">
          <div className="bav-logo-box">
            <span className="bav-logo-text">BHA</span>
            <span className="bav-logo-sub">Brotherhood Auctions</span>
          </div>
        </div>

        <div className="bav-summary-stats">
          <div className="bav-stats-row bav-stats-row--top">
            <StatCard label="Total Lots"      value={fmt(meta.totalLots)}      accent />
            <StatCard label="Remaining Lots"  value={fmt(meta.remainingLots)}  accent />
            <StatCard label="Withdrawn Lots"  value={fmt(meta.withdrawnLots)}  accent />
            <StatCard label="Total Auction Qty." value={`${fmt(meta.totalQty)} kg`} accent />
          </div>
          <div className="bav-stats-row bav-stats-row--bot">
            <StatCard label="Trade Fair Min"  value={`₹ ${fmt(meta.minPrice)}`} />
            <StatCard label="Trade Fair Max"  value={`₹ ${fmt(meta.maxPrice)}`} />
            <div className="bav-stat bav-stat--avg">
              <span className="bav-stat-label">Trade Fair Avg</span>
              <span className="bav-stat-avg-val">₹ {fmt(meta.avgPrice)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ══ MAIN BODY ══ */}
      <main className="bav-main">

        {/* LEFT — Lot details */}
        <div className="bav-left">
          <div className="bav-lot-header">
            <span className="bav-lot-badge">Lot No. {lot.lotNumber}</span>
            <span className="bav-lot-company">({lot.company})</span>
            <span className="bav-lot-disclaimer">Lot data is for reference purpose only</span>
          </div>

          {/* Grade table */}
          <div className="bav-table-wrap">
            <table className="bav-table">
              <thead>
                <tr>
                  <th>Grade</th>
                  <th>Clean %</th>
                  <th>Sick %</th>
                  <th>Split %</th>
                  <th>Total %</th>
                </tr>
              </thead>
              <tbody>
                {lot.grades.map((g, i) => (
                  <tr key={i} className={g.isTotal ? 'bav-tr-total' : ''}>
                    <td className="bav-td-grade">{g.grade}</td>
                    <td>{g.clean}</td>
                    <td>{g.sick}</td>
                    <td>{g.split}</td>
                    <td>{g.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Quality table */}
          <div className="bav-table-wrap">
            <table className="bav-table">
              <thead>
                <tr>
                  <th>Green %</th>
                  <th>Average %</th>
                  <th>Fruit %</th>
                  <th>Below Average %</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{lot.quality.green}</td>
                  <td>{lot.quality.average}</td>
                  <td>{lot.quality.fruit}</td>
                  <td>{lot.quality.belowAverage}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Weight table */}
          <div className="bav-table-wrap">
            <table className="bav-table">
              <thead>
                <tr>
                  <th>Liter Weight (gms)</th>
                  <th>Moisture (%)</th>
                  <th>No. of Bags</th>
                  <th>Net Weight (kgs)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{lot.weight.literWeight}</td>
                  <td>{lot.weight.moisture}</td>
                  <td>{lot.weight.bags}</td>
                  <td className="bav-td-netweight">{lot.weight.netWeight}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT — Image + Current Bid */}
        <div className="bav-right">

          {/* Lot image */}
          <div className="bav-image-card">
            <span className="bav-image-label">Lot Image</span>
            {lot.image
              ? <img src={lot.image} alt="lot" className="bav-lot-img" />
              : <div className="bav-image-placeholder">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                  <span>No image available</span>
                </div>
            }
            <span className="bav-image-note">Image is for reference purpose only</span>
          </div>

          {/* Current Bid */}
          <div className={`bav-bid-card ${flash ? 'bav-bid-flash' : ''}`}>
            <span className="bav-bid-label">Current Bid</span>
            <div className="bav-bid-value">₹ {fmt(currentBid)}</div>
            <div className="bav-bid-prev">
              Start: ₹ {fmt(MOCK_LOT.currentBid)}
              {prevBid && <span className="bav-bid-delta">▲ {fmt(currentBid - MOCK_LOT.currentBid)}</span>}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default BuyerAuctionView;
