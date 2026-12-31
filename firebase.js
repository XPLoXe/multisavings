// firebase.js
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import {
  initializeAuth,
  getAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  indexedDBLocalPersistence,
} from 'firebase/auth';

// Null until plugins/firebase.client.ts calls initFirebase. Files that import
// these see the new values automatically.
export let db = null;
export let auth = null;

export function initFirebase(config) {
  const app = getApps().length
    ? getApp()
    : initializeApp({
      apiKey: config.firebaseApiKey,
      authDomain: config.firebaseAuthDomain,
      projectId: config.firebaseProjectId,
      storageBucket: config.firebaseStorageBucket,
      messagingSenderId: config.firebaseMessagingSenderId,
      appId: config.firebaseAppId,
      measurementId: config.firebaseMeasurementId,
    });

  try {
    // localStorage is the fallback for installed iOS web apps, which lose
    // IndexedDB often. The resolver is loaded up front for the redirect flow.
    auth = initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    // Already initialised, which happens on hot reload.
    auth = getAuth(app);
  }

  db = getFirestore(app);
  return { db, auth };
}
