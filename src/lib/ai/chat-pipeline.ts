import { getOpenAIClient } from './openai';
import { CHAT_SYSTEM_PROMPT } from './prompts';
import { db } from '@/lib/db';
import { chatHistorial } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function processChatMessage(
  message: string,
  sessionId: string,
  licitacionId?: number
): Promise<string> {
  const client = getOpenAIClient();

  // Get history
  const history = await db.select()
    .from(chatHistorial)
    .where(eq(chatHistorial.sessionId, sessionId))
    .orderBy(desc(chatHistorial.id))
    .limit(10);

  const historyMessages = history.reverse().map(h => ({
    role: h.role as 'user' | 'assistant',
    content: h.content,
  }));

  // Build context
  let context = '';
  if (licitacionId) {
    const { licitaciones, organismos } = await import('@/lib/db/schema');
    const [lic] = await db.select({
      nombre: licitaciones.nombre,
      descripcion: licitaciones.descripcion,
      codigoMp: licitaciones.codigoMp,
      montoEstimado: licitaciones.montoEstimado,
      tipo: licitaciones.tipo,
      estado: licitaciones.estado,
      region: licitaciones.region,
      organismoNombre: organismos.nombre,
      scorePago: organismos.scorePago,
    })
      .from(licitaciones)
      .leftJoin(organismos, eq(licitaciones.organismoId, organismos.id))
      .where(eq(licitaciones.id, licitacionId));

    if (lic) {
      context = `\n\nContexto de licitación: ${lic.codigoMp} - ${lic.nombre}\nOrganismo: ${lic.organismoNombre}\nMonto: ${lic.montoEstimado ? `$${lic.montoEstimado.toLocaleString('es-CL')}` : 'No publicado'}\nEstado: ${lic.estado}\nRegión: ${lic.region}\nScore pago: ${lic.scorePago || 'Sin datos'}`;
    }
  }

  const response = await client.chat.completions.create({
    model: process.env.AI_MODEL_ANALYSIS || 'gpt-4o',
    messages: [
      { role: 'system', content: CHAT_SYSTEM_PROMPT + context },
      ...historyMessages,
      { role: 'user', content: message },
    ],
    temperature: 0.3,
  });

  const reply = response.choices[0].message.content || 'No pude generar una respuesta.';

  // Save history
  await db.insert(chatHistorial).values({
    sessionId,
    role: 'user',
    content: message,
    licitacionId: licitacionId || null,
  });
  await db.insert(chatHistorial).values({
    sessionId,
    role: 'assistant',
    content: reply,
    licitacionId: licitacionId || null,
  });

  return reply;
}
