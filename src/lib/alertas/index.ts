import { db } from '@/lib/db';
import { alertas, licitaciones, organismos } from '@/lib/db/schema';
import { eq, and, gte } from 'drizzle-orm';

export async function generarAlertaNuevaRelevante(): Promise<number> {
  // Find licitaciones with high score that don't have an alert yet
  const highScore = await db.select({
    id: licitaciones.id,
    nombre: licitaciones.nombre,
    scoreOportunidad: licitaciones.scoreOportunidad,
    region: licitaciones.region,
    orgNombre: organismos.nombre,
  })
    .from(licitaciones)
    .leftJoin(organismos, eq(licitaciones.organismoId, organismos.id))
    .where(
      and(
        eq(licitaciones.estado, 'publicada'),
        gte(licitaciones.scoreOportunidad, 70)
      )
    );

  let created = 0;
  for (const lic of highScore) {
    // Check if alert already exists for this licitacion
    const existing = await db.select({ id: alertas.id })
      .from(alertas)
      .where(
        and(
          eq(alertas.licitacionId, lic.id),
          eq(alertas.tipo, 'nueva_relevante')
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(alertas).values({
        tipo: 'nueva_relevante',
        licitacionId: lic.id,
        titulo: `Nueva oportunidad relevante (score ${Math.round(lic.scoreOportunidad || 0)})`,
        detalle: `${lic.nombre} — ${lic.orgNombre || 'Organismo desconocido'} (${lic.region || 'Sin región'})`,
      });
      created++;
    }
  }
  return created;
}

export async function generarAlertaDirigidas(): Promise<number> {
  const dirigidas = await db.select({
    id: licitaciones.id,
    nombre: licitaciones.nombre,
    scoreDirigidas: licitaciones.scoreDirigidas,
  })
    .from(licitaciones)
    .where(
      and(
        eq(licitaciones.estado, 'publicada'),
        gte(licitaciones.scoreDirigidas, 60)
      )
    );

  let created = 0;
  for (const lic of dirigidas) {
    const existing = await db.select({ id: alertas.id })
      .from(alertas)
      .where(
        and(
          eq(alertas.licitacionId, lic.id),
          eq(alertas.tipo, 'dirigida_detectada')
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(alertas).values({
        tipo: 'dirigida_detectada',
        licitacionId: lic.id,
        titulo: `Licitación probablemente dirigida (score ${Math.round(lic.scoreDirigidas || 0)})`,
        detalle: lic.nombre,
      });
      created++;
    }
  }
  return created;
}

export async function generarAlertaRepublicadas(): Promise<number> {
  const republicadas = await db.select({
    id: licitaciones.id,
    nombre: licitaciones.nombre,
    codigoLicitacionAnterior: licitaciones.codigoLicitacionAnterior,
  })
    .from(licitaciones)
    .where(eq(licitaciones.fueDesierlaAntes, 1));

  let created = 0;
  for (const lic of republicadas) {
    const existing = await db.select({ id: alertas.id })
      .from(alertas)
      .where(
        and(
          eq(alertas.licitacionId, lic.id),
          eq(alertas.tipo, 'republicada')
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(alertas).values({
        tipo: 'republicada',
        licitacionId: lic.id,
        titulo: 'Licitación republicada (fue desierta antes)',
        detalle: `${lic.nombre} — Anterior: ${lic.codigoLicitacionAnterior || 'Desconocido'}`,
      });
      created++;
    }
  }
  return created;
}

export async function generarTodasLasAlertas(): Promise<{ relevantes: number; dirigidas: number; republicadas: number }> {
  const relevantes = await generarAlertaNuevaRelevante();
  const dirigidasCount = await generarAlertaDirigidas();
  const republicadasCount = await generarAlertaRepublicadas();
  return { relevantes, dirigidas: dirigidasCount, republicadas: republicadasCount };
}
