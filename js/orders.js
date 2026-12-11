import { db, OWNER_EMAIL, serverTimestamp } from './firebase.js';
import { PRODUCTS as DEFAULT_PRODUCTS } from './products.js';
import { state, showToast, getEffectivePrice } from './state.js';

let unsubscribeOrders = null;

function generateOrderCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'HBL-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function compressImageFile(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not process image file.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

// ==========================================
// LIVE CATALOG & SALES (FIRESTORE)
// ==========================================
export function subscribeCatalogAndSales(onChange) {
  db.collection('products').onSnapshot(async (snapshot) => {
    if (snapshot.empty) {
      try {
        const batch = db.batch();
        DEFAULT_PRODUCTS.forEach((p) => {
          const ref = db.collection('products').doc(String(p.id));
          batch.set(ref, { ...p, id: String(p.id) });
        });
        await batch.commit();
      } catch (err) {
        console.warn('Seed skipped:', err.message);
        state.products = DEFAULT_PRODUCTS.map(p => ({ ...p, id: String(p.id) }));
        state.isLoadingProducts = false;
        if (onChange) onChange();
      }
      return;
    }

    state.products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    state.isLoadingProducts = false;
    if (onChange) onChange();
  }, (err) => {
    console.warn('Products listener error:', err.message);
    state.products = DEFAULT_PRODUCTS.map(p => ({ ...p, id: String(p.id) }));
    state.isLoadingProducts = false;
    if (onChange) onChange();
  });

  db.collection('settings').doc('sale').onSnapshot((doc) => {
    if (doc.exists) {
      state.activeSale = doc.data();
      if (onChange) onChange();
    }
  }, () => {});
}

export async function saveProductToFirestore(productData, existingId = null) {
  try {
    if (existingId) {
      await db.collection('products').doc(String(existingId)).set(
        { ...productData, id: String(existingId) },
        { merge: true }
      );
      showToast('Item updated in Firebase.');
    } else {
      const ref = db.collection('products').doc();
      await ref.set({ ...productData, id: ref.id });
      showToast('New item added to Firebase.');
    }
    state.editingProductId = null;
  } catch (err) {
    console.error('Save product error:', err);
    showToast('Firebase error: ' + err.message);
  }
}

export async function deleteProductFromFirestore(productId) {
  try {
    await db.collection('products').doc(String(productId)).delete();
    showToast('Item deleted from Firebase.');
  } catch (err) {
    console.error('Delete product error:', err);
    showToast('Firebase error: ' + err.message);
  }
}

export async function saveSaleSetting(saleData) {
  try {
    await db.collection('settings').doc('sale').set(saleData);
    showToast(saleData.active ? `Sale active: ${saleData.discountPercent}% OFF` : 'Sale turned off.');
  } catch (err) {
    console.error('Save sale error:', err);
    showToast('Firebase error: ' + err.message);
  }
}

// ==========================================
// CUSTOMER ORDERS, CUSTOM DESIGNS & TRACKING
// ==========================================
export async function submitOrder(e, onOrderSaved) {
  e.preventDefault();
  if (!state.currentUser) {
    showToast("Please sign in first.");
    return;
  }

  const orderCode = generateOrderCode();
  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const activeEndowment = state.bag.length > 0 ? state.endowmentAmount : 0;

  const orderData = {
    orderCode,
    source: 'Online',
    customerEmail: state.currentUser.email,
    customerName: document.getElementById('checkoutName').value.trim(),
    phone: document.getElementById('checkoutPhone').value.trim(),
    address: document.getElementById('checkoutAddress').value.trim(),
    province: document.getElementById('checkoutProvince').value,
    customNote: document.getElementById('checkoutNote').value.trim() || "Standard fit",
    gateway: state.selectedGateway,
    items: state.bag,
    subtotal,
    endowment: activeEndowment,
    total: subtotal + activeEndowment,
    status: "Order Received",
    createdAt: serverTimestamp()
  };

  try {
    await db.collection('orders').doc(orderCode).set(orderData);
    e.target.reset();
    state.bag = [];
    state.endowmentAmount = 0;
    state.trackSearchCode = orderCode;
    state.trackedOrder = { id: orderCode, ...orderData };
    state.trackNotFound = false;
    showToast(`Order ${orderCode} saved! Redirecting to tracker.`);
    if (onOrderSaved) onOrderSaved(orderCode);
  } catch (err) {
    console.error('Submit order error:', err);
    showToast("Firebase error: " + err.message);
  }
}

