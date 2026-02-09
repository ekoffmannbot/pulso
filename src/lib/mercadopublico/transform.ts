import { mapEstado } from '@/lib/utils/constants';
import type { InsertLicitacion, InsertOrganismo, InsertOrdenCompra } from '@/lib/db/schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function transformLicitacion(raw: any): Omit<InsertLicitacion, 'organismoId'> {
  return {
    codigoMp: raw.CodigoExterno,
    nombre: raw.Nombre || '',
    descripcion: raw.Descripcion || '',
    tipo: raw.Tipo || 'LP',
    estado: mapEstado(raw.CodigoEstado),
    montoEstimado: raw.MontoEstimado || null,
    moneda: raw.Moneda || 'CLP',
    fechaPublicacion: raw.Fechas?.FechaPublicacion || null,
    fechaCierre: raw.Fechas?.FechaCierre || raw.FechaCierre || null,
    fechaAdjudicacion: raw.Fechas?.FechaAdjudicacion || null,
    fechaInicioPreguntas: raw.Fechas?.FechaInicio || null,
    fechaFinPreguntas: raw.Fechas?.FechaFinal || null,
    region: raw.Comprador?.RegionUnidad || '',
    unspscCodigo: raw.Items?.Listado?.[0]?.CodigoCategoria || null,
    unspscNombre: raw.Items?.Listado?.[0]?.Categoria || null,
    cantidadOferentes: raw.Adjudicacion?.NumeroOferentes || null,
    urlMercadoPublico: `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?qs=${raw.CodigoExterno}`,
    rawJson: JSON.stringify(raw),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractOrganismo(comprador: any): InsertOrganismo {
  return {
    codigoMp: comprador.CodigoOrganismo || '',
    nombre: comprador.NombreOrganismo || comprador.NombreUnidad || '',
    rut: comprador.RutUnidad || null,
    region: comprador.RegionUnidad || null,
    comuna: comprador.ComunaUnidad || null,
    direccion: comprador.DireccionUnidad || null,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function transformOrdenCompra(raw: any): Omit<InsertOrdenCompra, 'organismoId' | 'proveedorId'> {
  return {
    codigoMp: raw.Codigo,
    estado: raw.Estado || null,
    montoNeto: raw.Total?.TotalNeto || null,
    montoTotal: raw.Total?.Total || null,
    moneda: raw.Total?.TotalMoneda || 'CLP',
    fechaEnvio: raw.Fechas?.FechaEnvio || null,
    fechaAceptacion: raw.Fechas?.FechaAceptacion || null,
    unspscCodigo: raw.Items?.Listado?.[0]?.CodigoCategoria || null,
    unspscNombre: raw.Items?.Listado?.[0]?.Categoria || null,
    rawJson: JSON.stringify(raw),
  };
}
