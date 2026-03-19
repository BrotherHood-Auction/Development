const KEY = (auctionId) => `brotherhood_buyers_${auctionId}`;

export const getBuyers = (auctionId) => {
  try { return JSON.parse(localStorage.getItem(KEY(auctionId))) || []; }
  catch { return []; }
};

export const saveBuyers = (auctionId, buyers) => {
  localStorage.setItem(KEY(auctionId), JSON.stringify(buyers));
  window.dispatchEvent(new CustomEvent('buyersUpdated', { detail: { auctionId } }));
};

export const addBuyer = (auctionId, buyer) => {
  const buyers = getBuyers(auctionId);
  const newBuyer = { ...buyer, id: Date.now(), userCode: buyers.length + 2500 };
  buyers.push(newBuyer);
  saveBuyers(auctionId, buyers);
  return newBuyer;
};

export const updateBuyer = (auctionId, id, data) => {
  const buyers = getBuyers(auctionId).map(b => b.id === id ? { ...b, ...data } : b);
  saveBuyers(auctionId, buyers);
};

export const removeBuyer = (auctionId, id) => {
  saveBuyers(auctionId, getBuyers(auctionId).filter(b => b.id !== id));
};

export const loadFromPreviousAuction = (targetAuctionId, sourceAuctionId) => {
  const prev = getBuyers(sourceAuctionId);
  if (!prev.length) return 0;
  const existing = getBuyers(targetAuctionId);
  const existingCodes = new Set(existing.map(b => b.userCode));
  const toAdd = prev
    .filter(b => !existingCodes.has(b.userCode))
    .map(b => ({ ...b, id: Date.now() + Math.random() }));
  saveBuyers(targetAuctionId, [...existing, ...toAdd]);
  return toAdd.length;
};
