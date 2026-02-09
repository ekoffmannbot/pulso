'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Bell } from 'lucide-react';
import { ScorePanel } from '@/components/ficha/ScorePanel';
import { DatosBasicos } from '@/components/ficha/DatosBasicos';
import { ResumenIA } from '@/components/ficha/ResumenIA';
import { PagoScore } from '@/components/ficha/PagoScore';
import { Competidores } from '@/components/ficha/Competidores';
import { ForoResumen } from '@/components/ficha/ForoResumen';

interface LicitacionDetail {
  id: number;
  codigoMp: string;
  nombre: string;
  descripcion: string | null;
  tipo: string;
  estado: string;
  montoEstimado: number | null;
  moneda: string | null;
  fechaPublicacion: string | null;
  fechaCierre: string | null;
  fechaAdjudicacion: string | null;
  region: string | null;
  unspscCodigo: string | null;
  unspscNombre: string | null;
  cantidadOferentes: number | null;
  fueDesierlaAntes: number | null;
  urlMercadoPublico: string | null;
  scoreOportunidad: number | null;
  scoreDirigidas: number | null;
  resumenIa: string | null;
  organismoId: number | null;
  organismoNombre: string | null;
  organismoRut: string | null;
  scorePago: string | null;
  diasPagoPromedio: number | null;
  diasPagoMediana: number | null;
  totalOcAnalizadas: number | null;
  adjudicaciones: Array<{
    id: number;
    montoAdjudicado: number | null;
    precioUnitario: number | null;
    unidad: string | null;
    proveedorNombre: string | null;
    proveedorRut: string | null;
  }>;
  participaciones: Array<{
    id: number;
    fueAdjudicado: number | null;
    montoOfertado: number | null;
    proveedorNombre: string | null;
    proveedorRut: string | null;
  }>;
  foroPreguntas: Array<{
    id: number;
    pregunta: string | null;
    respuesta: string | null;
    fecha: string | null;
    esRelevante: number | null;
  }>;
}

export default function FichaPage() {
  const params = useParams();
  const [data, setData] = useState<LicitacionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/licitaciones/${params.id}`);
        if (!res.ok) throw new Error('No se pudo cargar la licitación');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    }
    if (params.id) fetchData();
  }, [params.id]);

  if (loading) {
    return (
      <div className="py-6 space-y-4">
        <div className="h-6 bg-pulso-card rounded w-24 animate-pulse" />
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 animate-pulse">
            <div className="h-4 bg-pulso-elevated rounded w-1/3 mb-3" />
            <div className="h-20 bg-pulso-elevated rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-6">
        <Link href="/feed" className="flex items-center gap-1 text-sm text-pulso-accent hover:underline mb-4">
          <ArrowLeft className="w-4 h-4" /> Volver al Feed
        </Link>
        <div className="bg-pulso-card border border-red-500/30 rounded-xl p-6 text-center">
          <p className="text-red-400">{error || 'Licitación no encontrada'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-4">
      {/* Back button */}
      <Link href="/feed" className="flex items-center gap-1 text-sm text-pulso-accent hover:underline">
        <ArrowLeft className="w-4 h-4" /> Volver al Feed
      </Link>

      {/* Title */}
      <div>
        <h1 className="text-lg font-bold text-pulso-text leading-snug">{data.nombre}</h1>
        {data.fueDesierlaAntes === 1 && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-amber-400 bg-amber-400/10 rounded-full px-2 py-0.5">
            🔄 Republicada (fue desierta)
          </div>
        )}
      </div>

      {/* Score */}
      <ScorePanel
        score={data.scoreOportunidad}
        scorePago={data.scorePago}
        diasPagoPromedio={data.diasPagoPromedio}
        scoreDirigidas={data.scoreDirigidas}
        cantidadOferentes={data.cantidadOferentes}
      />

      {/* Datos */}
      <DatosBasicos
        codigoMp={data.codigoMp}
        nombre={data.nombre}
        descripcion={data.descripcion}
        organismoNombre={data.organismoNombre}
        organismoRut={data.organismoRut}
        tipo={data.tipo}
        estado={data.estado}
        montoEstimado={data.montoEstimado}
        moneda={data.moneda}
        fechaPublicacion={data.fechaPublicacion}
        fechaCierre={data.fechaCierre}
        fechaAdjudicacion={data.fechaAdjudicacion}
        region={data.region}
        urlMercadoPublico={data.urlMercadoPublico}
      />

      {/* Resumen IA */}
      <ResumenIA licitacionId={data.id} resumenIa={data.resumenIa} />

      {/* Pago */}
      <PagoScore
        organismoNombre={data.organismoNombre}
        scorePago={data.scorePago}
        diasPagoPromedio={data.diasPagoPromedio}
        diasPagoMediana={data.diasPagoMediana}
        totalOcAnalizadas={data.totalOcAnalizadas}
      />

      {/* Competidores */}
      <Competidores participaciones={data.participaciones} />

      {/* Foro */}
      <ForoResumen preguntas={data.foroPreguntas} />

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button className="flex items-center gap-1.5 px-4 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg hover:bg-pulso-accent-hover transition-colors">
          <Bell className="w-4 h-4" />
          Seguir licitación
        </button>
        {data.urlMercadoPublico && (
          <a
            href={data.urlMercadoPublico}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 bg-pulso-elevated text-pulso-text text-sm font-medium rounded-lg hover:bg-pulso-border/50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Ver en Mercado Público
          </a>
        )}
      </div>
    </div>
  );
}
