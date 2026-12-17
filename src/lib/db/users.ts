// src/lib/db/users.ts
import 'server-only';
import { unstable_cache } from 'next/cache';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import type { EmployeeProfile } from '@/types/crm';
import type { UserDoc } from '@/types/firestore';

export const USER_CACHE_TAG = 'firestore-users';

const getCachedUserByEmail = unstable_cache(
  async (normalizedEmail: string): Promise<UserDoc | null> => {
    const snap = await getDb().collection(COLLECTIONS.users).doc(normalizedEmail).get();
    if (!snap.exists) return null;
    return snap.data() as UserDoc;
  },
  ['firestore-user-by-email'],
  { revalidate: 300, tags: [USER_CACHE_TAG] }
);

const getCachedAllUsers = unstable_cache(
  async (): Promise<UserDoc[]> => {
    const snap = await getDb().collection(COLLECTIONS.users).get();
    return snap.docs.map((d) => d.data() as UserDoc);
  },
  ['firestore-all-users'],
  { revalidate: 300, tags: [USER_CACHE_TAG] }
);

export async function getUserProfileFromDb(email: string): Promise<EmployeeProfile | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const user = await getCachedUserByEmail(normalized);
  if (!user || !user.active) {
    return {
      status: 'error',
      role: 'No Registrado',
      message: 'Cuenta no registrada o inactiva en el servidor',
    };
  }

  return {
    status: 'success',
    role: user.role,
    name: user.name,
    username: user.username,
    email: user.email,
  };
}

export async function getActiveAdvisorsFromDb(): Promise<Array<{ nombre: string; username: string; email: string }>> {
  const users = await getCachedAllUsers();
  return users
    .filter((u) => u.active && (u.role === 'Asesor' || u.role === 'Gerente_Ventas'))
    .map((u) => ({ nombre: u.name, username: u.username, email: u.email }));
}

export async function getActiveTeachersFromDb(): Promise<UserDoc[]> {
  const users = await getCachedAllUsers();
  return users.filter((u) => u.active && u.role === 'Profesor');
}

export async function getLeastLoadedAdvisorFromDb(): Promise<{ name: string; email: string } | null> {
  const users = await getCachedAllUsers();
  const candidates = users
    .filter((u) => u.active && u.isAssignableAdvisor)
    .sort((a, b) => (a.activeLeadsCount || 0) - (b.activeLeadsCount || 0));

  if (candidates.length === 0) return null;
  return { name: candidates[0].name, email: candidates[0].email };
}
