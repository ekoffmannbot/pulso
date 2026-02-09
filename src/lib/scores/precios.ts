import { db } from '@/lib/db';
import { adjudicaciones, licitaciones } from '@/lib/db/schema';
import { eq, and, like, isNotNull } from 'drizzle-orm';

export interface PrecioStats {
  min: number;
  p25: number;
  mediana: number;
  p75: number;
  max: number;
  count: number;
  rubroCodigo: string;
  region: string | null;
}

function percentile(sorted: number[], p: number): number {
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
}

export async function calcularPreciosRubro(
  rubroCodigo: string,
  region?: string
): Promise<PrecioStats | null> {
  const conditions = [
    like(licitaciones.unspscCodigo, `${rubroCodigo}%`),
    isNotNull(adjudicaciones.montoAdjudicado),
  ];
  if (region) {
    conditions.push(eq(licitaciones.region, region));
  }

  const rows = await db.select({
    monto: adjudicaciones.montoAdjudicado,
  })
    .from(adjudicaciones)
    .innerJoin(licitaciones, eq(adjudicaciones.licitacionId, licitaciones.id))
    .where(and(...conditions));

  const montos = rows
    .map(r => r.monto!)
    .filter(m => m > 0)
    .sort((a, b) => a - b);

  if (montos.length < 3) return null;

  return {
    min: montos[0],
    p25: percentile(montos, 25),
    mediana: percentile(montos, 50),
    p75: percentile(montos, 75),
    max: montos[montos.length - 1],
    count: montos.length,
    rubroCodigo,
    region: region || null,
  };
}

export async function calcularPreciosParaLicitacion(licitacionId: number): Promise<PrecioStats | null> {
  const [lic] = await db.select({
    unspscCodigo: licitaciones.unspscCodigo,
    region: licitaciones.region,
  })
    .from(licitaciones)
    .where(eq(licitaciones.id, licitacionId));

  if (!lic?.unspscCodigo) return null;

  // Try with region first, fallback to national
  const rubroCodigo = lic.unspscCodigo.substring(0, 2);
  let stats = await calcularPreciosRubro(rubroCodigo, lic.region || undefined);
  if (!stats && lic.region) {
    stats = await calcularPreciosRubro(rubroCodigo);
  }
  return stats;
}
