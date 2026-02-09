import { Building2, Calendar, MapPin, ExternalLink } from 'lucide-react';
import { formatMontoCompleto, formatFechaCompleta } from '@/lib/utils/format';
import { mapTipoLicitacion } from '@/lib/utils/constants';

interface DatosBasicosProps {
  codigoMp: string;
  nombre: string;
  descripcion: string | null;
  organismoNombre: string | null;
  organismoRut: string | null;
  tipo: string;
  estado: string;
  montoEstimado: number | null;
  moneda: string | null;
  fechaPublicacion: string | null;
  fechaCierre: string | null;
  fechaAdjudicacion: string | null;
  region: string | null;
  urlMercadoPublico: string | null;
}

export function DatosBasicos(props: DatosBasicosProps) {
  const estadoColors: Record<string, string> = {
    publicada: 'bg-blue-500/10 text-blue-400',
    cerrada: 'bg-gray-500/10 text-gray-400',
    adjudicada: 'bg-green-500/10 text-green-400',
    desierta: 'bg-red-500/10 text-red-400',
    revocada: 'bg-purple-500/10 text-purple-400',
  };

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Datos Básicos
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <DataRow label="Organismo" icon={<Building2 className="w-3.5 h-3.5" />}>
          {props.organismoNombre || '—'}
          {props.organismoRut && <span className="text-pulso-dim ml-1">({props.organismoRut})</span>}
        </DataRow>

        <DataRow label="ID Licitación">
          <span className="font-mono text-xs">{props.codigoMp}</span>
        </DataRow>

        <DataRow label="Tipo">
          {mapTipoLicitacion(props.tipo)}
        </DataRow>

        <DataRow label="Estado">
          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${estadoColors[props.estado] || 'bg-pulso-elevated text-pulso-muted'}`}>
            {props.estado.charAt(0).toUpperCase() + props.estado.slice(1)}
          </span>
        </DataRow>

        <DataRow label="Monto Estimado">
          {props.montoEstimado
            ? <span className="font-mono font-semibold">{formatMontoCompleto(props.montoEstimado)} {props.moneda}</span>
            : <span className="text-pulso-dim italic">No publicado</span>
          }
        </DataRow>

        <DataRow label="Región" icon={<MapPin className="w-3.5 h-3.5" />}>
          {props.region || '—'}
        </DataRow>

        <DataRow label="Publicación" icon={<Calendar className="w-3.5 h-3.5" />}>
          {props.fechaPublicacion ? formatFechaCompleta(props.fechaPublicacion) : '—'}
        </DataRow>

        <DataRow label="Cierre de ofertas" icon={<Calendar className="w-3.5 h-3.5" />}>
          {props.fechaCierre ? formatFechaCompleta(props.fechaCierre) : '—'}
        </DataRow>

        {props.fechaAdjudicacion && (
          <DataRow label="Adjudicación" icon={<Calendar className="w-3.5 h-3.5" />}>
            {formatFechaCompleta(props.fechaAdjudicacion)}
          </DataRow>
        )}
      </div>

      {props.descripcion && (
        <div className="mt-4 pt-3 border-t border-pulso-border/30">
          <p className="text-sm text-pulso-muted leading-relaxed">{props.descripcion}</p>
        </div>
      )}

      {props.urlMercadoPublico && (
        <a
          href={props.urlMercadoPublico}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-pulso-accent hover:underline"
        >
          <ExternalLink className="w-3 h-3" />
          Ver en Mercado Público
        </a>
      )}
    </div>
  );
}

function DataRow({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-xs text-pulso-dim mb-0.5">
        {icon}
        {label}
      </div>
      <div className="text-pulso-text">{children}</div>
    </div>
  );
}
