import { state, getEffectivePrice } from '../state.js';

function renderPriceTag(basePrice) {
  const finalPrice = getEffectivePrice(basePrice);
  if (finalPrice < basePrice) {
    return `
      <div class="flex items-baseline gap-1.5">
        <span class="font-bold text-sm sm:text-base text-rose-600">R${finalPrice}</span>
        <span class="text-[11px] text-karoo-muted line-through">R${basePrice}</span>
      </div>
    `;
  }
  return `<span class="font-bold text-sm sm:text-base text-karoo-ink">R${basePrice}</span>`;
}

function renderSkeletonCards(count = 8) {
  return Array.from({ length: count }).map(() => `
    <div class="bg-white rounded-2xl border border-karoo-border overflow-hidden flex flex-col justify-between shadow-2xs animate-pulse">
      <div class="aspect-[4/5] bg-karoo-panel/80 w-full"></div>
      <div class="p-3.5 sm:p-4 space-y-3">
        <div class="space-y-2">
          <div class="h-2.5 w-2/3 bg-karoo-panel rounded"></div>
          <div class="h-4 w-5/6 bg-karoo-border rounded"></div>
          <div class="h-2.5 w-1/2 bg-karoo-panel rounded"></div>
        </div>
        <div class="pt-2 border-t border-karoo-border/60 flex items-center justify-between">
          <div class="h-4 w-12 bg-karoo-border rounded"></div>
          <div class="h-7 w-16 bg-karoo-panel rounded-lg"></div>
        </div>
      </div>
    </div>
  `).join('');
}

function renderDetailSkeleton() {
  return `
    <section class="max-w-5xl mx-auto px-0 sm:px-6 lg:px-8 pb-12 animate-pulse">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 bg-karoo-bg sm:mt-4">
        <div class="lg:col-span-6">
          <div class="bg-karoo-panel/80 sm:rounded-2xl aspect-[4/5] max-h-[540px] w-full"></div>
        </div>
        <div class="lg:col-span-6 px-4 sm:px-0 pt-5 lg:pt-0 space-y-5">
          <div class="space-y-2">
            <div class="h-3 w-32 bg-karoo-panel rounded"></div>
            <div class="h-9 w-3/4 bg-karoo-border rounded"></div>
            <div class="h-6 w-28 bg-karoo-panel rounded"></div>
          </div>
          <div class="h-24 w-full bg-karoo-panel/60 rounded-xl"></div>
          <div class="flex gap-3">
            <div class="w-9 h-9 rounded-full bg-karoo-border"></div>
            <div class="w-9 h-9 rounded-full bg-karoo-border"></div>
            <div class="w-9 h-9 rounded-full bg-karoo-border"></div>
            <div class="w-9 h-9 rounded-full bg-karoo-border"></div>
          </div>
          <div class="grid grid-cols-5 gap-2">
            <div class="h-10 bg-karoo-panel rounded-lg"></div>
            <div class="h-10 bg-karoo-panel rounded-lg"></div>
            <div class="h-10 bg-karoo-panel rounded-lg"></div>
            <div class="h-10 bg-karoo-panel rounded-lg"></div>
            <div class="h-10 bg-karoo-panel rounded-lg"></div>
          </div>
          <div class="h-14 w-full bg-karoo-border rounded-xl"></div>
        </div>
      </div>
    </section>
  `;
}

