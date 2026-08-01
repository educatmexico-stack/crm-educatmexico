import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { hasPermission } from '@/lib/roles';

export async function POST(req: Request) {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (!role) {
    return NextResponse.json({ error: "No autorizado o sin sesión activa" }, { status: 401 });
  }

  if (!hasPermission(role, "ver_leads_propios")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = await req.json();

  const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || '';
  if (!appsScriptUrl) {
    return NextResponse.json({ error: "URL de Apps Script no configurada" }, { status: 500 });
  }

  const response = await fetch(appsScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}