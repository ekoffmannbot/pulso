'use client';

import { useState, useEffect } from 'react';
import {
  BarChart3, FileText, Building2, ShoppingCart, Users, Trophy,
  DollarSign, Target, AlertTriangle, RefreshCw, Loader2, TrendingUp
} from 'lucide-react';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { BarChart } from '@/components/dashboard/BarChart';
import { DonutChart } from '@/components/dashboard/DonutChart';
import { RankingTable } from '@/components/dashboard/RankingTable';

interface DashboardData {
  kpis: {
    totalLicitaciones: number;
    totalOrganismos: number;
    totalOC: number;
    totalProveedores: number;
    totalAdjudicaciones: number;
    alertasNoLeidas: number;
    publicadas: number;
    adjudicadas: number;
    desiertas: number;
    cerradas: number;
    montoPublicadas: number;
    montoAdjudicado: number;
    avgScoreOportunidad: number;
    republicadas: number;
    dirigidas: number;
  };
  charts: {
    porRegion: { region: string | null; count: number }[];
    porTipo: { tipo: string; count: number }[];
    scoreRanges: { range: string; count: number }[];
    pagoDistrib: { grade: string | null; count: number }[];
    topOrganismos: { nombre: string; monto: number; count: number; scorePago: string | null }[];
    montoRanges: { range: string; count: number }[];
    topProveedores: { nombre: string; totalAdj: number | null; montoTotal: number | null; tasa: number | null }[];
  };
}

