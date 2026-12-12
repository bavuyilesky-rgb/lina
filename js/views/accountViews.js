import { state, escapeHTML } from '../state.js';

export function renderSavedView() {
  const savedProducts = state.products.filter(p => state.wishlist.includes(String(p.id)));

  return `
    <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-up">
      <div class="border-b border-karoo-border pb-4 flex items-center justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-widest text-karoo-primary">PERSONAL ARCHIVE</p>
          <h1 class="font-editorial text-3xl font-semibold text-karoo-ink">Saved Atelier Pieces</h1>
        </div>
        <button onclick="switchTab('collection')" class="text-xs font-semibold text-karoo-primary hover:underline">+ Explore More Fibers</button>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        ${savedProducts.length === 0 ? `
          <div class="col-span-full bg-white rounded-2xl p-10 text-center border border-karoo-border space-y-3 animate-scale-in">
            <p class="font-editorial text-2xl text-karoo-ink">No saved garments yet</p>
            <p class="text-xs text-karoo-muted">Tap the heart icon on any handcrafted piece to curate your personal archive.</p>
            <button onclick="switchTab('collection')" class="px-4 py-2 rounded-lg bg-karoo-primary text-white text-xs font-semibold">Browse Collection</button>
          </div>
        ` : savedProducts.map((item, idx) => `
          <div style="animation-delay: ${idx * 45}ms" class="bg-white rounded-2xl border border-karoo-border overflow-hidden flex flex-col justify-between garment-card animate-fade-up">
            <div onclick="openProductDetail('${item.id}')" class="relative aspect-[4/5] bg-stone-100 cursor-pointer overflow-hidden">
              <img src="${item.image}" alt="${escapeHTML(item.title)}" class="w-full h-full object-cover" />
              <button onclick="event.stopPropagation(); toggleWishlist('${item.id}')" class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-600 shadow">
                <i data-lucide="heart" class="w-4 h-4 fill-current"></i>
              </button>
            </div>
            <div class="p-4 space-y-2">
              <p class="text-[10px] uppercase tracking-wider text-karoo-muted">${escapeHTML(item.fiberSub || '')}</p>
              <h3 onclick="openProductDetail('${item.id}')" class="font-editorial text-lg font-semibold text-karoo-ink cursor-pointer">${escapeHTML(item.title)}</h3>
              <div class="pt-2 border-t border-karoo-border flex items-center justify-between">
                <span class="font-bold text-sm">R${item.price}</span>
                <button onclick="addToBag('${item.id}')" class="px-3 py-1.5 rounded-lg bg-karoo-primary text-white text-xs font-semibold">Move to Bag +</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

export function renderBagView() {
  const totalItems = state.bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const activeEndowment = totalItems > 0 ? state.endowmentAmount : 0;
  const grandTotal = subtotal + activeEndowment;

  const endowments = [
    { val: 150, label: 'R150' },
    { val: 300, label: 'R300' },
    { val: 500, label: 'R500' },
    { val: 0, label: 'None' }
  ];
  const gateways = ['Ozow Instant EFT', 'Card Payments', 'Apple Pay'];

  return `
    <section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6 animate-fade-up">
      <div class="flex items-center justify-between">
        <h1 class="text-sm sm:text-base font-semibold text-karoo-ink">Your Handcrafted Bag</h1>
        <span class="text-xs sm:text-sm font-medium text-karoo-muted">(${totalItems} ${totalItems === 1 ? 'GARMENT' : 'GARMENTS'})</span>
      </div>

      <div class="space-y-4">
        ${state.bag.length === 0 ? `
          <div class="bg-white rounded-2xl border border-karoo-border p-10 text-center space-y-3 animate-scale-in">
            <p class="font-editorial text-2xl text-karoo-ink">Your Handcrafted Bag is empty</p>
            <p class="text-xs text-karoo-muted">Explore our Karoo Highlands series to reserve an artisan loom.</p>
            <button onclick="switchTab('collection')" class="px-5 py-2.5 rounded-xl bg-karoo-primary text-white text-xs font-semibold uppercase tracking-wider">Explore Collection</button>
          </div>
        ` : state.bag.map((item, idx) => `
          <div style="animation-delay: ${idx * 45}ms" class="order-card animate-fade-up bg-white rounded-2xl border border-karoo-border p-4 shadow-2xs space-y-3">
            <div class="flex gap-3.5 items-start">
              <img onclick="openProductDetail('${item.productId}')" src="${item.image}" alt="${escapeHTML(item.title)}" class="w-20 h-24 rounded-xl object-cover shrink-0 cursor-pointer bg-stone-100" />
              <div class="flex-grow min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <span class="inline-block px-2.5 py-0.5 rounded-md bg-karoo-panel text-karoo-primaryDark text-[10px] font-bold">${escapeHTML(item.badge)}</span>
                  <button onclick="removeBagItem(${idx})" class="text-karoo-muted hover:text-karoo-ink p-0.5"><i data-lucide="x" class="w-4 h-4"></i></button>
                </div>
                <h3 onclick="openProductDetail('${item.productId}')" class="font-editorial text-lg font-semibold text-karoo-ink mt-1 cursor-pointer">${escapeHTML(item.title)}</h3>
                <p class="font-bold text-xs text-karoo-ink">R${item.price} ZAR</p>
                <p class="text-[11px] text-karoo-muted mt-1">${escapeHTML(item.colorAndSize)}</p>
              </div>
            </div>
            <div class="pt-2.5 border-t border-karoo-border/70 flex items-center justify-between text-xs">
              <span class="text-karoo-muted">Qty</span>
              <div class="flex items-center border border-karoo-border rounded-lg bg-karoo-bg/50">
                <button onclick="changeBagQty(${idx}, -1)" class="px-2.5 py-1 font-bold">−</button>
                <span class="px-3 py-1 font-semibold">${item.qty}</span>
                <button onclick="changeBagQty(${idx}, 1)" class="px-2.5 py-1 font-bold">+</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="bg-karoo-panel/60 border border-karoo-border rounded-2xl p-4 sm:p-5 space-y-3">
        <p class="text-xs font-bold uppercase tracking-wider text-karoo-primaryDark">ARTISAN COLLECTIVE ENDOWMENT (OPTIONAL)</p>
        <div class="grid grid-cols-4 gap-2">
          ${endowments.map(e => `
            <button onclick="setEndowment(${e.val})" class="py-2 px-3 rounded-lg border text-xs font-semibold transition ${state.endowmentAmount === e.val ? 'border-karoo-primary bg-karoo-primary text-white' : 'border-karoo-border bg-white text-karoo-ink'}">
              ${e.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-karoo-border p-5 space-y-2 text-xs sm:text-sm">
        <div class="flex justify-between text-karoo-muted"><span>Subtotal (${totalItems} items)</span><span class="font-semibold text-karoo-ink">R${subtotal}</span></div>
        <div class="flex justify-between text-karoo-muted"><span>SA Courier</span><span class="font-bold text-karoo-ink">COMPLIMENTARY</span></div>
        <div class="flex justify-between text-karoo-muted"><span>Artisan Endowment</span><span class="font-semibold text-karoo-ink">R${activeEndowment}</span></div>
        <div class="border-t border-karoo-border pt-3 flex justify-between items-baseline">
          <span class="font-bold text-karoo-ink">Total Payment</span>
          <span class="font-editorial text-2xl font-bold text-karoo-ink">R${grandTotal} ZAR</span>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2.5">
        ${gateways.map(g => `
          <button onclick="selectGateway('${g}')" class="py-3 px-2 rounded-xl bg-white text-xs font-semibold text-karoo-ink transition ${state.selectedGateway === g ? 'border-2 border-karoo-primary' : 'border border-karoo-border'}">${g}</button>
        `).join('')}
      </div>

      <button onclick="openCheckoutModal()" class="w-full py-4 px-6 rounded-xl bg-karoo-primaryDark hover:bg-karoo-ink text-white font-semibold text-sm flex items-center justify-between shadow-lg transition">
        <span>Proceed to Checkout</span>
        <span class="font-bold">R${grandTotal} →</span>
      </button>
    </section>
  `;
}

export function renderCustomOrderView() {
  return `
    <section class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-up">
      <div class="border-b border-karoo-border pb-4">
        <p class="text-[11px] font-bold uppercase tracking-widest text-karoo-primary">BESPOKE ATELIER</p>
        <h1 class="font-editorial text-3xl font-semibold text-karoo-ink">Order Your Own Creation</h1>
        <p class="text-xs text-karoo-muted mt-1">Describe your design and attach an optional reference picture so our Mthatha artisans can craft it for you.</p>
      </div>

      <form onsubmit="handleCustomOrderSubmit(event)" class="bg-white rounded-2xl border border-karoo-border p-5 sm:p-6 space-y-4 text-xs shadow-2xs animate-scale-in">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-karoo-ink mb-1">What would you like made?</label>
            <input id="custDesignTitle" type="text" required placeholder="e.g. Striped Bucket Hat / Mesh Cardigan" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border focus:outline-none focus:ring-2 focus:ring-karoo-primary" />
          </div>
          <div>
            <label class="block font-semibold text-karoo-ink mb-1">Size / Fit</label>
            <select id="custSize" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
              <option>Size XS</option><option>Size S</option><option selected>Size M</option><option>Size L</option><option>Size XL</option><option>One Size</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-karoo-ink mb-1">Preferred Colours / Yarn</label>
            <input id="custColor" type="text" placeholder="e.g. Forest green & cream wool" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border focus:outline-none focus:ring-2 focus:ring-karoo-primary" />
          </div>
          <div>
            <label class="block font-semibold text-karoo-ink mb-1">Estimated Budget (ZAR, Optional)</label>
            <input id="custBudget" type="number" min="0" placeholder="e.g. 350" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border focus:outline-none focus:ring-2 focus:ring-karoo-primary" />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-karoo-ink mb-1">Design Description</label>
          <textarea id="custDesignDesc" rows="3" required placeholder="Describe the stitch style, length, brim width, sleeves, or any special measurements..." class="w-full px-3 py-2.5 rounded-lg border border-karoo-border focus:outline-none focus:ring-2 focus:ring-karoo-primary"></textarea>
        </div>

        <div>
          <label class="block font-semibold text-karoo-ink mb-1">Reference Picture (Optional - PNG or JPEG)</label>
          <input id="custRefImage" type="file" accept="image/png, image/jpeg" class="w-full px-3 py-2 rounded-lg border border-karoo-border bg-karoo-bg/50 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-karoo-primary file:text-white file:font-semibold" />
        </div>

        <div class="border-t border-karoo-border pt-4 space-y-3">
          <p class="font-bold uppercase tracking-wider text-[11px] text-karoo-muted">Contact &amp; Delivery Details</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-karoo-ink mb-1">Full Name</label>
              <input id="custName" type="text" required placeholder="Nandi Mbeki" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
            </div>
            <div>
              <label class="block font-semibold text-karoo-ink mb-1">Mobile Number</label>
              <input id="custPhone" type="tel" required placeholder="+27 72 000 0000" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2">
              <label class="block font-semibold text-karoo-ink mb-1">Delivery Address</label>
              <input id="custAddress" type="text" required placeholder="Street, Suburb, City" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
            </div>
            <div>
              <label class="block font-semibold text-karoo-ink mb-1">Province</label>
              <select id="custProvince" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
                <option>Eastern Cape</option><option>Western Cape</option><option>Gauteng</option><option>KwaZulu-Natal</option><option>Free State</option><option>Northern Cape</option><option>Mpumalanga</option><option>Limpopo</option><option>North West</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" class="w-full py-3.5 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold uppercase tracking-wider transition shadow-md">
          Submit Custom Design Order
        </button>
      </form>
    </section>
  `;
}

// ==========================================
// CUSTOMER ORDER TRACKING TIMELINE (5 STEPS)
// ==========================================
function renderOrderTimeline(order, idx = 0) {
  const steps = ["Order Received", "Weaving", "Ready to Dispatch", "Dispatched", "Delivered"];
  const currentIdx = Math.max(0, steps.indexOf(order.status));
  const isDelivered = order.status === 'Delivered';

  return `
    <div style="animation-delay: ${idx * 60}ms" class="order-card animate-fade-up bg-white rounded-2xl border border-karoo-border p-5 sm:p-6 shadow-2xs space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-karoo-border pb-3">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-karoo-primary">ORDER CODE</span>
          <h3 class="font-editorial text-2xl font-bold text-karoo-ink">${escapeHTML(order.orderCode || order.id)}</h3>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-bold ${isDelivered ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-karoo-panel text-karoo-primaryDark'}">
          ${escapeHTML(order.status)}
        </span>
      </div>

      <!-- 5-Step Progress Bar with Delivered -->
      <div class="grid grid-cols-5 gap-1.5 sm:gap-2 pt-2">
        ${steps.map((step, stepIdx) => {
          const done = stepIdx <= currentIdx;
          const isCurrent = stepIdx === currentIdx && !isDelivered;
          const barColor = isDelivered ? 'bg-emerald-600' : (done ? 'bg-karoo-primary' : 'bg-karoo-border');
          return `
            <div class="text-center space-y-1.5">
              <div class="h-2 rounded-full ${barColor} ${isCurrent ? 'animate-step-pulse' : ''}"></div>
              <p class="text-[9px] sm:text-[11px] leading-tight font-semibold ${done ? 'text-karoo-ink' : 'text-karoo-muted'}">${step}</p>
            </div>
          `;
        }).join('')}
      </div>

      <div class="bg-karoo-bg rounded-xl p-3.5 text-xs space-y-1">
        <p><span class="font-bold text-karoo-ink">Customer:</span> ${escapeHTML(order.customerName)}</p>
        <p><span class="font-bold text-karoo-ink">Delivery:</span> ${escapeHTML(order.address)}, ${escapeHTML(order.province)}</p>
        <p><span class="font-bold text-karoo-ink">Design / Tailoring Note:</span> ${escapeHTML(order.customNote)}</p>
        ${order.referenceImage ? `
          <div class="pt-2">
            <p class="font-bold text-karoo-ink mb-1">Reference Picture:</p>
            <img src="${order.referenceImage}" alt="Reference design" class="w-24 h-24 object-cover rounded-lg border border-karoo-border" />
          </div>
        ` : ''}
      </div>

      <div class="space-y-1.5 text-xs border-t border-karoo-border pt-3">
        ${(order.items || []).map(item => `
          <div class="flex justify-between">
            <span class="text-karoo-ink font-medium">${item.qty}x ${escapeHTML(item.title)} (${escapeHTML(item.colorAndSize)})</span>
            <span class="font-semibold">${item.price > 0 ? `R${item.price * item.qty}` : 'Quote Pending'}</span>
          </div>
        `).join('')}
        <div class="flex justify-between pt-2 border-t border-karoo-border font-bold text-sm">
          <span>Total</span>
          <span>${order.total > 0 ? `R${order.total} ZAR` : 'Quote Pending'}</span>
        </div>
      </div>
    </div>
  `;
}

export function renderTrackOrderView() {
  return `
    <section class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-up">
      <div class="border-b border-karoo-border pb-4">
        <p class="text-[11px] font-bold uppercase tracking-widest text-karoo-primary">LIVE ATELIER TRACKER</p>
        <h1 class="font-editorial text-3xl font-semibold text-karoo-ink">Track Your Handcrafted Order</h1>
        <p class="text-xs text-karoo-muted mt-1">Enter your Order Code (e.g. HBL-7K2M9A) to see your artisan's live progress.</p>
      </div>

      <form onsubmit="handleTrackSearch(event)" class="flex gap-2">
        <input id="trackCodeInput" type="text" value="${escapeHTML(state.trackSearchCode)}" required placeholder="Enter Order Code (e.g. HBL-XXXXXX)" class="flex-grow px-4 py-3 rounded-xl border border-karoo-border bg-white text-sm uppercase focus:outline-none focus:ring-2 focus:ring-karoo-primary" />
        <button type="submit" class="px-5 py-3 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white text-xs font-semibold uppercase tracking-wider transition">
          Track
        </button>
      </form>

      ${state.trackNotFound ? `
        <div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-xs font-medium animate-scale-in">
          No order found with code "${escapeHTML(state.trackSearchCode)}". Check the code and try again.
        </div>
      ` : ''}

      ${state.trackedOrder ? renderOrderTimeline(state.trackedOrder) : ''}

      ${state.currentUser && state.myOrders.length > 0 ? `
        <div class="space-y-3 pt-4">
          <h2 class="font-editorial text-2xl font-semibold text-karoo-ink">Your Recent Orders</h2>
          ${state.myOrders.map((o, idx) => renderOrderTimeline(o, idx)).join('')}
        </div>
      ` : ''}
    </section>
  `;
}

// ==========================================
// OWNER STUDIO DASHBOARD WITH SIDE MENU BAR
// ==========================================
export function renderOwnerView() {
  const orders = state.ownerOrders;
  const weavingCount = orders.filter(o => o.status === 'Weaving').length;
  const readyCount = orders.filter(o => o.status === 'Ready to Dispatch').length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
  const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const statuses = ["Order Received", "Weaving", "Ready to Dispatch", "Dispatched", "Delivered"];

  const sideLinks = [
    { key: 'orders', label: `Orders Queue (${orders.length})`, icon: 'clipboard-list' },
    { key: 'walkin', label: 'Add Walk-in Order', icon: 'user-plus' },
    { key: 'catalog', label: 'Manage Items', icon: 'package' },
    { key: 'sales', label: 'Specials & Sales', icon: 'tag' }
  ];

  const editingItem = state.editingProductId
    ? state.products.find(p => String(p.id) === String(state.editingProductId))
    : null;

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex flex-col lg:flex-row gap-6 items-start">

        <!-- SIDE MENU BAR -->
        <aside class="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-karoo-border p-4 shadow-2xs space-y-5 lg:sticky lg:top-20 animate-slide-left">
          <div class="border-b border-karoo-border pb-3">
            <span class="text-[10px] font-bold uppercase tracking-widest text-karoo-primary">STUDIO ADMIN</span>
            <h2 class="font-editorial text-2xl font-semibold text-karoo-ink">Owner Panel</h2>
          </div>

          <nav class="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            ${sideLinks.map(t => `
              <button onclick="setOwnerSubTab('${t.key}')" class="shrink-0 w-auto lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                state.ownerSubTab === t.key
                  ? 'bg-karoo-ink text-white shadow-xs'
                  : 'text-karoo-muted hover:bg-karoo-panel hover:text-karoo-ink'
              }">
                <i data-lucide="${t.icon}" class="w-4 h-4 shrink-0"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </nav>

          <div class="border-t border-karoo-border pt-4">
            <button onclick="switchTab('collection')" class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-karoo-primary text-karoo-primaryDark hover:bg-karoo-panel text-xs font-semibold transition">
              <i data-lucide="external-link" class="w-4 h-4"></i>
              <span>View Customer Website</span>
            </button>
          </div>
        </aside>

        <!-- MAIN OWNER WORKSPACE -->
        <div class="flex-grow w-full space-y-6 min-w-0 animate-fade-up">

          <!-- Summary Stats -->
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3.5">
            <div class="stat-card bg-white p-4 rounded-xl border border-karoo-border">
              <p class="text-[10px] uppercase font-bold text-karoo-muted">Total Orders</p>
              <p class="font-editorial text-3xl font-bold text-karoo-ink mt-1">${orders.length}</p>
            </div>
            <div class="stat-card bg-white p-4 rounded-xl border border-karoo-border">
              <p class="text-[10px] uppercase font-bold text-karoo-muted">In Weaving</p>
              <p class="font-editorial text-3xl font-bold text-karoo-primary mt-1">${weavingCount}</p>
            </div>
            <div class="stat-card bg-white p-4 rounded-xl border border-karoo-border">
              <p class="text-[10px] uppercase font-bold text-karoo-muted">Ready</p>
              <p class="font-editorial text-3xl font-bold text-amber-600 mt-1">${readyCount}</p>
            </div>
            <div class="stat-card bg-white p-4 rounded-xl border border-karoo-border">
              <p class="text-[10px] uppercase font-bold text-karoo-muted">Delivered</p>
              <p class="font-editorial text-3xl font-bold text-emerald-700 mt-1">${deliveredCount}</p>
            </div>
            <div class="stat-card bg-white p-4 rounded-xl border border-karoo-border col-span-2 md:col-span-1">
              <p class="text-[10px] uppercase font-bold text-karoo-muted">Total Value</p>
              <p class="font-editorial text-3xl font-bold text-karoo-ink mt-1">R${totalRev}</p>
            </div>
          </div>

          <!-- TAB 1: ORDERS QUEUE -->
          ${state.ownerSubTab === 'orders' ? `
            <div class="space-y-4">
              ${orders.length === 0 ? `
                <div class="bg-white rounded-2xl border border-karoo-border p-10 text-center text-xs text-karoo-muted animate-scale-in">
                  No orders in the queue yet.
                </div>
              ` : orders.map((order, idx) => `
                <div style="animation-delay: ${idx * 45}ms" class="order-card animate-fade-up bg-white rounded-2xl border border-karoo-border p-5 shadow-2xs space-y-3">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-karoo-border pb-3">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-karoo-primary">${escapeHTML(order.orderCode || order.id)}</span>
                        <span class="px-2 py-0.5 rounded bg-karoo-bg text-[10px] font-semibold text-karoo-muted">${escapeHTML(order.source || 'Online')}</span>
                      </div>
                      <h3 class="font-editorial text-xl font-semibold text-karoo-ink">${escapeHTML(order.customerName)}</h3>
                      <p class="text-xs text-karoo-muted">${escapeHTML(order.phone)} • ${escapeHTML(order.address)}, ${escapeHTML(order.province)}</p>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="font-bold text-base text-karoo-ink">${order.total > 0 ? `R${order.total}` : 'Quote'}</span>
                      <select onchange="updateOrderStatus('${order.id}', this.value)" class="px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${order.status === 'Delivered' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-karoo-primary bg-karoo-panel/60 text-karoo-ink'}">
                        ${statuses.map(s => `<option value="${s}" ${order.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="flex flex-col sm:flex-row gap-3 items-start">
                    ${order.referenceImage ? `<img src="${order.referenceImage}" alt="Reference design" class="w-20 h-20 object-cover rounded-lg border border-karoo-border shrink-0" />` : ''}
                    <p class="text-xs text-karoo-muted"><span class="font-bold text-karoo-ink">Design / Tailoring Note:</span> ${escapeHTML(order.customNote)}</p>
                  </div>
                  <div class="space-y-1 pt-1">
                    ${(order.items || []).map(item => `
                      <div class="flex justify-between text-xs">
                        <span>${item.qty}x ${escapeHTML(item.title)} (${escapeHTML(item.colorAndSize)})</span>
                        <span class="font-semibold">${item.price > 0 ? `R${item.price * item.qty}` : 'Quote'}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- TAB 2: WALK-IN ORDER -->
          ${state.ownerSubTab === 'walkin' ? `
            <form onsubmit="handleWalkInSubmit(event)" class="bg-white rounded-2xl border border-karoo-border p-6 max-w-2xl space-y-4 text-xs animate-scale-in">
              <h2 class="font-editorial text-2xl font-semibold text-karoo-ink">Record Walk-in Studio Order</h2>

              <div>
                <label class="block font-semibold mb-1">Order Type</label>
                <select id="walkinType" onchange="toggleWalkInType(this.value)" class="w-full px-3 py-2.5 rounded-lg border border-karoo-primary bg-karoo-panel/40 font-semibold">
                  <option value="catalog">Existing Store Garment</option>
                  <option value="custom">Custom Client Design</option>
                </select>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold mb-1">Customer Name</label>
                  <input id="walkinName" type="text" required placeholder="e.g. Thabo Ndlovu" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
                </div>
                <div>
                  <label class="block font-semibold mb-1">Phone Number</label>
                  <input id="walkinPhone" type="tel" required placeholder="+27 71 000 0000" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
                </div>
              </div>

              <div id="walkinCatalogFields" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="sm:col-span-2">
                  <label class="block font-semibold mb-1">Select Garment</label>
                  <select id="walkinProduct" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
                    ${state.products.map(p => `<option value="${p.id}">${escapeHTML(p.title)} (R${p.price})</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Quantity</label>
                  <input id="walkinQty" type="number" min="1" value="1" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
                </div>
              </div>

              <div id="walkinCustomFields" class="hidden space-y-3 p-4 rounded-xl bg-karoo-bg border border-karoo-border">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block font-semibold mb-1">Custom Design Name</label>
                    <input id="walkinCustomTitle" type="text" placeholder="e.g. Custom Ruffled Poncho" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Agreed Price (ZAR)</label>
                    <input id="walkinCustomPrice" type="number" min="0" placeholder="e.g. 450" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white" />
                  </div>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Design Description</label>
                  <textarea id="walkinCustomDesc" rows="3" placeholder="Describe the custom design, colours, stitch pattern, and measurements..." class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white"></textarea>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Reference Picture (Optional - PNG or JPEG)</label>
                  <input id="walkinCustomImage" type="file" accept="image/png, image/jpeg" class="w-full px-3 py-2 rounded-lg border border-karoo-border bg-white text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-karoo-primary file:text-white file:font-semibold" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block font-semibold mb-1">Size / Fit</label>
                  <select id="walkinSize" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
                    <option>Size S</option><option selected>Size M</option><option>Size L</option><option>Size XL</option><option>One Size</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Payment Method</label>
                  <select id="walkinPayment" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
                    <option>Cash (Studio)</option><option>Card Machine</option><option>Instant EFT</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Initial Status</label>
                  <select id="walkinStatus" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border bg-white">
                    ${statuses.map(s => `<option value="${s}">${s}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div id="walkinGeneralNoteWrap">
                <label class="block font-semibold mb-1">Custom Sizing / Colour Note</label>
                <input id="walkinNote" type="text" placeholder="e.g. Extra wide brim, navy wool" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
              </div>

              <button type="submit" class="px-6 py-3 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold uppercase tracking-wider">
                Save Walk-in Order
              </button>
            </form>
          ` : ''}

          <!-- TAB 3: MANAGE ITEMS -->
          ${state.ownerSubTab === 'catalog' ? `
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onsubmit="handleCatalogSubmit(event)" class="xl:col-span-5 bg-white rounded-2xl border border-karoo-border p-5 space-y-3.5 text-xs h-fit animate-scale-in">
                <div class="flex items-center justify-between">
                  <h2 class="font-editorial text-2xl font-semibold">${editingItem ? 'Edit Garment' : 'Add New Garment'}</h2>
                  ${editingItem ? `<button type="button" onclick="cancelEditProduct()" class="text-rose-600 font-semibold hover:underline">Cancel Edit</button>` : ''}
                </div>
                <div>
                  <label class="block font-semibold mb-1">Item Name</label>
                  <input id="prodTitle" type="text" required value="${editingItem ? escapeHTML(editingItem.title) : ''}" placeholder="e.g. Karoo Mohair Cardigan" class="w-full px-3 py-2 rounded-lg border border-karoo-border" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block font-semibold mb-1">Price (ZAR)</label>
                    <input id="prodPrice" type="number" min="1" required value="${editingItem ? editingItem.price : ''}" placeholder="250" class="w-full px-3 py-2 rounded-lg border border-karoo-border" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Craft Hours</label>
                    <input id="prodHours" type="number" min="1" value="${editingItem ? (editingItem.craftHours || 14) : 14}" class="w-full px-3 py-2 rounded-lg border border-karoo-border" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block font-semibold mb-1">Category</label>
                    <select id="prodCategory" class="w-full px-3 py-2 rounded-lg border border-karoo-border bg-white">
                      ${['Hats & Beanies', 'Tops & Camisoles', 'Bags & Accessories', 'Scarves'].map(c => `<option value="${c}" ${editingItem && editingItem.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Badge</label>
                    <select id="prodBadge" class="w-full px-3 py-2 rounded-lg border border-karoo-border bg-white">
                      ${['MADE TO ORDER', 'READY TO DISPATCH', 'LIMITED KAROO DYE', 'EDITION 2025'].map(b => `<option value="${b}" ${editingItem && editingItem.badge === b ? 'selected' : ''}>${b}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Fiber / Material Subtitle</label>
                  <input id="prodFiber" type="text" value="${editingItem ? escapeHTML(editingItem.fiberSub || '') : ''}" placeholder="e.g. PURE WOOL · HAND-CROCHET" class="w-full px-3 py-2 rounded-lg border border-karoo-border" />
                </div>
                <div class="p-3 rounded-xl bg-karoo-bg border border-karoo-border space-y-2">
                  <label class="block font-semibold text-karoo-ink">Upload Picture (PNG or JPEG)</label>
                  <input id="prodImageFile" type="file" accept="image/png, image/jpeg" class="w-full text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:bg-karoo-primary file:text-white file:font-semibold" />
                  <p class="text-[10px] text-karoo-muted uppercase font-bold text-center">— OR PASTE IMAGE URL —</p>
                  <input id="prodImage" type="url" value="${editingItem && !editingItem.image.startsWith('data:') ? escapeHTML(editingItem.image) : ''}" placeholder="https://images.unsplash.com/..." class="w-full px-3 py-2 rounded-lg border border-karoo-border bg-white" />
                </div>
                <button type="submit" class="w-full py-3 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold uppercase tracking-wider">
                  ${editingItem ? 'Update Item' : 'Add Item to Store'}
                </button>
              </form>

              <div class="xl:col-span-7 space-y-3">
                ${state.products.map((p, idx) => `
                  <div style="animation-delay: ${idx * 35}ms" class="order-card animate-fade-up bg-white rounded-xl border border-karoo-border p-3.5 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <img src="${p.image}" alt="${escapeHTML(p.title)}" class="w-14 h-16 rounded-lg object-cover bg-stone-100 shrink-0" />
                      <div class="min-w-0">
                        <h4 class="font-editorial text-lg font-semibold text-karoo-ink truncate">${escapeHTML(p.title)}</h4>
                        <p class="text-xs text-karoo-muted">R${p.price} • ${escapeHTML(p.category)} • ${escapeHTML(p.badge)}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <button onclick="startEditProduct('${p.id}')" class="px-3 py-1.5 rounded-lg border border-karoo-border text-xs font-semibold hover:bg-karoo-panel">Edit</button>
                      <button onclick="handleDeleteProduct('${p.id}')" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100">Delete</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- TAB 4: SPECIALS & SALES -->
          ${state.ownerSubTab === 'sales' ? `
            <form onsubmit="handleSaleSubmit(event)" class="bg-white rounded-2xl border border-karoo-border p-6 max-w-xl space-y-4 text-xs animate-scale-in">
              <h2 class="font-editorial text-2xl font-semibold text-karoo-ink">Storewide Special / Sale</h2>
              <p class="text-karoo-muted">Activate a sale banner on the storefront and automatically discount all item prices.</p>
              <label class="flex items-center gap-2.5 font-semibold text-sm cursor-pointer">
                <input id="saleActive" type="checkbox" ${state.activeSale.active ? 'checked' : ''} class="w-4 h-4 accent-karoo-primary" />
                <span>Enable Storewide Sale</span>
              </label>
              <div>
                <label class="block font-semibold mb-1">Sale Title / Banner Text</label>
                <input id="saleTitle" type="text" required value="${escapeHTML(state.activeSale.title || 'Karoo Winter Special')}" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Discount Percentage (%)</label>
                <input id="salePercent" type="number" min="0" max="80" required value="${state.activeSale.discountPercent || 15}" class="w-full px-3 py-2.5 rounded-lg border border-karoo-border" />
              </div>
              <button type="submit" class="px-6 py-3 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold uppercase tracking-wider">
                Save Sale Settings
              </button>
            </form>
          ` : ''}

        </div>
      </div>
    </div>
  `;
}