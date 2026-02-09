import Link from 'next/link';
import { Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="py-12 text-center">
      <Search className="w-10 h-10 text-pulso-dim mx-auto mb-3" />
      <h2 className="text-lg font-bold mb-1">Página no encontrada</h2>
      <p className="text-sm text-pulso-muted mb-4">
        La página que buscas no existe.
      </p>
      <Link
        href="/feed"
        className="inline-block px-4 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg
                   hover:bg-pulso-accent-hover transition-colors"
      >
        Volver al Feed
      </Link>
    </div>
  );
}
