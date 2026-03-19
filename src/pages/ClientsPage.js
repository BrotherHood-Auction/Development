import React, { useState, useEffect } from 'react';
import { UserPlus, Mail, Phone, Building, X, Search, CheckCircle, Users, Trash2 } from 'lucide-react';
import { getClients, addClient, deleteClient, INDIA_CITIES } from '../store/clientsStore';
import '../styles/superadmin/ClientsPage.css';

const avatarColors = ['#5D87FF', '#13C296', '#FA5C7C', '#7C3AED', '#FFAB00'];

const ClientsPage = ({ view }) => {
  const [clients, setClients] = useState(getClients);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', city: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const handler = () => setClients(getClients());
    window.addEventListener('clientsUpdated', handler);
    return () => window.removeEventListener('clientsUpdated', handler);
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.city) e.city = 'City is required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const initials = form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const cityData = INDIA_CITIES.find(c => c.city === form.city);
    addClient({ ...form, status: 'Active', avatar: initials, city: form.city, coords: cityData?.coords || null });
    setClients(getClients());
    setForm({ name: '', email: '', phone: '', company: '', city: '' });
    setErrors({});
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleDelete = (id) => { deleteClient(id); setClients(getClients()); };

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase())
  );

  if (view === 'create-client') {
    return (
      <div className="cc-page">
        {/* Page Header */}
        <div className="cc-page-header">
          <div className="cc-page-header-left">
            <div className="cc-page-icon"><UserPlus size={18} /></div>
            <div>
              <h1 className="cc-page-title">Create Client</h1>
              <p className="cc-page-sub">Add a new client to your system</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="cc-card">
          <div className="cc-card-header">
            <span className="cc-card-title">Client Information</span>
            <span className="cc-card-hint">All fields are required</span>
          </div>

          {success && (
            <div className="cc-success">
              <CheckCircle size={15} />
              Client created successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="cc-form">
            <div className="cc-form-row">
              <div className="cc-form-group">
                <label>Full Name</label>
                <div className={`cc-input-wrap ${errors.name ? 'error' : ''}`}>
                  <UserPlus size={15} className="cc-input-icon" />
                  <input type="text" placeholder="e.g. Ravi Kumar" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                {errors.name && <span className="cc-error-msg">{errors.name}</span>}
              </div>
              <div className="cc-form-group">
                <label>Email Address</label>
                <div className={`cc-input-wrap ${errors.email ? 'error' : ''}`}>
                  <Mail size={15} className="cc-input-icon" />
                  <input type="email" placeholder="e.g. ravi@company.com" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                {errors.email && <span className="cc-error-msg">{errors.email}</span>}
              </div>
            </div>
            <div className="cc-form-row">
              <div className="cc-form-group">
                <label>Phone Number</label>
                <div className={`cc-input-wrap ${errors.phone ? 'error' : ''}`}>
                  <Phone size={15} className="cc-input-icon" />
                  <input type="text" placeholder="e.g. +91 98765 43210" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                {errors.phone && <span className="cc-error-msg">{errors.phone}</span>}
              </div>
              <div className="cc-form-group">
                <label>Company</label>
                <div className={`cc-input-wrap ${errors.company ? 'error' : ''}`}>
                  <Building size={15} className="cc-input-icon" />
                  <input type="text" placeholder="e.g. Acme Traders" value={form.company}
                    onChange={e => setForm({ ...form, company: e.target.value })} />
                </div>
                {errors.company && <span className="cc-error-msg">{errors.company}</span>}
              </div>
            </div>
            <div className="cc-form-row">
              <div className="cc-form-group">
                <label>City</label>
                <div className={`cc-input-wrap ${errors.city ? 'error' : ''}`}>
                  <select
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                    style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: form.city ? '#0f172a' : '#94a3b8', padding: '10px 12px' }}
                  >
                    <option value="">Select city…</option>
                    {INDIA_CITIES.map(c => (
                      <option key={c.city} value={c.city}>{c.city}, {c.state}</option>
                    ))}
                  </select>
                </div>
                {errors.city && <span className="cc-error-msg">{errors.city}</span>}
              </div>
            </div>
            <div className="cc-form-footer">
              <button type="button" className="cc-btn-reset"
                onClick={() => { setForm({ name: '', email: '', phone: '', company: '' }); setErrors({}); }}>
                Reset
              </button>
              <button type="submit" className="cc-btn-submit">
                <UserPlus size={15} /> Create Client
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="ac-page">

      {/* Page Header */}
      <div className="ac-page-header">
        <div className="ac-page-header-left">
          <div className="ac-page-icon"><Users size={18} /></div>
          <div>
            <h1 className="ac-page-title">All Clients</h1>
            <p className="ac-page-sub">Manage and view all registered clients</p>
          </div>
        </div>
        <div className="ac-kpi-row">
          <div className="ac-kpi">
            <span className="ac-kpi-val">{clients.length}</span>
            <span className="ac-kpi-lbl">Total</span>
          </div>
          <div className="ac-kpi">
            <span className="ac-kpi-val ac-kpi-val--active">{clients.filter(c => c.status === 'Active').length}</span>
            <span className="ac-kpi-lbl">Active</span>
          </div>
          <div className="ac-kpi">
            <span className="ac-kpi-val ac-kpi-val--inactive">{clients.filter(c => c.status !== 'Active').length}</span>
            <span className="ac-kpi-lbl">Inactive</span>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="ac-card">

        {/* Toolbar */}
        <div className="ac-toolbar">
          <span className="ac-toolbar-title">Client Directory</span>
          <div className="ac-search">
            <Search size={14} className="ac-search-icon" />
            <input
              type="text"
              placeholder="Search by name or company…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="ac-search-clear" onClick={() => setSearch('')}><X size={13} /></button>
            )}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="ac-empty">
            <div className="ac-empty-icon"><Users size={28} /></div>
            <p className="ac-empty-title">{search ? 'No clients match your search' : 'No clients yet'}</p>
            <p className="ac-empty-sub">{search ? 'Try a different keyword.' : 'Create your first client to get started.'}</p>
          </div>
        ) : (
          <div className="ac-table-wrap">
            <table className="ac-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((client, index) => (
                  <tr key={client.id}>
                    <td>
                      <div className="ac-client-cell">
                        <div className="ac-avatar" style={{ background: avatarColors[index % avatarColors.length] }}>
                          {client.avatar}
                        </div>
                        <span className="ac-client-name">{client.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="ac-company-cell">
                        <Building size={13} className="ac-cell-icon" />
                        {client.company}
                      </div>
                    </td>
                    <td>
                      <div className="ac-email-cell">
                        <Mail size={13} className="ac-cell-icon" />
                        {client.email}
                      </div>
                    </td>
                    <td>
                      <div className="ac-phone-cell">
                        <Phone size={13} className="ac-cell-icon" />
                        {client.phone}
                      </div>
                    </td>
                    <td>
                      <span className={`ac-badge ac-badge--${client.status.toLowerCase()}`}>
                        {client.status}
                      </span>
                    </td>
                    <td>
                      <button className="ac-delete-btn" onClick={() => handleDelete(client.id)} title="Delete client">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="ac-footer">
          Showing {filtered.length} of {clients.length} clients
        </div>
      </div>
    </div>
  );
};

export default ClientsPage;