export function renderHomeView() {
  return `
    <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 animate-fade-up">
      <div class="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-lg border border-karoo-border bg-karoo-ink text-white">
        <div class="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] bg-stone-900 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1200&q=85" alt="Obsidian Wave Crochet Bucket Hat" class="w-full h-full object-cover opacity-90 hover:scale-105 transition duration-700" />
          <div class="absolute top-4 left-4 bg-white/95 text-karoo-ink px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase shadow">
            AUTUMN / WINTER 25 • CAPSULE IV
          </div>
          <div class="absolute bottom-3 right-4 bg-black/60 backdrop-blur-xs text-white/90 px-3 py-1 rounded text-xs">
            Nieu-Bethesda &amp; Mthatha Ateliers
          </div>
        </div>
        <div class="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-gradient-to-b from-[#18202C] to-[#10161F]">
          <div class="space-y-4">
            <span class="text-xs uppercase tracking-widest text-karoo-primary font-semibold">Series 04 / Karoo Highlands</span>
            <h1 class="font-editorial text-3xl sm:text-4xl lg:text-5xl leading-tight font-semibold text-white">
              Slow Handcraft &amp; Raw Slub Fibers
            </h1>
            <p class="text-sm text-slate-300 leading-relaxed">
              Each garment is gently hand-crocheted across 14 to 38 hours by our Eastern Cape craftswomen guild using certified Karoo wool, kid mohair, and botanical fynbos dyes.
            </p>
          </div>
          <div class="pt-6 space-y-3">
            <button onclick="switchTab('collection')" class="w-full py-3.5 px-6 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold text-xs sm:text-sm tracking-widest uppercase transition flex items-center justify-center gap-2 shadow-md">
              <span>EXPLORE THE NEW CAPSULE</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-xl border border-karoo-border flex items-start gap-3.5">
          <div class="p-2.5 rounded-lg bg-karoo-panel text-karoo-primary"><i data-lucide="compass" class="w-5 h-5"></i></div>
          <div>
            <h4 class="font-editorial text-lg font-semibold">Graaff-Reinet &amp; Mthatha Guilds</h4>
            <p class="text-xs text-karoo-muted leading-relaxed mt-1">Direct living-wage partnerships with independent women weavers across the Eastern Cape.</p>
          </div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-karoo-border flex items-start gap-3.5">
          <div class="p-2.5 rounded-lg bg-karoo-panel text-karoo-primary"><i data-lucide="sprout" class="w-5 h-5"></i></div>
          <div>
            <h4 class="font-editorial text-lg font-semibold">Karoo Botanical Extraction</h4>
            <p class="text-xs text-karoo-muted leading-relaxed mt-1">Yarns are cold-dipped in fynbos, wild rosemary, and cedar bark with zero synthetic runoff.</p>
          </div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-karoo-border flex items-start gap-3.5">
          <div class="p-2.5 rounded-lg bg-karoo-panel text-karoo-primary"><i data-lucide="package-search" class="w-5 h-5"></i></div>
          <div>
            <h4 class="font-editorial text-lg font-semibold">Live Order Tracking</h4>
            <p class="text-xs text-karoo-muted leading-relaxed mt-1">Follow your custom garment from yarn selection to weaving and courier dispatch.</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function getProductCardsHTML() {
  if (state.isLoadingProducts) {
    return renderSkeletonCards(8);
  }

  const searchVal = state.searchQuery.trim().toLowerCase();

  let filtered = state.products.filter(item => {
    const matchesCat = state.activeCategory === 'all' || item.category === state.activeCategory;
    const matchesAvail = state.activeAvailFilter === 'all' || item.badge === state.activeAvailFilter;
    const matchesSearch = !searchVal ||
      item.title.toLowerCase().includes(searchVal) ||
      (item.fiberSub || '').toLowerCase().includes(searchVal) ||
      (item.gaugeLabel || '').toLowerCase().includes(searchVal) ||
      (item.badge || '').toLowerCase().includes(searchVal);
    return matchesCat && matchesAvail && matchesSearch;
  });

  if (state.sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (state.sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (state.sortBy === 'hours-desc') filtered.sort((a, b) => (b.craftHours || 0) - (a.craftHours || 0));

  if (filtered.length === 0) {
    return `
      <div class="col-span-full bg-white rounded-2xl p-10 text-center border border-karoo-border space-y-3">
        <p class="font-editorial text-2xl text-karoo-ink">No matching handcrafts found</p>
        <p class="text-xs text-karoo-muted">Try clearing your search or exploring all Karoo Highland fibers.</p>
        <button onclick="resetFilters()" class="px-4 py-2 rounded-lg bg-karoo-primary text-white text-xs font-semibold">Show All Pieces</button>
      </div>
    `;
  }

  return filtered.map((item, idx) => {
    const idStr = String(item.id);
    const isSaved = state.wishlist.includes(idStr);
    const badgeWords = (item.badge || 'HANDCRAFTED').split(' ');
    const line1 = badgeWords.slice(0, 2).join(' ');
    const line2 = badgeWords.slice(2).join(' ');

    return `
      <article style="animation-delay: ${idx * 45}ms" class="garment-card animate-fade-up bg-white rounded-2xl border border-karoo-border overflow-hidden flex flex-col justify-between shadow-2xs">
        <div onclick="openProductDetail('${idStr}')" class="relative aspect-[4/5] bg-stone-100 overflow-hidden cursor-pointer">
          <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover" loading="lazy" />
          <div class="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 pointer-events-none">
            <span class="bg-karoo-panel/95 backdrop-blur-xs text-karoo-ink text-[9px] sm:text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-md shadow-2xs">${line1}</span>
            ${line2 ? `<span class="bg-karoo-panel/95 backdrop-blur-xs text-karoo-ink text-[9px] sm:text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-md shadow-2xs">${line2}</span>` : ''}
            ${state.activeSale.active && state.activeSale.discountPercent > 0 ? `<span class="bg-rose-600 text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-md">-${state.activeSale.discountPercent}% SALE</span>` : ''}
          </div>
          <button onclick="event.stopPropagation(); toggleWishlist('${idStr}')" class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs transition ${isSaved ? 'text-rose-600' : 'text-karoo-ink'}" title="Save to Wishlist">
            <i data-lucide="heart" class="w-4 h-4 ${isSaved ? 'fill-current' : ''}"></i>
          </button>
        </div>
        <div class="p-3.5 sm:p-4 flex-grow flex flex-col justify-between space-y-3">
          <div onclick="openProductDetail('${idStr}')" class="cursor-pointer space-y-1">
            <p class="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-karoo-muted line-clamp-1">${item.fiberSub || 'LOCAL WOOL'}</p>
            <h3 class="font-editorial text-base sm:text-lg font-semibold text-karoo-ink leading-snug line-clamp-2">${item.title}</h3>
            <div class="flex items-center gap-1 text-[11px] text-karoo-muted pt-0.5">
              <i data-lucide="${item.statusIcon || 'clock'}" class="w-3 h-3 text-karoo-primary shrink-0"></i>
              <span class="truncate">${item.statusText || 'Handcrafted'}</span>
            </div>
          </div>
          <div class="pt-2 border-t border-karoo-border/60 flex items-center justify-between gap-2">
            ${renderPriceTag(item.price)}
            <button onclick="addToBag('${idStr}')" class="px-3 py-1.5 rounded-lg bg-karoo-primary hover:bg-karoo-primaryDark text-white text-xs font-semibold transition flex items-center gap-1 shadow-2xs">
              <span>Bag</span><span>+</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

export function renderCollectionView() {
  const allLabel = state.isLoadingProducts ? 'All Pieces' : `All Pieces (${state.products.length})`;
  const categories = [
    { key: 'all', label: allLabel },
    { key: 'Hats & Beanies', label: 'Hats & Beanies' },
    { key: 'Tops & Camisoles', label: 'Tops & Camisoles' },
    { key: 'Bags & Accessories', label: 'Bags & Accessories' },
    { key: 'Scarves', label: 'Scarves & Wraps' }
  ];

  const availOptions = [
    { key: 'all', label: 'All Availability' },
    { key: 'READY TO DISPATCH', label: 'Ready to Dispatch' },
    { key: 'MADE TO ORDER', label: 'Made to Order' },
    { key: 'LIMITED KAROO DYE', label: 'Limited Karoo Dye' }
  ];

  return `
    <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-6 animate-fade-up">
      ${state.activeSale.active && state.activeSale.discountPercent > 0 ? `
        <div class="bg-karoo-ink text-white rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
          <div class="flex items-center gap-2.5 text-xs sm:text-sm">
            <span class="px-2 py-0.5 rounded bg-rose-600 text-[10px] font-bold uppercase tracking-wider">SPECIAL</span>
            <span class="font-semibold">${state.activeSale.title}: ${state.activeSale.discountPercent}% OFF all handcrafted pieces</span>
          </div>
        </div>
      ` : ''}

      <div class="relative">
        <i data-lucide="search" class="w-4 h-4 text-karoo-muted absolute left-4 top-1/2 -translate-y-1/2"></i>
        <input id="searchInput" type="text" value="${state.searchQuery}" oninput="handleSearchInput(this.value)" placeholder="Search natural fibers, stitch gauge, garment..." class="w-full pl-11 pr-10 py-3 bg-white rounded-xl border border-karoo-border text-sm text-karoo-ink placeholder-karoo-muted focus:outline-none focus:ring-2 focus:ring-karoo-primary transition shadow-2xs" />
        <button id="clearSearchBtn" onclick="clearSearch()" class="${state.searchQuery ? '' : 'hidden'} absolute right-3 top-1/2 -translate-y-1/2 text-karoo-muted hover:text-karoo-ink p-1">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        ${categories.map(c => `
          <button onclick="setCategory('${c.key}')" class="shrink-0 px-5 py-2 rounded-full text-xs font-semibold transition ${state.activeCategory === c.key ? 'bg-karoo-primary text-white shadow-xs' : 'bg-white text-karoo-ink border border-karoo-border hover:bg-karoo-panel'}">
            ${c.label}
          </button>
        `).join('')}
      </div>

      <div class="bg-karoo-panel/80 rounded-xl px-3.5 py-2.5 border border-karoo-border flex flex-wrap items-center justify-between gap-2 text-xs text-karoo-ink">
        <button onclick="toggleGaugeFilter()" class="flex items-center gap-1.5 font-medium hover:text-karoo-primary transition">
          <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5 text-karoo-primary"></i>
          <span>${state.activeAvailFilter === 'all' ? 'Filter (Gauge & Fiber)' : `Filter: ${state.activeAvailFilter}`}</span>
        </button>

        <div class="flex items-center gap-1.5">
          <span class="text-karoo-muted hidden sm:inline">Sort:</span>
          <select onchange="handleSortChange(this.value)" class="bg-transparent font-semibold text-karoo-ink focus:outline-none cursor-pointer">
            <option value="curated" ${state.sortBy === 'curated' ? 'selected' : ''}>Artisan Curated</option>
            <option value="price-asc" ${state.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
            <option value="price-desc" ${state.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            <option value="hours-desc" ${state.sortBy === 'hours-desc' ? 'selected' : ''}>Craft Hours Invested</option>
          </select>
        </div>

        <div class="flex items-center gap-1.5 text-karoo-ink font-medium">
          <i data-lucide="truck" class="w-3.5 h-3.5 text-karoo-primary"></i>
          <span>SA Courier</span>
        </div>
      </div>

      <div id="gaugeFilterBox" class="${state.showGaugeFilter ? '' : 'hidden'} bg-white p-4 rounded-xl border border-karoo-border shadow-xs space-y-3 animate-scale-in">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-karoo-muted">Filter by Stitch Gauge &amp; Dispatch</span>
          <button onclick="resetFilters()" class="text-xs text-karoo-primary font-semibold hover:underline">Reset All</button>
        </div>
        <div class="flex flex-wrap gap-2">
          ${availOptions.map(a => `
            <button onclick="setAvailabilityFilter('${a.key}')" class="px-3 py-1.5 rounded-lg text-xs font-medium transition ${state.activeAvailFilter === a.key ? 'bg-karoo-primary text-white' : 'bg-karoo-bg text-karoo-ink hover:bg-karoo-panel'}">
              ${a.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="border-l-2 border-karoo-primary pl-4 py-1 space-y-1">
        <p class="text-[11px] font-bold tracking-widest uppercase text-karoo-primary">SERIES 04 / KAROO HIGHLANDS</p>
        <h1 class="font-editorial text-2xl sm:text-3xl font-semibold text-karoo-ink leading-snug">Slow Handcraft &amp; Raw Slub Fibers</h1>
        <p class="text-xs sm:text-sm text-karoo-muted max-w-2xl leading-relaxed">Each item is gently hand-crocheted across 14 to 38 hours using certified local wool and plant dyes.</p>
      </div>

      <div id="collectionGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        ${getProductCardsHTML()}
      </div>
    </section>
  `;
}

export function renderDetailView() {
  if (state.isLoadingProducts || state.products.length === 0) {
    return renderDetailSkeleton();
  }

  const product = state.products.find(p => String(p.id) === String(state.currentDetailProductId)) || state.products[0];
  const idStr = String(product.id);
  const isSaved = state.wishlist.includes(idStr);
  const effectivePrice = getEffectivePrice(product.price);
  const colors = [
    { name: 'Oatmeal Undyed & Cedar', hex: '#E5DEC9' },
    { name: 'Karoo Terracotta', hex: '#B85D3B' },
    { name: 'Obsidian Charcoal', hex: '#4A4E54' },
    { name: 'Cobalt & Sky', hex: '#5B87B5' }
  ];
  const sizes = ['XS', 'S', 'M', 'L', 'XL'];

  return `
    <section class="max-w-5xl mx-auto px-0 sm:px-6 lg:px-8 pb-12 animate-fade-up">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 bg-karoo-bg sm:mt-4">
        <div class="lg:col-span-6">
          <div class="relative bg-stone-200 sm:rounded-2xl overflow-hidden shadow-xs aspect-[4/5] max-h-[540px] w-full">
            <img src="${product.image}" alt="${product.title}" class="w-full h-full object-cover" />
            <div class="absolute top-4 left-4 right-4 flex flex-col gap-2 items-start pointer-events-none">
              <div class="bg-white/95 backdrop-blur-xs text-karoo-ink px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-karoo-primary"></span>
                <span>${product.craftHours || 14} Craft Hours Invested</span>
              </div>
              <div class="bg-white/95 backdrop-blur-xs text-karoo-ink px-3.5 py-1.5 rounded-full text-xs font-medium shadow-sm flex items-center gap-1.5">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-karoo-primary"></i>
                <span>${product.origin || 'Hand-crocheted in Mthatha'}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 px-4 sm:px-0 pt-5 lg:pt-0 space-y-5">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-karoo-muted">${product.fiberSub || 'KAROO HERITAGE'}</span>
            <h1 class="font-editorial text-3xl sm:text-4xl font-semibold text-karoo-ink mt-1">${product.title}</h1>
            <div class="mt-1 flex items-baseline gap-2">
              <span class="font-editorial text-2xl sm:text-3xl font-bold text-karoo-ink">R ${effectivePrice}</span>
              ${effectivePrice < product.price ? `<span class="text-sm text-karoo-muted line-through">R ${product.price}</span>` : ''}
              <span class="text-xs text-karoo-muted font-medium">ZAR (incl. VAT)</span>
            </div>
          </div>

          <div class="bg-karoo-panel/50 rounded-xl p-4 border border-karoo-border text-xs text-karoo-muted leading-relaxed">
            <p class="text-[11px] font-bold uppercase tracking-wider text-karoo-ink mb-1">PRISTINE PROVENANCE BLEND</p>
            <p>${product.blend || 'Certified Eastern Cape wool and natural botanical dyes.'}</p>
          </div>

          <div class="space-y-2.5">
            <div class="text-xs">
              <span class="font-bold uppercase tracking-wider text-karoo-ink">ARTISANAL COLORWAY: </span>
              <span class="text-karoo-muted font-medium">${state.selectedDetailColor}</span>
            </div>
            <div class="flex items-center gap-3">
              ${colors.map(c => `
                <button onclick="selectColorway('${c.name}')" style="background-color: ${c.hex}" class="w-9 h-9 rounded-full transition ${state.selectedDetailColor === c.name ? 'ring-2 ring-offset-2 ring-karoo-primary' : 'hover:scale-105'}" title="${c.name}"></button>
              `).join('')}
            </div>
          </div>

          <div class="space-y-2.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold uppercase tracking-wider text-karoo-ink">GARMENT SIZING</span>
              <button onclick="toggleSizeGuideModal()" class="text-karoo-primaryDark font-semibold flex items-center gap-1 hover:underline">
                <i data-lucide="ruler" class="w-3.5 h-3.5"></i><span>Sizing Guide &amp; Fit</span>
              </button>
            </div>
            <div class="grid grid-cols-5 gap-2">
              ${sizes.map(s => `
                <button onclick="selectSize('${s}')" class="py-2.5 rounded-lg border text-xs font-semibold transition ${state.selectedDetailSize === s ? 'border-karoo-primary bg-karoo-primary text-white shadow-xs' : 'border-karoo-border bg-white text-karoo-ink hover:bg-karoo-panel'}">${s}</button>
              `).join('')}
            </div>
          </div>

          <div class="flex items-center gap-3 pt-2">
            <button onclick="toggleWishlist('${idStr}')" class="w-12 h-12 rounded-xl border border-karoo-border bg-white flex items-center justify-center hover:bg-karoo-panel transition shrink-0">
              <i data-lucide="heart" class="w-5 h-5 ${isSaved ? 'text-rose-600 fill-current' : 'text-karoo-ink'}"></i>
            </button>
            <button onclick="commissionCurrentGarment()" class="flex-grow py-3.5 px-5 rounded-xl bg-karoo-primary hover:bg-karoo-primaryDark text-white font-semibold flex items-center justify-between shadow-md transition">
              <div class="text-left">
                <span class="block text-xs font-bold uppercase tracking-wider">COMMISSION GARMENT</span>
                <span class="block text-[10px] text-white/85">14-21 Days Creation</span>
              </div>
              <div class="flex items-center gap-1.5 font-editorial text-lg font-bold">
                <span>R ${effectivePrice}</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}