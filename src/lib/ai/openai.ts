import OpenAI from 'openai';
import { db } from '@/lib/db';
import { configUsuario } from '@/lib/db/schema';

export function getOpenAIClient(): OpenAI {
  // First check env, then check DB config
  let apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    try {
      const [config] = db.select({ openaiApiKey: configUsuario.openaiApiKey }).from(configUsuario).limit(1).all();
      if (config?.openaiApiKey) apiKey = config.openaiApiKey;
    } catch { /* ignore db errors */ }
  }

  if (!apiKey) throw new Error('OpenAI API key no configurada. Ve a Config para agregarla.');
  return new OpenAI({ apiKey });
}
