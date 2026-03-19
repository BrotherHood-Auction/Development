import React, { useState } from 'react';
import { CheckCircle, Calendar, Clock, Layers, Weight } from 'lucide-react';
import { addRequest } from '../../store/requestsStore';
import '../../styles/admin/RequestForm.css';

const RequestForm = ({ type, userName }) => {
  const isAuction = type === 'auction';
  const [form, setForm] = useState({ date: '', time: '', totalLots: '', totalKgs: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.date) e.date = 'Date is required';
    if (!form.time) e.time = 'Time is required';
    if (!form.totalLots || isNaN(form.totalLots) || Number(form.totalLots) <= 0)
      e.totalLots = 'Enter a valid number of lots';
    if (!form.totalKgs || isNaN(form.totalKgs) || Number(form.totalKgs) <= 0)
      e.totalKgs = 'Enter valid total kgs';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    addRequest({ ...form, type: isAuction ? 'Request Slot' : 'Live Auction', userName: userName || 'Admin User' });
    setSubmitted(true);
    setForm({ date: '', time: '', totalLots: '', totalKgs: '' });
    setErrors({});
    setTimeout(() => setSubmitted(false), 3500);
  };

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
  };

  const previewDate = form.date
    ? new Date(form.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    : 'Date';

  return (
    <div className="request-form-wrapper">
      <div className="request-form-card">
        <div className="request-form-header">
          <div className={`request-form-icon ${isAuction ? 'auction' : 'new'}`}>
            {isAuction ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14.5 2.5l7 7-10 10-7-7 10-10z"/><path d="M2 22l4-4"/><path d="M15.5 9.5l-7 7"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
            )}
          </div>
          <div>
            <h2 className="request-form-title">{isAuction ? 'Request Slot' : 'Live Auction'}</h2>
            <p className="request-form-subtitle">
              {isAuction ? 'Submit a slot request for superadmin approval' : 'Approved auctions will appear here as Live'}
            </p>
          </div>
        </div>

        {submitted && (
          <div className="request-success">
            <CheckCircle size={18} />
            <span>Request submitted! Status: <strong>Pending Approval</strong></span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="request-form">
          <div className="form-row">
            <div className="form-group">
              <label><Calendar size={14} /> Auction Date</label>
              <input type="date" value={form.date}
                onChange={e => handleChange('date', e.target.value)}
                className={errors.date ? 'error' : ''} />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>
            <div className="form-group">
              <label><Clock size={14} /> Time</label>
              <input type="time" value={form.time}
                onChange={e => handleChange('time', e.target.value)}
                className={errors.time ? 'error' : ''} />
              {errors.time && <span className="form-error">{errors.time}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><Layers size={14} /> Total Lots</label>
              <input type="number" min="1" placeholder="e.g. 10" value={form.totalLots}
                onChange={e => handleChange('totalLots', e.target.value)}
                className={errors.totalLots ? 'error' : ''} />
              {errors.totalLots && <span className="form-error">{errors.totalLots}</span>}
            </div>
            <div className="form-group">
              <label><Weight size={14} /> Total Kgs</label>
              <input type="number" min="1" placeholder="e.g. 500" value={form.totalKgs}
                onChange={e => handleChange('totalKgs', e.target.value)}
                className={errors.totalKgs ? 'error' : ''} />
              {errors.totalKgs && <span className="form-error">{errors.totalKgs}</span>}
            </div>
          </div>

          <div className="form-hint">
            Request will appear as: <em>{previewDate} from {userName || 'Admin User'}</em>
          </div>

          <button type="submit" className={`request-submit-btn ${isAuction ? 'auction' : 'new'}`}>
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default RequestForm;
