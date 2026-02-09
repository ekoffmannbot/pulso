import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const organismos = sqliteTable('organismos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  codigoMp: text('codigo_mp').unique().notNull(),
  nombre: text('nombre').notNull(),
  rut: text('rut'),
  tipo: text('tipo'),
  region: text('region'),
  comuna: text('comuna'),
  direccion: text('direccion'),
  scorePago: text('score_pago'),
  diasPagoPromedio: real('dias_pago_promedio'),
  diasPagoMediana: real('dias_pago_mediana'),
  totalOcAnalizadas: integer('total_oc_analizadas').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});

export const licitaciones = sqliteTable('licitaciones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  codigoMp: text('codigo_mp').unique().notNull(),
  nombre: text('nombre').notNull(),
  descripcion: text('descripcion'),
  organismoId: integer('organismo_id').references(() => organismos.id),
  tipo: text('tipo').notNull(),
  estado: text('estado').notNull(),
  montoEstimado: real('monto_estimado'),
  moneda: text('moneda').default('CLP'),
  fechaPublicacion: text('fecha_publicacion'),
  fechaCierre: text('fecha_cierre'),
  fechaAdjudicacion: text('fecha_adjudicacion'),
  fechaInicioPreguntas: text('fecha_inicio_preguntas'),
  fechaFinPreguntas: text('fecha_fin_preguntas'),
  region: text('region'),
  unspscCodigo: text('unspsc_codigo'),
  unspscNombre: text('unspsc_nombre'),
  cantidadOferentes: integer('cantidad_oferentes'),
  fueDesierlaAntes: integer('fue_desierta_antes').default(0),
  codigoLicitacionAnterior: text('codigo_licitacion_anterior'),
  urlBases: text('url_bases'),
  urlMercadoPublico: text('url_mercadopublico'),
  scoreOportunidad: real('score_oportunidad'),
  scoreDirigidas: real('score_dirigidas'),
  resumenIa: text('resumen_ia'),
  resumenIaGeneradoAt: text('resumen_ia_generado_at'),
  rawJson: text('raw_json'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});

export const ordenesCompra = sqliteTable('ordenes_compra', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  codigoMp: text('codigo_mp').unique().notNull(),
  licitacionCodigo: text('licitacion_codigo'),
  organismoId: integer('organismo_id').references(() => organismos.id),
  proveedorId: integer('proveedor_id').references(() => proveedores.id),
  estado: text('estado'),
  montoNeto: real('monto_neto'),
  montoTotal: real('monto_total'),
  moneda: text('moneda').default('CLP'),
  fechaEnvio: text('fecha_envio'),
  fechaAceptacion: text('fecha_aceptacion'),
  unspscCodigo: text('unspsc_codigo'),
  unspscNombre: text('unspsc_nombre'),
  region: text('region'),
  rawJson: text('raw_json'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const proveedores = sqliteTable('proveedores', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  rut: text('rut').unique().notNull(),
  nombre: text('nombre').notNull(),
  codigoMp: text('codigo_mp'),
  tipo: text('tipo'),
  region: text('region'),
  rubros: text('rubros'),
  totalAdjudicaciones: integer('total_adjudicaciones').default(0),
  totalPostulaciones: integer('total_postulaciones').default(0),
  tasaAdjudicacion: real('tasa_adjudicacion'),
  montoTotalAdjudicado: real('monto_total_adjudicado').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});

export const adjudicaciones = sqliteTable('adjudicaciones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  licitacionId: integer('licitacion_id').references(() => licitaciones.id),
  proveedorId: integer('proveedor_id').references(() => proveedores.id),
  montoAdjudicado: real('monto_adjudicado'),
  precioUnitario: real('precio_unitario'),
  unidad: text('unidad'),
  fechaAdjudicacion: text('fecha_adjudicacion'),
  cantidadOferentes: integer('cantidad_oferentes'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const participaciones = sqliteTable('participaciones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  licitacionId: integer('licitacion_id').references(() => licitaciones.id),
  proveedorId: integer('proveedor_id').references(() => proveedores.id),
  fueAdjudicado: integer('fue_adjudicado').default(0),
  montoOfertado: real('monto_ofertado'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const foroPreguntas = sqliteTable('foro_preguntas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  licitacionId: integer('licitacion_id').references(() => licitaciones.id),
  pregunta: text('pregunta'),
  respuesta: text('respuesta'),
  fecha: text('fecha'),
  esRelevante: integer('es_relevante').default(0),
  resumen: text('resumen'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const configUsuario = sqliteTable('config_usuario', {
  id: integer('id').primaryKey().default(1),
  nombreEmpresa: text('nombre_empresa'),
  rut: text('rut'),
  rubros: text('rubros'),
  regiones: text('regiones'),
  montoMin: real('monto_min'),
  montoMax: real('monto_max'),
  tiposCompra: text('tipos_compra'),
  palabrasClave: text('palabras_clave'),
  openaiApiKey: text('openai_api_key'),
  anthropicApiKey: text('anthropic_api_key'),
  mercadoPublicoTicket: text('mercado_publico_ticket'),
  email: text('email'),
  whatsappNumero: text('whatsapp_numero'),
  onboardingCompleto: integer('onboarding_completo').default(0),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});

export const chatHistorial = sqliteTable('chat_historial', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionId: text('session_id').notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  licitacionId: integer('licitacion_id').references(() => licitaciones.id),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export const alertas = sqliteTable('alertas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tipo: text('tipo').notNull(),
  licitacionId: integer('licitacion_id').references(() => licitaciones.id),
  titulo: text('titulo').notNull(),
  detalle: text('detalle'),
  leida: integer('leida').default(0),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

export type Organismo = typeof organismos.$inferSelect;
export type InsertOrganismo = typeof organismos.$inferInsert;
export type Licitacion = typeof licitaciones.$inferSelect;
export type InsertLicitacion = typeof licitaciones.$inferInsert;
export type OrdenCompra = typeof ordenesCompra.$inferSelect;
export type InsertOrdenCompra = typeof ordenesCompra.$inferInsert;
export type Proveedor = typeof proveedores.$inferSelect;
export type InsertProveedor = typeof proveedores.$inferInsert;
export type ConfigUsuario = typeof configUsuario.$inferSelect;
