import { db } from '@/lib/db';
import { configUsuario } from '@/lib/db/schema';

const BASE_URL = 'https://api.mercadopublico.cl/servicios/v1/publico';
const DELAY_MS = 1100;

function getTicket(): string {
  // First check env, then check DB config
  const envTicket = process.env.MERCADO_PUBLICO_TICKET;
  if (envTicket) return envTicket;

  try {
    const [config] = db.select({ mercadoPublicoTicket: configUsuario.mercadoPublicoTicket }).from(configUsuario).limit(1).all();
    if (config?.mercadoPublicoTicket) return config.mercadoPublicoTicket;
  } catch { /* ignore db errors */ }

  return '';
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  retries: number = 3,
  backoffMs: number = 1000
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.Codigo && data.Mensaje) {
        throw new Error(`API Error ${data.Codigo}: ${data.Mensaje}`);
      }

      return data;

    } catch (error) {
      console.warn(`[MercadoPublico] Attempt ${attempt + 1}/${retries} failed:`, error);

      if (attempt < retries - 1) {
        await sleep(backoffMs * Math.pow(3, attempt));
      } else {
        throw error;
      }
    }
  }
}

let lastRequestTime = 0;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function rateLimitedFetch(url: string): Promise<any> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < DELAY_MS) {
    await sleep(DELAY_MS - elapsed);
  }
  lastRequestTime = Date.now();
  return fetchWithRetry(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchLicitacionesPorFecha(fecha: string): Promise<any> {
  const ticket = getTicket();
  if (!ticket) throw new Error('Ticket de Mercado Público no configurado');
  const url = `${BASE_URL}/licitaciones.json?fecha=${fecha}&ticket=${ticket}`;
  console.log(`[MercadoPublico] Fetching licitaciones fecha=${fecha}`);
  return rateLimitedFetch(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchLicitacionDetalle(codigo: string): Promise<any> {
  const ticket = getTicket();
  if (!ticket) throw new Error('Ticket de Mercado Público no configurado');
  const url = `${BASE_URL}/licitaciones.json?codigo=${codigo}&ticket=${ticket}`;
  console.log(`[MercadoPublico] Fetching detalle licitacion=${codigo}`);
  return rateLimitedFetch(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchLicitacionesActivas(): Promise<any> {
  const ticket = getTicket();
  if (!ticket) throw new Error('Ticket de Mercado Público no configurado');
  const url = `${BASE_URL}/licitaciones.json?estado=activas&ticket=${ticket}`;
  console.log(`[MercadoPublico] Fetching licitaciones activas`);
  return rateLimitedFetch(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchOrdenesPorFecha(fecha: string): Promise<any> {
  const ticket = getTicket();
  if (!ticket) throw new Error('Ticket de Mercado Público no configurado');
  const url = `${BASE_URL}/ordenesdecompra.json?fecha=${fecha}&ticket=${ticket}`;
  console.log(`[MercadoPublico] Fetching OC fecha=${fecha}`);
  return rateLimitedFetch(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchOrdenDetalle(codigo: string): Promise<any> {
  const ticket = getTicket();
  if (!ticket) throw new Error('Ticket de Mercado Público no configurado');
  const url = `${BASE_URL}/ordenesdecompra.json?codigo=${codigo}&ticket=${ticket}`;
  console.log(`[MercadoPublico] Fetching detalle OC=${codigo}`);
  return rateLimitedFetch(url);
}
