'use client';

import { useUser } from '@clerk/nextjs';
import { hasPermission } from '@/lib/roles';

export function useRol() {
  const { user, isLoaded } = useUser();
  
  // Asumiendo que guardaste el rol en los publicMetadata de Clerk
  const role = (user?.publicMetadata?.role as string) || '';

  const checkPermission = (permission: string) => {
    if (!role) return false;
    return hasPermission(role, permission);
  };

  return {
    role,
    isLoaded,
    hasPermission: checkPermission,
  };
}