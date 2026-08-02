// src/components/LoadingBadge.tsx
"use client";

import { useEffect, useState } from "react";

export function LoadingBadge({ mensajes }: { mensajes: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => Math.min(prev + 1, mensajes.length - 1));
    }, 2500);
    return () => clearInterval(interval);
  }, [mensajes.length]);

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {mensajes[index]}
      </div>
      <div className="fixed bottom-6 right-6 z-50 bg-white shadow-lg border border-slate-200 rounded-full px-4 py-2 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
        <span className="text-sm text-slate-600 font-medium">{mensajes[index]}</span>
      </div>
    </>
  );
}