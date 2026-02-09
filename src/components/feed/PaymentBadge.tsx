interface PaymentBadgeProps {
  score: string | null;
}

const colorMap: Record<string, string> = {
  'A+': 'bg-green-500/10 text-green-400',
  'A': 'bg-green-500/10 text-green-400',
  'B': 'bg-amber-500/10 text-amber-400',
  'C': 'bg-orange-500/10 text-orange-400',
  'D': 'bg-red-500/10 text-red-400',
};

const labelMap: Record<string, string> = {
  'A+': 'Excelente pagador',
  'A': 'Buen pagador',
  'B': 'Pagador regular',
  'C': 'Pagador lento',
  'D': 'Mal pagador',
};

export function PaymentBadge({ score }: PaymentBadgeProps) {
  if (!score) return null;

  const color = colorMap[score] || 'bg-pulso-elevated text-pulso-muted';
  const label = labelMap[score] || score;

  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${color}`}>
      {score === 'A+' || score === 'A' ? '✅' : score === 'B' ? '⚠️' : '🔴'} {label}
    </span>
  );
}
