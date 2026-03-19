const KEY = (auctionId) => `brotherhood_auction_state_${auctionId}`;

const defaultState = (slots) => ({
  currentLotIndex: 0,
  startingPrice: '',
  lots: slots.map(s => ({ ...s, status: 'pending', soldPrice: null, soldTo: null, bids: [] })),
});

export const getAuctionState = (auctionId, slots) => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY(auctionId)));
    if (saved && saved.lots?.length === slots.length) return saved;
  } catch {}
  return defaultState(slots);
};

export const saveAuctionState = (auctionId, state) => {
  localStorage.setItem(KEY(auctionId), JSON.stringify(state));
  window.dispatchEvent(new CustomEvent('auctionStateUpdated', { detail: { auctionId } }));
};

export const resetAuctionState = (auctionId, slots) => {
  const fresh = defaultState(slots);
  saveAuctionState(auctionId, fresh);
  return fresh;
};

export const placeBid = (auctionId, state, lotIndex, bid) => {
  const updated = { ...state, lots: state.lots.map((l, i) => i !== lotIndex ? l : {
    ...l,
    bids: [...l.bids, { ...bid, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }],
  }) };
  saveAuctionState(auctionId, updated);
  return updated;
};

export const sellLot = (auctionId, state, lotIndex, price, buyer) => {
  const updated = { ...state, lots: state.lots.map((l, i) => i !== lotIndex ? l : {
    ...l, status: 'sold', soldPrice: price, soldTo: buyer,
  }) };
  saveAuctionState(auctionId, updated);
  return updated;
};

export const withdrawLot = (auctionId, state, lotIndex) => {
  const updated = { ...state, lots: state.lots.map((l, i) => i !== lotIndex ? l : {
    ...l, status: 'withdrawn', soldPrice: null, soldTo: null,
  }) };
  saveAuctionState(auctionId, updated);
  return updated;
};
