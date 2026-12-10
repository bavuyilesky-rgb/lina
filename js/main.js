import { PRODUCTS } from './products.js';
import { state, showToast } from './state.js';
import {
  renderHomeView,
  renderCollectionView,
  getProductCardsHTML,
  renderDetailView
} from './views/storeViews.js';
import {
  renderSavedView,
  renderBagView,
  renderOwnerView
} from './views/accountViews.js';
import {
  initAuthListener,
  handleHeaderAuthClick,
  openAuthModal,
  closeAuthModal,
  switchAuthMode,
  handleAuthSubmit
} from './auth.js';
import {
  submitOrder as saveOrderToFirestore,
  subscribeOwnerOrders,
  stopOwnerOrders,
  updateOrderStatus
} from './orders.js';

// ==========================================
// RENDER & NAVIGATION
// ==========================================
function renderCurrentView() {
  const app = document.getElementById('app');

  if (state.currentTab === 'home') app.innerHTML = renderHomeView();
  else if (state.currentTab === 'collection') app.innerHTML = renderCollectionView();
  else if (state.currentTab === 'detail') app.innerHTML = renderDetailView();
  else if (state.currentTab === 'saved') app.innerHTML = renderSavedView();
  else if (state.currentTab === 'bag') app.innerHTML = renderBagView();
  else if (state.currentTab === 'owner') app.innerHTML = renderOwnerView();

  updateBadgesAndModalTotals();
  lucide.createIcons();
}

function updateNavStyles() {
  const tabName = state.currentTab;

  // Header Brand Title
  const brandEl = document.getElementById('headerBrandTitle');
  brandEl.textContent = tabName === 'bag' ? "LINA'S LOOM & LOOP" : "HOOKED BY LINA";

  // Back Button on Product Detail
  document.getElementById('backBtn').classList.toggle('hidden', tabName !== 'detail');

  // Desktop Menu Active Highlight
  const deskMap = {
    home: 'desk-nav-home',
    collection: 'desk-nav-collection',
    detail: 'desk-nav-atelier',
    saved: 'desk-nav-saved'
  };
  Object.entries(deskMap).forEach(([key, elId]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.className = (tabName === key)
      ? 'text-karoo-primary font-semibold transition border-b-2 border-karoo-primary pb-0.5'
      : 'text-karoo-muted hover:text-karoo-ink transition';
  });

  // Mobile Bottom Menu Active Highlight
  ['home', 'collection', 'saved', 'bag'].forEach(nav => {
    const el = document.getElementById(`mob-nav-${nav}`);
    if (!el) return;
    el.className = (tabName === nav)
      ? 'flex flex-col items-center gap-1 py-1 text-karoo-primary font-semibold transition'
      : 'flex flex-col items-center gap-1 py-1 text-karoo-muted transition';
  });
}

function updateBadgesAndModalTotals() {
  const totalItems = state.bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const grandTotal = subtotal + (totalItems > 0 ? state.endowmentAmount : 0);

  // Bag Badge
  const bagBadge = document.getElementById('headerBagBadge');
  bagBadge.textContent = totalItems;
  bagBadge.classList.toggle('hidden', totalItems === 0);
  bagBadge.classList.toggle('flex', totalItems > 0);
  document.getElementById('mobBagDot').classList.toggle('hidden', totalItems === 0);

  // Saved Badge
  const savedBadge = document.getElementById('headerSavedBadge');
  savedBadge.textContent = state.wishlist.length;
  savedBadge.classList.toggle('hidden', state.wishlist.length === 0);
  savedBadge.classList.toggle('flex', state.wishlist.length > 0);

  // Checkout Modal Sync
  document.getElementById('modalTotalAmount').textContent = `R${grandTotal}`;
  document.getElementById('modalGatewayName').textContent = state.selectedGateway;
}

function switchTab(tabName) {
  if (tabName !== state.currentTab) {
    state.previousTab = state.currentTab;
  }
  state.currentTab = tabName;

  updateNavStyles();

  if (tabName === 'owner') {
    subscribeOwnerOrders(
      () => { if (state.currentTab === 'owner') renderCurrentView(); },
      () => switchTab('collection')
    );
  }

  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateBack() {
  switchTab(state.previousTab || 'collection');
}

function openProductDetail(productId) {
  state.currentDetailProductId = productId;
  switchTab('detail');
}

// ==========================================
// COLLECTION FILTERS & SEARCH
// ==========================================
function handleSearchInput(val) {
  state.searchQuery = val;
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', val.trim().length === 0);
  const grid = document.getElementById('collectionGrid');
  if (grid) {
    grid.innerHTML = getProductCardsHTML();
    lucide.createIcons();
  }
}

function clearSearch() {
  state.searchQuery = '';
  renderCurrentView();
}

function setCategory(cat) {
  state.activeCategory = cat;
  renderCurrentView();
}

function toggleGaugeFilter() {
  state.showGaugeFilter = !state.showGaugeFilter;
  renderCurrentView();
}

function setAvailabilityFilter(avail) {
  state.activeAvailFilter = avail;
  renderCurrentView();
}

function handleSortChange(val) {
  state.sortBy = val;
  renderCurrentView();
}

function resetFilters() {
  state.searchQuery = '';
  state.activeCategory = 'all';
  state.activeAvailFilter = 'all';
  renderCurrentView();
}

function focusSearch() {
  switchTab('collection');
  setTimeout(() => {
    const input = document.getElementById('searchInput');
    if (input) input.focus();
  }, 100);
}

// ==========================================
// DETAIL, WISHLIST & BAG ACTIONS
// ==========================================
function selectColorway(colorName) {
  state.selectedDetailColor = colorName;
  renderCurrentView();
}

function selectSize(size) {
  state.selectedDetailSize = size;
  renderCurrentView();
}

function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  if (idx > -1) {
    state.wishlist.splice(idx, 1);
    showToast("Removed from Saved Pieces");
  } else {
    state.wishlist.push(productId);
    showToast("Saved to your Personal Archive");
  }
  renderCurrentView();
}

