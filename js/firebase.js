// Replace these placeholders with your Firebase project's config from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBGuDOmhCPtR6e3liOmrM-Jt1PloOQoezE",
  authDomain: "lina-c76c0.firebaseapp.com",
  projectId: "lina-c76c0",
  storageBucket: "lina-c76c0.firebasestorage.app",
  messagingSenderId: "486400044684",
  appId: "1:486400044684:web:365c753b30850a704415a9"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export const serverTimestamp = () => firebase.firestore.FieldValue.serverTimestamp();

// Email address for the Owner test account in Firebase Auth
export const OWNER_EMAIL = "owner@hookedbylina.co.za";