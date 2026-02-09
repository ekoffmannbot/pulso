interface ScoreBadgeProps {
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
}

export function ScoreBadge({ score, size = 'md' }: ScoreBadgeProps) {
  if (score === null) {
    return (
      <div className={`flex-shrink-0 flex items-center justify-center rounded-lg bg-pulso-elevated
        ${size === 'sm' ? 'w-10 h-10' : size === 'md' ? 'w-12 h-12' : 'w-16 h-16'}`}>
        <span className="text-pulso-dim text-xs">—</span>
      </div>
    );
  }

  const color = score >= 70 ? 'text-green-400 bg-green-400/10'
    : score >= 40 ? 'text-amber-400 bg-amber-400/10'
      : 'text-red-400 bg-red-400/10';

  const fontSize = size === 'sm' ? 'text-sm' : size === 'md' ? 'text-lg' : 'text-3xl';
  const dimensions = size === 'sm' ? 'w-10 h-10' : size === 'md' ? 'w-12 h-12' : 'w-16 h-16';

  return (
    <div className={`flex-shrink-0 flex items-center justify-center rounded-lg ${color} ${dimensions}`}>
      <span className={`font-mono font-bold ${fontSize}`}>
        {score}
      </span>
    </div>
  );
}
