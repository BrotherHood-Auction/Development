import React, { useState } from 'react';
import { getAuctionByRoomCode } from '../store/requestsStore';
import BuyerAuctionView from './BuyerAuctionView';

const BUYERS_KEY = (code) => `buyers_${code}`;

const BuyerJoinPage = () => {
  const [step, setStep] = useState('code'); // 'code' | 'login' | 'joined'
  const [code, setCode] = useState('');
  const [auction, setAuction] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [buyer, setBuyer] = useState(null);
  const [error, setError] = useState('');

  const handleCodeSubmit = () => {
    const trimmed = code.trim();
    if (trimmed.length !== 4) { setError('Enter a valid 4-digit code'); return; }
    const found = getAuctionByRoomCode(trimmed);
    if (!found) { setError('Invalid code. Please check with your admin.'); return; }
    setAuction(found);
    setError('');
    setStep('login');
  };

  const handleLogin = () => {
    const name = form.name.trim();
    const phone = form.phone.trim();
    if (!name) { setError('Name is required'); return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { setError('Enter a valid 10-digit mobile number'); return; }

    const buyers = JSON.parse(localStorage.getItem(BUYERS_KEY(code))) || [];
    const existing = buyers.find(b => b.phone === phone);
    if (existing) {
      setBuyer(existing);
      setStep('joined');
      return;
    }
    const newBuyer = { id: Date.now(), name, phone, joinedAt: new Date().toISOString() };
    buyers.push(newBuyer);
    localStorage.setItem(BUYERS_KEY(code), JSON.stringify(buyers));
    setBuyer(newBuyer);
    setError('');
    setStep('joined');
  };

  if (step === 'joined' && buyer && auction) {
    return <BuyerAuctionView auction={auction} buyer={buyer} roomCode={code} />;
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🏷️ BrotherHood Auction</div>

        {step === 'code' && (
          <>
            <h2 style={styles.title}>Enter Join Code</h2>
            <p style={styles.sub}>Get the 4-digit code from your auction admin</p>
            <input
              style={styles.input}
              type="number"
              placeholder="e.g. 4821"
              maxLength={4}
              value={code}
              onChange={e => { setCode(e.target.value.slice(0, 4)); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleCodeSubmit()}
            />
            {error && <p style={styles.error}>{error}</p>}
            <button style={styles.btn} onClick={handleCodeSubmit}>Join Auction →</button>
          </>
        )}

        {step === 'login' && auction && (
          <>
            <div style={styles.auctionBadge}>✅ Auction Found</div>
            <h2 style={styles.title}>Enter Your Details</h2>
            <p style={styles.sub}>{new Date(auction.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })} · {auction.totalLots} lots</p>
            <input
              style={styles.input}
              type="text"
              placeholder="Your full name"
              value={form.name}
              onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setError(''); }}
            />
            <input
              style={styles.input}
              type="tel"
              placeholder="10-digit mobile number"
              maxLength={10}
              value={form.phone}
              onChange={e => { setForm(f => ({ ...f, phone: e.target.value.replace(/\D/, '').slice(0, 10) })); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            {error && <p style={styles.error}>{error}</p>}
            <button style={styles.btn} onClick={handleLogin}>Enter Auction →</button>
            <button style={styles.back} onClick={() => { setStep('code'); setError(''); }}>← Back</button>
          </>
        )}


      </div>
    </div>
  );
};

const styles = {
  page:        { minHeight: '100vh', background: 'linear-gradient(135deg, #ECF2FF 0%, #f0fdf4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  card:        { background: 'white', borderRadius: 20, padding: '36px 32px', width: '100%', maxWidth: 400, boxShadow: '0 8px 40px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  logo:        { fontSize: 15, fontWeight: 700, color: '#5D87FF', letterSpacing: 0.5 },
  title:       { fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0, textAlign: 'center' },
  sub:         { fontSize: 13, color: '#64748b', margin: 0, textAlign: 'center' },
  input:       { width: '100%', padding: '12px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 16, outline: 'none', boxSizing: 'border-box', textAlign: 'center' },
  btn:         { width: '100%', padding: '13px', background: '#5D87FF', color: 'white', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  back:        { background: 'none', border: 'none', color: '#94a3b8', fontSize: 13, cursor: 'pointer' },
  error:       { color: '#FA5C7C', fontSize: 13, margin: 0, textAlign: 'center' },
  auctionBadge:{ background: '#f0fdf4', color: '#16a34a', fontSize: 12, fontWeight: 700, padding: '4px 14px', borderRadius: 20, border: '1px solid #86efac' },
  infoBox:     { width: '100%', background: '#f8fafc', borderRadius: 12, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 },
  infoRow:     { display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#374151' },
  infoLabel:   { color: '#94a3b8', fontWeight: 500 },
};

export default BuyerJoinPage;
