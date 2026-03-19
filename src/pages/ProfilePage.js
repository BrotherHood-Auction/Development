import React, { useState } from 'react';
import { User, Mail, Phone, Building, Camera, Save, Lock, Bell, Shield } from 'lucide-react';
import '../styles/superadmin/ProfilePage.css';

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: 'Brothers',
    email: 'brothers@brotherhood.com',
    phone: '+91 98765 43210',
    company: 'BrotherHood Auctions',
    role: 'Super Admin',
    bio: 'Managing auction operations and client approvals.',
  });

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="prof-page">

      {/* Header */}
      <div className="prof-page-header">
        <div className="prof-page-header-left">
          <div className="prof-page-icon"><User size={18} /></div>
          <div>
            <h1 className="prof-page-title">My Profile</h1>
            <p className="prof-page-sub">Manage your account settings</p>
          </div>
        </div>
      </div>

      <div className="prof-layout">

        {/* Left — Avatar card */}
        <div className="prof-avatar-card">
          <div className="prof-avatar-wrap">
            <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="avatar" className="prof-avatar-img" />
            <button className="prof-avatar-edit"><Camera size={14} /></button>
          </div>
          <p className="prof-avatar-name">{profile.name}</p>
          <span className="prof-avatar-role">{profile.role}</span>
          <div className="prof-avatar-divider" />
          <div className="prof-avatar-meta">
            <div className="prof-avatar-meta-item"><Mail size={13} />{profile.email}</div>
            <div className="prof-avatar-meta-item"><Phone size={13} />{profile.phone}</div>
            <div className="prof-avatar-meta-item"><Building size={13} />{profile.company}</div>
          </div>
        </div>

        {/* Right — Forms */}
        <div className="prof-forms">

          {/* Personal Info */}
          <div className="prof-card">
            <div className="prof-card-header">
              <User size={15} className="prof-card-header-icon" />
              <span>Personal Information</span>
            </div>
            {saved && (
              <div className="prof-success"><Save size={14} /> Profile updated successfully!</div>
            )}
            <form onSubmit={handleSave} className="prof-form">
              <div className="prof-form-row">
                <div className="prof-form-group">
                  <label>Full Name</label>
                  <div className="prof-input-wrap">
                    <User size={14} className="prof-input-icon" />
                    <input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Full name" />
                  </div>
                </div>
                <div className="prof-form-group">
                  <label>Email Address</label>
                  <div className="prof-input-wrap">
                    <Mail size={14} className="prof-input-icon" />
                    <input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} placeholder="Email" />
                  </div>
                </div>
              </div>
              <div className="prof-form-row">
                <div className="prof-form-group">
                  <label>Phone Number</label>
                  <div className="prof-input-wrap">
                    <Phone size={14} className="prof-input-icon" />
                    <input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="Phone" />
                  </div>
                </div>
                <div className="prof-form-group">
                  <label>Company</label>
                  <div className="prof-input-wrap">
                    <Building size={14} className="prof-input-icon" />
                    <input value={profile.company} onChange={e => setProfile({ ...profile, company: e.target.value })} placeholder="Company" />
                  </div>
                </div>
              </div>
              <div className="prof-form-group">
                <label>Bio</label>
                <textarea value={profile.bio} onChange={e => setProfile({ ...profile, bio: e.target.value })} rows={3} placeholder="Short bio..." />
              </div>
              <div className="prof-form-footer">
                <button type="submit" className="prof-btn-save"><Save size={14} /> Save Changes</button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="prof-card">
            <div className="prof-card-header">
              <Lock size={15} className="prof-card-header-icon" />
              <span>Change Password</span>
            </div>
            <form className="prof-form" onSubmit={e => e.preventDefault()}>
              <div className="prof-form-row">
                <div className="prof-form-group">
                  <label>Current Password</label>
                  <div className="prof-input-wrap">
                    <Lock size={14} className="prof-input-icon" />
                    <input type="password" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} placeholder="••••••••" />
                  </div>
                </div>
                <div className="prof-form-group">
                  <label>New Password</label>
                  <div className="prof-input-wrap">
                    <Lock size={14} className="prof-input-icon" />
                    <input type="password" value={passwords.newPass} onChange={e => setPasswords({ ...passwords, newPass: e.target.value })} placeholder="••••••••" />
                  </div>
                </div>
              </div>
              <div className="prof-form-group" style={{ maxWidth: '50%' }}>
                <label>Confirm New Password</label>
                <div className="prof-input-wrap">
                  <Shield size={14} className="prof-input-icon" />
                  <input type="password" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} placeholder="••••••••" />
                </div>
              </div>
              <div className="prof-form-footer">
                <button type="submit" className="prof-btn-save"><Lock size={14} /> Update Password</button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
