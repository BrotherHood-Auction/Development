import React, { useState, useEffect, useCallback } from 'react';
import { Plus, X, Search, Edit2, Trash2, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { getRequests } from '../../../store/requestsStore';
import { getBuyers, addBuyer, updateBuyer, removeBuyer, loadFromPreviousAuction } from '../../../store/buyersStore';
import '../../../styles/admin/secondary/BuyerManagement.css';

const EMPTY_FORM = { name: '', mobile: '', licenceNumber: '', rcNumber: '', cstNumber: '', vatNumber: '', email: '', address: '', state: '', district: '', pincode: '', remarks: '' };
const PAGE_SIZE = 10;

/* ── Reusable field ── */
const Field = ({ label, k, placeholder = '', numeric = false, form, errors, onChange }) => (
  <div className="bm-field">
    <label>{label}</label>
    <input
      type="text"
      inputMode={numeric ? 'numeric' : 'text'}
      autoComplete="off"
      value={form[k] || ''}
      placeholder={placeholder}
      onChange={e => onChange(k, numeric ? e.target.value.replace(/\D/g, '') : e.target.value)}
      className={errors[k] ? 'error' : ''}
    />
    {errors[k] && <span className="bm-field-error">{errors[k]}</span>}
  </div>
);

/* ── Buyer Form Modal ── */
const BuyerModal = ({ buyer, onSave, onClose }) => {
  const [form, setForm] = useState(buyer ? { ...buyer } : { ...EMPTY_FORM });
  const [errors, setErrors] = useState({});

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.mobile.trim()) e.mobile = 'Required';
    else if (!/^\d{10}$/.test(form.mobile)) e.mobile = 'Enter valid 10-digit number';
    return e;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
  };

  return (
    <div className="bm-overlay" onClick={onClose}>
      <div className="bm-modal" onClick={e => e.stopPropagation()}>
        <div className="bm-modal-header">
          <h3>{buyer ? 'Edit Buyer' : 'Add New Buyer'}</h3>
          <button className="bm-close-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="bm-modal-body">
          <div className="bm-form-grid">
            <Field label="Name *" k="name" placeholder="Company / Person name" form={form} errors={errors} onChange={set} />
            <Field label="Mobile Number *" k="mobile" placeholder="10-digit number" numeric form={form} errors={errors} onChange={set} />
            <Field label="Licence Number" k="licenceNumber" form={form} errors={errors} onChange={set} />
            <Field label="RC Number" k="rcNumber" form={form} errors={errors} onChange={set} />
            <Field label="CST Number" k="cstNumber" form={form} errors={errors} onChange={set} />
            <Field label="VAT Number" k="vatNumber" form={form} errors={errors} onChange={set} />
            <Field label="Email ID" k="email" form={form} errors={errors} onChange={set} />
            <Field label="State" k="state" form={form} errors={errors} onChange={set} />
            <Field label="District" k="district" form={form} errors={errors} onChange={set} />
            <Field label="Pincode" k="pincode" numeric form={form} errors={errors} onChange={set} />
            <Field label="Address" k="address" form={form} errors={errors} onChange={set} />
            <Field label="Remarks" k="remarks" form={form} errors={errors} onChange={set} />
          </div>
        </div>
        <div className="bm-modal-footer">
          <button className="bm-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="bm-btn-save" onClick={handleSave}>
            <Plus size={15} /> {buyer ? 'Save Changes' : 'Add Buyer'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Load Previous Modal ── */
const LoadPreviousModal = ({ currentAuctionId, auctions, onLoad, onClose }) => {
  const [selected, setSelected] = useState('');
  const [toast, setToast] = useState('');

  const handleLoad = () => {
    if (!selected) return;
    const count = loadFromPreviousAuction(currentAuctionId, selected);
    if (count === 0) setToast('All buyers from that auction are already added.');
    else { onLoad(); onClose(); }
  };

  return (
    <div className="bm-overlay" onClick={onClose}>
      <div className="bm-modal bm-modal--sm" onClick={e => e.stopPropagation()}>
        <div className="bm-modal-header">
          <h3>Load from Previous Auction</h3>
          <button className="bm-close-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="bm-modal-body">
          <p className="bm-load-hint">Select a previous auction to copy its buyer list into this auction.</p>
          <select className="bm-select" value={selected} onChange={e => { setSelected(e.target.value); setToast(''); }}>
            <option value="">— Select auction —</option>
            {auctions.map(a => (
              <option key={a.id} value={a.id}>{a.title} ({getBuyers(a.id).length} buyers)</option>
            ))}
          </select>
          {toast && <p className="bm-load-toast">{toast}</p>}
        </div>
        <div className="bm-modal-footer">
          <button className="bm-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="bm-btn-save" onClick={handleLoad} disabled={!selected}>Load Buyers</button>
        </div>
      </div>
    </div>
  );
};

/* ── Main Component ── */
const BuyerManagement = ({ auctionId, auctionTitle, auctionDate, isLive }) => {
  const [buyers, setBuyers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'load'
  const [editTarget, setEditTarget] = useState(null);
  const [toast, setToast] = useState('');
  const [allAuctions, setAllAuctions] = useState([]);

  const reload = useCallback(() => setBuyers(getBuyers(auctionId)), [auctionId]);

  useEffect(() => {
    reload();
    const handler = () => reload();
    window.addEventListener('buyersUpdated', handler);
    return () => window.removeEventListener('buyersUpdated', handler);
  }, [reload]);

  useEffect(() => {
    setAllAuctions(getRequests().filter(r => String(r.id) !== String(auctionId)));
  }, [auctionId]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const filtered = buyers.filter(b =>
    b.name?.toLowerCase().includes(search.toLowerCase()) ||
    b.mobile?.includes(search) ||
    String(b.userCode)?.includes(search)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageBuyers = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleAdd = (form) => {
    addBuyer(auctionId, form);
    setModal(null);
    showToast('Buyer added successfully.');
  };

  const handleEdit = (form) => {
    updateBuyer(auctionId, editTarget.id, form);
    setModal(null);
    setEditTarget(null);
    showToast('Buyer updated.');
  };

  const handleRemove = (id, name) => {
    if (!window.confirm(`Remove "${name}" from this auction?`)) return;
    removeBuyer(auctionId, id);
    showToast('Buyer removed.');
  };

  const openEdit = (b) => { setEditTarget(b); setModal('edit'); };

  return (
    <div className="bm-wrapper">
      {/* Page header */}
      <div className="bm-page-header">
        <div className="bm-page-header-left">
          <div className="bm-page-icon"><Users size={20} /></div>
          <div>
            <h2 className="bm-page-title">Buyer Management</h2>
            <p className="bm-page-sub">
              {auctionTitle} · {auctionDate}
              {isLive && <span className="bm-live-badge"><span className="bm-live-dot" />LIVE</span>}
            </p>
          </div>
        </div>
        <div className="bm-page-actions">
          <button className="bm-btn-secondary" onClick={() => setModal('load')}>
            Load Previous Auction
          </button>
          <button className="bm-btn-primary" onClick={() => setModal('add')}>
            <Plus size={15} /> Add Buyer
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="bm-card">
        <div className="bm-card-toolbar">
          <span className="bm-count">{filtered.length} buyer{filtered.length !== 1 ? 's' : ''}</span>
          <div className="bm-search">
            <Search size={14} className="bm-search-icon" />
            <input
              type="text"
              placeholder="Search by name, mobile, code..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
            {search && <button className="bm-search-clear" onClick={() => { setSearch(''); setPage(1); }}><X size={13} /></button>}
          </div>
        </div>

        <div className="bm-table-wrap">
          <table className="bm-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Licence No.</th>
                <th>RC No.</th>
                <th>CST No.</th>
                <th>VAT No.</th>
                <th>Email</th>
                <th>State</th>
                <th>District</th>
                <th>Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pageBuyers.length === 0 ? (
                <tr>
                  <td colSpan={12} className="bm-empty-row">
                    {search ? 'No buyers match your search.' : 'No buyers added yet. Click "Add Buyer" to begin.'}
                  </td>
                </tr>
              ) : pageBuyers.map(b => (
                <tr key={b.id}>
                  <td><span className="bm-code">{b.userCode}</span></td>
                  <td className="bm-name-cell">{b.name}</td>
                  <td>{b.mobile}</td>
                  <td>{b.licenceNumber || '—'}</td>
                  <td>{b.rcNumber || '—'}</td>
                  <td>{b.cstNumber || '—'}</td>
                  <td>{b.vatNumber || '—'}</td>
                  <td>{b.email || '—'}</td>
                  <td>{b.state || '—'}</td>
                  <td>{b.district || '—'}</td>
                  <td>{b.remarks || '—'}</td>
                  <td>
                    <div className="bm-actions">
                      <button className="bm-edit-btn" onClick={() => openEdit(b)}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button className="bm-remove-btn" onClick={() => handleRemove(b.id, b.name)}>
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bm-pagination">
            <button className="bm-pg-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button key={n} className={`bm-pg-btn ${page === n ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="bm-pg-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal === 'add' && <BuyerModal onSave={handleAdd} onClose={() => setModal(null)} />}
      {modal === 'edit' && editTarget && (
        <BuyerModal buyer={editTarget} onSave={handleEdit} onClose={() => { setModal(null); setEditTarget(null); }} />
      )}
      {modal === 'load' && (
        <LoadPreviousModal
          currentAuctionId={auctionId}
          auctions={allAuctions}
          onLoad={reload}
          onClose={() => setModal(null)}
        />
      )}

      {/* Toast */}
      {toast && <div className="bm-toast">{toast}</div>}
    </div>
  );
};

export default BuyerManagement;
