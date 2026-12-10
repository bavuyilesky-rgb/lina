import { db, OWNER_EMAIL, serverTimestamp } from './firebase.js';
import { state, showToast } from './state.js';

let unsubscribeOrders = null;

export async function submitOrder(e, onOrderSaved) {
  e.preventDefault();
  if (!state.currentUser) {
    showToast("Please sign in first.");
    return;
  }

  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const activeEndowment = state.bag.length > 0 ? state.endowmentAmount : 0;

  const orderData = {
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
    await db.collection('orders').add(orderData);
    e.target.reset();
    state.bag = [];
    state.endowmentAmount = 0;
    showToast("Order saved! Artisan loom reserved.");
    if (onOrderSaved) onOrderSaved();
  } catch (err) {
    showToast("Error saving order: " + err.message);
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
    showToast("Update failed: " + err.message);
  }
}