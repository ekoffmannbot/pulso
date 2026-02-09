import OpenAI from 'openai';

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key no configurada. Configúrala en .env.local');
  return new OpenAI({ apiKey });
}
