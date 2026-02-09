import { db } from '@/lib/db';
import { licitaciones, organismos } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { fetchLicitacionesPorFecha } from './api';
import { transformLicitacion, extractOrganismo } from './transform';
import { fechaISOtoMP } from '@/lib/utils/format';

interface IngestResult {
  total: number;
  inserted: number;
  updated: number;
  errors: number;
}

export async function ingestLicitacionesDia(fechaISO: string): Promise<IngestResult> {
  const fechaMP = fechaISOtoMP(fechaISO);
  const result: IngestResult = { total: 0, inserted: 0, updated: 0, errors: 0 };

  try {
    const response = await fetchLicitacionesPorFecha(fechaMP);
    const listado = response?.Listado || [];
    result.total = listado.length;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const raw of listado) {
      try {
        // Upsert organismo
        let organismoId: number | null = null;
        if (raw.Comprador?.CodigoOrganismo) {
          const orgData = extractOrganismo(raw.Comprador);
          const existing = await db.select()
            .from(organismos)
            .where(eq(organismos.codigoMp, orgData.codigoMp))
            .limit(1);

          if (existing.length > 0) {
            organismoId = existing[0].id;
          } else {
            const [inserted] = await db.insert(organismos)
              .values(orgData)
              .returning({ id: organismos.id });
            organismoId = inserted.id;
          }
        }

        // Upsert licitacion
        const licData = transformLicitacion(raw);
        const existingLic = await db.select()
          .from(licitaciones)
          .where(eq(licitaciones.codigoMp, licData.codigoMp))
          .limit(1);

        if (existingLic.length > 0) {
          await db.update(licitaciones)
            .set({ ...licData, organismoId, updatedAt: new Date().toISOString() })
            .where(eq(licitaciones.codigoMp, licData.codigoMp));
          result.updated++;
        } else {
          await db.insert(licitaciones)
            .values({ ...licData, organismoId });
          result.inserted++;
        }
      } catch (err) {
        console.error(`[Ingest] Error processing licitacion:`, err);
        result.errors++;
      }
    }

    console.log(`[Ingest] ${fechaISO}: ${result.total} total, ${result.inserted} new, ${result.updated} updated, ${result.errors} errors`);
  } catch (err) {
    console.error(`[Ingest] Failed to fetch for ${fechaISO}:`, err);
    throw err;
  }

  return result;
}

export async function ingestRango(fechaInicio: string, fechaFin: string): Promise<IngestResult> {
  const totals: IngestResult = { total: 0, inserted: 0, updated: 0, errors: 0 };
  const start = new Date(fechaInicio);
  const end = new Date(fechaFin);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const fechaISO = d.toISOString().split('T')[0];
    try {
      const result = await ingestLicitacionesDia(fechaISO);
      totals.total += result.total;
      totals.inserted += result.inserted;
      totals.updated += result.updated;
      totals.errors += result.errors;
    } catch {
      totals.errors++;
    }
  }

  return totals;
}
