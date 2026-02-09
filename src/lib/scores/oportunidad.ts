import { db } from '@/lib/db';
import { licitaciones, organismos, configUsuario, adjudicaciones } from '@/lib/db/schema';
import { eq, and, like, sql } from 'drizzle-orm';
import { diasRestantes } from '@/lib/utils/format';

interface ScoreBreakdown {
  fitPerfil: number;       // 0-25
  pagoScore: number;       // 0-20
  precioClaridad: number;  // 0-15
  competencia: number;     // 0-15
  dirigidasInverso: number; // 0-15
  timing: number;          // 0-10
  total: number;           // 0-100
}

function scorePago(grade: string | null): number {
  const map: Record<string, number> = { 'A+': 20, 'A': 16, 'B': 12, 'C': 6, 'D': 0 };
  return map[grade || ''] ?? 10;
}

function scoreTiming(fechaCierre: string | null): number {
  if (!fechaCierre) return 5;
  const dias = diasRestantes(fechaCierre);
  if (dias > 15) return 10;
  if (dias >= 7) return 7;
  if (dias >= 3) return 3;
  return 0;
}

export async function calcularScoreOportunidad(licitacionId: number): Promise<ScoreBreakdown> {
  // Fetch licitacion + organismo
  const [lic] = await db.select({
    id: licitaciones.id,
    tipo: licitaciones.tipo,
    estado: licitaciones.estado,
    montoEstimado: licitaciones.montoEstimado,
    fechaCierre: licitaciones.fechaCierre,
    region: licitaciones.region,
    unspscCodigo: licitaciones.unspscCodigo,
    cantidadOferentes: licitaciones.cantidadOferentes,
    scoreDirigidas: licitaciones.scoreDirigidas,
    organismoId: licitaciones.organismoId,
  })
    .from(licitaciones)
    .where(eq(licitaciones.id, licitacionId));

  if (!lic) return { fitPerfil: 0, pagoScore: 0, precioClaridad: 0, competencia: 0, dirigidasInverso: 0, timing: 0, total: 0 };

  // Get user config
  const [config] = await db.select().from(configUsuario).limit(1);

  // Get organismo payment grade
  let pagoGrade: string | null = null;
  if (lic.organismoId) {
    const [org] = await db.select({ scorePago: organismos.scorePago })
      .from(organismos)
      .where(eq(organismos.id, lic.organismoId));
    pagoGrade = org?.scorePago || null;
  }

  // 1. Fit Perfil (0-25)
  let fitPerfil = 0;
  if (config) {
    const userRegiones = config.regiones ? JSON.parse(config.regiones) as string[] : [];
    const userRubros = config.rubros ? JSON.parse(config.rubros) as string[] : [];
    const montoMin = config.montoMin || 0;
    const montoMax = config.montoMax || Infinity;

    if (lic.region && userRegiones.includes(lic.region)) fitPerfil += 10;
    else if (userRegiones.length === 0) fitPerfil += 5;

    if (lic.unspscCodigo && userRubros.some(r => lic.unspscCodigo!.startsWith(r))) fitPerfil += 10;
    else if (userRubros.length === 0) fitPerfil += 5;

    const monto = lic.montoEstimado || 0;
    if (monto >= montoMin && monto <= montoMax) fitPerfil += 5;
    else if (monto > 0) fitPerfil += 2;
  } else {
    fitPerfil = 12; // No config, neutral score
  }

  // 2. Pago Score (0-20)
  const pagoScoreVal = scorePago(pagoGrade);

  // 3. Precio Claridad (0-15)
  let precioClaridad = 0;
  if (lic.unspscCodigo) {
    const rubroCodigo = lic.unspscCodigo.substring(0, 2);
    const adjCount = await db.select({ count: sql<number>`count(*)` })
      .from(adjudicaciones)
      .innerJoin(licitaciones, eq(adjudicaciones.licitacionId, licitaciones.id))
      .where(like(licitaciones.unspscCodigo, `${rubroCodigo}%`));

    const count = adjCount[0]?.count || 0;
    if (count >= 20) precioClaridad = 15;
    else if (count >= 10) precioClaridad = 12;
    else if (count >= 5) precioClaridad = 8;
    else if (count >= 3) precioClaridad = 5;
  }

  // 4. Competencia (0-15)
  let competencia = 0;
  const oferentes = lic.cantidadOferentes;
  if (oferentes !== null && oferentes !== undefined) {
    if (oferentes <= 2) competencia = 15;
    else if (oferentes <= 4) competencia = 12;
    else if (oferentes <= 6) competencia = 8;
    else if (oferentes <= 10) competencia = 5;
    else competencia = 2;
  } else {
    competencia = 8; // Unknown, neutral
  }

  // 5. Dirigidas Inverso (0-15)
  const dirigidas = lic.scoreDirigidas || 0;
  const dirigidasInverso = Math.round(15 - (dirigidas * 0.15));

  // 6. Timing (0-10)
  const timing = scoreTiming(lic.fechaCierre);

  const total = fitPerfil + pagoScoreVal + precioClaridad + competencia + dirigidasInverso + timing;

  return {
    fitPerfil,
    pagoScore: pagoScoreVal,
    precioClaridad,
    competencia,
    dirigidasInverso,
    timing,
    total: Math.min(100, Math.max(0, total)),
  };
}

export async function recalcularTodosScoresOportunidad(): Promise<number> {
  const lics = await db.select({ id: licitaciones.id })
    .from(licitaciones)
    .where(eq(licitaciones.estado, 'publicada'));

  let updated = 0;
  for (const lic of lics) {
    const breakdown = await calcularScoreOportunidad(lic.id);
    await db.update(licitaciones)
      .set({ scoreOportunidad: breakdown.total })
      .where(eq(licitaciones.id, lic.id));
    updated++;
  }
  return updated;
}
