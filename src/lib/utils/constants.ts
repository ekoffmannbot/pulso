export const REGIONES_CHILE = [
  'Arica y Parinacota',
  'Tarapacá',
  'Antofagasta',
  'Atacama',
  'Coquimbo',
  'Valparaíso',
  'Metropolitana de Santiago',
  "O'Higgins",
  'Maule',
  'Ñuble',
  'Biobío',
  'Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén',
  'Magallanes',
] as const;

export function normalizarRegion(regionApi: string): string {
  return regionApi
    .replace('Región del ', '')
    .replace('Región de ', '')
    .replace('Región ', '')
    .trim();
}

export const RUBROS_PRINCIPALES = [
  { codigo: '72', nombre: 'Servicios de edificación, construcción e infraestructura', alias: 'Construcción y obras civiles' },
  { codigo: '7214', nombre: 'Servicios de mantenimiento de infraestructura', alias: 'Pavimentación y vialidad' },
  { codigo: '76', nombre: 'Servicios industriales de limpieza', alias: 'Mantención y aseo' },
  { codigo: '43', nombre: 'Tecnología de la información', alias: 'Tecnología e informática' },
  { codigo: '50', nombre: 'Alimentos, bebidas y tabaco', alias: 'Alimentos y catering' },
  { codigo: '42', nombre: 'Equipamiento médico y de laboratorio', alias: 'Salud y equipamiento médico' },
  { codigo: '80', nombre: 'Servicios de gestión, servicios profesionales', alias: 'Consultoría y estudios' },
  { codigo: '78', nombre: 'Servicios de transporte, almacenaje y correo', alias: 'Transporte y logística' },
  { codigo: '56', nombre: 'Muebles, mobiliario y decoración', alias: 'Mobiliario' },
  { codigo: '44', nombre: 'Equipos de oficina, accesorios y suministros', alias: 'Material de oficina' },
  { codigo: '25', nombre: 'Vehículos comerciales, militares y particulares', alias: 'Vehículos' },
  { codigo: '73', nombre: 'Servicios para la producción industrial', alias: 'Servicios industriales' },
] as const;

export function mapEstado(codigo: number): string {
  const estados: Record<number, string> = {
    5: 'publicada',
    6: 'cerrada',
    7: 'desierta',
    8: 'adjudicada',
    18: 'revocada',
    19: 'suspendida',
  };
  return estados[codigo] || 'desconocido';
}

export function mapTipoLicitacion(tipo: string): string {
  const tipos: Record<string, string> = {
    'L1': 'LP Menor 100 UTM',
    'LE': 'LP 100-1000 UTM',
    'LP': 'LP 1000-2000 UTM',
    'LQ': 'LP 2000-5000 UTM',
    'LR': 'LP Mayor 5000 UTM',
    'E2': 'Privada Menor 100 UTM',
    'CO': 'Privada 100-1000 UTM',
    'B2': 'Privada 1000-2000 UTM',
    'H2': 'Privada 2000-5000 UTM',
    'I2': 'Privada Mayor 5000 UTM',
    'LS': 'LP Servicios Personales',
  };
  return tipos[tipo] || tipo;
}

export function mapModalidadPago(codigo: number): string {
  const modalidades: Record<number, string> = {
    1: 'Pago a 30 días',
    2: 'Pago a 30, 60 y 90 días',
    3: 'Pago al día',
    4: 'Pago anual',
    5: 'Pago bimensual',
    6: 'Pago contra entrega conforme',
    7: 'Pagos mensuales',
    8: 'Pago por estado de avance',
    9: 'Pago trimestral',
    10: 'Pago a 60 días',
  };
  return modalidades[codigo] || 'No especificado';
}

export const ESTADOS_BADGE: Record<string, { label: string; color: string }> = {
  publicada: { label: 'Publicada', color: 'blue' },
  cerrada: { label: 'Cerrada', color: 'gray' },
  adjudicada: { label: 'Adjudicada', color: 'green' },
  desierta: { label: 'Desierta', color: 'red' },
  revocada: { label: 'Revocada', color: 'purple' },
  suspendida: { label: 'Suspendida', color: 'yellow' },
};
