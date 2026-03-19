import React, { useState, useEffect, useRef } from 'react';
import { X, MoreHorizontal, Calendar, Clock, Package, Weight, CheckCircle2, XCircle, Edit3, Ban, Inbox, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { FaGavel } from 'react-icons/fa6';
import { PiSealCheckFill, PiSealWarningFill, PiHourglassHighFill } from 'react-icons/pi';
import { getRequests, updateRequestStatus, updateRequestSlot, getRoomCode } from '../store/requestsStore';
import '../styles/superadmin/ApprovalPage.css';

/* ── Action Dropdown ── */
const ActionMenu = ({ request, onEdit }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const hasActions =
    request.status === 'pending' ||
    request.status === 'approved' ||
    (request.status === 'pending' || request.status === 'approved');

  if (!hasActions) return <span className="ap-no-action">—</span>;

  return (
    <div className="ap-action-menu" ref={ref}>
      <button className="ap-action-trigger" onClick={() => setOpen(o => !o)}>
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div className="ap-dropdown">
          {request.status === 'pending' && (
            <>
              <button className="ap-drop-item approve" onClick={() => { updateRequestStatus(request.id, 'approved'); setOpen(false); }}>
                <CheckCircle2 size={14} /> Approve
              </button>
              <button className="ap-drop-item reject" onClick={() => { updateRequestStatus(request.id, 'rejected'); setOpen(false); }}>
                <XCircle size={14} /> Reject
              </button>
            </>
          )}
          {(request.status === 'pending' || request.status === 'approved') && (
            <button className="ap-drop-item edit" onClick={() => { onEdit(request); setOpen(false); }}>
              <Edit3 size={14} /> Edit Timing
            </button>
          )}
          {request.status === 'approved' && (
            <>
              <div className="ap-drop-divider" />
              <button className="ap-drop-item cancel" onClick={() => { updateRequestStatus(request.id, 'cancelled'); setOpen(false); }}>
                <Ban size={14} /> Cancel Slot
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* ── Edit Slot Modal ── */
const EditSlotModal = ({ request, onClose }) => {
  const [date, setDate] = useState(request.date || '');
  const [time, setTime] = useState(request.time || '');
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const e = {};
    if (!date) e.date = 'Date is required';
    if (!time) e.time = 'Time is required';
    if (Object.keys(e).length) { setErrors(e); return; }
    updateRequestSlot(request.id, date, time);
    onClose();
  };

  return (
    <div className="ap-modal-overlay" onClick={onClose}>
      <div className="ap-modal" onClick={e => e.stopPropagation()}>
        <div className="ap-modal-header">
          <div className="ap-modal-header-left">
            <div className="ap-modal-icon"><Edit3 size={16} /></div>
            <div>
              <h3>Edit Slot Timing</h3>
              <p>{request.title || request.type}</p>
            </div>
          </div>
          <button className="ap-modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="ap-modal-body">
          <div className="ap-modal-fields">
            <div className="ap-modal-field">
              <label>Auction Date</label>
              <div className={`ap-input-wrap ${errors.date ? 'error' : ''}`}>
                <Calendar size={15} className="ap-input-icon" />
                <input type="date" value={date} onChange={e => { setDate(e.target.value); setErrors(er => ({ ...er, date: '' })); }} />
              </div>
              {errors.date && <span className="ap-field-error">{errors.date}</span>}
            </div>
            <div className="ap-modal-field">
              <label>Start Time</label>
              <div className={`ap-input-wrap ${errors.time ? 'error' : ''}`}>
                <Clock size={15} className="ap-input-icon" />
                <input type="time" value={time} onChange={e => { setTime(e.target.value); setErrors(er => ({ ...er, time: '' })); }} />
              </div>
              {errors.time && <span className="ap-field-error">{errors.time}</span>}
            </div>
          </div>
        </div>
        <div className="ap-modal-footer">
          <button className="ap-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="ap-btn-save" onClick={handleSave}>
            <CheckCircle2 size={15} /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const map = {
    pending:   { icon: <PiHourglassHighFill size={11} />, label: 'Pending' },
    approved:  { icon: <PiSealCheckFill size={11} />,    label: 'Approved' },
    rejected:  { icon: <PiSealWarningFill size={11} />,  label: 'Rejected' },
    cancelled: { icon: <Ban size={11} />,                label: 'Cancelled' },
  };
  const { icon, label } = map[status] || {};
  return <span className={`ap-badge ap-badge--${status}`}>{icon}{label}</span>;
};

/* ── Main Page ── */
const ApprovalPage = () => {
  const [requests, setRequests] = useState(getRequests);
  const [filter, setFilter] = useState('all');
  const [editingRequest, setEditingRequest] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 7;

  useEffect(() => {
    const handler = () => setRequests(getRequests());
    window.addEventListener('requestsUpdated', handler);
    return () => window.removeEventListener('requestsUpdated', handler);
  }, []);

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const counts = {
    all:      requests.length,
    pending:  requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  // Reset to page 1 when filter changes
  const handleFilter = (f) => { setFilter(f); setPage(1); };

  const FILTERS = [
    { key: 'all',      label: 'All Requests' },
    { key: 'pending',  label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  return (
    <div className="ap-page">

      {/* ── Page Header ── */}
      <div className="ap-page-header">
        <div className="ap-page-header-left">
          <div className="ap-page-icon"><FaGavel size={18} /></div>
          <div>
            <h1 className="ap-page-title">Auction Approvals</h1>
            <p className="ap-page-sub">Review and manage auction slot requests</p>
          </div>
        </div>
        <div className="ap-kpi-row">
          {[
            { key: 'all',      label: 'Total',    val: counts.all },
            { key: 'pending',  label: 'Pending',  val: counts.pending },
            { key: 'approved', label: 'Approved', val: counts.approved },
            { key: 'rejected', label: 'Rejected', val: counts.rejected },
          ].map(k => (
            <div key={k.key} className={`ap-kpi ap-kpi--${k.key}`}>
              <span className="ap-kpi-val">{k.val}</span>
              <span className="ap-kpi-lbl">{k.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className="ap-card">

        {/* Toolbar */}
        <div className="ap-toolbar">
          <div className="ap-tabs">
            {FILTERS.map(f => (
              <button
                key={f.key}
                className={`ap-tab ${filter === f.key ? 'active' : ''} ap-tab--${f.key}`}
                onClick={() => handleFilter(f.key)}
              >
                {f.label}
                <span className="ap-tab-count">{counts[f.key]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="ap-empty">
            <div className="ap-empty-icon"><Inbox size={32} /></div>
            <p className="ap-empty-title">No {filter === 'all' ? '' : filter} requests</p>
            <p className="ap-empty-sub">When requests come in, they'll appear here.</p>
          </div>
        ) : (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Auction</th>
                  <th>Schedule</th>
                  <th>Inventory</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Join Code</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(r => (
                  <tr key={r.id} className={`ap-row ap-row--${r.status}`}>
                    <td>
                      <div className="ap-auction-cell">
                        <div className={`ap-row-dot ap-row-dot--${r.status}`} />
                        <div>
                          <div className="ap-auction-name">{r.title || r.type}</div>
                          <div className="ap-auction-type">{r.type}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="ap-meta-cell">
                        <span className="ap-meta-item"><Calendar size={12} />{r.date}</span>
                        <span className="ap-meta-item"><Clock size={12} />{r.time}</span>
                      </div>
                    </td>
                    <td>
                      <div className="ap-meta-cell">
                        <span className="ap-meta-item"><Package size={12} />{r.totalLots} lots</span>
                        <span className="ap-meta-item"><Weight size={12} />{r.totalKgs} kg</span>
                      </div>
                    </td>
                    <td>
                      <span className="ap-submitted">{formatDate(r.submittedAt)}</span>
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.status === 'approved' && getRoomCode(r.id)
                        ? <span className="ap-room-code">{getRoomCode(r.id)}</span>
                        : <span className="ap-no-action">—</span>}
                    </td>
                    <td><ActionMenu request={r} onEdit={setEditingRequest} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer / Pagination */}
        <div className="ap-card-footer">
          <span className="ap-footer-info">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} requests
          </span>
          {totalPages > 1 && (
            <div className="ap-pagination">
              <button className="ap-pg-btn" onClick={() => setPage(1)} disabled={safePage === 1}>
                <ChevronsLeft size={14} />
              </button>
              <button className="ap-pg-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1}>
                <ChevronLeft size={14} />
              </button>
              <div className="ap-pg-pages">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(n => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                  .reduce((acc, n, idx, arr) => {
                    if (idx > 0 && n - arr[idx - 1] > 1) acc.push('...');
                    acc.push(n);
                    return acc;
                  }, [])
                  .map((n, i) =>
                    n === '...' ? (
                      <span key={`ellipsis-${i}`} className="ap-pg-ellipsis">…</span>
                    ) : (
                      <button
                        key={n}
                        className={`ap-pg-num ${safePage === n ? 'active' : ''}`}
                        onClick={() => setPage(n)}
                      >{n}</button>
                    )
                  )
                }
              </div>
              <button className="ap-pg-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>
                <ChevronRight size={14} />
              </button>
              <button className="ap-pg-btn" onClick={() => setPage(totalPages)} disabled={safePage === totalPages}>
                <ChevronsRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {editingRequest && (
        <EditSlotModal request={editingRequest} onClose={() => setEditingRequest(null)} />
      )}
    </div>
  );
};

export default ApprovalPage;
