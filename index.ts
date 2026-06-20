'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { firebaseConfig } from './config';

let app: FirebaseApp;
let db: Firestore;

/**
 * Standardized single-point initialization for Firebase services.
 * Featuring high-resilience offline persistence to meet PWA requirements.
 */
function initialize(): { app: FirebaseApp; db: Firestore } {
  if (getApps().length > 0) {
    app = getApp();
  } else {
    app = initializeApp(firebaseConfig);
  }
  
  db = getFirestore(app);

  // Enable offline persistence for web environment (PWA Requirement)
  if (typeof window !== 'undefined') {
    enableIndexedDbPersistence(db, { forceOwnership: true }).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('[PWA] Neural persistence restricted: Multiple tabs detected.');
      } else if (err.code === 'unimplemented') {
        console.warn('[PWA] Neural persistence unavailable: Browser environment restricted.');
      }
    });
  }

  return { app, db };
}

const { app: firebaseApp, db: firebaseDb } = initialize();

export { firebaseApp, firebaseDb, firebaseConfig };
export { initialize as initializeFirebase };

// Barrel exports for convenient hooks and providers
export * from './provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export { FirebaseClientProvider } from './client-provider';