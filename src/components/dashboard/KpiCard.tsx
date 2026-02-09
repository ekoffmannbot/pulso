'use client';

import { type LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export function KpiCard({ label, value, subtitle, icon: Icon, color = 'text-pulso-accent' }: KpiCardProps) {
  return (
    <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 flex items-start gap-3">
      <div className={`p-2 rounded-lg bg-pulso-elevated ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-pulso-dim">{label}</p>
        <p className="text-xl font-bold text-pulso-text font-mono">{value}</p>
        {subtitle && <p className="text-xs text-pulso-muted mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
