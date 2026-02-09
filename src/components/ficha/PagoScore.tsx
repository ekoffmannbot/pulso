interface PagoScoreProps {
  organismoNombre: string | null;
  scorePago: string | null;
  diasPagoPromedio: number | null;
  diasPagoMediana: number | null;
  totalOcAnalizadas: number | null;
}

const gradeInfo: Record<string, { label: string; color: string; bg: string }> = {
  'A+': { label: 'Excelente pagador', color: 'text-green-400', bg: 'bg-green-500/10' },
  'A': { label: 'Buen pagador', color: 'text-green-400', bg: 'bg-green-500/10' },
  'B': { label: 'Pagador regular', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  'C': { label: 'Pagador lento', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  'D': { label: 'Mal pagador', color: 'text-red-400', bg: 'bg-red-500/10' },
};

export function PagoScore({ organismoNombre, scorePago, diasPagoPromedio, diasPagoMediana, totalOcAnalizadas }: PagoScoreProps) {
  const info = scorePago ? gradeInfo[scorePago] : null;

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">
        Score de Pago del Organismo
      </h2>

      {!scorePago ? (
        <p className="text-sm text-pulso-dim italic">Sin datos de pago disponibles</p>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-3">
            <span className={`text-3xl font-bold font-mono ${info?.color}`}>{scorePago}</span>
            <div>
              <p className={`text-sm font-medium ${info?.color}`}>{info?.label}</p>
              <p className="text-xs text-pulso-dim">{organismoNombre}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <StatBox label="Promedio" value={diasPagoPromedio ? `${Math.round(diasPagoPromedio)} días` : '—'} />
            <StatBox label="Mediana" value={diasPagoMediana ? `${Math.round(diasPagoMediana)} días` : '—'} />
            <StatBox label="OC analizadas" value={totalOcAnalizadas ? String(totalOcAnalizadas) : '—'} />
          </div>
        </>
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-pulso-elevated/50 rounded-lg p-2">
      <p className="text-xs text-pulso-dim">{label}</p>
      <p className="text-sm font-mono font-semibold text-pulso-text">{value}</p>
    </div>
  );
}
