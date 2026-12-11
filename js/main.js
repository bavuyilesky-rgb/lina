import { state, showToast, getEffectivePrice } from './state.js';
import {
  renderHomeView,
  renderCollectionView,
  getProductCardsHTML,
  renderDetailView
} from './views/storeViews.js';
import {
  renderSavedView,
  renderBagView,
  renderCustomOrderView,
  renderTrackOrderView,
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
  compressImageFile,
  subscribeCatalogAndSales,
  saveProductToFirestore,
  deleteProductFromFirestore,
  saveSaleSetting,
  submitOrder as saveOrderToFirestore,
  submitCustomDesignOrder,
  searchOrderByCode,
  loadCustomerOrders,
  createWalkInOrder,
  subscribeOwnerOrders,
  stopOwnerOrders,
  updateOrderStatus
} from './orders.js';

function renderCurrentView() {
  const app = document.getElementById('app');

  if (state.currentTab === 'home') app.innerHTML = renderHomeView();
  else if (state.currentTab === 'collection') app.innerHTML = renderCollectionView();
  else if (state.currentTab === 'detail') app.innerHTML = renderDetailView();
  else if (state.currentTab === 'custom') app.innerHTML = renderCustomOrderView();
  else if (state.currentTab === 'saved') app.innerHTML = renderSavedView();
  else if (state.currentTab === 'bag') app.innerHTML = renderBagView();
  else if (state.currentTab === 'track') app.innerHTML = renderTrackOrderView();
  else if (state.currentTab === 'owner') app.innerHTML = renderOwnerView();

  updateBadgesAndModalTotals();
  lucide.createIcons();
}

function updateNavStyles() {
  const tabName = state.currentTab;
  const isOwnerView = tabName === 'owner';

  document.getElementById('headerBrandTitle').textContent =
    tabName === 'bag' ? "LINA'S LOOM & LOOP" : "HOOKED BY LINA";
  document.getElementById('backBtn').classList.toggle('hidden', tabName !== 'detail');

  // Hide ALL customer navigation & icons when on Owner Dashboard
  const deskNav = document.getElementById('deskNavLinks');
  const mobMenuBtn = document.getElementById('mobMenuBtn');
  const mobBottomNav = document.getElementById('mobileBottomNav');
  const headerSearchBtn = document.getElementById('headerSearchBtn');
  const headerSavedBtn = document.getElementById('headerSavedBtn');
  const headerBagBtn = document.getElementById('headerBagBtn');

  if (deskNav) {
    deskNav.classList.toggle('md:flex', !isOwnerView);
    deskNav.classList.add('hidden');
  }
  if (mobMenuBtn) mobMenuBtn.classList.toggle('hidden', isOwnerView);
  if (mobBottomNav) mobBottomNav.classList.toggle('hidden', isOwnerView);
  if (headerSearchBtn) headerSearchBtn.classList.toggle('hidden', isOwnerView);
  if (headerSavedBtn) {
    headerSavedBtn.classList.toggle('sm:flex', !isOwnerView);
    headerSavedBtn.classList.add('hidden');
  }
  if (headerBagBtn) headerBagBtn.classList.toggle('hidden', isOwnerView);

  if (!isOwnerView) {
    const deskMap = {
      home: 'desk-nav-home',
      collection: 'desk-nav-collection',
      custom: 'desk-nav-custom',
      track: 'desk-nav-track',
      saved: 'desk-nav-saved'
    };
    Object.entries(deskMap).forEach(([key, elId]) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.className = (tabName === key)
        ? 'text-karoo-primary font-semibold transition border-b-2 border-karoo-primary pb-0.5'
        : 'text-karoo-muted hover:text-karoo-ink transition';
    });

    ['home', 'collection', 'custom', 'track', 'saved', 'bag'].forEach(nav => {
      const el = document.getElementById(`mob-nav-${nav}`);
      if (!el) return;
      el.className = `flex flex-col items-center gap-1 py-1 transition ${
        tabName === nav ? 'text-karoo-primary font-semibold' : 'text-karoo-muted'
      }`;
    });
  }
}

function updateBadgesAndModalTotals() {
  const totalItems = state.bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const grandTotal = subtotal + (totalItems > 0 ? state.endowmentAmount : 0);

  const bagBadge = document.getElementById('headerBagBadge');
  bagBadge.textContent = totalItems;
  bagBadge.classList.toggle('hidden', totalItems === 0);
  bagBadge.classList.toggle('flex', totalItems > 0);
  document.getElementById('mobBagDot').classList.toggle('hidden', totalItems === 0);

  const savedBadge = document.getElementById('headerSavedBadge');
  savedBadge.textContent = state.wishlist.length;
  savedBadge.classList.toggle('hidden', state.wishlist.length === 0);
  savedBadge.classList.toggle('flex', state.wishlist.length > 0);

  document.getElementById('modalTotalAmount').textContent = `R${grandTotal}`;
  document.getElementById('modalGatewayName').textContent = state.selectedGateway;
}

