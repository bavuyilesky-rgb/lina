import { PRODUCTS } from '../products.js';
import { state } from '../state.js';

export function renderSavedView() {
  const savedProducts = PRODUCTS.filter(p => state.wishlist.includes(p.id));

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
          <div class="col-span-full bg-white rounded-2xl p-10 text-center border border-karoo-border space-y-3">
            <p class="font-editorial text-2xl text-karoo-ink">No saved garments yet</p>
            <p class="text-xs text-karoo-muted">Tap the heart icon on any handcrafted piece to curate your personal archive.</p>
            <button onclick="switchTab('collection')" class="px-4 py-2 rounded-lg bg-karoo-primary text-white text-xs font-semibold">Browse Collection</button>
          </div>
        ` : savedProducts.map(item => `
          <div class="bg-white rounded-2xl border border-karoo-border overflow-hidden flex flex-col justify-between garment-card">
            <div onclick="openProductDetail(${item.id})" class="relative aspect-[4/5] bg-stone-100 cursor-pointer">
              <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover" />
              <button onclick="event.stopPropagation(); toggleWishlist(${item.id})" class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-600 shadow">
                <i data-lucide="heart" class="w-4 h-4 fill-current"></i>
              </button>
            </div>
            <div class="p-4 space-y-2">
              <p class="text-[10px] uppercase tracking-wider text-karoo-muted">${item.fiberSub}</p>
              <h3 onclick="openProductDetail(${item.id})" class="font-editorial text-lg font-semibold text-karoo-ink cursor-pointer">${item.title}</h3>
              <div class="pt-2 border-t border-karoo-border flex items-center justify-between">
                <span class="font-bold text-sm">R${item.price}</span>
                <button onclick="addToBag(${item.id})" class="px-3 py-1.5 rounded-lg bg-karoo-primary text-white text-xs font-semibold">Move to Bag +</button>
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

      <div class="bg-karoo-panel/80 border border-karoo-border rounded-xl p-4 flex items-start gap-3">
        <i data-lucide="hourglass" class="w-5 h-5 text-karoo-primaryDark shrink-0 mt-0.5"></i>
        <div class="text-xs sm:text-sm">
          <p class="font-bold text-karoo-ink">Estimated Dispatch: Nov 18-24</p>
          <p class="text-karoo-muted mt-0.5">Your artisans in Mthatha have been reserved to weave your edition.</p>
        </div>
      </div>

      <div class="space-y-4">
        ${state.bag.length === 0 ? `
          <div class="bg-white rounded-2xl border border-karoo-border p-10 text-center space-y-3">
            <p class="font-editorial text-2xl text-karoo-ink">Your Handcrafted Bag is empty</p>
            <p class="text-xs text-karoo-muted">Explore our Karoo Highlands series to reserve an artisan loom.</p>
            <button onclick="switchTab('collection')" class="px-5 py-2.5 rounded-xl bg-karoo-primary text-white text-xs font-semibold uppercase tracking-wider">Explore Collection</button>
          </div>
        ` : state.bag.map((item, idx) => `
          <div class="bg-white rounded-2xl border border-karoo-border p-4 shadow-2xs space-y-3">
            <div class="flex gap-3.5 items-start">
              <img onclick="openProductDetail(${item.productId})" src="${item.image}" alt="${item.title}" class="w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-cover shrink-0 cursor-pointer bg-stone-100" />
              <div class="flex-grow min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <span class="inline-block px-2.5 py-0.5 rounded-md bg-karoo-panel text-karoo-primaryDark text-[10px] font-bold">${item.badge}</span>
                  <button onclick="removeBagItem(${idx})" class="text-karoo-muted hover:text-karoo-ink p-0.5" title="Remove"><i data-lucide="x" class="w-4 h-4"></i></button>
                </div>
                <h3 onclick="openProductDetail(${item.productId})" class="font-editorial text-lg font-semibold text-karoo-ink mt-1 cursor-pointer hover:text-karoo-primary">${item.title}</h3>
                <p class="font-bold text-xs text-karoo-ink">R${item.price} ZAR</p>
                <div class="mt-2 p-2.5 rounded-lg bg-karoo-bg/70 border border-karoo-border/80 text-[11px] space-y-0.5 text-karoo-muted">
                  <p class="text-karoo-ink font-medium">• ${item.colorAndSize}</p>
                  <p>${item.artisanNote}</p>
                  <p class="font-semibold text-karoo-ink">${item.customNote}</p>
                </div>
              </div>
            </div>
            <div class="pt-2.5 border-t border-karoo-border/70 flex items-center justify-between text-xs">
              <div class="flex items-center gap-3">
                <span class="text-[10px] uppercase tracking-wider text-karoo-muted font-semibold">LOOM GAUGE:</span>
                <span class="font-medium text-karoo-ink">${item.loomGauge}</span>
              </div>
              <div class="flex items-center border border-karoo-border rounded-lg bg-karoo-bg/50">
                <button onclick="changeBagQty(${idx}, -1)" class="px-2.5 py-1 text-karoo-ink hover:bg-karoo-panel rounded-l-lg font-bold">−</button>
                <span class="px-3 py-1 font-semibold text-karoo-ink">${item.qty}</span>
                <button onclick="changeBagQty(${idx}, 1)" class="px-2.5 py-1 text-karoo-ink hover:bg-karoo-panel rounded-r-lg font-bold">+</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="space-y-2.5 pt-2">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-karoo-ink">Sensory &amp; Care Enhancements</span>
          <span class="text-karoo-muted">Optional rituals</span>
        </div>
        <div class="bg-karoo-panel/60 border border-karoo-border rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-karoo-primaryDark">
            <i data-lucide="heart-handshake" class="w-4 h-4"></i>
            <span>ARTISAN COLLECTIVE ENDOWMENT</span>
          </div>
          <p class="text-xs text-karoo-ink leading-relaxed">100% of this contribution goes to our craftswomen guild in Mthatha to fund solar yarn spinners.</p>
          <div class="grid grid-cols-4 gap-2">
            ${endowments.map(e => `
              <button onclick="setEndowment(${e.val})" class="py-2 px-3 rounded-lg border text-xs font-semibold transition ${state.endowmentAmount === e.val ? 'border-karoo-primary bg-karoo-primary text-white shadow-2xs' : 'border-karoo-border bg-white text-karoo-ink hover:bg-karoo-panel'}">
                ${e.label}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-karoo-border p-5 space-y-3 shadow-2xs">
        <h2 class="text-xs font-bold uppercase tracking-wider text-karoo-ink">Payment Receipt</h2>
        <div class="space-y-2 text-xs sm:text-sm">
          <div class="flex justify-between text-karoo-muted">
            <span>Subtotal (${totalItems} ${totalItems === 1 ? 'item' : 'items'})</span>
            <span class="font-semibold text-karoo-ink">R${subtotal}</span>
          </div>
          <div class="flex justify-between items-center text-karoo-muted">
            <span>Courier Freight (South Africa)</span>
            <span class="inline-flex items-center gap-1 font-bold text-karoo-ink text-xs">
              <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-karoo-primary"></i>COMPLIMENTARY
            </span>
          </div>
          <div class="flex justify-between text-karoo-muted">
            <span>Artisan Gratitude Endowment</span>
            <span class="font-semibold text-karoo-ink">R${activeEndowment}</span>
          </div>
        </div>
        <div class="border-t border-karoo-border pt-3 flex items-baseline justify-between">
          <div>
            <p class="text-sm font-bold text-karoo-ink">Total Payment</p>
            <p class="text-[11px] text-karoo-muted">Includes 15% VAT</p>
          </div>
          <div class="text-right">
            <span class="font-editorial text-2xl font-bold text-karoo-ink">R${grandTotal}</span>
            <span class="block text-[10px] font-semibold text-karoo-muted uppercase">ZAR</span>
          </div>
        </div>
      </div>

      <div class="space-y-3 text-center pt-2">
        <p class="text-[11px] font-bold uppercase tracking-widest text-karoo-muted">SOUTH AFRICAN CONSCIOUS PAYMENT GATEWAYS</p>
        <div class="grid grid-cols-3 gap-2.5">
          ${gateways.map(g => `
            <button onclick="selectGateway('${g}')" class="py-3 px-2 rounded-xl bg-white text-xs font-semibold text-karoo-ink transition ${state.selectedGateway === g ? 'border-2 border-karoo-primary shadow-2xs' : 'border border-karoo-border hover:bg-karoo-panel'}">
              ${g}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="pt-2 space-y-2">
        <button onclick="openCheckoutModal()" class="w-full py-4 px-6 rounded-xl bg-karoo-primaryDark hover:bg-karoo-ink text-white font-semibold text-sm flex items-center justify-between shadow-lg transition">
          <span>Proceed to Checkout</span>
          <div class="flex items-center gap-2 font-bold">
            <span>R${grandTotal}</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </div>
        </button>
        <div class="flex items-center justify-center gap-1.5 text-[11px] text-karoo-muted">
          <i data-lucide="lock" class="w-3.5 h-3.5"></i>
          <span>Secure 256-Bit Encrypted South African Checkout</span>
        </div>
      </div>
    </section>
  `;
}

export function renderOwnerView() {
  const orders = state.ownerOrders;
  const weavingCount = orders.filter(o => o.status === 'Weaving').length;
  const readyCount = orders.filter(o => o.status === 'Ready to Dispatch').length;
  const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const statuses = ["Order Received", "Weaving", "Ready to Dispatch", "Dispatched"];

  return `
    <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-karoo-border pb-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-widest text-karoo-primary">LINA'S STUDIO CONTROL</span>
          <h1 class="font-editorial text-3xl font-semibold text-karoo-ink">Order &amp; Weaving Queue</h1>
        </div>
        <button onclick="switchTab('collection')" class="px-4 py-2 rounded-lg border border-karoo-border bg-white text-xs font-semibold text-karoo-ink hover:bg-karoo-panel transition">
          Back to Storefront
        </button>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div class="bg-white p-4 rounded-xl border border-karoo-border">
          <p class="text-[11px] uppercase font-bold text-karoo-muted">Total Orders</p>
          <p class="font-editorial text-3xl font-bold text-karoo-ink mt-1">${orders.length}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-karoo-border">
          <p class="text-[11px] uppercase font-bold text-karoo-muted">In Weaving</p>
          <p class="font-editorial text-3xl font-bold text-karoo-primary mt-1">${weavingCount}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-karoo-border">
          <p class="text-[11px] uppercase font-bold text-karoo-muted">Ready to Dispatch</p>
          <p class="font-editorial text-3xl font-bold text-emerald-700 mt-1">${readyCount}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-karoo-border">
          <p class="text-[11px] uppercase font-bold text-karoo-muted">Total Value (ZAR)</p>
          <p class="font-editorial text-3xl font-bold text-karoo-ink mt-1">R${totalRev}</p>
        </div>
      </div>

      <div class="space-y-4">
        ${orders.length === 0 ? `
          <div class="bg-white rounded-2xl border border-karoo-border p-10 text-center space-y-2">
            <p class="font-editorial text-2xl text-karoo-ink">No orders in the queue yet</p>
            <p class="text-xs text-karoo-muted">New customer commissions will appear here in real time.</p>
          </div>
        ` : orders.map(order => `
          <div class="bg-white rounded-2xl border border-karoo-border p-5 shadow-2xs space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-karoo-border pb-3">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-karoo-muted">Order #${order.id.slice(0, 6).toUpperCase()}</p>
                <h3 class="font-editorial text-xl font-semibold text-karoo-ink">${order.customerName}</h3>
                <p class="text-xs text-karoo-muted">${order.phone} • ${order.address}, ${order.province}</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-bold text-base text-karoo-ink">R${order.total}</span>
                <select onchange="updateOrderStatus('${order.id}', this.value)" class="px-3 py-2 rounded-lg border border-karoo-primary bg-karoo-panel/60 text-xs font-semibold text-karoo-ink focus:outline-none cursor-pointer">
                  ${statuses.map(s => `<option value="${s}" ${order.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="p-3 rounded-lg bg-karoo-bg border border-karoo-border/80 text-xs">
              <span class="font-bold text-karoo-ink">Tailoring Note:</span>
              <span class="text-karoo-muted">${order.customNote}</span>
            </div>
            <div class="space-y-2">
              ${(order.items || []).map(item => `
                <div class="flex items-center justify-between text-xs">
                  <span class="text-karoo-ink font-medium">${item.qty}x ${item.title} <span class="text-karoo-muted">(${item.colorAndSize})</span></span>
                  <span class="font-semibold text-karoo-ink">R${item.price * item.qty}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}