function formatMonto(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(0)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

const TIPO_LABELS: Record<string, string> = {
  'L1': 'LP <100 UTM',
  'LE': 'LP 100-1000',
  'LP': 'LP 1000-2000',
  'LQ': 'LP 2000-5000',
  'LR': 'LP >5000',
  'E2': 'Priv <100',
  'CO': 'Priv 100-1000',
  'B2': 'Priv 1000-2000',
  'H2': 'Priv 2000-5000',
  'I2': 'Priv >5000',
  'LS': 'LP Serv. Pers.',
};

const PAGO_COLORS: Record<string, string> = {
  'A+': '#22c55e',
  'A': '#4ade80',
  'B': '#facc15',
  'C': '#f97316',
  'D': '#ef4444',
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <Loader2 className="w-6 h-6 text-pulso-accent animate-spin mx-auto mb-2" />
        <p className="text-sm text-pulso-muted">Cargando dashboard...</p>
      </div>
    );
  }

  if (!data) {
    return <p className="py-12 text-center text-pulso-muted">Error cargando datos</p>;
  }

  const { kpis, charts } = data;

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-pulso-accent" />
          <h1 className="text-xl font-bold">Dashboard</h1>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-pulso-muted hover:text-pulso-text
                     bg-pulso-elevated/50 hover:bg-pulso-elevated rounded-lg transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Actualizar
        </button>
      </div>

      {/* KPIs Row 1 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard
          label="Licitaciones"
          value={kpis.totalLicitaciones.toLocaleString()}
          subtitle={`${kpis.publicadas} abiertas`}
          icon={FileText}
          color="text-blue-400"
        />
        <KpiCard
          label="Monto en juego"
          value={formatMonto(kpis.montoPublicadas)}
          subtitle="Publicadas activas"
          icon={DollarSign}
          color="text-emerald-400"
        />
        <KpiCard
          label="Score promedio"
          value={`${kpis.avgScoreOportunidad}`}
          subtitle="Oportunidad publicadas"
          icon={Target}
          color="text-amber-400"
        />
        <KpiCard
          label="Alertas"
          value={kpis.alertasNoLeidas.toString()}
          subtitle="Sin leer"
          icon={AlertTriangle}
          color="text-rose-400"
        />
      </div>

      {/* KPIs Row 2 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard
          label="Organismos"
          value={kpis.totalOrganismos.toLocaleString()}
          icon={Building2}
          color="text-purple-400"
        />
        <KpiCard
          label="Proveedores"
          value={kpis.totalProveedores.toLocaleString()}
          icon={Users}
          color="text-cyan-400"
        />
        <KpiCard
          label="Órdenes de Compra"
          value={kpis.totalOC.toLocaleString()}
          icon={ShoppingCart}
          color="text-orange-400"
        />
        <KpiCard
          label="Adjudicaciones"
          value={kpis.totalAdjudicaciones.toLocaleString()}
          subtitle={formatMonto(kpis.montoAdjudicado)}
          icon={Trophy}
          color="text-green-400"
        />
      </div>

      {/* Charts Row 1: Estado de licitaciones + Score distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DonutChart
          title="Estado de Licitaciones"
          data={[
            { label: 'Publicadas', value: kpis.publicadas, color: '#3b82f6' },
            { label: 'Adjudicadas', value: kpis.adjudicadas, color: '#22c55e' },
            { label: 'Cerradas', value: kpis.cerradas, color: '#6b7280' },
            { label: 'Desiertas', value: kpis.desiertas, color: '#ef4444' },
          ]}
          centerValue={kpis.totalLicitaciones.toString()}
          centerLabel="Total"
        />

        <DonutChart
          title="Distribución Score Oportunidad"
          data={(charts.scoreRanges || []).map((s, i) => ({
            label: s.range,
            value: s.count,
            color: ['#22c55e', '#4ade80', '#facc15', '#f97316', '#ef4444'][i] || '#6b7280',
          }))}
          centerValue={`${kpis.avgScoreOportunidad}`}
          centerLabel="Promedio"
        />
      </div>

      {/* Charts Row 2: Región + Tipo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BarChart
          title="Licitaciones por Región"
          data={(charts.porRegion || []).map(r => ({
            label: r.region || 'Sin región',
            value: r.count,
          }))}
        />

        <BarChart
          title="Licitaciones por Tipo"
          data={(charts.porTipo || []).map(t => ({
            label: TIPO_LABELS[t.tipo] || t.tipo,
            value: t.count,
          }))}
        />
      </div>

      {/* Charts Row 3: Montos + Pago */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BarChart
          title="Distribución por Monto"
          data={(charts.montoRanges || []).map(m => ({
            label: m.range,
            value: m.count,
          }))}
        />

        <DonutChart
          title="Calificación de Pago Organismos"
          data={(charts.pagoDistrib || []).map(p => ({
            label: p.grade || 'Sin dato',
            value: p.count,
            color: PAGO_COLORS[p.grade || ''] || '#6b7280',
          }))}
          centerValue={`${(charts.pagoDistrib || []).reduce((s, p) => s + p.count, 0)}`}
          centerLabel="Evaluados"
        />
      </div>

      {/* Rankings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RankingTable
          title="Top Organismos por Monto"
          items={(charts.topOrganismos || []).map(o => ({
            label: o.nombre,
            value: formatMonto(o.monto),
            sublabel: `${o.count} licitaciones`,
            badge: o.scorePago || undefined,
            badgeColor: o.scorePago === 'A+' || o.scorePago === 'A'
              ? 'bg-green-500/20 text-green-400'
              : o.scorePago === 'B'
                ? 'bg-amber-500/20 text-amber-400'
                : o.scorePago === 'C' || o.scorePago === 'D'
                  ? 'bg-red-500/20 text-red-400'
                  : undefined,
          }))}
        />

        <RankingTable
          title="Top Proveedores Adjudicados"
          items={(charts.topProveedores || []).map(p => ({
            label: p.nombre,
            value: `${p.totalAdj || 0} adj.`,
            sublabel: p.montoTotal ? formatMonto(p.montoTotal) : undefined,
            badge: p.tasa ? `${Math.round(p.tasa)}%` : undefined,
            badgeColor: 'bg-blue-500/20 text-blue-400',
          }))}
        />
      </div>

      {/* Risk indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 text-center">
          <TrendingUp className="w-5 h-5 text-amber-400 mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono text-pulso-text">{kpis.dirigidas}</p>
          <p className="text-xs text-pulso-dim">Prob. dirigidas</p>
          <p className="text-[10px] text-pulso-dim mt-1">Score dirigidas {'>='} 60</p>
        </div>
        <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 text-center">
          <RefreshCw className="w-5 h-5 text-blue-400 mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono text-pulso-text">{kpis.republicadas}</p>
          <p className="text-xs text-pulso-dim">Republicadas</p>
          <p className="text-[10px] text-pulso-dim mt-1">Fueron desiertas antes</p>
        </div>
        <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 text-center">
          <AlertTriangle className="w-5 h-5 text-red-400 mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono text-pulso-text">{kpis.desiertas}</p>
          <p className="text-xs text-pulso-dim">Desiertas</p>
          <p className="text-[10px] text-pulso-dim mt-1">Sin adjudicar</p>
        </div>
      </div>
    </div>
  );
}
