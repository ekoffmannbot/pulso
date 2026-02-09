import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { licitaciones } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { analizarBases } from '@/lib/ai/analyze-bases';

export async function POST(request: NextRequest) {
  try {
    const { licitacionId } = await request.json();

    if (!licitacionId) {
      return NextResponse.json({ error: 'licitacionId requerido' }, { status: 400 });
    }

    // Get licitacion
    const [lic] = await db.select()
      .from(licitaciones)
      .where(eq(licitaciones.id, licitacionId));

    if (!lic) {
      return NextResponse.json({ error: 'Licitación no encontrada' }, { status: 404 });
    }

    // Check cache
    if (lic.resumenIa) {
      return NextResponse.json({
        analysis: JSON.parse(lic.resumenIa),
        cached: true,
      });
    }

    // Analyze
    const text = lic.descripcion || lic.nombre;
    const analysis = await analizarBases(text, lic.nombre);

    // Cache result
    await db.update(licitaciones)
      .set({
        resumenIa: JSON.stringify(analysis),
        resumenIaGeneradoAt: new Date().toISOString(),
      })
      .where(eq(licitaciones.id, licitacionId));

    return NextResponse.json({ analysis, cached: false });

  } catch (error) {
    console.error('[API /ai/analyze] Error:', error);
    const message = error instanceof Error ? error.message : 'Error desconocido';

    if (message.includes('API key')) {
      return NextResponse.json(
        { error: 'Para usar PULSO AI, configura tu API key de OpenAI en .env.local' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Error al analizar', detail: message },
      { status: 500 }
    );
  }
}
