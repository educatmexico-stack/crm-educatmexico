import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // 1. Verificar sesión activa con Clerk
    const { sessionClaims } = await auth();
   const role = (sessionClaims?.metadata as { role?: string })?.role;

    // Si no hay rol o sesión, rechazamos la petición
    if (!role) {
      return NextResponse.json({ error: "No autorizado o sin sesión activa" }, { status: 401 });
    }

    // 2. Extraer el body de la petición del frontend
    const body = await req.json();

    // 3. Reenviar la petición a tu Google Apps Script
    // Asegúrate de tener esta variable en tu .env.local
    const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || ''; 
    
    if (!appsScriptUrl) {
      throw new Error("URL de Apps Script no configurada");
    }

    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Pasamos los datos originales y le añadimos el usuario que hizo la acción
      body: JSON.stringify({
        ...body,
        _userRole: role,
        _userEmail: sessionClaims?.email
      }),
    });

    const data = await response.json();
    
    // 4. Devolver la respuesta al frontend
    return NextResponse.json(data);

  } catch (error) {
    console.error("Error en Proxy:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}