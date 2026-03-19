import React, { useState, useEffect } from 'react';
import { Lock, Calendar, Clock, Layers, Weight, User, CheckCircle, Plus, X, Trash2 } from 'lucide-react';
import { getRequests, getRoomCode } from '../../store/requestsStore';
import '../../styles/admin/LivePage.css';

/* ── Countdown hook ── */
const useCountdown = (targetDate, targetTime) => {
  const [timeLeft, setTimeLeft] = useState({});
  useEffect(() => {
    const calc = () => {
      const target = new Date(`${targetDate}T${targetTime || '00:00'}`);
      const diff = target - new Date();
      if (diff <= 0) return setTimeLeft({ started: true });
      setTimeLeft({
        started: false,
        days:    Math.floor(diff / 86400000),
        hours:   Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [targetDate, targetTime]);
  return timeLeft;
};

const CountdownUnit = ({ value, label }) => (
  <div className="lp-cd-unit">
    <span className="lp-cd-val">{String(value).padStart(2, '0')}</span>
    <span className="lp-cd-lbl">{label}</span>
  </div>
);

/* ── Slot Modal ── */
const SlotModal = ({ totalLots, existingCount, onAdd, onClose }) => {
  const lotNumber = existingCount + 1;
  const [form, setForm] = useState({ name: '', lotKg: '', litreWeight: '', startBid: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.lotKg || isNaN(form.lotKg) || Number(form.lotKg) <= 0) e.lotKg = 'Required';
    if (!form.litreWeight || isNaN(form.litreWeight) || Number(form.litreWeight) <= 0) e.litreWeight = 'Required';
    if (!form.startBid || isNaN(form.startBid) || Number(form.startBid) <= 0) e.startBid = 'Required';
    return e;
  };

  const handleAdd = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onAdd({ lotNumber, name: form.name.trim(), lotKg: Number(form.lotKg), litreWeight: Number(form.litreWeight), startBid: Number(form.startBid) });
    onClose();
  };

  return (
    <div className="lp-modal-overlay" onClick={onClose}>
      <div className="lp-modal" onClick={e => e.stopPropagation()}>
        <div className="lp-modal-header">
          <h3>Add Lot Details</h3>
          <button className="lp-modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="lp-modal-body">
          <div className="lp-modal-field readonly">
            <label>Lot Number</label>
            <input type="number" value={lotNumber} readOnly />
            <span className="lp-field-hint">Auto-assigned, cannot be changed</span>
          </div>

          <div className="lp-modal-field">
            <label>Name</label>
            <input
              type="text"
              placeholder="Owner name / Company name"
              value={form.name}
              onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(er => ({ ...er, name: '' })); }}
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="lp-field-error">{errors.name}</span>}
          </div>

          <div className="lp-modal-row">
            <div className="lp-modal-field">
              <label>Lot Kg</label>
              <input type="number" min="0.1" step="0.1" placeholder="e.g. 50"
                value={form.lotKg} onChange={e => { setForm(f => ({ ...f, lotKg: e.target.value })); setErrors(er => ({ ...er, lotKg: '' })); }}
                className={errors.lotKg ? 'error' : ''} />
              {errors.lotKg && <span className="lp-field-error">{errors.lotKg}</span>}
            </div>
            <div className="lp-modal-field">
              <label>Litre Weight</label>
              <input type="number" min="0.1" step="0.01" placeholder="e.g. 0.92"
                value={form.litreWeight} onChange={e => { setForm(f => ({ ...f, litreWeight: e.target.value })); setErrors(er => ({ ...er, litreWeight: '' })); }}
                className={errors.litreWeight ? 'error' : ''} />
              {errors.litreWeight && <span className="lp-field-error">{errors.litreWeight}</span>}
            </div>
          </div>

          <div className="lp-modal-field">
            <label>Start Bid Price (₹)</label>
            <input type="number" min="1" placeholder="e.g. 5000"
              value={form.startBid} onChange={e => { setForm(f => ({ ...f, startBid: e.target.value })); setErrors(er => ({ ...er, startBid: '' })); }}
              className={errors.startBid ? 'error' : ''} />
            {errors.startBid && <span className="lp-field-error">{errors.startBid}</span>}
          </div>
        </div>

        <div className="lp-modal-footer">
          <button className="lp-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="lp-btn-add" onClick={handleAdd}><Plus size={15} /> Add Lot Details</button>
        </div>
      </div>
    </div>
  );
};

