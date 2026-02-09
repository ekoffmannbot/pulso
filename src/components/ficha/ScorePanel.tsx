import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface ScorePanelProps {
  score: number | null;
  scorePago: string | null;
  diasPagoPromedio: number | null;
  scoreDirigidas: number | null;
  cantidadOferentes: number | null;
}

export function ScorePanel({ score, scorePago, diasPagoPromedio, scoreDirigidas, cantidadOferentes }: ScorePanelProps) {
  const barColor = score === null ? 'bg-pulso-elevated'
    : score >= 70 ? 'bg-green-500'
      : score >= 40 ? 'bg-amber-500'
        : 'bg-red-500';

  const textColor = score === null ? 'text-pulso-dim'
    : score >= 70 ? 'text-green-400'
      : score >= 40 ? 'text-amber-400'
        : 'text-red-400';

  const reasons = buildReasons(scorePago, diasPagoPromedio, scoreDirigidas, cantidadOferentes);

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Score de Oportunidad
      </h2>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 h-3 bg-pulso-elevated rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${score ?? 0}%` }}
          />
        </div>
        <span className={`font-mono font-bold text-2xl ${textColor}`}>
          {score ?? '—'}<span className="text-sm text-pulso-dim">/100</span>
        </span>
      </div>

      <div className="space-y-2">
        {reasons.map((reason, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            {reason.type === 'positive' && <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />}
            {reason.type === 'neutral' && <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />}
            {reason.type === 'negative' && <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />}
            <span className="text-pulso-text">{reason.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildReasons(
  scorePago: string | null,
  diasPago: number | null,
  scoreDirigidas: number | null,
  cantOferentes: number | null
) {
  const reasons: { type: 'positive' | 'neutral' | 'negative'; text: string }[] = [];

  if (scorePago) {
    if (scorePago === 'A+' || scorePago === 'A') {
      reasons.push({ type: 'positive', text: `Organismo buen pagador${diasPago ? ` (${Math.round(diasPago)} días promedio)` : ''}` });
    } else if (scorePago === 'B') {
      reasons.push({ type: 'neutral', text: `Pago regular${diasPago ? ` (${Math.round(diasPago)} días promedio)` : ''}` });
    } else {
      reasons.push({ type: 'negative', text: `Pagador lento${diasPago ? ` (${Math.round(diasPago)} días promedio)` : ''}` });
    }
  }

  if (scoreDirigidas !== null) {
    if (scoreDirigidas < 30) {
      reasons.push({ type: 'positive', text: `Bases limpias (dirigidas: ${Math.round(scoreDirigidas)}/100)` });
    } else if (scoreDirigidas < 60) {
      reasons.push({ type: 'neutral', text: `Bases con señales de direccionamiento (${Math.round(scoreDirigidas)}/100)` });
    } else {
      reasons.push({ type: 'negative', text: `Probablemente dirigida (${Math.round(scoreDirigidas)}/100)` });
    }
  }

  if (cantOferentes !== null) {
    if (cantOferentes <= 3) {
      reasons.push({ type: 'positive', text: `Baja competencia (${cantOferentes} postulantes)` });
    } else if (cantOferentes <= 6) {
      reasons.push({ type: 'neutral', text: `Competencia media (${cantOferentes} postulantes)` });
    } else {
      reasons.push({ type: 'negative', text: `Alta competencia (${cantOferentes} postulantes)` });
    }
  }

  if (reasons.length === 0) {
    reasons.push({ type: 'neutral', text: 'Cálculo pendiente — se requieren más datos' });
  }

  return reasons;
}
