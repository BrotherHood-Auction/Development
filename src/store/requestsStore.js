const STORAGE_KEY = 'brotherhood_requests';
const ROOM_CODES_KEY = 'brotherhood_room_codes';

const generateRoomCode = () => {
  const getRoomCodes = () => { try { return JSON.parse(localStorage.getItem(ROOM_CODES_KEY)) || {}; } catch { return {}; } };
  const used = Object.values(getRoomCodes());
  let code;
  do { code = String(Math.floor(1000 + Math.random() * 9000)); } while (used.includes(code));
  return code;
};

export const getRoomCode = (auctionId) => {
  try { return (JSON.parse(localStorage.getItem(ROOM_CODES_KEY)) || {})[auctionId] || null; } catch { return null; }
};

export const getAuctionByRoomCode = (code) => {
  try {
    const codes = JSON.parse(localStorage.getItem(ROOM_CODES_KEY)) || {};
    const auctionId = Object.keys(codes).find(id => codes[id] === code);
    if (!auctionId) return null;
    return getRequests().find(r => String(r.id) === String(auctionId)) || null;
  } catch { return null; }
};

const formatAuctionDate = (dateStr) => {
  if (!dateStr) return 'Unknown Date';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
};

export const getRequests = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export const addRequest = (request) => {
  const requests = getRequests();
  const auctionDate = formatAuctionDate(request.date);
  const user = request.userName || 'Admin User';
  const title = `${auctionDate} from ${user}`;

  const newRequest = {
    ...request,
    id: Date.now(),
    title,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };
  requests.unshift(newRequest);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  window.dispatchEvent(new CustomEvent('requestsUpdated'));
  return newRequest;
};

export const updateRequestStatus = (id, status) => {
  const requests = getRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx !== -1) {
    requests[idx].status = status;
    if (status === 'approved') {
      const codes = JSON.parse(localStorage.getItem(ROOM_CODES_KEY)) || {};
      if (!codes[id]) { codes[id] = generateRoomCode(); localStorage.setItem(ROOM_CODES_KEY, JSON.stringify(codes)); }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    window.dispatchEvent(new CustomEvent('requestsUpdated'));
  }
};

export const updateRequestSlot = (id, date, time) => {
  const requests = getRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx !== -1) {
    requests[idx].date = date;
    requests[idx].time = time;
    // rebuild title with new date
    const auctionDate = formatAuctionDate(date);
    const user = requests[idx].userName || 'Admin User';
    requests[idx].title = `${auctionDate} from ${user}`;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    window.dispatchEvent(new CustomEvent('requestsUpdated'));
  }
};
