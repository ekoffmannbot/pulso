import { Calendar, MapPin } from 'lucide-react';
import { formatMontoCLP, formatFechaCorta, diasRestantes } from '@/lib/utils/format';
import { ScoreBadge } from './ScoreBadge';
import { PaymentBadge } from './PaymentBadge';
import { DirectedBadge } from './DirectedBadge';
import Link from 'next/link';

interface FeedCardProps {
  id: number;
  codigoMp: string;
  nombre: string;
  organismoNombre: string;
  montoEstimado: number | null;
  fechaCierre: string | null;
  region: string;
  tipo: string;
  estado: string;
  scoreOportunidad: number | null;
  scorePago: string | null;
  scoreDirigidas: number | null;
  fueDesierlaAntes: number;
}

export function FeedCard({
  id, nombre, organismoNombre, montoEstimado,
  fechaCierre, region, tipo, scoreOportunidad,
  scorePago, scoreDirigidas, fueDesierlaAntes,
}: FeedCardProps) {
  const dias = fechaCierre ? diasRestantes(fechaCierre) : null;

  return (
    <Link href={`/licitacion/${id}`}>
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4
                      hover:border-pulso-accent/50 transition-colors cursor-pointer">
        {fueDesierlaAntes === 1 && (
          <div className="mb-2 flex items-center gap-1.5 text-xs text-amber-400
                          bg-amber-400/10 rounded-full px-2 py-0.5 w-fit">
            <span>🔄</span>
            <span>Republicada (fue desierta)</span>
          </div>
        )}

        <div className="flex gap-3">
          <ScoreBadge score={scoreOportunidad} size="md" />

          <div className="flex-1 min-w-0">
            <p className="text-xs text-pulso-muted truncate">
              {organismoNombre}
            </p>
            <h3 className="text-sm font-semibold text-pulso-text line-clamp-2 mt-0.5">
              {nombre}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-3 text-xs text-pulso-muted">
          {montoEstimado ? (
            <span className="font-mono font-semibold text-pulso-text">
              {formatMontoCLP(montoEstimado)}
            </span>
          ) : (
            <span className="italic">Monto no publicado</span>
          )}

          {region && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {region}
            </span>
          )}

          {fechaCierre && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {dias !== null && dias >= 0
                ? `${dias}d restantes`
                : formatFechaCorta(fechaCierre)
              }
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2">
          <PaymentBadge score={scorePago} />
          <DirectedBadge score={scoreDirigidas} />
          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-pulso-elevated text-pulso-muted">
            {tipo}
          </span>
        </div>
      </div>
    </Link>
  );
}
