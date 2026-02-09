import { Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="py-12 text-center">
      <Loader2 className="w-6 h-6 text-pulso-accent animate-spin mx-auto mb-2" />
      <p className="text-sm text-pulso-muted">Cargando dashboard...</p>
    </div>
  );
}
