import { db } from '@/lib/db';
import { licitaciones } from '@/lib/db/schema';
import { eq, and, ne, sql } from 'drizzle-orm';

function similarity(a: string, b: string): number {
  const aLower = a.toLowerCase().trim();
  const bLower = b.toLowerCase().trim();
  if (aLower === bLower) return 1;

  const aWords = new Set(aLower.split(/\s+/));
  const bWords = new Set(bLower.split(/\s+/));
  const intersection = [...aWords].filter(w => bWords.has(w)).length;
  const union = new Set([...aWords, ...bWords]).size;
  return union > 0 ? intersection / union : 0;
}

export async function detectarRepublicadas(): Promise<number> {
  const publicadas = await db.select({
    id: licitaciones.id,
    nombre: licitaciones.nombre,
    organismoId: licitaciones.organismoId,
    fechaPublicacion: licitaciones.fechaPublicacion,
    codigoMp: licitaciones.codigoMp,
  })
    .from(licitaciones)
    .where(eq(licitaciones.estado, 'publicada'));

  const desiertas = await db.select({
    id: licitaciones.id,
    nombre: licitaciones.nombre,
    organismoId: licitaciones.organismoId,
    fechaPublicacion: licitaciones.fechaPublicacion,
    codigoMp: licitaciones.codigoMp,
  })
    .from(licitaciones)
    .where(eq(licitaciones.estado, 'desierta'));

  let updated = 0;

  for (const pub of publicadas) {
    if (!pub.organismoId) continue;

    for (const des of desiertas) {
      if (des.organismoId !== pub.organismoId) continue;

      // Check date ordering: desierta must be before publicada
      if (des.fechaPublicacion && pub.fechaPublicacion) {
        if (new Date(des.fechaPublicacion) >= new Date(pub.fechaPublicacion)) continue;
      }

      // Check name similarity
      const sim = similarity(pub.nombre, des.nombre);
      if (sim >= 0.8) {
        await db.update(licitaciones)
          .set({
            fueDesierlaAntes: 1,
            codigoLicitacionAnterior: des.codigoMp,
          })
          .where(eq(licitaciones.id, pub.id));
        updated++;
        break; // Only match first desierta
      }
    }
  }

  return updated;
}
