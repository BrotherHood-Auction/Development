import React, { useState, useEffect, useCallback } from 'react';
import { Moon, Sun, Bell, Settings, AlignLeft, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { getRequests } from '../../store/requestsStore';
import { getBuyers } from '../../store/buyersStore';
import { getAuctionState, saveAuctionState, placeBid, sellLot, withdrawLot, resetAuctionState } from '../../store/auctionStore';
import '../../styles/superadmin/SuperAdminPage.css';
import '../../styles/admin/primary/PrimaryAdminPage.css';

/* ── Bid Entry Row ── */
const BidRow = ({ buyers, onBid }) => {
  const [buyerCode, setBuyerCode] = useState('');
  const [amount, setAmount] = useState('');
  const [err, setErr] = useState('');

  const matched = buyers.find(b => String(b.userCode) === buyerCode.trim());

  const submit = () => {
    if (!matched) { setErr('Buyer code not found'); return; }
    if (!amount || isNaN(amount) || Number(amount) <= 0) { setErr('Enter valid bid amount'); return; }
    onBid({ buyerCode: matched.userCode, buyerName: matched.name, amount: Number(amount) });
    setAmount('');
    setErr('');
  };

  return (
    <div className="pa-bid-entry">
      <div className="pa-bid-entry-row">
        <div className="pa-bid-input-wrap">
          <input
            type="text" inputMode="numeric" autoComplete="off"
            placeholder="Buyer Code" value={buyerCode}
            onChange={e => { setBuyerCode(e.target.value.replace(/\D/g, '')); setErr(''); }}
            className="pa-bid-input pa-bid-input--code"
          />
          {matched && <span className="pa-bid-matched">{matched.name}</span>}
        </div>
        <input
          type="text" inputMode="numeric" autoComplete="off"
          placeholder="Bid ₹" value={amount}
          onChange={e => { setAmount(e.target.value.replace(/\D/g, '')); setErr(''); }}
          className="pa-bid-input pa-bid-input--amount"
          onKeyDown={e => e.key === 'Enter' && submit()}
        />
        <button className="pa-bid-submit-btn" onClick={submit}>Place Bid</button>
      </div>
      {err && <span className="pa-bid-err">{err}</span>}
    </div>
  );
};

/* ── Main ── */
const PrimaryAdminPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState('primary');
  const [auction, setAuction] = useState(null);
  const [approvedAuctions, setApprovedAuctions] = useState([]);
  const [slots, setSlots] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [state, setState] = useState(null);
  const [startingPrice, setStartingPrice] = useState('');
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => { document.body.classList.toggle('dark', darkMode); }, [darkMode]);

  useEffect(() => {
    const handler = (e) => setCurrentPage(e.detail);
    window.addEventListener('navigate', handler);
    return () => window.removeEventListener('navigate', handler);
  }, []);

  const loadAuction = useCallback((a) => {
    if (!a) return;
    const s = JSON.parse(localStorage.getItem(`slots_${a.id}`)) || [];
    const b = getBuyers(a.id);
    const st = getAuctionState(a.id, s);
    setSlots(s);
    setBuyers(b);
    setState(st);
    setStartingPrice(st.lots[st.currentLotIndex]?.startBid ? String(st.lots[st.currentLotIndex].startBid) : '');
  }, []);

  useEffect(() => {
    const load = () => {
      const reqs = getRequests();
      const approved = reqs.filter(r => r.status === 'approved');
      setApprovedAuctions(approved);
      setPendingCount(reqs.filter(r => r.status === 'pending').length);
      if (!auction && approved.length > 0) { setAuction(approved[0]); loadAuction(approved[0]); }
    };
    load();
    window.addEventListener('requestsUpdated', load);
    return () => window.removeEventListener('requestsUpdated', load);
  }, [auction, loadAuction]);

  const switchAuction = (id) => {
    const a = approvedAuctions.find(x => String(x.id) === id);
    setAuction(a);
    loadAuction(a);
  };

  if (!auction || !state || slots.length === 0) {
    return (
      <div className={`superadmin-container ${darkMode ? 'dark' : ''}`}>
        <AdminSidebar activePage={currentPage} />
        <div className="main-content">
          <div className="pa-empty">
            <p className="pa-empty-title">No auction lots available</p>
            <p className="pa-empty-sub">Add lots via Admin → Live page first.</p>
          </div>
        </div>
      </div>
    );
  }

  const idx = state.currentLotIndex;
  const lot = state.lots[idx];
  const totalLots = state.lots.length;
  const soldLots = state.lots.filter(l => l.status === 'sold');
  const withdrawnCount = state.lots.filter(l => l.status === 'withdrawn').length;
  const remainingLots = state.lots.filter(l => l.status === 'pending').length;
  const soldPrices = soldLots.map(l => l.soldPrice);
  const tradeFairMin = soldPrices.length ? Math.min(...soldPrices) : null;
  const tradeFairMax = soldPrices.length ? Math.max(...soldPrices) : null;
  const tradeFairAvg = soldPrices.length ? Math.round(soldPrices.reduce((a, b) => a + b, 0) / soldPrices.length) : null;

  // last sold lot info for top banner
  const lastSold = [...state.lots].reverse().find(l => l.status === 'sold');

  const updateState = (newState) => {
    setState(newState);
    saveAuctionState(auction.id, newState);
  };

  const handleBid = (bid) => {
    const newState = placeBid(auction.id, state, idx, bid);
    setState(newState);
  };

  const handleStartLot = () => {
    if (!startingPrice || isNaN(startingPrice) || Number(startingPrice) <= 0) return;
    const updated = { ...state, lots: state.lots.map((l, i) => i !== idx ? l : { ...l, status: 'active', startBid: Number(startingPrice) }) };
    updateState(updated);
  };

  const handleSell = () => {
    const bids = lot.bids;
    if (!bids.length) return;
    const top = bids.reduce((a, b) => b.amount > a.amount ? b : a);
    const newState = sellLot(auction.id, state, idx, top.amount, top.buyerName);
    setState(newState);
  };

  const handleWithdraw = () => {
    const newState = withdrawLot(auction.id, state, idx);
    setState(newState);
  };

  const goToLot = (newIdx) => {
    if (newIdx < 0 || newIdx >= totalLots) return;
    const newState = { ...state, currentLotIndex: newIdx };
    updateState(newState);
    setStartingPrice(state.lots[newIdx]?.startBid ? String(state.lots[newIdx].startBid) : '');
  };

  const handleReset = () => {
    if (!window.confirm('Reset entire auction? All bids and sold data will be cleared.')) return;
    const fresh = resetAuctionState(auction.id, slots);
    setState(fresh);
    setStartingPrice('');
  };

  const fmt = (n) => n != null ? `₹ ${Number(n).toLocaleString('en-IN')}` : '—';

  return (
    <div className={`superadmin-container ${darkMode ? 'dark' : ''}`}>
      <AdminSidebar activePage={currentPage} />
      <div className="main-content">

        {/* Header */}
        <div className="top-header">
          <div className="header-left">
            <button className="icon-btn"><AlignLeft size={18} /></button>
          </div>
          <div className="header-center">
            {approvedAuctions.length > 0 && (
              <select
                style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#0f172a', background: '#f8fafc', outline: 'none', cursor: 'pointer' }}
                value={auction?.id || ''}
                onChange={e => switchAuction(e.target.value)}
              >
                {approvedAuctions.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            )}
          </div>
          <div className="header-icons">
            <button className="icon-btn" title="Reset Auction" onClick={handleReset}><RotateCcw size={16} /></button>
            <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-btn notification-badge">
              <Bell size={18} />
              {pendingCount > 0 && <span className="badge">{pendingCount}</span>}
            </button>
            <button className="icon-btn"><Settings size={18} /></button>
            <div className="header-user">
              <img src="https://randomuser.me/api/portraits/men/45.jpg" alt="admin" className="header-avatar" />
              <div className="header-user-info">
                <span className="header-user-name">Admin User</span>
                <span className="header-user-role">Admin</span>
              </div>
            </div>
          </div>
        </div>

        {/* Previous lot sold banner */}
        {lastSold && (
          <div className="pa-sold-banner">
            Previous Lot: <strong>{lastSold.lotNumber} (ISPL)</strong> sold to{' '}
            <strong>{lastSold.soldTo}</strong> at: <strong>{fmt(lastSold.soldPrice)}</strong>
          </div>
        )}

        {/* Lot title */}
        <div className="pa-lot-title">Lot no. {lot.lotNumber} (ISPL)</div>

        {/* 3-column body */}
        <div className="pa-body">

          {/* LEFT — Lot Details */}
          <div className="pa-panel pa-panel--left">
            <div className="pa-panel-title">Lot Details</div>
            <table className="pa-details-table">
              <tbody>
                <tr><td>Quantity (kg)</td><td><strong>{lot.lotKg} kg</strong></td></tr>
                <tr><td>Liter-Weight</td><td><strong>{lot.litreWeight}</strong></td></tr>
                <tr><td>No. of Bags</td><td><strong>{lot.bags ?? '—'}</strong></td></tr>
                <tr><td>Reserve Price (₹)</td><td><strong>{lot.reservePrice ? fmt(lot.reservePrice) : '—'}</strong></td></tr>
                <tr>
                  <td>Starting Price (₹)</td>
                  <td>
                    <input
                      type="text" inputMode="numeric" autoComplete="off"
                      className="pa-start-input"
                      value={startingPrice}
                      onChange={e => setStartingPrice(e.target.value.replace(/\D/g, ''))}
                      placeholder="₹"
                      disabled={lot.status === 'sold' || lot.status === 'withdrawn'}
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="pa-lot-actions">
              {lot.status === 'pending' && (
                <button className="pa-btn pa-btn--start" onClick={handleStartLot} disabled={!startingPrice}>
                  Start Lot
                </button>
              )}
              {lot.status === 'active' && (
                <>
                  <button className="pa-btn pa-btn--sell" onClick={handleSell} disabled={!lot.bids.length}>
                    Sell Lot
                  </button>
                  <button className="pa-btn pa-btn--withdraw" onClick={handleWithdraw}>
                    Withdraw
                  </button>
                </>
              )}
              {lot.status === 'sold' && <span className="pa-lot-status pa-lot-status--sold">✓ Sold — {fmt(lot.soldPrice)}</span>}
              {lot.status === 'withdrawn' && <span className="pa-lot-status pa-lot-status--withdrawn">Withdrawn</span>}
            </div>
          </div>

          {/* CENTER — Activity Center */}
          <div className="pa-panel pa-panel--center">
            <div className="pa-panel-title">Activity Center</div>
            {lot.status === 'active' ? (
              <>
                <BidRow buyers={buyers} onBid={handleBid} />
                <div className="pa-activity-feed">
                  {lot.bids.length === 0
                    ? <p className="pa-no-activity">No bids yet for this lot.</p>
                    : [...lot.bids].reverse().map((b, i) => (
                      <div key={i} className="pa-activity-item">
                        <span className="pa-activity-code">[{b.buyerCode}]</span>
                        <span className="pa-activity-name">{b.buyerName}</span>
                        <span className="pa-activity-bid">{fmt(b.amount)}</span>
                        <span className="pa-activity-time">{b.time}</span>
                      </div>
                    ))
                  }
                </div>
              </>
            ) : (
              <p className="pa-no-activity">
                {lot.status === 'pending' ? 'Start the lot to begin accepting bids.' : `Lot ${lot.status}.`}
              </p>
            )}
          </div>

          {/* RIGHT — Bid Details */}
          <div className="pa-panel pa-panel--right">
            <div className="pa-panel-title">Bid Details</div>
            <table className="pa-bid-table">
              <thead>
                <tr><th>No.</th><th>Bid (₹)</th><th>Bidder Name</th><th>Time</th></tr>
              </thead>
              <tbody>
                {lot.bids.length === 0 ? (
                  <tr><td colSpan={4} className="pa-bid-empty">No Bidding History Available.</td></tr>
                ) : lot.bids.map((b, i) => (
                  <tr key={i} className={i === lot.bids.length - 1 ? 'pa-bid-row--top' : ''}>
                    <td>{i + 1}</td>
                    <td><strong>{b.amount.toLocaleString('en-IN')}</strong></td>
                    <td>{b.buyerName}</td>
                    <td>{b.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Navigation row */}
        <div className="pa-nav-row">
          <div className="pa-nav-left">
            <span className="pa-nav-stat">No. of Lots Withdrawn: <strong>{withdrawnCount}</strong></span>
          </div>
          <div className="pa-nav-right">
            <button className="pa-nav-btn pa-nav-btn--prev" onClick={() => goToLot(idx - 1)} disabled={idx === 0}>
              <ChevronLeft size={15} /> Previous Lot
            </button>
            <button className="pa-nav-btn pa-nav-btn--next" onClick={() => goToLot(idx + 1)} disabled={idx === totalLots - 1}>
              Next Lot <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Stats footer */}
        <div className="pa-stats-bar">
          <div className="pa-stat-item">
            <span className="pa-stat-label">No. of Lots Sold</span>
            <span className="pa-stat-val">{soldLots.length}</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Remaining Lots</span>
            <span className="pa-stat-val">{remainingLots}</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Trade Fair Min</span>
            <span className="pa-stat-val">{fmt(tradeFairMin)}</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Trade Fair Max</span>
            <span className="pa-stat-val">{fmt(tradeFairMax)}</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Trade Fair Avg</span>
            <span className="pa-stat-val">{fmt(tradeFairAvg)}</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Grower Avg</span>
            <span className="pa-stat-val">—</span>
          </div>
          <div className="pa-stat-item">
            <span className="pa-stat-label">Dealer Avg</span>
            <span className="pa-stat-val">{fmt(tradeFairAvg)}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PrimaryAdminPage;
