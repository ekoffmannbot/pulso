import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { licitaciones, organismos } from '@/lib/db/schema';
import { eq, gte, lte, desc, asc, and, like, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const region = searchParams.get('region');
    const tipo = searchParams.get('tipo');
    const montoMin = searchParams.get('montoMin');
    const montoMax = searchParams.get('montoMax');
    const scoreMin = searchParams.get('scoreMin');
    const busqueda = searchParams.get('busqueda');
    const ocultarDirigidas = searchParams.get('ocultarDirigidas');
    const soloRepublicadas = searchParams.get('soloRepublicadas');
    const sort = searchParams.get('sort') || 'score';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Parámetros inválidos', detail: 'page >= 1, 1 <= limit <= 100' },
        { status: 400 }
      );
    }

    const conditions = [
      eq(licitaciones.estado, 'publicada'),
    ];

    if (region) {
      conditions.push(like(licitaciones.region, `%${region}%`));
    }
    if (tipo) {
      conditions.push(eq(licitaciones.tipo, tipo));
    }
    if (montoMin) {
      conditions.push(gte(licitaciones.montoEstimado, parseFloat(montoMin)));
    }
    if (montoMax) {
      conditions.push(lte(licitaciones.montoEstimado, parseFloat(montoMax)));
    }
    if (scoreMin) {
      conditions.push(gte(licitaciones.scoreOportunidad, parseFloat(scoreMin)));
    }
    if (ocultarDirigidas === 'true') {
      conditions.push(
        sql`(${licitaciones.scoreDirigidas} IS NULL OR ${licitaciones.scoreDirigidas} <= 60)`
      );
    }
    if (soloRepublicadas === 'true') {
      conditions.push(eq(licitaciones.fueDesierlaAntes, 1));
    }
    if (busqueda) {
      conditions.push(
        sql`(${licitaciones.nombre} LIKE ${'%' + busqueda + '%'}
             OR ${licitaciones.descripcion} LIKE ${'%' + busqueda + '%'})`
      );
    }

    const whereClause = and(...conditions);
    const offset = (page - 1) * limit;

    const [countResult] = await db.select({ total: sql<number>`count(*)` })
      .from(licitaciones)
      .where(whereClause);

    const total = countResult.total;

    const orderBy = sort === 'cierre' ? asc(licitaciones.fechaCierre)
      : sort === 'monto' ? desc(licitaciones.montoEstimado)
        : sort === 'fecha' ? desc(licitaciones.fechaPublicacion)
          : desc(licitaciones.scoreOportunidad);

    const items = await db.select({
      id: licitaciones.id,
      codigoMp: licitaciones.codigoMp,
      nombre: licitaciones.nombre,
      montoEstimado: licitaciones.montoEstimado,
      fechaCierre: licitaciones.fechaCierre,
      region: licitaciones.region,
      tipo: licitaciones.tipo,
      estado: licitaciones.estado,
      scoreOportunidad: licitaciones.scoreOportunidad,
      scoreDirigidas: licitaciones.scoreDirigidas,
      fueDesierlaAntes: licitaciones.fueDesierlaAntes,
      organismoNombre: organismos.nombre,
      scorePago: organismos.scorePago,
    })
      .from(licitaciones)
      .leftJoin(organismos, eq(licitaciones.organismoId, organismos.id))
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: items,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total,
      }
    });

  } catch (error) {
    console.error('[API /licitaciones] Error:', error);
    return NextResponse.json(
      { error: 'Error interno', detail: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
