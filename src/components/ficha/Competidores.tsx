import { formatMontoCLP } from '@/lib/utils/format';

interface Participacion {
  id: number;
  fueAdjudicado: number | null;
  montoOfertado: number | null;
  proveedorNombre: string | null;
  proveedorRut: string | null;
}

interface CompetidoresProps {
  participaciones: Participacion[];
}

export function Competidores({ participaciones }: CompetidoresProps) {
  if (participaciones.length === 0) {
    return (
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
          Competidores
        </h2>
        <p className="text-sm text-pulso-dim italic">Sin datos de participantes disponibles</p>
      </div>
    );
  }

  const sorted = [...participaciones].sort((a, b) => {
    if (a.fueAdjudicado && !b.fueAdjudicado) return -1;
    if (!a.fueAdjudicado && b.fueAdjudicado) return 1;
    return (a.montoOfertado || 0) - (b.montoOfertado || 0);
  });

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Competidores ({participaciones.length} oferentes)
      </h2>

      <div className="space-y-2">
        {sorted.map((p) => (
          <div
            key={p.id}
            className={`flex items-center justify-between p-2 rounded-lg text-sm
              ${p.fueAdjudicado ? 'bg-green-500/5 border border-green-500/20' : 'bg-pulso-elevated/30'}`}
          >
            <div>
              <p className={`font-medium ${p.fueAdjudicado ? 'text-green-400' : 'text-pulso-text'}`}>
                {p.fueAdjudicado ? '🏆 ' : ''}{p.proveedorNombre || 'Proveedor desconocido'}
              </p>
              <p className="text-xs text-pulso-dim">{p.proveedorRut}</p>
            </div>
            <div className="text-right">
              {p.montoOfertado ? (
                <span className="font-mono text-xs">{formatMontoCLP(p.montoOfertado)}</span>
              ) : (
                <span className="text-xs text-pulso-dim">—</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