function addToBag(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = state.bag.find(item => item.productId === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    state.bag.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      badge: product.badge === 'READY TO DISPATCH' ? 'Ready to Dispatch' : 'Made to Order',
      colorAndSize: "Artisan Natural Tone · Standard Fit",
      artisanNote: product.origin,
      customNote: product.fiberSub,
      loomGauge: product.gaugeLabel,
      qty: 1,
      image: product.image
    });
  }
  updateBadgesAndModalTotals();
  showToast(`${product.title} added to your Handcrafted Bag`);
}

function commissionCurrentGarment() {
  const product = PRODUCTS.find(p => p.id === state.currentDetailProductId);
  if (!product) return;

  const existing = state.bag.find(
    item => item.productId === product.id && item.colorAndSize.includes(state.selectedDetailSize)
  );
  if (existing) {
    existing.qty += 1;
  } else {
    state.bag.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      badge: product.badge === 'READY TO DISPATCH' ? 'Ready to Dispatch' : 'Made to Order',
      colorAndSize: `${state.selectedDetailColor} · Size ${state.selectedDetailSize}`,
      artisanNote: product.origin,
      customNote: "Custom crown & fit shaping included",
      loomGauge: product.gaugeLabel,
      qty: 1,
      image: product.image
    });
  }
  updateBadgesAndModalTotals();
  showToast(`Commissioned "${product.title}" (${state.selectedDetailSize}) to your Bag`);
}

function changeBagQty(index, delta) {
  state.bag[index].qty += delta;
  if (state.bag[index].qty <= 0) state.bag.splice(index, 1);
  renderCurrentView();
}

function removeBagItem(index) {
  state.bag.splice(index, 1);
  renderCurrentView();
}

function setEndowment(amount) {
  state.endowmentAmount = amount;
  renderCurrentView();
}

function selectGateway(gatewayName) {
  state.selectedGateway = gatewayName;
  renderCurrentView();
}

// ==========================================
// MODALS, DRAWERS & CHECKOUT
// ==========================================
function toggleMobileDrawer() {
  document.getElementById('mobileDrawer').classList.toggle('hidden');
}

function toggleSizeGuideModal() {
  const modal = document.getElementById('sizeGuideModal');
  modal.classList.toggle('hidden');
  modal.classList.toggle('flex');
}

function toggleAccordion(id) {
  const content = document.getElementById(id);
  const icon = document.getElementById(`icon-${id}`);
  const isHidden = content.classList.contains('hidden');
  content.classList.toggle('hidden', !isHidden);
  icon.style.transform = isHidden ? 'rotate(45deg)' : 'rotate(0deg)';
}

function openCheckoutModal() {
  if (state.bag.length === 0) {
    showToast("Please add a handcrafted garment to your bag first");
    return;
  }
  if (!state.currentUser) {
    state.pendingCheckoutAfterAuth = true;
    openAuthModal('signin');
    return;
  }
  updateBadgesAndModalTotals();
  const modal = document.getElementById('checkoutModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function submitOrder(e) {
  saveOrderToFirestore(e, () => {
    closeCheckoutModal();
    updateBadgesAndModalTotals();
    setTimeout(() => switchTab('collection'), 1200);
  });
}

// Expose functions to window so inline HTML handlers work with ES Modules
Object.assign(window, {
  switchTab,
  navigateBack,
  openProductDetail,
  handleSearchInput,
  clearSearch,
  setCategory,
  toggleGaugeFilter,
  setAvailabilityFilter,
  handleSortChange,
  resetFilters,
  focusSearch,
  selectColorway,
  selectSize,
  toggleWishlist,
  addToBag,
  commissionCurrentGarment,
  changeBagQty,
  removeBagItem,
  setEndowment,
  selectGateway,
  toggleMobileDrawer,
  toggleSizeGuideModal,
  toggleAccordion,
  openCheckoutModal,
  closeCheckoutModal,
  submitOrder,
  handleHeaderAuthClick,
  openAuthModal,
  closeAuthModal,
  switchAuthMode,
  handleAuthSubmit,
  updateOrderStatus
});

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
  initAuthListener({
    onSignedOutOwner: () => {
      stopOwnerOrders();
      if (state.currentTab === 'owner') switchTab('collection');
    }
  });
  switchTab('collection');
});