'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface ResumenIAProps {
  licitacionId: number;
  resumenIa: string | null;
}

export function ResumenIA({ licitacionId, resumenIa }: ResumenIAProps) {
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [analisis, setAnalisis] = useState<Record<string, any> | null>(
    resumenIa ? JSON.parse(resumenIa) : null
  );
  const [error, setError] = useState<string | null>(null);

  const handleAnalizar = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licitacionId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al analizar');
      }
      const data = await res.json();
      setAnalisis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Resumen IA de las Bases
      </h2>

      {!analisis && !loading && (
        <div className="text-center py-6">
          <p className="text-sm text-pulso-dim mb-3">
            Genera un análisis inteligente de las bases de licitación
          </p>
          <button
            onClick={handleAnalizar}
            className="inline-flex items-center gap-2 px-4 py-2 bg-pulso-accent text-white text-sm font-medium
                       rounded-lg hover:bg-pulso-accent-hover transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Generar análisis IA
          </button>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <Loader2 className="w-6 h-6 text-pulso-accent animate-spin mx-auto mb-2" />
          <p className="text-sm text-pulso-muted">Analizando bases...</p>
          <p className="text-xs text-pulso-dim mt-1">Esto puede tomar 10-20 segundos</p>
        </div>
      )}

      {analisis && !loading && (
        <div className="space-y-4">
          {analisis.resumen && (
            <div>
              <h3 className="text-xs text-pulso-dim uppercase mb-1">Resumen</h3>
              <p className="text-sm text-pulso-text leading-relaxed">{String(analisis.resumen)}</p>
            </div>
          )}

          {Array.isArray(analisis.criterios_evaluacion) && analisis.criterios_evaluacion.length > 0 && (
            <div>
              <h3 className="text-xs text-pulso-dim uppercase mb-1">Criterios de Evaluación</h3>
              <div className="space-y-1">
                {(analisis.criterios_evaluacion as Array<{ nombre: string; ponderacion: number }>).map((c, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-pulso-text">{c.nombre}</span>
                    <span className="font-mono text-pulso-accent">{c.ponderacion}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(analisis.documentos_requeridos) && analisis.documentos_requeridos.length > 0 && (
            <div>
              <h3 className="text-xs text-pulso-dim uppercase mb-1">Documentos Requeridos</h3>
              <ul className="space-y-1">
                {(analisis.documentos_requeridos as string[]).map((doc, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-pulso-text">
                    <span className="text-pulso-dim">□</span>
                    {doc}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(analisis.señales_riesgo) && analisis.señales_riesgo.length > 0 && (
            <div>
              <h3 className="text-xs text-pulso-dim uppercase mb-1">Señales de Riesgo</h3>
              {(analisis.señales_riesgo as string[]).map((r, i) => (
                <p key={i} className="text-sm text-amber-400">⚠️ {r}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
