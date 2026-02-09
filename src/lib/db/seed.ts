import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

const dataDir = process.env.DATA_DIR || process.cwd();
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbPath = path.join(dataDir, 'pulso.db');
const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
const db = drizzle(sqlite, { schema });

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function daysAgo(days: number): string {
  return daysFromNow(-days);
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seed() {
  console.log('Seeding database...');

  // Clear existing data
  db.delete(schema.alertas).run();
  db.delete(schema.chatHistorial).run();
  db.delete(schema.foroPreguntas).run();
  db.delete(schema.participaciones).run();
  db.delete(schema.adjudicaciones).run();
  db.delete(schema.ordenesCompra).run();
  db.delete(schema.licitaciones).run();
  db.delete(schema.proveedores).run();
  db.delete(schema.organismos).run();
  db.delete(schema.configUsuario).run();

  // ---- ORGANISMOS ----
  const organismosData = [
    { codigoMp: '6945', nombre: 'Dirección de Vialidad', rut: '61.202.000-0', tipo: 'servicio', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '7314', nombre: 'SERVIU Región del Biobío', rut: '61.812.000-7', tipo: 'servicio', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '7320', nombre: 'SERVIU Región de Ñuble', rut: '61.812.000-7', tipo: 'servicio', region: 'Ñuble', comuna: 'Chillán' },
    { codigoMp: '8102', nombre: 'Municipalidad de Los Ángeles', rut: '69.150.700-4', tipo: 'municipalidad', region: 'Biobío', comuna: 'Los Ángeles' },
    { codigoMp: '8120', nombre: 'Municipalidad de Chillán', rut: '69.140.600-8', tipo: 'municipalidad', region: 'Ñuble', comuna: 'Chillán' },
    { codigoMp: '8135', nombre: 'Municipalidad de Temuco', rut: '69.190.200-2', tipo: 'municipalidad', region: 'Araucanía', comuna: 'Temuco' },
    { codigoMp: '6510', nombre: 'Hospital Clínico Herminda Martín', rut: '61.602.104-0', tipo: 'hospital', region: 'Ñuble', comuna: 'Chillán' },
    { codigoMp: '6520', nombre: 'Hospital Las Higueras', rut: '61.602.106-7', tipo: 'hospital', region: 'Biobío', comuna: 'Talcahuano' },
    { codigoMp: '2850', nombre: 'JUNAEB Biobío', rut: '70.017.820-K', tipo: 'servicio', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '3100', nombre: 'Dirección Regional de Arquitectura MOP Biobío', rut: '61.202.000-0', tipo: 'servicio', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '4210', nombre: 'Gobierno Regional del Biobío', rut: '72.260.200-4', tipo: 'gobierno_regional', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '4215', nombre: 'Gobierno Regional de Ñuble', rut: '72.260.300-0', tipo: 'gobierno_regional', region: 'Ñuble', comuna: 'Chillán' },
    { codigoMp: '8150', nombre: 'Municipalidad de Concepción', rut: '69.150.100-5', tipo: 'municipalidad', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '8160', nombre: 'Municipalidad de Talca', rut: '69.130.300-6', tipo: 'municipalidad', region: 'Maule', comuna: 'Talca' },
    { codigoMp: '7340', nombre: 'SERVIU Región de la Araucanía', rut: '61.813.000-3', tipo: 'servicio', region: 'Araucanía', comuna: 'Temuco' },
    { codigoMp: '3200', nombre: 'Dirección de Obras Hidráulicas MOP Biobío', rut: '61.202.000-0', tipo: 'servicio', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '5100', nombre: 'Universidad del Bío-Bío', rut: '60.911.006-5', tipo: 'universidad', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '5110', nombre: 'Universidad de Concepción', rut: '60.910.000-1', tipo: 'universidad', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '8170', nombre: 'Municipalidad de Coronel', rut: '69.150.400-4', tipo: 'municipalidad', region: 'Biobío', comuna: 'Coronel' },
    { codigoMp: '8180', nombre: 'Municipalidad de Hualpén', rut: '69.265.100-1', tipo: 'municipalidad', region: 'Biobío', comuna: 'Hualpén' },
    { codigoMp: '6950', nombre: 'Dirección de Vialidad Araucanía', rut: '61.202.000-0', tipo: 'servicio', region: 'Araucanía', comuna: 'Temuco' },
    { codigoMp: '6955', nombre: 'Dirección de Vialidad Maule', rut: '61.202.000-0', tipo: 'servicio', region: 'Maule', comuna: 'Talca' },
    { codigoMp: '8190', nombre: 'Municipalidad de San Pedro de la Paz', rut: '69.264.200-3', tipo: 'municipalidad', region: 'Biobío', comuna: 'San Pedro de la Paz' },
    { codigoMp: '6530', nombre: 'Hospital Regional de Concepción', rut: '61.602.108-3', tipo: 'hospital', region: 'Biobío', comuna: 'Concepción' },
    { codigoMp: '2860', nombre: 'JUNAEB Araucanía', rut: '70.017.820-K', tipo: 'servicio', region: 'Araucanía', comuna: 'Temuco' },
  ];

  const paymentGrades = ['A+', 'A+', 'A', 'A', 'A', 'B', 'B', 'C', 'D'];
  const insertedOrganismos = organismosData.map((org, i) => {
    const grade = pick(paymentGrades);
    const avgDays = grade === 'A+' ? randomBetween(18, 28) : grade === 'A' ? randomBetween(30, 44) : grade === 'B' ? randomBetween(45, 58) : grade === 'C' ? randomBetween(60, 85) : randomBetween(90, 140);
    return db.insert(schema.organismos).values({
      ...org,
      scorePago: grade,
      diasPagoPromedio: avgDays,
      diasPagoMediana: avgDays - randomBetween(0, 8),
      totalOcAnalizadas: randomBetween(15, 350),
    }).returning().get();
  });

  console.log(`  ${insertedOrganismos.length} organismos created`);

  // ---- PROVEEDORES ----
  const proveedoresData = [
    { rut: '76.543.210-K', nombre: 'GEOCOM Ingeniería Ltda.', region: 'Biobío', rubros: '["72","7214"]' },
    { rut: '76.234.567-8', nombre: 'Constructora Vial Sur SpA', region: 'Biobío', rubros: '["72","7214"]' },
    { rut: '76.345.678-9', nombre: 'Pavimentos del Maule SpA', region: 'Maule', rubros: '["72","7214"]' },
    { rut: '76.456.789-0', nombre: 'Constructora Ruta SpA', region: 'Araucanía', rubros: '["72","7214"]' },
    { rut: '76.567.890-1', nombre: 'Vialidad Sur Ltda.', region: 'Biobío', rubros: '["72","7214"]' },
    { rut: '76.678.901-2', nombre: 'Ingeniería y Caminos SpA', region: 'Ñuble', rubros: '["72","7214"]' },
    { rut: '76.789.012-3', nombre: 'Aseo Industrial del Sur Ltda.', region: 'Biobío', rubros: '["76"]' },
    { rut: '76.890.123-4', nombre: 'Servicios de Limpieza Biobío SpA', region: 'Biobío', rubros: '["76"]' },
    { rut: '76.901.234-5', nombre: 'TecnoSur Informática Ltda.', region: 'Biobío', rubros: '["43"]' },
    { rut: '76.012.345-6', nombre: 'Soluciones TI Concepción SpA', region: 'Biobío', rubros: '["43"]' },
    { rut: '77.123.456-7', nombre: 'Catering Los Ángeles SpA', region: 'Biobío', rubros: '["50"]' },
    { rut: '77.234.567-8', nombre: 'Alimentos del Centro Ltda.', region: 'Ñuble', rubros: '["50"]' },
    { rut: '77.345.678-9', nombre: 'Equipos Médicos del Sur SpA', region: 'Biobío', rubros: '["42"]' },
    { rut: '77.456.789-0', nombre: 'Consultoría Técnica Biobío Ltda.', region: 'Biobío', rubros: '["80"]' },
    { rut: '77.567.890-1', nombre: 'Transportes del Sur SpA', region: 'Biobío', rubros: '["78"]' },
    { rut: '77.678.901-2', nombre: 'Constructora Hernández e Hijos Ltda.', region: 'Araucanía', rubros: '["72"]' },
    { rut: '77.789.012-3', nombre: 'Obras Civiles Ñuble SpA', region: 'Ñuble', rubros: '["72","7214"]' },
    { rut: '77.890.123-4', nombre: 'Mantención Industrial Biobío Ltda.', region: 'Biobío', rubros: '["72","76"]' },
    { rut: '77.901.234-5', nombre: 'Ingeniería Vial Temuco SpA', region: 'Araucanía', rubros: '["72","7214"]' },
    { rut: '78.012.345-6', nombre: 'Constructora Puente Alto SpA', region: 'Metropolitana de Santiago', rubros: '["72"]' },
    { rut: '78.123.456-7', nombre: 'Seguridad Electrónica Sur Ltda.', region: 'Biobío', rubros: '["43"]' },
    { rut: '78.234.567-8', nombre: 'Mobiliario Escolar Chile SpA', region: 'Biobío', rubros: '["56"]' },
    { rut: '78.345.678-9', nombre: 'Suministros Oficina Sur Ltda.', region: 'Biobío', rubros: '["44"]' },
    { rut: '78.456.789-0', nombre: 'Vehículos y Maquinaria Biobío SpA', region: 'Biobío', rubros: '["25"]' },
    { rut: '78.567.890-1', nombre: 'Paisajismo y Áreas Verdes SpA', region: 'Ñuble', rubros: '["72","76"]' },
  ];

  const insertedProveedores = proveedoresData.map(prov => {
    return db.insert(schema.proveedores).values({
      ...prov,
      codigoMp: String(randomBetween(10000, 99999)),
      tipo: 'juridica',
      totalAdjudicaciones: randomBetween(2, 45),
      totalPostulaciones: randomBetween(10, 120),
      tasaAdjudicacion: randomFloat(0.15, 0.55),
      montoTotalAdjudicado: randomBetween(50, 5000) * 1_000_000,
    }).returning().get();
  });

  console.log(`  ${insertedProveedores.length} proveedores created`);

  // ---- LICITACIONES ----
  const tipos = ['LP', 'LE', 'L1', 'LQ', 'LR'];
  const estados = ['publicada', 'publicada', 'publicada', 'publicada', 'cerrada', 'cerrada', 'adjudicada', 'adjudicada', 'desierta'];
  const regiones = ['Biobío', 'Ñuble', 'Araucanía', 'Maule'];

  const licitacionesNames = [
    'Conservación periódica Ruta 5 Sur tramo Chillán-Los Ángeles',
    'Bacheo y reparación vías urbanas comuna de Chillán',
    'Reposición carpeta asfáltica Av. O\'Higgins sector centro',
    'Conservación global caminos básicos provincia de Biobío',
    'Mejoramiento Ruta Q-45 sector Nacimiento-Mulchén',
    'Construcción pasarela peatonal sector Barros Arana',
    'Reposición señalización horizontal Ruta 5 Sur km 400-450',
    'Conservación rutinaria red vial comunal Los Ángeles',
    'Construcción veredas y soleras población Villa Alegre',
    'Mejoramiento acceso poniente ciudad de Temuco',
    'Servicio de aseo y limpieza edificio consistorial',
    'Adquisición de insumos médicos quirúrgicos',
    'Servicio de alimentación para pacientes hospitalizados',
    'Suministro de equipamiento computacional',
    'Consultoría diseño red de agua potable rural',
    'Reposición luminarias LED alumbrado público',
    'Conservación periódica Ruta 5 Sur tramo Los Ángeles-Collipulli',
    'Construcción multicancha techada sector norte',
    'Mantención sistema de alcantarillado sector sur',
    'Pavimentación camino rural Sector El Roble',
    'Rehabilitación puente sobre Río Biobío km 423',
    'Habilitación centro comunitario Villa Los Alerces',
    'Servicio de transporte escolar comunal 2026',
    'Construcción sistema de aguas lluvias Av. Alemania',
    'Reparación cubierta gimnasio municipal',
    'Mejoramiento plaza de armas centro cívico',
    'Servicio de seguridad y vigilancia recintos municipales',
    'Adquisición de mobiliario escolar para liceos',
    'Conservación periódica puentes ruta costera',
    'Instalación sistema fotovoltaico edificio público',
    'Construcción sede social junta de vecinos N°15',
    'Reparación muros de contención sector ribereño',
    'Consultoría estudio de impacto ambiental proyecto vial',
    'Servicio de mantención ascensores hospital regional',
    'Adquisición de vehículos para flota municipal',
    'Demarcación vial horizontal y vertical centro urbano',
    'Construcción ciclovía Av. Collao tramo completo',
    'Servicio de recolección y disposición de residuos',
    'Mejoramiento térmico envolvente escuelas municipales',
    'Conservación periódica Ruta del Itata tramo completo',
    'Reparación sistema eléctrico estadio municipal',
    'Habilitación área de estacionamientos centro cívico',
    'Construcción red de fibra óptica establecimientos educacionales',
    'Servicio de catering eventos institucionales 2026',
    'Ampliación CESFAM sector poniente',
    'Micropavimento calles céntricas comuna de Coronel',
    'Diseño ingeniería nuevo terminal de buses',
    'Reparación sistema HVAC hospital Las Higueras',
    'Construcción parque urbano ribera río Andalién',
    'Servicio mantención parques y áreas verdes comunales',
  ];

  const insertedLicitaciones = licitacionesNames.map((nombre, i) => {
    const estado = pick(estados);
    const org = pick(insertedOrganismos);
    const tipo = pick(tipos);
    const region = pick(regiones);
    const montoBase = nombre.includes('Conservación periódica') || nombre.includes('Mejoramiento') || nombre.includes('Construcción')
      ? randomBetween(80, 500) * 1_000_000
      : nombre.includes('Servicio') || nombre.includes('Consultoría')
        ? randomBetween(15, 120) * 1_000_000
        : nombre.includes('Adquisición')
          ? randomBetween(10, 80) * 1_000_000
          : randomBetween(20, 200) * 1_000_000;

    const publicacion = daysAgo(randomBetween(1, 30));
    const cierre = estado === 'publicada' ? daysFromNow(randomBetween(3, 25)) : daysAgo(randomBetween(1, 15));
    const adj = estado === 'adjudicada' ? daysAgo(randomBetween(1, 10)) : null;
    const fueDesierla = i % 12 === 0 ? 1 : 0;
    const scoreDirigidas = randomFloat(5, 85);
    const scoreOportunidad = randomBetween(20, 95);

    const seq = String(1000000 + i * 137).substring(0, 7);
    const codigo = `${seq}-${String(randomBetween(10, 99))}-${tipo}${new Date().getFullYear().toString().slice(-2)}`;

    const unspscCodes = ['72141003', '72151500', '72101500', '76111500', '43211500', '50000000', '42000000', '80101500', '78111800'];
    const unspscNames = [
      'Servicios de mantenimiento de carreteras',
      'Servicios de construcción de autopistas',
      'Servicios de construcción de edificios',
      'Servicios de limpieza de edificios',
      'Computadores',
      'Alimentos',
      'Equipamiento médico',
      'Consultoría de gestión',
      'Transporte de carga',
    ];
    const unspscIdx = i % unspscCodes.length;

    return db.insert(schema.licitaciones).values({
      codigoMp: codigo,
      nombre,
      descripcion: `Se licita ${nombre.toLowerCase()} para la ${org.nombre}, ${region}. Plazo de ejecución estimado: ${randomBetween(60, 365)} días corridos.`,
      organismoId: org.id,
      tipo,
      estado,
      montoEstimado: montoBase,
      moneda: 'CLP',
      fechaPublicacion: publicacion,
      fechaCierre: cierre,
      fechaAdjudicacion: adj,
      fechaInicioPreguntas: publicacion,
      fechaFinPreguntas: daysFromNow(-randomBetween(1, 5)),
      region,
      unspscCodigo: unspscCodes[unspscIdx],
      unspscNombre: unspscNames[unspscIdx],
      cantidadOferentes: estado === 'adjudicada' ? randomBetween(2, 8) : null,
      fueDesierlaAntes: fueDesierla,
      codigoLicitacionAnterior: fueDesierla ? `${randomBetween(1000000, 9999999)}-${randomBetween(10, 99)}-LP25` : null,
      urlMercadoPublico: `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?qs=${codigo}`,
      scoreOportunidad,
      scoreDirigidas,
    }).returning().get();
  });

  console.log(`  ${insertedLicitaciones.length} licitaciones created`);

  // ---- ORDENES DE COMPRA ----
  let ocCount = 0;
  for (let i = 0; i < 500; i++) {
    const org = pick(insertedOrganismos);
    const prov = pick(insertedProveedores);
    const envio = daysAgo(randomBetween(30, 730));
    const diasPago = org.scorePago === 'A+' ? randomBetween(10, 30) : org.scorePago === 'A' ? randomBetween(25, 50) : org.scorePago === 'B' ? randomBetween(40, 65) : org.scorePago === 'C' ? randomBetween(55, 95) : randomBetween(80, 180);
    const aceptacion = new Date(new Date(envio).getTime() + diasPago * 86400000).toISOString();
    const monto = randomBetween(1, 200) * 1_000_000;

    db.insert(schema.ordenesCompra).values({
      codigoMp: `${org.codigoMp}-${String(i + 1).padStart(3, '0')}-SE${randomBetween(20, 26)}`,
      organismoId: org.id,
      proveedorId: prov.id,
      estado: 'aceptada',
      montoNeto: monto,
      montoTotal: Math.round(monto * 1.19),
      moneda: 'CLP',
      fechaEnvio: envio,
      fechaAceptacion: aceptacion,
      unspscCodigo: '72141003',
      unspscNombre: 'Servicios de mantenimiento de carreteras',
      region: org.region || 'Biobío',
    }).run();
    ocCount++;
  }
  console.log(`  ${ocCount} ordenes de compra created`);

  // ---- ADJUDICACIONES ----
  const adjudicadas = insertedLicitaciones.filter(l => l.estado === 'adjudicada');
  let adjCount = 0;
  for (const lic of adjudicadas) {
    const prov = pick(insertedProveedores.slice(0, 6)); // vial providers
    db.insert(schema.adjudicaciones).values({
      licitacionId: lic.id,
      proveedorId: prov.id,
      montoAdjudicado: (lic.montoEstimado || 100_000_000) * randomFloat(0.75, 1.05),
      precioUnitario: randomBetween(35000, 65000),
      unidad: 'm²',
      fechaAdjudicacion: lic.fechaAdjudicacion || daysAgo(5),
      cantidadOferentes: lic.cantidadOferentes || randomBetween(2, 6),
    }).run();
    adjCount++;
  }
  console.log(`  ${adjCount} adjudicaciones created`);

  // ---- PARTICIPACIONES ----
  let partCount = 0;
  for (const lic of adjudicadas) {
    const numParticipantes = randomBetween(2, 6);
    const participantes = insertedProveedores.slice(0, numParticipantes);
    const ganadorIdx = randomBetween(0, participantes.length - 1);
    for (let j = 0; j < participantes.length; j++) {
      db.insert(schema.participaciones).values({
        licitacionId: lic.id,
        proveedorId: participantes[j].id,
        fueAdjudicado: j === ganadorIdx ? 1 : 0,
        montoOfertado: (lic.montoEstimado || 100_000_000) * randomFloat(0.7, 1.15),
      }).run();
      partCount++;
    }
  }
  console.log(`  ${partCount} participaciones created`);

  // ---- FORO PREGUNTAS ----
  let foroCount = 0;
  const publicadas = insertedLicitaciones.filter(l => l.estado === 'publicada');
  for (const lic of publicadas.slice(0, 15)) {
    const preguntas = [
      { pregunta: '¿Se acepta experiencia en conservación básica?', respuesta: 'Sí, se acepta experiencia en conservación básica y periódica.' },
      { pregunta: '¿El plazo es en días corridos o hábiles?', respuesta: 'Días corridos, conforme a lo indicado en las bases.' },
      { pregunta: '¿La garantía puede ser póliza de seguro?', respuesta: 'Sí, cualquier instrumento del artículo 31 del Reglamento.' },
      { pregunta: '¿Se permite subcontratación?', respuesta: 'Sí, hasta un 30% del monto total del contrato.' },
      { pregunta: '¿Cuál es el mínimo de experiencia requerido?', respuesta: '3 contratos similares en los últimos 5 años por un monto total superior a $200M CLP.' },
    ];
    const numPreguntas = randomBetween(2, 5);
    for (let j = 0; j < numPreguntas; j++) {
      const pq = preguntas[j % preguntas.length];
      db.insert(schema.foroPreguntas).values({
        licitacionId: lic.id,
        pregunta: pq.pregunta,
        respuesta: pq.respuesta,
        fecha: daysAgo(randomBetween(1, 10)),
        esRelevante: j < 2 ? 1 : 0,
      }).run();
      foroCount++;
    }
  }
  console.log(`  ${foroCount} foro preguntas created`);

  // ---- CONFIG USUARIO ----
  db.insert(schema.configUsuario).values({
    id: 1,
    nombreEmpresa: 'Pavimentos del Sur SpA',
    rut: '76.234.567-8',
    rubros: JSON.stringify(['72', '7214']),
    regiones: JSON.stringify(['Biobío', 'Ñuble', 'Araucanía']),
    montoMin: 20_000_000,
    montoMax: 500_000_000,
    tiposCompra: JSON.stringify(['LP', 'LE', 'LQ']),
    palabrasClave: JSON.stringify(['pavimentación', 'conservación', 'vialidad', 'carpeta asfáltica', 'bacheo']),
    onboardingCompleto: 1,
  }).run();
  console.log('  1 config usuario created');

  // ---- ALERTAS ----
  const alertasTipos = [
    { tipo: 'nueva_relevante', titulo: 'Nueva licitación relevante', detalle: 'Conservación periódica Ruta 5 Sur — Score 87' },
    { tipo: 'addendum', titulo: 'Addendum publicado', detalle: 'Se modificó el plazo de entrega de 180 a 210 días' },
    { tipo: 'resultado', titulo: 'Licitación adjudicada', detalle: 'GEOCOM Ingeniería ganó con $298M CLP' },
    { tipo: 'desierta', titulo: 'Licitación declarada desierta', detalle: 'Posible republicación próximamente' },
  ];
  for (const alerta of alertasTipos) {
    const lic = pick(insertedLicitaciones);
    db.insert(schema.alertas).values({
      ...alerta,
      licitacionId: lic.id,
      leida: 0,
    }).run();
  }
  console.log('  4 alertas created');

  console.log('\nSeed complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
