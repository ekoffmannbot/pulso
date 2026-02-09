import { getOpenAIClient } from './openai';
import { ANALYSIS_SYSTEM_PROMPT } from './prompts';

export interface AnalisisBases {
  resumen: string;
  objeto_licitacion: string;
  criterios_evaluacion: Array<{ nombre: string; ponderacion: number }>;
  documentos_requeridos: string[];
  garantias: Array<{ tipo: string; monto: string; vigencia: string }>;
  requisitos_experiencia: string;
  requisitos_especiales: string[];
  fechas_clave: Array<{ evento: string; fecha: string }>;
  señales_riesgo: string[];
}

export async function analizarBases(descripcion: string, nombre: string): Promise<AnalisisBases> {
  const client = getOpenAIClient();

  const response = await client.chat.completions.create({
    model: process.env.AI_MODEL_ANALYSIS || 'gpt-4o',
    messages: [
      { role: 'system', content: ANALYSIS_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Analiza esta licitación:\n\nNombre: ${nombre}\n\nDescripción/Bases:\n${descripcion.slice(0, 100000)}`
      }
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error('No response from AI');

  return JSON.parse(content);
}
