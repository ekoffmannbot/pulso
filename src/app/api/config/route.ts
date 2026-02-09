import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { configUsuario } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const [config] = await db.select().from(configUsuario).limit(1);
    return NextResponse.json({ data: config || null });
  } catch (error) {
    console.error('[API /config] Error:', error);
    return NextResponse.json({ error: 'Error cargando config' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const [existing] = await db.select().from(configUsuario).limit(1);

    if (existing) {
      await db.update(configUsuario)
        .set({ ...body, updatedAt: new Date().toISOString() })
        .where(eq(configUsuario.id, existing.id));
    } else {
      await db.insert(configUsuario).values({ id: 1, ...body });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API /config] Error:', error);
    return NextResponse.json({ error: 'Error guardando config' }, { status: 500 });
  }
}
