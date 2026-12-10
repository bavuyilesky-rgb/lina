export const state = {
  currentTab: 'collection',
  previousTab: 'collection',
  activeCategory: 'all',
  activeAvailFilter: 'all',
  searchQuery: '',
  sortBy: 'curated',
  showGaugeFilter: false,
  currentDetailProductId: 7,
  selectedDetailColor: 'Oatmeal Undyed & Cedar',
  selectedDetailSize: 'XL',
  wishlist: [], // Empty by default
  bag: [],      // Empty by default
  endowmentAmount: 0,
  selectedGateway: 'Ozow Instant EFT',
  currentUser: null,
  authMode: 'signin',
  pendingCheckoutAfterAuth: false,
  ownerOrders: []
};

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