const PAGE_SIZE = 5;

/* ── Live Card ── */
const LiveCard = ({ r }) => {
  const countdown = useCountdown(r.date, r.time);
  const [slots, setSlots] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`slots_${r.id}`)) || []; } catch { return []; }
  });
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);
  const roomCode = getRoomCode(r.id);

  const saveSlots = (updated) => {
    setSlots(updated);
    localStorage.setItem(`slots_${r.id}`, JSON.stringify(updated));
  };

  const handleAddSlot = (slot) => {
    const updated = [...slots, slot];
    saveSlots(updated);
    // only move to next page when the current page just became full
    if (updated.length % PAGE_SIZE === 1 && updated.length > PAGE_SIZE) {
      setPage(Math.ceil(updated.length / PAGE_SIZE));
    }
  };
  const handleDeleteSlot = (lotNum) => {
    const updated = slots.filter(s => s.lotNumber !== lotNum);
    saveSlots(updated);
    // if deleting empties the current page, step back one page
    const maxPage = Math.max(1, Math.ceil(updated.length / PAGE_SIZE));
    setPage(p => Math.min(p, maxPage));
  };

  const totalPages = Math.max(1, Math.ceil(slots.length / PAGE_SIZE));
  const pageSlots  = slots.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const formatDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const canAddMore = slots.length < Number(r.totalLots);

  return (
    <div className={`lp-card ${countdown.started ? 'lp-card-started' : ''}`}>

      {/* Card header */}
      <div className="lp-card-header">
        <div className="lp-card-badge">
          <span className="lp-dot"></span>
          {countdown.started ? 'IN PROGRESS' : 'APPROVED'}
        </div>
        {canAddMore && (
          <button className="lp-add-slot-btn" onClick={() => setShowModal(true)}>
            <Plus size={14} /> Add Lot's
          </button>
        )}
        {!canAddMore && slots.length > 0 && (
          <span className="lp-slots-full">All {r.totalLots} slots filled</span>
        )}
      </div>

      <div className="lp-divider" />

      {/* Two-column body */}
      <div className="lp-body">

        {/* Left — details + countdown */}
        <div className="lp-left">
          <div className="lp-details">
            <div className="lp-detail">
              <div className="lp-detail-icon"><Calendar size={15} /></div>
              <div>
                <span className="lp-detail-label">Auction Date</span>
                <span className="lp-detail-val">{formatDate(r.date)}</span>
              </div>
            </div>
            <div className="lp-detail">
              <div className="lp-detail-icon"><Clock size={15} /></div>
              <div>
                <span className="lp-detail-label">Start Time</span>
                <span className="lp-detail-val">{r.time}</span>
              </div>
            </div>
            <div className="lp-detail">
              <div className="lp-detail-icon"><Layers size={15} /></div>
              <div>
                <span className="lp-detail-label">Total Lots</span>
                <span className="lp-detail-val">{r.totalLots} lots</span>
              </div>
            </div>
            <div className="lp-detail">
              <div className="lp-detail-icon"><Weight size={15} /></div>
              <div>
                <span className="lp-detail-label">Total Weight</span>
                <span className="lp-detail-val">{r.totalKgs} kg</span>
              </div>
            </div>
            <div className="lp-detail">
              <div className="lp-detail-icon"><User size={15} /></div>
              <div>
                <span className="lp-detail-label">Requested By</span>
                <span className="lp-detail-val">{r.userName || 'Admin User'}</span>
              </div>
            </div>
            <div className="lp-detail">
              <div className="lp-detail-icon"><CheckCircle size={15} /></div>
              <div>
                <span className="lp-detail-label">Status</span>
                <span className="lp-detail-val approved-text">Approved</span>
              </div>
            </div>
          </div>

          <div className="lp-divider" />

          {countdown.started ? (
            <>
              <div className="lp-started">
                <span className="lp-dot large"></span>
                Auction is currently in progress
              </div>
              {roomCode && (
                <div className="lp-join-box">
                  <span className="lp-join-label">Buyer Join Code</span>
                  <div className="lp-join-code">{roomCode}</div>
                  <span className="lp-join-hint">Buyers go to <strong>/buyer/join</strong> and enter this code</span>
                  <button
                    className="lp-copy-btn"
                    onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/buyer/join`); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                  >{copied ? '✓ Copied!' : 'Copy Portal Link'}</button>
                </div>
              )}
            </>
          ) : (
            <div className="lp-countdown-wrap">
              <span className="lp-cd-label">Starts in</span>
              <div className="lp-countdown">
                <CountdownUnit value={countdown.days}    label="Days" />
                <span className="lp-cd-sep">:</span>
                <CountdownUnit value={countdown.hours}   label="Hrs" />
                <span className="lp-cd-sep">:</span>
                <CountdownUnit value={countdown.minutes} label="Min" />
                <span className="lp-cd-sep">:</span>
                <CountdownUnit value={countdown.seconds} label="Sec" />
              </div>
            </div>
          )}
        </div>

        {/* Right — lot details table */}
        <div className="lp-right">
          <div className="lp-slots-header">
            <span className="lp-slots-title">Lot Details</span>
            <span className="lp-slots-count">{slots.length} / {r.totalLots} added</span>
          </div>

          {slots.length === 0 ? (
            <div className="lp-no-lots">
              No lots added yet. Click <strong>Add Lot's</strong> to begin.
            </div>
          ) : (
            <>
              <div className="lp-table-wrap">
                <table className="lp-table">
                  <thead>
                    <tr>
                      <th>Lot #</th>
                      <th>Name</th>
                      <th>Lot Kg</th>
                      <th>Litre Wt.</th>
                      <th>Start Bid</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageSlots.map((s) => (
                      <tr key={s.lotNumber}>
                        <td><span className="lp-lot-num">#{s.lotNumber}</span></td>
                        <td>{s.name}</td>
                        <td>{s.lotKg} kg</td>
                        <td>{s.litreWeight}</td>
                        <td><span className="lp-bid-val">₹{s.startBid.toLocaleString()}</span></td>
                        <td>
                          <button className="lp-del-btn" onClick={() => handleDeleteSlot(s.lotNumber)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="lp-pagination">
                  <button className="lp-pg-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      className={`lp-pg-btn ${page === n ? 'active' : ''}`}
                      onClick={() => setPage(n)}
                    >{n}</button>
                  ))}
                  <button className="lp-pg-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showModal && (
        <SlotModal
          totalLots={Number(r.totalLots)}
          existingCount={slots.length}
          onAdd={handleAddSlot}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

/* ── Main LivePage ── */
const LivePage = () => {
  const [approvedRequests, setApprovedRequests] = useState([]);

  useEffect(() => {
    const load = () => setApprovedRequests(getRequests().filter(r => r.status === 'approved'));
    load();
    window.addEventListener('requestsUpdated', load);
    return () => window.removeEventListener('requestsUpdated', load);
  }, []);

  if (approvedRequests.length === 0) {
    return (
      <div className="lp-wrapper">
        <div className="lp-empty">
          <div className="lp-empty-icon"><Lock size={38} strokeWidth={1.4} /></div>
          <h2 className="lp-empty-title">No Live Auctions Yet</h2>
          <p className="lp-empty-sub">This page activates once SuperAdmin approves your slot request.</p>
          <div className="lp-empty-hint">Go to <strong>Auction → Request Slot</strong> to submit a request</div>
        </div>
      </div>
    );
  }

  return (
    <div className="lp-wrapper">
      <div className="lp-header">
        <div className="lp-header-left">
          <span className="lp-dot large"></span>
          <div>
            <h2 className="lp-page-title">Live Auctions</h2>
            <p className="lp-page-sub">{approvedRequests.length} approved slot{approvedRequests.length > 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>
      <div className="lp-grid">
        {approvedRequests.map(r => <LiveCard key={r.id} r={r} />)}
      </div>
    </div>
  );
};

export default LivePage;
