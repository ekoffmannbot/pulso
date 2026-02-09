import { NextResponse } from 'next/server';
import { recalcularTodosScoresPago } from '@/lib/scores/pago';
import { recalcularTodosScoresOportunidad } from '@/lib/scores/oportunidad';
import { recalcularTodosScoresDirigidas } from '@/lib/scores/dirigidas';
import { detectarRepublicadas } from '@/lib/scores/desiertas';

export async function POST() {
  try {
    const pagoUpdated = await recalcularTodosScoresPago();
    const dirigidasUpdated = await recalcularTodosScoresDirigidas();
    const republicadasDetected = await detectarRepublicadas();
    const oportunidadUpdated = await recalcularTodosScoresOportunidad();

    return NextResponse.json({
      message: 'Scores recalculados',
      pagoUpdated,
      dirigidasUpdated,
      republicadasDetected,
      oportunidadUpdated,
    });
  } catch (error) {
    console.error('[API /scores/recalcular] Error:', error);
    return NextResponse.json(
      { error: 'Error recalculando scores' },
      { status: 500 }
    );
  }
}
