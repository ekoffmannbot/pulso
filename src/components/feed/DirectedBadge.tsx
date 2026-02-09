interface DirectedBadgeProps {
  score: number | null;
}

export function DirectedBadge({ score }: DirectedBadgeProps) {
  if (score === null) return null;

  if (score < 30) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">
        Bases limpias
      </span>
    );
  }

  if (score < 60) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400">
        Sospechosa
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-500/10 text-red-400">
      Prob. dirigida
    </span>
  );
}
