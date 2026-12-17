// src/lib/authz.ts
import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { getEmployeeProfileCrm } from '@/lib/crmData';
import type { Rol } from '@/types/crm';

const VALID_ROLES: readonly Rol[] = [
  'Administrador',
  'Gerente_Ventas',
  'Asesor',
  'Coordinador_Academico',
  'Profesor',
];

export interface VerifiedEmployee {
  email: string;
  role: Rol;
  name: string;
  username: string;
}

export const getSessionState = cache(async () => {
  const user = await currentUser();
  const email = (
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    ''
  )
    .trim()
    .toLowerCase();

  if (!user || !email) {
    return { authenticated: false as const, email: '', employee: null };
  }

  const profile = await getEmployeeProfileCrm(email);
  if (
    !profile ||
    profile.status !== 'success' ||
    !profile.role ||
    !VALID_ROLES.includes(profile.role as Rol)
  ) {
    return { authenticated: true as const, email, employee: null };
  }

  return {
    authenticated: true as const,
    email,
    employee: {
      email,
      role: profile.role as Rol,
      name: profile.name ?? '',
      username: profile.username ?? '',
    } satisfies VerifiedEmployee,
  };
});

export async function requireAuthenticatedEmployee() {
  const state = await getSessionState();
  if (!state.authenticated) {
    redirect('/sign-in');
  }
  return state;
}

export async function requirePageRole(allowedRoles: readonly Rol[]): Promise<VerifiedEmployee> {
  const state = await getSessionState();
  if (!state.authenticated) {
    redirect('/sign-in');
  }
  if (!state.employee || !allowedRoles.includes(state.employee.role)) {
    redirect('/no-autorizado');
  }
  return state.employee;
}

export async function authorizeAction(allowedRoles: readonly Rol[]) {
  const state = await getSessionState();
  if (!state.authenticated || !state.employee || !allowedRoles.includes(state.employee.role)) {
    return {
      ok: false as const,
      error: { status: 'error' as const, message: 'No autorizado' },
    };
  }
  return { ok: true as const, employee: state.employee };
}
