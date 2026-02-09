'use client';

import { AlertTriangle } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="py-12 text-center">
      <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
      <h2 className="text-lg font-bold mb-1">Algo salió mal</h2>
      <p className="text-sm text-pulso-muted mb-4">
        {error.message || 'Error inesperado. Intenta de nuevo.'}
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg
                   hover:bg-pulso-accent-hover transition-colors"
      >
        Intentar de nuevo
      </button>
    </div>
  );
}
