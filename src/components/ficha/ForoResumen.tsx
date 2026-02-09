interface ForoPregunta {
  id: number;
  pregunta: string | null;
  respuesta: string | null;
  fecha: string | null;
  esRelevante: number | null;
}

interface ForoResumenProps {
  preguntas: ForoPregunta[];
}

export function ForoResumen({ preguntas }: ForoResumenProps) {
  if (preguntas.length === 0) {
    return (
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
          Foro de Preguntas
        </h2>
        <p className="text-sm text-pulso-dim italic">No hay preguntas disponibles</p>
      </div>
    );
  }

  const relevantes = preguntas.filter(p => p.esRelevante);
  const otras = preguntas.filter(p => !p.esRelevante);

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Foro de Preguntas ({preguntas.length} preguntas{relevantes.length > 0 ? ` | ${relevantes.length} relevantes` : ''})
      </h2>

      <div className="space-y-3">
        {relevantes.map(pq => (
          <QAItem key={pq.id} pregunta={pq.pregunta} respuesta={pq.respuesta} highlighted />
        ))}
        {otras.map(pq => (
          <QAItem key={pq.id} pregunta={pq.pregunta} respuesta={pq.respuesta} />
        ))}
      </div>
    </div>
  );
}

function QAItem({ pregunta, respuesta, highlighted }: { pregunta: string | null; respuesta: string | null; highlighted?: boolean }) {
  return (
    <div className={`rounded-lg p-3 ${highlighted ? 'bg-pulso-accent/5 border border-pulso-accent/20' : 'bg-pulso-elevated/30'}`}>
      <p className="text-sm text-pulso-text font-medium">
        {highlighted && <span className="text-pulso-accent mr-1">★</span>}
        {pregunta}
      </p>
      {respuesta && (
        <p className="text-sm text-pulso-muted mt-1 pl-3 border-l-2 border-pulso-border/50">
          {respuesta}
        </p>
      )}
    </div>
  );
}
