import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { licitaciones, organismos, ordenesCompra, proveedores, adjudicaciones, alertas } from '@/lib/db/schema';
import { eq, sql, gte, and, isNotNull } from 'drizzle-orm';

export async function GET() {
  try {
    // === KPIs principales ===
    const [totalLic] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones);
    const [totalOrg] = await db.select({ count: sql<number>`count(*)` }).from(organismos);
    const [totalOc] = await db.select({ count: sql<number>`count(*)` }).from(ordenesCompra);
    const [totalProv] = await db.select({ count: sql<number>`count(*)` }).from(proveedores);
    const [totalAdj] = await db.select({ count: sql<number>`count(*)` }).from(adjudicaciones);
    const [alertasNoLeidas] = await db.select({ count: sql<number>`count(*)` }).from(alertas).where(eq(alertas.leida, 0));

    const [publicadas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(eq(licitaciones.estado, 'publicada'));
    const [adjudicadas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(eq(licitaciones.estado, 'adjudicada'));
    const [desiertas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(eq(licitaciones.estado, 'desierta'));
    const [cerradas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(eq(licitaciones.estado, 'cerrada'));

    // Monto total en juego (publicadas)
    const [montoPublicadas] = await db.select({
      total: sql<number>`coalesce(sum(monto_estimado), 0)`
    }).from(licitaciones).where(eq(licitaciones.estado, 'publicada'));

    // Monto total adjudicado
    const [montoAdj] = await db.select({
      total: sql<number>`coalesce(sum(monto_adjudicado), 0)`
    }).from(adjudicaciones);

    // Promedio score oportunidad
    const [avgScore] = await db.select({
      avg: sql<number>`coalesce(avg(score_oportunidad), 0)`
    }).from(licitaciones).where(
      and(eq(licitaciones.estado, 'publicada'), isNotNull(licitaciones.scoreOportunidad))
    );

    // Republicadas
    const [republicadas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(eq(licitaciones.fueDesierlaAntes, 1));

    // Probablemente dirigidas (score >= 60)
    const [dirigidas] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones).where(gte(licitaciones.scoreDirigidas, 60));

    // === Licitaciones por región (top 8) ===
    const porRegion = await db.select({
      region: licitaciones.region,
      count: sql<number>`count(*)`,
    })
      .from(licitaciones)
      .where(isNotNull(licitaciones.region))
      .groupBy(licitaciones.region)
      .orderBy(sql`count(*) desc`)
      .limit(8);

    // === Licitaciones por tipo ===
    const porTipo = await db.select({
      tipo: licitaciones.tipo,
      count: sql<number>`count(*)`,
    })
      .from(licitaciones)
      .groupBy(licitaciones.tipo)
      .orderBy(sql`count(*) desc`)
      .limit(6);

    // === Distribución de scores de oportunidad ===
    const scoreRanges = await db.select({
      range: sql<string>`case
        when score_oportunidad >= 80 then 'Excelente (80-100)'
        when score_oportunidad >= 60 then 'Buena (60-79)'
        when score_oportunidad >= 40 then 'Regular (40-59)'
        when score_oportunidad >= 20 then 'Baja (20-39)'
        else 'Muy Baja (0-19)'
      end`,
      count: sql<number>`count(*)`,
    })
      .from(licitaciones)
      .where(and(eq(licitaciones.estado, 'publicada'), isNotNull(licitaciones.scoreOportunidad)))
      .groupBy(sql`case
        when score_oportunidad >= 80 then 'Excelente (80-100)'
        when score_oportunidad >= 60 then 'Buena (60-79)'
        when score_oportunidad >= 40 then 'Regular (40-59)'
        when score_oportunidad >= 20 then 'Baja (20-39)'
        else 'Muy Baja (0-19)'
      end`)
      .orderBy(sql`min(score_oportunidad) desc`);

    // === Distribución de scores de pago organismos ===
    const pagoDistrib = await db.select({
      grade: organismos.scorePago,
      count: sql<number>`count(*)`,
    })
      .from(organismos)
      .where(isNotNull(organismos.scorePago))
      .groupBy(organismos.scorePago)
      .orderBy(sql`count(*) desc`);

    // === Top 5 organismos por monto ===
    const topOrganismos = await db.select({
      nombre: organismos.nombre,
      monto: sql<number>`coalesce(sum(${licitaciones.montoEstimado}), 0)`,
      count: sql<number>`count(${licitaciones.id})`,
      scorePago: organismos.scorePago,
    })
      .from(organismos)
      .innerJoin(licitaciones, eq(licitaciones.organismoId, organismos.id))
      .groupBy(organismos.id)
      .orderBy(sql`sum(${licitaciones.montoEstimado}) desc`)
      .limit(5);

    // === Montos por rango ===
    const montoRanges = await db.select({
      range: sql<string>`case
        when monto_estimado >= 500000000 then '$500M+'
        when monto_estimado >= 100000000 then '$100M-$500M'
        when monto_estimado >= 50000000 then '$50M-$100M'
        when monto_estimado >= 10000000 then '$10M-$50M'
        else 'Bajo $10M'
      end`,
      count: sql<number>`count(*)`,
    })
      .from(licitaciones)
      .where(isNotNull(licitaciones.montoEstimado))
      .groupBy(sql`case
        when monto_estimado >= 500000000 then '$500M+'
        when monto_estimado >= 100000000 then '$100M-$500M'
        when monto_estimado >= 50000000 then '$50M-$100M'
        when monto_estimado >= 10000000 then '$10M-$50M'
        else 'Bajo $10M'
      end`)
      .orderBy(sql`min(monto_estimado) desc`);

    // === Top 5 proveedores más adjudicados ===
    const topProveedores = await db.select({
      nombre: proveedores.nombre,
      totalAdj: proveedores.totalAdjudicaciones,
      montoTotal: proveedores.montoTotalAdjudicado,
      tasa: proveedores.tasaAdjudicacion,
    })
      .from(proveedores)
      .orderBy(sql`${proveedores.totalAdjudicaciones} desc`)
      .limit(5);

    return NextResponse.json({
      kpis: {
        totalLicitaciones: totalLic.count,
        totalOrganismos: totalOrg.count,
        totalOC: totalOc.count,
        totalProveedores: totalProv.count,
        totalAdjudicaciones: totalAdj.count,
        alertasNoLeidas: alertasNoLeidas.count,
        publicadas: publicadas.count,
        adjudicadas: adjudicadas.count,
        desiertas: desiertas.count,
        cerradas: cerradas.count,
        montoPublicadas: montoPublicadas.total,
        montoAdjudicado: montoAdj.total,
        avgScoreOportunidad: Math.round(avgScore.avg),
        republicadas: republicadas.count,
        dirigidas: dirigidas.count,
      },
      charts: {
        porRegion,
        porTipo,
        scoreRanges,
        pagoDistrib,
        topOrganismos,
        montoRanges,
        topProveedores,
      },
    });
  } catch (error) {
    console.error('[API /dashboard] Error:', error);
    return NextResponse.json({ error: 'Error cargando dashboard' }, { status: 500 });
  }
}