export async function submitCustomDesignOrder(e, onSaved) {
  e.preventDefault();
  if (!state.currentUser) {
    showToast("Please sign in to submit your custom creation.");
    return false;
  }

  const fileInput = document.getElementById('custRefImage');
  let referenceImage = '';
  if (fileInput && fileInput.files && fileInput.files[0]) {
    try {
      referenceImage = await compressImageFile(fileInput.files[0]);
    } catch (err) {
      showToast(err.message);
      return false;
    }
  }

  const orderCode = generateOrderCode();
  const designTitle = document.getElementById('custDesignTitle').value.trim();
  const designDescription = document.getElementById('custDesignDesc').value.trim();
  const size = document.getElementById('custSize').value;
  const colorPref = document.getElementById('custColor').value.trim() || 'Artisan Choice';
  const budget = Number(document.getElementById('custBudget').value) || 0;

  const orderData = {
    orderCode,
    source: 'Custom Creation',
    customerEmail: state.currentUser.email,
    customerName: document.getElementById('custName').value.trim(),
    phone: document.getElementById('custPhone').value.trim(),
    address: document.getElementById('custAddress').value.trim(),
    province: document.getElementById('custProvince').value,
    customNote: designDescription,
    referenceImage,
    gateway: 'Quote & Deposit on Confirmation',
    items: [{
      productId: 'custom',
      title: `Custom: ${designTitle}`,
      price: budget,
      qty: 1,
      colorAndSize: `${colorPref} · ${size}`
    }],
    subtotal: budget,
    endowment: 0,
    total: budget,
    status: "Order Received",
    createdAt: serverTimestamp()
  };

  try {
    await db.collection('orders').doc(orderCode).set(orderData);
    e.target.reset();
    state.trackSearchCode = orderCode;
    state.trackedOrder = { id: orderCode, ...orderData };
    state.trackNotFound = false;
    showToast(`Custom order ${orderCode} saved!`);
    if (onSaved) onSaved(orderCode);
    return true;
  } catch (err) {
    console.error('Custom order error:', err);
    showToast("Firebase error: " + err.message);
    return false;
  }
}

