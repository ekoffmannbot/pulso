'use client';

interface BarItem {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarItem[];
  title: string;
  formatValue?: (v: number) => string;
}

const COLORS = [
  'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500',
  'bg-rose-500', 'bg-cyan-500', 'bg-orange-500', 'bg-indigo-500',
];

export function BarChart({ data, title, formatValue }: BarChartProps) {
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-4">{title}</h3>
      <div className="space-y-2.5">
        {data.map((item, i) => (
          <div key={item.label} className="group">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-pulso-text truncate max-w-[60%]">{item.label}</span>
              <span className="text-xs font-mono text-pulso-muted">
                {formatValue ? formatValue(item.value) : item.value}
              </span>
            </div>
            <div className="h-2 bg-pulso-elevated rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${item.color || COLORS[i % COLORS.length]}`}
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
