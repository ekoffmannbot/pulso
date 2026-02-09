import { db } from '@/lib/db';
import { organismos, ordenesCompra } from '@/lib/db/schema';
import { eq, and, isNotNull } from 'drizzle-orm';

interface PagoResult {
  grade: string;
  diasPromedio: number;
  diasMediana: number;
  totalOc: number;
}

function calcularGrade(diasMediana: number): string {
  if (diasMediana < 30) return 'A+';
  if (diasMediana <= 45) return 'A';
  if (diasMediana <= 60) return 'B';
  if (diasMediana <= 90) return 'C';
  return 'D';
}

export async function calcularScorePago(organismoId: number): Promise<PagoResult | null> {
  const ocs = await db.select({
    fechaEnvio: ordenesCompra.fechaEnvio,
    fechaAceptacion: ordenesCompra.fechaAceptacion,
  })
    .from(ordenesCompra)
    .where(
      and(
        eq(ordenesCompra.organismoId, organismoId),
        eq(ordenesCompra.estado, 'aceptada'),
        isNotNull(ordenesCompra.fechaEnvio),
        isNotNull(ordenesCompra.fechaAceptacion)
      )
    );

  if (ocs.length < 5) return null;

  const dias = ocs
    .map(oc => {
      const envio = new Date(oc.fechaEnvio!);
      const aceptacion = new Date(oc.fechaAceptacion!);
      const diff = (aceptacion.getTime() - envio.getTime()) / (1000 * 60 * 60 * 24);
      return Math.max(0, diff);
    })
    .sort((a, b) => a - b);

  const promedio = dias.reduce((s, d) => s + d, 0) / dias.length;
  const mid = Math.floor(dias.length / 2);
  const mediana = dias.length % 2 === 0 ? (dias[mid - 1] + dias[mid]) / 2 : dias[mid];

  return {
    grade: calcularGrade(mediana),
    diasPromedio: Math.round(promedio * 10) / 10,
    diasMediana: Math.round(mediana * 10) / 10,
    totalOc: ocs.length,
  };
}

export async function actualizarScorePagoOrganismo(organismoId: number): Promise<void> {
  const result = await calcularScorePago(organismoId);
  if (!result) return;

  await db.update(organismos)
    .set({
      scorePago: result.grade,
      diasPagoPromedio: result.diasPromedio,
      diasPagoMediana: result.diasMediana,
      totalOcAnalizadas: result.totalOc,
    })
    .where(eq(organismos.id, organismoId));
}

export async function recalcularTodosScoresPago(): Promise<number> {
  const orgs = await db.select({ id: organismos.id }).from(organismos);
  let updated = 0;
  for (const org of orgs) {
    const result = await calcularScorePago(org.id);
    if (result) {
      await db.update(organismos)
        .set({
          scorePago: result.grade,
          diasPagoPromedio: result.diasPromedio,
          diasPagoMediana: result.diasMediana,
          totalOcAnalizadas: result.totalOc,
        })
        .where(eq(organismos.id, org.id));
      updated++;
    }
  }
  return updated;
}
