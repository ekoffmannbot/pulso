'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FeedCard } from '@/components/feed/FeedCard';
import { REGIONES_CHILE } from '@/lib/utils/constants';

interface LicitacionItem {
  id: number;
  codigoMp: string;
  nombre: string;
  montoEstimado: number | null;
  fechaCierre: string | null;
  region: string | null;
  tipo: string;
  estado: string;
  scoreOportunidad: number | null;
  scoreDirigidas: number | null;
  fueDesierlaAntes: number | null;
  organismoNombre: string | null;
  scorePago: string | null;
}

interface FeedResponse {
  data: LicitacionItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export default function FeedPage() {
  const [items, setItems] = useState<LicitacionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [region, setRegion] = useState('');
  const [tipo, setTipo] = useState('');
  const [sort, setSort] = useState('score');

  const fetchData = useCallback(async (pageNum: number, append: boolean = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(pageNum));
      params.set('limit', '20');
      params.set('sort', sort);
      if (busqueda) params.set('busqueda', busqueda);
      if (region) params.set('region', region);
      if (tipo) params.set('tipo', tipo);

      const res = await fetch(`/api/licitaciones?${params}`);
      const json: FeedResponse = await res.json();

      if (append) {
        setItems(prev => [...prev, ...json.data]);
      } else {
        setItems(json.data);
      }
      setTotal(json.pagination.total);
      setHasMore(json.pagination.hasMore);
    } catch (err) {
      console.error('Error fetching feed:', err);
    } finally {
      setLoading(false);
    }
  }, [busqueda, region, tipo, sort]);

  useEffect(() => {
    setPage(1);
    fetchData(1);
  }, [fetchData]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchData(nextPage, true);
  };

  return (
    <div className="py-6">
      {/* Search bar */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pulso-muted" />
          <input
            type="text"
            placeholder="Buscar licitaciones..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-pulso-card border border-pulso-border/50 rounded-lg
                       text-sm text-pulso-text placeholder:text-pulso-dim
                       focus:outline-none focus:border-pulso-accent/50 transition-colors"
          />
          {busqueda && (
            <button onClick={() => setBusqueda('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-pulso-muted hover:text-pulso-text">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors
            ${showFilters
              ? 'bg-pulso-accent/10 text-pulso-accent border-pulso-accent/50'
              : 'bg-pulso-card border-pulso-border/50 text-pulso-muted hover:text-pulso-text'
            }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filtros</span>
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-pulso-muted mb-1 block">Región</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3 py-1.5 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                         text-sm text-pulso-text focus:outline-none focus:border-pulso-accent/50"
            >
              <option value="">Todas</option>
              {REGIONES_CHILE.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-pulso-muted mb-1 block">Tipo</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full px-3 py-1.5 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                         text-sm text-pulso-text focus:outline-none focus:border-pulso-accent/50"
            >
              <option value="">Todos</option>
              <option value="LP">LP (1000-2000 UTM)</option>
              <option value="LE">LE (100-1000 UTM)</option>
              <option value="L1">L1 (Menor 100 UTM)</option>
              <option value="LQ">LQ (2000-5000 UTM)</option>
              <option value="LR">LR (Mayor 5000 UTM)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-pulso-muted mb-1 block">Ordenar por</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-1.5 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                         text-sm text-pulso-text focus:outline-none focus:border-pulso-accent/50"
            >
              <option value="score">Score de oportunidad</option>
              <option value="cierre">Fecha de cierre</option>
              <option value="monto">Mayor monto</option>
              <option value="fecha">Más reciente</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              onClick={() => { setRegion(''); setTipo(''); setSort('score'); setBusqueda(''); }}
              className="text-xs text-pulso-accent hover:underline"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="text-xs text-pulso-muted mb-3">
        Mostrando {items.length} de {total} oportunidades
      </div>

      {/* Feed list */}
      <div className="flex flex-col gap-3">
        {items.map(item => (
          <FeedCard
            key={item.id}
            id={item.id}
            codigoMp={item.codigoMp}
            nombre={item.nombre}
            organismoNombre={item.organismoNombre || 'Organismo desconocido'}
            montoEstimado={item.montoEstimado}
            fechaCierre={item.fechaCierre}
            region={item.region || ''}
            tipo={item.tipo}
            estado={item.estado}
            scoreOportunidad={item.scoreOportunidad}
            scorePago={item.scorePago}
            scoreDirigidas={item.scoreDirigidas}
            fueDesierlaAntes={item.fueDesierlaAntes || 0}
          />
        ))}
      </div>

      {/* Loading / Empty states */}
      {loading && items.length === 0 && (
        <div className="flex flex-col gap-3 mt-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-pulso-elevated rounded-lg" />
                <div className="flex-1">
                  <div className="h-3 bg-pulso-elevated rounded w-1/3 mb-2" />
                  <div className="h-4 bg-pulso-elevated rounded w-2/3" />
                </div>
              </div>
              <div className="flex gap-3 mt-3">
                <div className="h-3 bg-pulso-elevated rounded w-16" />
                <div className="h-3 bg-pulso-elevated rounded w-20" />
                <div className="h-3 bg-pulso-elevated rounded w-24" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="text-center py-16">
          <p className="text-pulso-muted text-sm">No se encontraron oportunidades con estos filtros.</p>
          <button
            onClick={() => { setRegion(''); setTipo(''); setSort('score'); setBusqueda(''); }}
            className="mt-2 text-xs text-pulso-accent hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Load more */}
      {hasMore && !loading && (
        <div className="text-center mt-6">
          <button
            onClick={loadMore}
            className="px-6 py-2 bg-pulso-card border border-pulso-border/50 rounded-lg text-sm text-pulso-muted
                       hover:text-pulso-text hover:border-pulso-accent/50 transition-colors"
          >
            Cargar más
          </button>
        </div>
      )}
    </div>
  );
}