export async function searchOrderByCode(code, onDone) {
  const cleanCode = code.trim().replace(/^#/, '').toUpperCase();
  state.trackSearchCode = cleanCode;
  state.trackNotFound = false;
  state.trackedOrder = null;

  if (!cleanCode) {
    if (onDone) onDone();
    return;
  }

  if (!state.currentUser) {
    showToast('Please sign in to track your orders.');
    if (onDone) onDone();
    return;
  }

  try {
    const isOwner = state.currentUser.email.toLowerCase() === OWNER_EMAIL.toLowerCase();
    let snap;

    if (isOwner) {
      snap = await db.collection('orders').get();
    } else {
      snap = await db.collection('orders')
        .where('customerEmail', '==', state.currentUser.email)
        .get();
    }

    const matched = snap.docs.find(doc =>
      doc.id.toUpperCase() === cleanCode ||
      doc.id.toUpperCase().startsWith(cleanCode) ||
      (doc.data().orderCode || '').toUpperCase() === cleanCode
    );

    if (matched) {
      state.trackedOrder = { id: matched.id, ...matched.data() };
    } else {
      state.trackNotFound = true;
    }
  } catch (err) {
    console.error('Track order error:', err);
    showToast('Tracking error: ' + err.message);
  }
  if (onDone) onDone();
}

export async function loadCustomerOrders(email, onDone) {
  if (!email) {
    state.myOrders = [];
    if (onDone) onDone();
    return;
  }
  try {
    const snap = await db.collection('orders')
      .where('customerEmail', '==', email)
      .get();
    state.myOrders = snap.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (onDone) onDone();
  } catch (err) {
    console.warn('Could not load customer orders:', err.message);
  }
}

// ==========================================
// OWNER ORDERS & WALK-IN POS
// ==========================================
export async function createWalkInOrder(e, onDone) {
  e.preventDefault();
  const mode = document.getElementById('walkinType').value;
  const qty = Number(document.getElementById('walkinQty').value) || 1;
  const orderCode = generateOrderCode();

  let itemObj;
  let total = 0;
  let customNote = document.getElementById('walkinNote').value.trim() || 'Walk-in standard fit';
  let referenceImage = '';

  if (mode === 'custom') {
    const customTitle = document.getElementById('walkinCustomTitle').value.trim();
    const customPrice = Number(document.getElementById('walkinCustomPrice').value) || 0;
    const customDesc = document.getElementById('walkinCustomDesc').value.trim();
    const fileInput = document.getElementById('walkinCustomImage');

    if (fileInput && fileInput.files && fileInput.files[0]) {
      try {
        referenceImage = await compressImageFile(fileInput.files[0]);
      } catch (err) {
        showToast(err.message);
        return;
      }
    }

    total = customPrice * qty;
    customNote = customDesc || customNote;
    itemObj = {
      productId: 'custom-walkin',
      title: `Custom: ${customTitle}`,
      price: customPrice,
      qty,
      colorAndSize: document.getElementById('walkinSize').value
    };
  } else {
    const productId = document.getElementById('walkinProduct').value;
    const product = state.products.find(p => String(p.id) === String(productId));
    if (!product) return;
    const unitPrice = getEffectivePrice(product.price);
    total = unitPrice * qty;
    itemObj = {
      productId: product.id,
      title: product.title,
      price: unitPrice,
      qty,
      colorAndSize: document.getElementById('walkinSize').value
    };
  }

  const orderData = {
    orderCode,
    source: mode === 'custom' ? 'Walk-in (Custom)' : 'Walk-in',
    customerEmail: 'walkin@hookedbylina.co.za',
    customerName: document.getElementById('walkinName').value.trim(),
    phone: document.getElementById('walkinPhone').value.trim(),
    address: 'In-Studio Walk-in (Mthatha)',
    province: 'Eastern Cape',
    customNote,
    referenceImage,
    gateway: document.getElementById('walkinPayment').value,
    items: [itemObj],
    subtotal: total,
    endowment: 0,
    total,
    status: document.getElementById('walkinStatus').value,
    createdAt: serverTimestamp()
  };

  try {
    await db.collection('orders').doc(orderCode).set(orderData);
    e.target.reset();
    showToast(`Walk-in order ${orderCode} saved to Firebase!`);
    if (onDone) onDone();
  } catch (err) {
    console.error('Walk-in order error:', err);
    showToast('Firebase error: ' + err.message);
  }
}

export function subscribeOwnerOrders(onUpdate, onUnauthorized) {
  if (!state.currentUser || state.currentUser.email.toLowerCase() !== OWNER_EMAIL.toLowerCase()) {
    showToast("Owner access only.");
    if (onUnauthorized) onUnauthorized();
    return;
  }

  if (unsubscribeOrders) unsubscribeOrders();

  unsubscribeOrders = db.collection('orders')
    .orderBy('createdAt', 'desc')
    .onSnapshot((snapshot) => {
      state.ownerOrders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (onUpdate) onUpdate();
    }, (err) => {
      console.error('Owner orders error:', err);
      showToast("Could not load orders: " + err.message);
    });
}

export function stopOwnerOrders() {
  if (unsubscribeOrders) {
    unsubscribeOrders();
    unsubscribeOrders = null;
  }
}

export async function updateOrderStatus(orderId, newStatus) {
  try {
    await db.collection('orders').doc(orderId).update({ status: newStatus });
    showToast(`Order updated to "${newStatus}"`);
  } catch (err) {
    console.error('Update status error:', err);
    showToast("Update failed: " + err.message);
  }
}