import { auth, OWNER_EMAIL } from './firebase.js';
import { state, showToast } from './state.js';

let ownerRedirectCallback = null;

function getDisplayName(user) {
  if (!user) return '';
  if (user.displayName && user.displayName.trim()) {
    return user.displayName.trim();
  }
  const emailPrefix = (user.email || '').split('@')[0];
  return emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
}

function updateUserGreeting(user, overrideName = '') {
  const deskEl = document.getElementById('userGreeting');
  const mobBar = document.getElementById('mobileUserGreetingBar');
  const mobText = document.getElementById('mobileUserGreetingText');

  if (user) {
    const name = overrideName || getDisplayName(user);
    const text = `Welcome, ${name}`;
    if (deskEl) {
      deskEl.textContent = text;
      deskEl.classList.remove('hidden');
      deskEl.classList.add('sm:inline-flex');
    }
    if (mobBar && mobText) {
      mobText.textContent = text;
      mobBar.classList.remove('hidden');
    }
  } else {
    if (deskEl) {
      deskEl.classList.add('hidden');
      deskEl.classList.remove('sm:inline-flex');
    }
    if (mobBar) {
      mobBar.classList.add('hidden');
    }
  }
}

export function initAuthListener({ onSignedOutOwner, onOwnerSignIn, onUserChanged }) {
  ownerRedirectCallback = onOwnerSignIn;

  auth.onAuthStateChanged((user) => {
    state.currentUser = user;
    const ownerBtn = document.getElementById('ownerNavBtn');
    const authBtn = document.getElementById('authHeaderBtn');

    // Clear previous user's tracking view whenever account changes
    state.trackedOrder = null;
    state.trackSearchCode = '';
    state.trackNotFound = false;
    state.myOrders = [];

    updateUserGreeting(user);

    if (user) {
      const isOwner = user.email.toLowerCase() === OWNER_EMAIL.toLowerCase();
      ownerBtn.classList.toggle('hidden', !isOwner);
      authBtn.textContent = "Sign Out";
      if (onUserChanged) onUserChanged(user, isOwner);
    } else {
      ownerBtn.classList.add('hidden');
      authBtn.textContent = "Sign In";
      if (onSignedOutOwner) onSignedOutOwner();
    }
  });
}

export function handleHeaderAuthClick() {
  if (state.currentUser) {
    auth.signOut().then(() => showToast("Signed out"));
  } else {
    openAuthModal('signin');
  }
}

export function openAuthModal(mode = 'signin') {
  switchAuthMode(mode);
  const modal = document.getElementById('authModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  lucide.createIcons();
}

export function closeAuthModal() {
  const modal = document.getElementById('authModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  state.pendingCheckoutAfterAuth = false;
  clearAuthFeedback();
}

export function switchAuthMode(mode) {
  state.authMode = mode;
  clearAuthFeedback();

  const title = document.getElementById('authModalTitle');
  const tabs = document.getElementById('authTabs');
  const tabSignIn = document.getElementById('tabSignIn');
  const tabSignUp = document.getElementById('tabSignUp');
  const nameField = document.getElementById('authNameField');
  const nameInput = document.getElementById('authName');
  const passwordField = document.getElementById('authPasswordField');
  const passwordInput = document.getElementById('authPassword');
  const forgotLink = document.getElementById('forgotPasswordLink');
  const submitBtn = document.getElementById('authSubmitBtn');
  const backBtn = document.getElementById('backToSignInBtn');

  if (mode === 'signin') {
    title.textContent = 'Sign In';
    tabs.classList.remove('hidden');
    tabSignIn.className = 'py-2 rounded-lg text-xs font-semibold bg-white text-karoo-ink shadow-2xs transition';
    tabSignUp.className = 'py-2 rounded-lg text-xs font-semibold text-karoo-muted hover:text-karoo-ink transition';
    nameField.classList.add('hidden');
    nameInput.required = false;
    passwordField.classList.remove('hidden');
    passwordInput.required = true;
    forgotLink.classList.remove('hidden');
    submitBtn.textContent = 'Sign In & Continue';
    backBtn.classList.add('hidden');
  } else if (mode === 'signup') {
    title.textContent = 'Create Your Account';
    tabs.classList.remove('hidden');
    tabSignUp.className = 'py-2 rounded-lg text-xs font-semibold bg-white text-karoo-ink shadow-2xs transition';
    tabSignIn.className = 'py-2 rounded-lg text-xs font-semibold text-karoo-muted hover:text-karoo-ink transition';
    nameField.classList.remove('hidden');
    nameInput.required = true;
    passwordField.classList.remove('hidden');
    passwordInput.required = true;
    forgotLink.classList.add('hidden');
    submitBtn.textContent = 'Create Account & Continue';
    backBtn.classList.add('hidden');
  } else if (mode === 'forgot') {
    title.textContent = 'Reset Your Password';
    tabs.classList.add('hidden');
    nameField.classList.add('hidden');
    nameInput.required = false;
    passwordField.classList.add('hidden');
    passwordInput.required = false;
    submitBtn.textContent = 'Send Reset Link';
    backBtn.classList.remove('hidden');
  }
}

function showAuthFeedback(message, isError = true) {
  const el = document.getElementById('authFeedback');
  el.textContent = message;
  el.className = isError
    ? 'p-3 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200'
    : 'p-3 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
}

function clearAuthFeedback() {
  const el = document.getElementById('authFeedback');
  el.className = 'hidden p-3 rounded-lg text-xs font-medium';
  el.textContent = '';
}

export async function handleAuthSubmit(e) {
  e.preventDefault();
  clearAuthFeedback();

  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const fullName = document.getElementById('authName').value.trim();
  const submitBtn = document.getElementById('authSubmitBtn');
  const originalText = submitBtn.textContent;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Please wait...';

  try {
    if (state.authMode === 'forgot') {
      await auth.sendPasswordResetEmail(email);
      showAuthFeedback('Password reset link sent. Check your email inbox.', false);
      return;
    }

    let userEmail = email;
    if (state.authMode === 'signup') {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      if (fullName) {
        await cred.user.updateProfile({ displayName: fullName });
        updateUserGreeting(cred.user, fullName);
      }
      userEmail = cred.user.email;
      showToast(`Welcome, ${fullName || getDisplayName(cred.user)}!`);
    } else {
      const cred = await auth.signInWithEmailAndPassword(email, password);
      userEmail = cred.user.email;
      showToast(`Welcome back, ${getDisplayName(cred.user)}!`);
    }

    const isOwner = userEmail.toLowerCase() === OWNER_EMAIL.toLowerCase();
    const shouldProceed = state.pendingCheckoutAfterAuth;
    closeAuthModal();
    document.getElementById('authForm').reset();

    if (isOwner && ownerRedirectCallback) {
      ownerRedirectCallback();
      return;
    }

    if (shouldProceed) {
      const checkoutModal = document.getElementById('checkoutModal');
      checkoutModal.classList.remove('hidden');
      checkoutModal.classList.add('flex');
    }
  } catch (err) {
    showAuthFeedback(err.message.replace('Firebase: ', ''), true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}