import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { alertas } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';
import { generarTodasLasAlertas } from '@/lib/alertas';

export async function GET() {
  try {
    const items = await db.select()
      .from(alertas)
      .orderBy(desc(alertas.createdAt))
      .limit(50);

    return NextResponse.json({ data: items });
  } catch (error) {
    console.error('[API /alertas] Error:', error);
    return NextResponse.json({ error: 'Error cargando alertas' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === 'generar') {
      const result = await generarTodasLasAlertas();
      return NextResponse.json({ success: true, ...result });
    }

    if (body.action === 'marcar_leida' && body.id) {
      await db.update(alertas)
        .set({ leida: 1 })
        .where(eq(alertas.id, body.id));
      return NextResponse.json({ success: true });
    }

    if (body.action === 'marcar_todas_leidas') {
      await db.update(alertas).set({ leida: 1 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
  } catch (error) {
    console.error('[API /alertas] Error:', error);
    return NextResponse.json({ error: 'Error procesando alertas' }, { status: 500 });
  }
}
