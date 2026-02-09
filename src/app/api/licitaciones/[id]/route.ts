import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { licitaciones, organismos, adjudicaciones, proveedores, participaciones, foroPreguntas } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const licitacionId = parseInt(id);

    if (isNaN(licitacionId)) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    // Main licitacion with organismo
    const [licitacion] = await db.select({
      id: licitaciones.id,
      codigoMp: licitaciones.codigoMp,
      nombre: licitaciones.nombre,
      descripcion: licitaciones.descripcion,
      tipo: licitaciones.tipo,
      estado: licitaciones.estado,
      montoEstimado: licitaciones.montoEstimado,
      moneda: licitaciones.moneda,
      fechaPublicacion: licitaciones.fechaPublicacion,
      fechaCierre: licitaciones.fechaCierre,
      fechaAdjudicacion: licitaciones.fechaAdjudicacion,
      fechaInicioPreguntas: licitaciones.fechaInicioPreguntas,
      fechaFinPreguntas: licitaciones.fechaFinPreguntas,
      region: licitaciones.region,
      unspscCodigo: licitaciones.unspscCodigo,
      unspscNombre: licitaciones.unspscNombre,
      cantidadOferentes: licitaciones.cantidadOferentes,
      fueDesierlaAntes: licitaciones.fueDesierlaAntes,
      codigoLicitacionAnterior: licitaciones.codigoLicitacionAnterior,
      urlMercadoPublico: licitaciones.urlMercadoPublico,
      scoreOportunidad: licitaciones.scoreOportunidad,
      scoreDirigidas: licitaciones.scoreDirigidas,
      resumenIa: licitaciones.resumenIa,
      organismoId: licitaciones.organismoId,
      organismoNombre: organismos.nombre,
      organismoRut: organismos.rut,
      organismoRegion: organismos.region,
      organismoComuna: organismos.comuna,
      scorePago: organismos.scorePago,
      diasPagoPromedio: organismos.diasPagoPromedio,
      diasPagoMediana: organismos.diasPagoMediana,
      totalOcAnalizadas: organismos.totalOcAnalizadas,
    })
      .from(licitaciones)
      .leftJoin(organismos, eq(licitaciones.organismoId, organismos.id))
      .where(eq(licitaciones.id, licitacionId));

    if (!licitacion) {
      return NextResponse.json({ error: 'Licitación no encontrada' }, { status: 404 });
    }

    // Adjudicaciones
    const adjList = await db.select({
      id: adjudicaciones.id,
      montoAdjudicado: adjudicaciones.montoAdjudicado,
      precioUnitario: adjudicaciones.precioUnitario,
      unidad: adjudicaciones.unidad,
      fechaAdjudicacion: adjudicaciones.fechaAdjudicacion,
      cantidadOferentes: adjudicaciones.cantidadOferentes,
      proveedorNombre: proveedores.nombre,
      proveedorRut: proveedores.rut,
    })
      .from(adjudicaciones)
      .leftJoin(proveedores, eq(adjudicaciones.proveedorId, proveedores.id))
      .where(eq(adjudicaciones.licitacionId, licitacionId));

    // Participaciones
    const partList = await db.select({
      id: participaciones.id,
      fueAdjudicado: participaciones.fueAdjudicado,
      montoOfertado: participaciones.montoOfertado,
      proveedorNombre: proveedores.nombre,
      proveedorRut: proveedores.rut,
    })
      .from(participaciones)
      .leftJoin(proveedores, eq(participaciones.proveedorId, proveedores.id))
      .where(eq(participaciones.licitacionId, licitacionId));

    // Foro
    const foroList = await db.select()
      .from(foroPreguntas)
      .where(eq(foroPreguntas.licitacionId, licitacionId));

    return NextResponse.json({
      ...licitacion,
      adjudicaciones: adjList,
      participaciones: partList,
      foroPreguntas: foroList,
    });

  } catch (error) {
    console.error('[API /licitaciones/:id] Error:', error);
    return NextResponse.json(
      { error: 'Error interno', detail: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
