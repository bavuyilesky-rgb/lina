export const state = {
  currentTab: 'collection',
  previousTab: 'collection',
  activeCategory: 'all',
  activeAvailFilter: 'all',
  searchQuery: '',
  sortBy: 'curated',
  showGaugeFilter: false,
  currentDetailProductId: '7',
  selectedDetailColor: 'Oatmeal Undyed & Cedar',
  selectedDetailSize: 'XL',
  wishlist: [],
  bag: [],
  endowmentAmount: 0,
  selectedGateway: 'Ozow Instant EFT',
  currentUser: null,
  authMode: 'signin',
  pendingCheckoutAfterAuth: false,

  isLoadingProducts: true,
  products: [],
  activeSale: {
    active: false,
    title: 'Karoo Seasonal Special',
    discountPercent: 0
  },

  trackSearchCode: '',
  trackedOrder: null,
  trackNotFound: false,
  myOrders: [],

  ownerSubTab: 'orders',
  ownerOrders: [],
  editingProductId: null
};

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


export function getEffectivePrice(basePrice) {
  if (state.activeSale.active && state.activeSale.discountPercent > 0) {
    return Math.round(basePrice * (1 - state.activeSale.discountPercent / 100));
  }
  return basePrice;
}

let toastTimer;
export function showToast(msg) {
  const toast = document.getElementById('toast');
  const messageEl = document.getElementById('toastMessage');
  if (!toast || !messageEl) return;

  messageEl.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 3000);
}