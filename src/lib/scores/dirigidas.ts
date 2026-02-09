import { db } from '@/lib/db';
import { licitaciones, adjudicaciones, participaciones, organismos } from '@/lib/db/schema';
import { eq, and, like, sql } from 'drizzle-orm';

interface DirigidasBreakdown {
  concentracion: number;      // 0-30
  pocosOferentes: number;     // 0-15
  plazoAtipico: number;       // 0-15
  iaSignals: number;          // 0-25
  baseScore: number;          // 0-15 (for general risk patterns)
  total: number;              // 0-100
  razones: string[];
}

export async function calcularScoreDirigidas(licitacionId: number): Promise<DirigidasBreakdown> {
  const [lic] = await db.select({
    id: licitaciones.id,
    organismoId: licitaciones.organismoId,
    montoEstimado: licitaciones.montoEstimado,
    fechaPublicacion: licitaciones.fechaPublicacion,
    fechaCierre: licitaciones.fechaCierre,
    unspscCodigo: licitaciones.unspscCodigo,
    cantidadOferentes: licitaciones.cantidadOferentes,
    resumenIa: licitaciones.resumenIa,
  })
    .from(licitaciones)
    .where(eq(licitaciones.id, licitacionId));

  if (!lic) return { concentracion: 0, pocosOferentes: 0, plazoAtipico: 0, iaSignals: 0, baseScore: 0, total: 0, razones: [] };

  const razones: string[] = [];

  // 1. Concentracion de adjudicaciones (0-30)
  let concentracion = 0;
  if (lic.organismoId && lic.unspscCodigo) {
    const rubroCodigo = lic.unspscCodigo.substring(0, 2);
    const adjs = await db.select({
      proveedorId: adjudicaciones.proveedorId,
    })
      .from(adjudicaciones)
      .innerJoin(licitaciones, eq(adjudicaciones.licitacionId, licitaciones.id))
      .where(
        and(
          eq(licitaciones.organismoId, lic.organismoId),
          like(licitaciones.unspscCodigo, `${rubroCodigo}%`)
        )
      );

    if (adjs.length >= 3) {
      const provCount = new Map<number, number>();
      for (const a of adjs) {
        if (a.proveedorId) provCount.set(a.proveedorId, (provCount.get(a.proveedorId) || 0) + 1);
      }
      const maxCount = Math.max(...provCount.values());
      const concentration = maxCount / adjs.length;

      if (concentration >= 0.8) { concentracion = 30; razones.push('Un proveedor gana >80% de licitaciones similares'); }
      else if (concentration >= 0.6) { concentracion = 20; razones.push('Un proveedor gana >60% de licitaciones similares'); }
      else if (concentration >= 0.4) { concentracion = 10; }
    }
  }

  // 2. Cantidad de oferentes historica (0-15)
  let pocosOferentes = 0;
  if (lic.organismoId && lic.unspscCodigo) {
    const rubroCodigo = lic.unspscCodigo.substring(0, 2);
    const parts = await db.select({
      licitacionId: participaciones.licitacionId,
    })
      .from(participaciones)
      .innerJoin(licitaciones, eq(participaciones.licitacionId, licitaciones.id))
      .where(
        and(
          eq(licitaciones.organismoId, lic.organismoId),
          like(licitaciones.unspscCodigo, `${rubroCodigo}%`)
        )
      );

    if (parts.length > 0) {
      const licPartsMap = new Map<number, number>();
      for (const p of parts) {
        if (p.licitacionId) licPartsMap.set(p.licitacionId, (licPartsMap.get(p.licitacionId) || 0) + 1);
      }
      const avgOferentes = [...licPartsMap.values()].reduce((s, v) => s + v, 0) / licPartsMap.size;

      if (avgOferentes <= 1.5) { pocosOferentes = 15; razones.push('Promedio histórico de oferentes <= 1.5'); }
      else if (avgOferentes <= 2.5) { pocosOferentes = 10; razones.push('Pocos oferentes históricos (promedio <= 2.5)'); }
      else if (avgOferentes <= 3.5) { pocosOferentes = 5; }
    }
  }

  // 3. Plazo atipico (0-15)
  let plazoAtipico = 0;
  if (lic.fechaPublicacion && lic.fechaCierre && lic.montoEstimado) {
    const pub = new Date(lic.fechaPublicacion);
    const cierre = new Date(lic.fechaCierre);
    const diasPlazo = (cierre.getTime() - pub.getTime()) / (1000 * 60 * 60 * 24);

    if (lic.montoEstimado > 100_000_000 && diasPlazo < 15) {
      plazoAtipico = 15;
      razones.push(`Plazo muy corto (${Math.round(diasPlazo)} días) para monto >$100M`);
    } else if (lic.montoEstimado > 50_000_000 && diasPlazo < 10) {
      plazoAtipico = 10;
      razones.push(`Plazo corto (${Math.round(diasPlazo)} días) para monto >$50M`);
    } else if (diasPlazo < 5) {
      plazoAtipico = 5;
      razones.push(`Plazo muy corto: ${Math.round(diasPlazo)} días`);
    }
  }

  // 4. IA signals from resumenIa (0-25)
  let iaSignals = 0;
  if (lic.resumenIa) {
    try {
      const analisis = JSON.parse(lic.resumenIa);
      const riesgos = analisis.señales_riesgo || analisis.senales_riesgo || [];
      if (Array.isArray(riesgos)) {
        iaSignals = Math.min(25, riesgos.length * 8);
        if (riesgos.length > 0) {
          razones.push(`${riesgos.length} señales de riesgo detectadas por IA`);
        }
      }
    } catch { /* ignore parse errors */ }
  }

  // 5. Base score for general patterns (0-15)
  let baseScore = 0;
  if (lic.cantidadOferentes !== null && lic.cantidadOferentes !== undefined && lic.cantidadOferentes <= 1) {
    baseScore += 10;
    razones.push('Solo 1 oferente');
  }

  const total = Math.min(100, concentracion + pocosOferentes + plazoAtipico + iaSignals + baseScore);

  return { concentracion, pocosOferentes, plazoAtipico, iaSignals, baseScore, total, razones };
}

export async function recalcularTodosScoresDirigidas(): Promise<number> {
  const lics = await db.select({ id: licitaciones.id }).from(licitaciones);
  let updated = 0;
  for (const lic of lics) {
    const breakdown = await calcularScoreDirigidas(lic.id);
    await db.update(licitaciones)
      .set({ scoreDirigidas: breakdown.total })
      .where(eq(licitaciones.id, lic.id));
    updated++;
  }
  return updated;
}
