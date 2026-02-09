'use client';

interface DonutItem {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutItem[];
  title: string;
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({ data, title, centerLabel, centerValue }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return null;

  // Build conic gradient
  let cumulative = 0;
  const segments = data.map(d => {
    const start = cumulative;
    cumulative += (d.value / total) * 100;
    return { ...d, start, end: cumulative };
  });

  const gradient = segments
    .map(s => `${s.color} ${s.start}% ${s.end}%`)
    .join(', ');

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-4">{title}</h3>

      <div className="flex items-center gap-6">
        {/* Donut */}
        <div className="relative flex-shrink-0">
          <div
            className="w-28 h-28 rounded-full"
            style={{ background: `conic-gradient(${gradient})` }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-pulso-card flex flex-col items-center justify-center">
              {centerValue && <span className="text-lg font-bold text-pulso-text">{centerValue}</span>}
              {centerLabel && <span className="text-[9px] text-pulso-dim">{centerLabel}</span>}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-1.5 min-w-0">
          {data.map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-xs text-pulso-muted truncate">{item.label}</span>
              <span className="text-xs font-mono text-pulso-text ml-auto flex-shrink-0">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
