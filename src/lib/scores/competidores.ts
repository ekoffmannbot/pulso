import { db } from '@/lib/db';
import { participaciones, adjudicaciones, licitaciones, proveedores } from '@/lib/db/schema';
import { eq, and, like, ne, sql } from 'drizzle-orm';

export interface CompetidorInfo {
  proveedorId: number;
  nombre: string;
  totalParticipaciones: number;
  totalAdjudicaciones: number;
  tasaAdjudicacion: number;
  montoPromedioAdjudicado: number;
}

export async function calcularCompetidores(licitacionId: number): Promise<CompetidorInfo[]> {
  const [lic] = await db.select({
    organismoId: licitaciones.organismoId,
    unspscCodigo: licitaciones.unspscCodigo,
  })
    .from(licitaciones)
    .where(eq(licitaciones.id, licitacionId));

  if (!lic?.organismoId || !lic?.unspscCodigo) return [];

  const rubroCodigo = lic.unspscCodigo.substring(0, 2);

  // Find similar licitaciones (same organismo + same rubro prefix)
  const similares = await db.select({ id: licitaciones.id })
    .from(licitaciones)
    .where(
      and(
        eq(licitaciones.organismoId, lic.organismoId),
        like(licitaciones.unspscCodigo, `${rubroCodigo}%`),
        ne(licitaciones.id, licitacionId)
      )
    );

  if (similares.length === 0) return [];

  const simIds = similares.map(s => s.id);

  // Get all participations in those licitaciones
  const allParts = await db.select({
    proveedorId: participaciones.proveedorId,
    fueAdjudicado: participaciones.fueAdjudicado,
    montoOfertado: participaciones.montoOfertado,
  })
    .from(participaciones)
    .where(sql`${participaciones.licitacionId} IN (${sql.join(simIds.map(id => sql`${id}`), sql`, `)})`);

  // Also get adjudicaciones for montos
  const allAdj = await db.select({
    proveedorId: adjudicaciones.proveedorId,
    montoAdjudicado: adjudicaciones.montoAdjudicado,
  })
    .from(adjudicaciones)
    .where(sql`${adjudicaciones.licitacionId} IN (${sql.join(simIds.map(id => sql`${id}`), sql`, `)})`);

  // Aggregate by proveedor
  const map = new Map<number, { parts: number; adjs: number; montos: number[] }>();
  for (const p of allParts) {
    if (!p.proveedorId) continue;
    const entry = map.get(p.proveedorId) || { parts: 0, adjs: 0, montos: [] };
    entry.parts++;
    if (p.fueAdjudicado) entry.adjs++;
    map.set(p.proveedorId, entry);
  }
  for (const a of allAdj) {
    if (!a.proveedorId || !a.montoAdjudicado) continue;
    const entry = map.get(a.proveedorId) || { parts: 0, adjs: 0, montos: [] };
    entry.montos.push(a.montoAdjudicado);
    map.set(a.proveedorId, entry);
  }

  // Get proveedor names
  const provIds = [...map.keys()];
  if (provIds.length === 0) return [];

  const provs = await db.select({ id: proveedores.id, nombre: proveedores.nombre })
    .from(proveedores)
    .where(sql`${proveedores.id} IN (${sql.join(provIds.map(id => sql`${id}`), sql`, `)})`);

  const nameMap = new Map(provs.map(p => [p.id, p.nombre]));

  const results: CompetidorInfo[] = [];
  for (const [provId, data] of map) {
    const avgMonto = data.montos.length > 0
      ? data.montos.reduce((s, m) => s + m, 0) / data.montos.length
      : 0;
    results.push({
      proveedorId: provId,
      nombre: nameMap.get(provId) || 'Desconocido',
      totalParticipaciones: data.parts,
      totalAdjudicaciones: data.adjs,
      tasaAdjudicacion: data.parts > 0 ? Math.round((data.adjs / data.parts) * 100) : 0,
      montoPromedioAdjudicado: Math.round(avgMonto),
    });
  }

  // Sort by frequency (participaciones), then by adjudicacion rate
  results.sort((a, b) => b.totalParticipaciones - a.totalParticipaciones || b.tasaAdjudicacion - a.tasaAdjudicacion);

  return results.slice(0, 5);
}
