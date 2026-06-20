
'use client';

import React from 'react';
import { firebaseApp, firebaseDb } from './index';
import { FirebaseProvider } from './provider';

/**
 * Client-side provider that injects pre-initialized Firebase instances into the React context.
 */
export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirebaseProvider app={firebaseApp} db={firebaseDb}>
      {children}
    </FirebaseProvider>
  );
}
