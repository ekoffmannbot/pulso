import { NextRequest, NextResponse } from 'next/server';
import { processChatMessage } from '@/lib/ai/chat-pipeline';

export async function POST(request: NextRequest) {
  try {
    const { message, sessionId, licitacionId } = await request.json();

    if (!message || !sessionId) {
      return NextResponse.json(
        { error: 'message y sessionId son requeridos' },
        { status: 400 }
      );
    }

    const reply = await processChatMessage(message, sessionId, licitacionId);

    return NextResponse.json({
      message: reply,
      sessionId,
    });

  } catch (error) {
    console.error('[API /ai/chat] Error:', error);
    const msg = error instanceof Error ? error.message : 'Error desconocido';

    if (msg.includes('API key')) {
      return NextResponse.json(
        { error: 'Para usar PULSO AI, configura tu API key de OpenAI en .env.local' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'PULSO AI no está disponible en este momento. Intenta de nuevo en unos minutos.', detail: msg },
      { status: 500 }
    );
  }
}
