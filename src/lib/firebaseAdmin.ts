// src/lib/firebaseAdmin.ts
import 'server-only';
import { getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

declare global {
  var __educatFirebaseApp: App | undefined;
  var __educatFirestore: Firestore | undefined;
}

function createFirebaseApp(): App {
  if (globalThis.__educatFirebaseApp) {
    return globalThis.__educatFirebaseApp;
  }

  const existing = getApps()[0];
  if (existing) {
    globalThis.__educatFirebaseApp = existing;
    return existing;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Faltan variables de entorno de Firebase Admin (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).'
    );
  }

  const app = initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });

  globalThis.__educatFirebaseApp = app;
  return app;
}

export function getDb(): Firestore {
  if (globalThis.__educatFirestore) {
    return globalThis.__educatFirestore;
  }

  const rawDbId = process.env.FIREBASE_DATABASE_ID?.trim();
  const databaseId =
    rawDbId && rawDbId !== '(default)' && rawDbId !== '-default-' ? rawDbId : undefined;
  const db = databaseId
    ? getFirestore(createFirebaseApp(), databaseId)
    : getFirestore(createFirebaseApp());
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    // settings() solo puede llamarse una vez por instancia; ignorar en hot-reload
  }

  globalThis.__educatFirestore = db;
  return db;
}

export const COLLECTIONS = {
  users: 'users',
  leads: 'leads',
  students: 'students',
  groups: 'groups',
  attendance: 'attendance',
  payments: 'payments',
  surveys: 'surveys',
  activityLogs: 'activityLogs',
  catalogs: 'catalogs',
  stats: 'stats',
  counters: 'counters',
  communications: 'communications',
} as const;
