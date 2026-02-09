import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { licitaciones, organismos } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

export async function GET() {
  try {
    const [licCount] = await db.select({ count: sql<number>`count(*)` }).from(licitaciones);
    const [orgCount] = await db.select({ count: sql<number>`count(*)` }).from(organismos);

    return NextResponse.json({
      licitaciones: licCount.count,
      organismos: orgCount.count,
    });
  } catch (error) {
    console.error('[API /stats] Error:', error);
    return NextResponse.json({ licitaciones: 0, organismos: 0 });
  }
}