function switchTab(tabName) {
  if (tabName !== state.currentTab) state.previousTab = state.currentTab;
  state.currentTab = tabName;
  updateNavStyles();

  if (tabName === 'owner') {
    subscribeOwnerOrders(
      () => { if (state.currentTab === 'owner') renderCurrentView(); },
      () => switchTab('collection')
    );
  }
  if (tabName === 'track' && state.currentUser) {
    loadCustomerOrders(state.currentUser.email, () => {
      if (state.currentTab === 'track') renderCurrentView();
    });
  }

  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateBack() { switchTab(state.previousTab || 'collection'); }
function openProductDetail(productId) { state.currentDetailProductId = String(productId); switchTab('detail'); }

// Filters & Search
function handleSearchInput(val) {
  state.searchQuery = val;
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', val.trim().length === 0);
  const grid = document.getElementById('collectionGrid');
  if (grid) { grid.innerHTML = getProductCardsHTML(); lucide.createIcons(); }
}
function clearSearch() { state.searchQuery = ''; renderCurrentView(); }
function setCategory(cat) { state.activeCategory = cat; renderCurrentView(); }
function toggleGaugeFilter() { state.showGaugeFilter = !state.showGaugeFilter; renderCurrentView(); }
function setAvailabilityFilter(avail) { state.activeAvailFilter = avail; renderCurrentView(); }
function handleSortChange(val) { state.sortBy = val; renderCurrentView(); }
function resetFilters() { state.searchQuery = ''; state.activeCategory = 'all'; state.activeAvailFilter = 'all'; renderCurrentView(); }
function focusSearch() {
  switchTab('collection');
  setTimeout(() => { const i = document.getElementById('searchInput'); if (i) i.focus(); }, 100);
}

// Storefront Actions
function selectColorway(c) { state.selectedDetailColor = c; renderCurrentView(); }
function selectSize(s) { state.selectedDetailSize = s; renderCurrentView(); }

function toggleWishlist(productId) {
  const idStr = String(productId);
  const idx = state.wishlist.indexOf(idStr);
  if (idx > -1) { state.wishlist.splice(idx, 1); showToast("Removed from Saved Pieces"); }
  else { state.wishlist.push(idStr); showToast("Saved to your Personal Archive"); }
  renderCurrentView();
}

function addToBag(productId) {
  const product = state.products.find(p => String(p.id) === String(productId));
  if (!product) return;
  const price = getEffectivePrice(product.price);
  const existing = state.bag.find(item => String(item.productId) === String(product.id));
  if (existing) existing.qty += 1;
  else {
    state.bag.push({
      productId: String(product.id),
      title: product.title,
      price,
      badge: product.badge === 'READY TO DISPATCH' ? 'Ready to Dispatch' : 'Made to Order',
      colorAndSize: "Artisan Natural Tone · Standard Fit",
      qty: 1,
      image: product.image
    });
  }
  updateBadgesAndModalTotals();
  showToast(`${product.title} added to your Bag`);
}

function commissionCurrentGarment() {
  const product = state.products.find(p => String(p.id) === String(state.currentDetailProductId));
  if (!product) return;
  const price = getEffectivePrice(product.price);
  state.bag.push({
    productId: String(product.id),
    title: product.title,
    price,
    badge: product.badge === 'READY TO DISPATCH' ? 'Ready to Dispatch' : 'Made to Order',
    colorAndSize: `${state.selectedDetailColor} · Size ${state.selectedDetailSize}`,
    qty: 1,
    image: product.image
  });
  updateBadgesAndModalTotals();
  showToast(`Commissioned "${product.title}" (${state.selectedDetailSize})`);
}

function changeBagQty(i, delta) {
  state.bag[i].qty += delta;
  if (state.bag[i].qty <= 0) state.bag.splice(i, 1);
  renderCurrentView();
}
function removeBagItem(i) { state.bag.splice(i, 1); renderCurrentView(); }
function setEndowment(a) { state.endowmentAmount = a; renderCurrentView(); }
function selectGateway(g) { state.selectedGateway = g; renderCurrentView(); }

// Modals & Checkout
function toggleMobileDrawer() { document.getElementById('mobileDrawer').classList.toggle('hidden'); }
function toggleSizeGuideModal() {
  const m = document.getElementById('sizeGuideModal');
  m.classList.toggle('hidden'); m.classList.toggle('flex');
}
function openCheckoutModal() {
  if (state.bag.length === 0) { showToast("Please add a garment to your bag first"); return; }
  if (!state.currentUser) { state.pendingCheckoutAfterAuth = true; openAuthModal('signin'); return; }
  updateBadgesAndModalTotals();
  const m = document.getElementById('checkoutModal');
  m.classList.remove('hidden'); m.classList.add('flex');
}
function closeCheckoutModal() {
  const m = document.getElementById('checkoutModal');
  m.classList.add('hidden'); m.classList.remove('flex');
}
function submitOrder(e) {
  saveOrderToFirestore(e, () => {
    closeCheckoutModal();
    updateBadgesAndModalTotals();
    setTimeout(() => switchTab('track'), 900);
  });
}

// Customer Custom Creation Handler
async function handleCustomOrderSubmit(e) {
  e.preventDefault();
  if (!state.currentUser) {
    openAuthModal('signin');
    showToast("Please sign in to submit your custom creation.");
    return;
  }
  await submitCustomDesignOrder(e, () => {
    setTimeout(() => switchTab('track'), 800);
  });
}

// Customer Order Tracking Handler
function handleTrackSearch(e) {
  e.preventDefault();
  const code = document.getElementById('trackCodeInput').value;
  searchOrderByCode(code, () => renderCurrentView());
}

// Owner Dashboard Handlers
function setOwnerSubTab(subTab) {
  state.ownerSubTab = subTab;
  renderCurrentView();
}

function toggleWalkInType(mode) {
  const isCustom = mode === 'custom';
  document.getElementById('walkinCatalogFields').classList.toggle('hidden', isCustom);
  document.getElementById('walkinCustomFields').classList.toggle('hidden', !isCustom);
  document.getElementById('walkinGeneralNoteWrap').classList.toggle('hidden', isCustom);

  document.getElementById('walkinCustomTitle').required = isCustom;
  document.getElementById('walkinCustomPrice').required = isCustom;
  document.getElementById('walkinCustomDesc').required = isCustom;
}

function handleWalkInSubmit(e) {
  createWalkInOrder(e, () => {
    state.ownerSubTab = 'orders';
    renderCurrentView();
  });
}

function startEditProduct(id) {
  state.editingProductId = String(id);
  renderCurrentView();
}

function cancelEditProduct() {
  state.editingProductId = null;
  renderCurrentView();
}

async function handleCatalogSubmit(e) {
  e.preventDefault();
  const fileInput = document.getElementById('prodImageFile');
  const urlInput = document.getElementById('prodImage').value.trim();
  const existingItem = state.editingProductId
    ? state.products.find(p => String(p.id) === String(state.editingProductId))
    : null;

  let imageUrl = urlInput || (existingItem ? existingItem.image : '');

  if (fileInput && fileInput.files && fileInput.files[0]) {
    try {
      imageUrl = await compressImageFile(fileInput.files[0]);
    } catch (err) {
      showToast(err.message);
      return;
    }
  }

  if (!imageUrl) {
    showToast('Please upload a PNG/JPEG picture or paste an image URL.');
    return;
  }

  const data = {
    title: document.getElementById('prodTitle').value.trim(),
    price: Number(document.getElementById('prodPrice').value),
    craftHours: Number(document.getElementById('prodHours').value) || 14,
    category: document.getElementById('prodCategory').value,
    badge: document.getElementById('prodBadge').value,
    fiberSub: document.getElementById('prodFiber').value.trim() || 'LOCAL WOOL · HAND-CROCHET',
    image: imageUrl,
    statusText: 'Handcrafted in Mthatha',
    statusIcon: 'clock'
  };

  await saveProductToFirestore(data, state.editingProductId);
  renderCurrentView();
}

function handleDeleteProduct(id) {
  if (confirm('Delete this item from the store?')) {
    deleteProductFromFirestore(id);
  }
}

function handleSaleSubmit(e) {
  e.preventDefault();
  const saleData = {
    active: document.getElementById('saleActive').checked,
    title: document.getElementById('saleTitle').value.trim(),
    discountPercent: Number(document.getElementById('salePercent').value) || 0
  };
  saveSaleSetting(saleData);
}

Object.assign(window, {
  switchTab, navigateBack, openProductDetail,
  handleSearchInput, clearSearch, setCategory, toggleGaugeFilter,
  setAvailabilityFilter, handleSortChange, resetFilters, focusSearch,
  selectColorway, selectSize, toggleWishlist, addToBag, commissionCurrentGarment,
  changeBagQty, removeBagItem, setEndowment, selectGateway,
  toggleMobileDrawer, toggleSizeGuideModal, openCheckoutModal, closeCheckoutModal, submitOrder,
  handleHeaderAuthClick, openAuthModal, closeAuthModal, switchAuthMode, handleAuthSubmit,
  handleCustomOrderSubmit, handleTrackSearch, setOwnerSubTab, toggleWalkInType, handleWalkInSubmit,
  startEditProduct, cancelEditProduct, handleCatalogSubmit, handleDeleteProduct, handleSaleSubmit,
  updateOrderStatus
});

window.addEventListener('DOMContentLoaded', () => {
  subscribeCatalogAndSales(() => renderCurrentView());

  initAuthListener({
    onOwnerSignIn: () => switchTab('owner'),
    onUserChanged: (user) => loadCustomerOrders(user.email),
    onSignedOutOwner: () => {
      stopOwnerOrders();
      if (state.currentTab === 'owner') switchTab('collection');
    }
  });

  switchTab('collection');
});