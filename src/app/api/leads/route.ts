// app/api/leads/route.ts
export async function GET() {
  const { sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;
  if (!hasPermission(role, "ver_leads_propios")) {
    return Response.json({ error: "No autorizado" }, { status: 403 });
  }
  // continuar hacia Apps Script...
}