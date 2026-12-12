import { firebaseConfig, OWNER_EMAIL } from './config.js';

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export const serverTimestamp = () => firebase.firestore.FieldValue.serverTimestamp();
export { OWNER_EMAIL };