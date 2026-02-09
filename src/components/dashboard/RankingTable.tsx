'use client';

interface RankingItem {
  label: string;
  value: string;
  sublabel?: string;
  badge?: string;
  badgeColor?: string;
}

interface RankingTableProps {
  title: string;
  items: RankingItem[];
}

export function RankingTable({ title, items }: RankingTableProps) {
  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide mb-3">{title}</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={item.label} className="flex items-center gap-3 py-1.5 border-b border-pulso-border/20 last:border-0">
            <span className="text-xs font-mono text-pulso-dim w-5 text-right">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-pulso-text truncate">{item.label}</p>
              {item.sublabel && <p className="text-xs text-pulso-dim">{item.sublabel}</p>}
            </div>
            {item.badge && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.badgeColor || 'bg-pulso-elevated text-pulso-muted'}`}>
                {item.badge}
              </span>
            )}
            <span className="text-sm font-mono font-medium text-pulso-text flex-shrink-0">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
