'use client';

import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Loader2, AlertTriangle, Star, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface Alerta {
  id: number;
  tipo: string;
  licitacionId: number | null;
  titulo: string;
  detalle: string | null;
  leida: number;
  createdAt: string;
}

const TIPO_ICONS: Record<string, { icon: typeof Star; color: string }> = {
  nueva_relevante: { icon: Star, color: 'text-green-400' },
  dirigida_detectada: { icon: AlertTriangle, color: 'text-amber-400' },
  republicada: { icon: RefreshCw, color: 'text-blue-400' },
};

export default function AlertasPage() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlertas = async () => {
    try {
      const res = await fetch('/api/alertas');
      const data = await res.json();
      setAlertas(data.data || []);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchAlertas(); }, []);

  const marcarLeida = async (id: number) => {
    await fetch('/api/alertas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'marcar_leida', id }),
    });
    setAlertas(prev => prev.map(a => a.id === id ? { ...a, leida: 1 } : a));
  };

  const marcarTodasLeidas = async () => {
    await fetch('/api/alertas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'marcar_todas_leidas' }),
    });
    setAlertas(prev => prev.map(a => ({ ...a, leida: 1 })));
  };

  const noLeidas = alertas.filter(a => !a.leida).length;

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-pulso-accent" />
          <h1 className="text-xl font-bold">Alertas</h1>
          {noLeidas > 0 && (
            <span className="bg-pulso-accent text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {noLeidas}
            </span>
          )}
        </div>
        {noLeidas > 0 && (
          <button
            onClick={marcarTodasLeidas}
            className="flex items-center gap-1 text-xs text-pulso-muted hover:text-pulso-text transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Marcar todas leídas
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-6 h-6 text-pulso-accent animate-spin mx-auto" />
        </div>
      ) : alertas.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="w-10 h-10 text-pulso-dim mx-auto mb-3" />
          <p className="text-sm text-pulso-muted">No hay alertas</p>
        </div>
      ) : (
        <div className="space-y-2">
          {alertas.map(alerta => {
            const tipoInfo = TIPO_ICONS[alerta.tipo] || { icon: Bell, color: 'text-pulso-muted' };
            const Icon = tipoInfo.icon;
            return (
              <div
                key={alerta.id}
                onClick={() => !alerta.leida && marcarLeida(alerta.id)}
                className={`bg-pulso-card border rounded-xl p-3 cursor-pointer transition-colors
                  ${alerta.leida ? 'border-pulso-border/30 opacity-60' : 'border-pulso-border/50 hover:border-pulso-accent/50'}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${tipoInfo.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${alerta.leida ? 'text-pulso-muted' : 'text-pulso-text font-medium'}`}>
                      {alerta.titulo}
                    </p>
                    {alerta.detalle && (
                      <p className="text-xs text-pulso-dim mt-0.5 line-clamp-2">{alerta.detalle}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-pulso-dim">{alerta.createdAt?.split('T')[0]}</span>
                      {alerta.licitacionId && (
                        <Link
                          href={`/licitacion/${alerta.licitacionId}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-pulso-accent hover:underline"
                        >
                          Ver licitación
                        </Link>
                      )}
                    </div>
                  </div>
                  {!alerta.leida && (
                    <div className="w-2 h-2 rounded-full bg-pulso-accent flex-shrink-0 mt-1.5" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
