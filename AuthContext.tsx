
'use client';

/**
 * Compatibility layer for AuthContext.
 * Replaced Firebase Auth with local profile system.
 */
export { useUser as useAuth } from '@/firebase';
