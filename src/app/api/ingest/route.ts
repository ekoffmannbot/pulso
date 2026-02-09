import { NextRequest, NextResponse } from 'next/server';
import { ingestLicitacionesDia, ingestRango } from '@/lib/mercadopublico/ingest';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tipo, fecha, fechaInicio, fechaFin } = body;

    if (tipo === 'dia' && fecha) {
      const result = await ingestLicitacionesDia(fecha);
      return NextResponse.json({ success: true, ...result });
    }

    if (tipo === 'rango' && fechaInicio && fechaFin) {
      const result = await ingestRango(fechaInicio, fechaFin);
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json(
      { error: 'Parámetros inválidos. Usar tipo=dia con fecha, o tipo=rango con fechaInicio y fechaFin' },
      { status: 400 }
    );

  } catch (error) {
    console.error('[API /ingest] Error:', error);
    return NextResponse.json(
      { error: 'Error en ingesta', detail: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
