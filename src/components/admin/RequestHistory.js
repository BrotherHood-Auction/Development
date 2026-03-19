import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Hourglass, FileText, Gavel } from 'lucide-react';
import { getRequests, getRoomCode } from '../../store/requestsStore';
import '../../styles/admin/RequestHistory.css';

const statusIcon = { pending: <Hourglass size={14} />, approved: <CheckCircle size={14} />, rejected: <XCircle size={14} /> };

const RequestHistory = () => {
  const [requests, setRequests] = useState(getRequests);

  useEffect(() => {
    const handler = () => setRequests(getRequests());
    window.addEventListener('requestsUpdated', handler);
    return () => window.removeEventListener('requestsUpdated', handler);
  }, []);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="history-wrapper">
      <div className="history-card">
        <div className="history-header">
          <h2 className="history-title">Request History</h2>
          <span className="history-count">{requests.length} total</span>
        </div>

        {requests.length === 0 ? (
          <div className="history-empty">
            <Clock size={40} strokeWidth={1.2} />
            <p>No requests submitted yet</p>
          </div>
        ) : (
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Lots</th>
                  <th>Kgs</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Join Code</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r, i) => (
                  <tr key={r.id}>
                    <td className="history-num">{i + 1}</td>
                    <td>
                      <div className="history-type">
                        {r.type === 'Auction Slot' ? <Gavel size={14} /> : <FileText size={14} />}
                        <span>{r.type}</span>
                      </div>
                    </td>
                    <td>{r.date}</td>
                    <td>{r.time}</td>
                    <td>{r.totalLots}</td>
                    <td>{r.totalKgs} kg</td>
                    <td className="history-submitted">{formatDate(r.submittedAt)}</td>
                    <td>
                      <span className={`status-badge status-${r.status}`}>
                        {statusIcon[r.status]} {r.status}
                      </span>
                    </td>
                    <td>
                      {r.status === 'approved' && getRoomCode(r.id)
                        ? <span className="rh-room-code">{getRoomCode(r.id)}</span>
                        : <span style={{ color: '#94a3b8' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestHistory;
