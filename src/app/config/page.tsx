'use client';

import { useState, useEffect } from 'react';
import { Settings, Database, Download, Loader2, Check, RefreshCw, Key, Eye, EyeOff, Save } from 'lucide-react';

interface ApiKeys {
  mercadoPublicoTicket: string;
  openaiApiKey: string;
  anthropicApiKey: string;
}

export default function ConfigPage() {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [ingesting, setIngesting] = useState(false);
  const [ingestResult, setIngestResult] = useState<string | null>(null);
  const [stats, setStats] = useState<{ licitaciones: number; organismos: number } | null>(null);
  const [recalculating, setRecalculating] = useState(false);
  const [recalcResult, setRecalcResult] = useState<string | null>(null);

  // API Keys state
  const [keys, setKeys] = useState<ApiKeys>({
    mercadoPublicoTicket: '',
    openaiApiKey: '',
    anthropicApiKey: '',
  });
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [savingKeys, setSavingKeys] = useState(false);
  const [keySaveResult, setKeySaveResult] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {});
    fetch('/api/config')
      .then(r => r.json())
      .then(data => {
        if (data.data) {
          setKeys({
            mercadoPublicoTicket: data.data.mercadoPublicoTicket || '',
            openaiApiKey: data.data.openaiApiKey || '',
            anthropicApiKey: data.data.anthropicApiKey || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleIngest = async () => {
    setIngesting(true);
    setIngestResult(null);
    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'dia', fecha }),
      });
      const data = await res.json();
      if (data.success) {
        setIngestResult(`Completado: ${data.total} licitaciones encontradas, ${data.inserted} nuevas, ${data.updated} actualizadas`);
      } else {
        setIngestResult(`Error: ${data.error || data.detail}`);
      }
    } catch (err) {
      setIngestResult(`Error: ${err instanceof Error ? err.message : 'Error desconocido'}`);
    } finally {
      setIngesting(false);
    }
  };

  const handleSaveKeys = async () => {
    setSavingKeys(true);
    setKeySaveResult(null);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mercadoPublicoTicket: keys.mercadoPublicoTicket || null,
          openaiApiKey: keys.openaiApiKey || null,
          anthropicApiKey: keys.anthropicApiKey || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setKeySaveResult('Keys guardadas correctamente');
      } else {
        setKeySaveResult('Error al guardar');
      }
    } catch {
      setKeySaveResult('Error al guardar');
    } finally {
      setSavingKeys(false);
    }
  };

  const toggleShowKey = (field: string) => {
    setShowKeys(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const maskValue = (value: string) => {
    if (!value) return '';
    if (value.length <= 8) return '•'.repeat(value.length);
    return value.substring(0, 4) + '•'.repeat(value.length - 8) + value.substring(value.length - 4);
  };

  return (
    <div className="py-6 space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-pulso-accent" />
        <h1 className="text-xl font-bold">Configuración</h1>
      </div>

      {/* API Keys */}
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-4 h-4 text-pulso-muted" />
          <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide">API Keys</h2>
        </div>

        <div className="space-y-4">
          {/* Mercado Publico Ticket */}
          <div>
            <label className="text-xs text-pulso-dim block mb-1">Ticket Mercado Público</label>
            <div className="relative">
              <input
                type={showKeys.mp ? 'text' : 'password'}
                value={showKeys.mp ? keys.mercadoPublicoTicket : (keys.mercadoPublicoTicket ? maskValue(keys.mercadoPublicoTicket) : '')}
                onChange={(e) => setKeys(prev => ({ ...prev, mercadoPublicoTicket: e.target.value }))}
                onFocus={() => setShowKeys(prev => ({ ...prev, mp: true }))}
                placeholder="F8537A18-6766-4DEF-9E59-..."
                className="w-full px-3 py-2 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                           text-sm text-pulso-text font-mono placeholder:text-pulso-dim/50
                           focus:outline-none focus:border-pulso-accent/50 pr-10"
              />
              <button
                onClick={() => toggleShowKey('mp')}
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-pulso-dim hover:text-pulso-muted transition-colors"
              >
                {showKeys.mp ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-pulso-dim mt-1">Necesario para descargar licitaciones de Mercado Público</p>
          </div>

          {/* OpenAI API Key */}
          <div>
            <label className="text-xs text-pulso-dim block mb-1">OpenAI API Key</label>
            <div className="relative">
              <input
                type={showKeys.openai ? 'text' : 'password'}
                value={showKeys.openai ? keys.openaiApiKey : (keys.openaiApiKey ? maskValue(keys.openaiApiKey) : '')}
                onChange={(e) => setKeys(prev => ({ ...prev, openaiApiKey: e.target.value }))}
                onFocus={() => setShowKeys(prev => ({ ...prev, openai: true }))}
                placeholder="sk-proj-..."
                className="w-full px-3 py-2 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                           text-sm text-pulso-text font-mono placeholder:text-pulso-dim/50
                           focus:outline-none focus:border-pulso-accent/50 pr-10"
              />
              <button
                onClick={() => toggleShowKey('openai')}
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-pulso-dim hover:text-pulso-muted transition-colors"
              >
                {showKeys.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-pulso-dim mt-1">Necesario para análisis IA de bases y chat PULSO AI</p>
          </div>

          {/* Anthropic API Key */}
          <div>
            <label className="text-xs text-pulso-dim block mb-1">Anthropic API Key</label>
            <div className="relative">
              <input
                type={showKeys.anthropic ? 'text' : 'password'}
                value={showKeys.anthropic ? keys.anthropicApiKey : (keys.anthropicApiKey ? maskValue(keys.anthropicApiKey) : '')}
                onChange={(e) => setKeys(prev => ({ ...prev, anthropicApiKey: e.target.value }))}
                onFocus={() => setShowKeys(prev => ({ ...prev, anthropic: true }))}
                placeholder="sk-ant-..."
                className="w-full px-3 py-2 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                           text-sm text-pulso-text font-mono placeholder:text-pulso-dim/50
                           focus:outline-none focus:border-pulso-accent/50 pr-10"
              />
              <button
                onClick={() => toggleShowKey('anthropic')}
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-pulso-dim hover:text-pulso-muted transition-colors"
              >
                {showKeys.anthropic ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-pulso-dim mt-1">Alternativa a OpenAI (opcional)</p>
          </div>

          {/* Save button */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSaveKeys}
              disabled={savingKeys}
              className="flex items-center gap-1.5 px-4 py-2 bg-pulso-accent text-white text-sm font-medium
                         rounded-lg hover:bg-pulso-accent-hover transition-colors disabled:opacity-50"
            >
              {savingKeys ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar Keys
            </button>
            {keySaveResult && (
              <span className={`text-xs ${keySaveResult.includes('Error') ? 'text-red-400' : 'text-green-400'}`}>
                {!keySaveResult.includes('Error') && <Check className="w-3 h-3 inline mr-1" />}
                {keySaveResult}
              </span>
            )}
          </div>

          {/* Status indicators */}
          <div className="border-t border-pulso-border/30 pt-3">
            <p className="text-xs text-pulso-dim mb-2">Estado:</p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${keys.mercadoPublicoTicket ? 'bg-green-400' : 'bg-pulso-dim'}`} />
                <span className={keys.mercadoPublicoTicket ? 'text-green-400' : 'text-pulso-dim'}>
                  Mercado Público {keys.mercadoPublicoTicket ? '— Configurado' : '— Sin configurar'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${keys.openaiApiKey ? 'bg-green-400' : 'bg-pulso-dim'}`} />
                <span className={keys.openaiApiKey ? 'text-green-400' : 'text-pulso-dim'}>
                  OpenAI {keys.openaiApiKey ? '— Configurado' : '— Sin configurar'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${keys.anthropicApiKey ? 'bg-green-400' : 'bg-pulso-dim'}`} />
                <span className={keys.anthropicApiKey ? 'text-green-400' : 'text-pulso-dim'}>
                  Anthropic {keys.anthropicApiKey ? '— Configurado' : '— Sin configurar (opcional)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Database className="w-4 h-4 text-pulso-muted" />
          <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide">Base de Datos</h2>
        </div>
        {stats ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-pulso-elevated/50 rounded-lg p-3 text-center">
              <p className="text-2xl font-mono font-bold text-pulso-text">{stats.licitaciones}</p>
              <p className="text-xs text-pulso-dim">Licitaciones</p>
            </div>
            <div className="bg-pulso-elevated/50 rounded-lg p-3 text-center">
              <p className="text-2xl font-mono font-bold text-pulso-text">{stats.organismos}</p>
              <p className="text-xs text-pulso-dim">Organismos</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-pulso-dim">Cargando estadísticas...</p>
        )}
      </div>

      {/* Ingest */}
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Download className="w-4 h-4 text-pulso-muted" />
          <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide">Ingesta de Datos</h2>
        </div>

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="text-xs text-pulso-dim block mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-3 py-2 bg-pulso-elevated border border-pulso-border/50 rounded-lg
                         text-sm text-pulso-text focus:outline-none focus:border-pulso-accent/50"
            />
          </div>
          <button
            onClick={handleIngest}
            disabled={ingesting}
            className="flex items-center gap-1.5 px-4 py-2 bg-pulso-accent text-white text-sm font-medium
                       rounded-lg hover:bg-pulso-accent-hover transition-colors disabled:opacity-50"
          >
            {ingesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Ingestar
          </button>
        </div>

        {ingestResult && (
          <div className={`mt-3 p-2 rounded-lg text-xs ${
            ingestResult.startsWith('Error') ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
          }`}>
            {!ingestResult.startsWith('Error') && <Check className="w-3 h-3 inline mr-1" />}
            {ingestResult}
          </div>
        )}

        <p className="text-xs text-pulso-dim mt-2">
          Descarga licitaciones de Mercado Público para la fecha seleccionada.
        </p>
      </div>

      {/* Scores */}
      <div className="bg-pulso-card border border-pulso-border/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <RefreshCw className="w-4 h-4 text-pulso-muted" />
          <h2 className="text-sm font-semibold text-pulso-muted uppercase tracking-wide">Scores</h2>
        </div>
        <button
          onClick={async () => {
            setRecalculating(true);
            setRecalcResult(null);
            try {
              const res = await fetch('/api/scores/recalcular', { method: 'POST' });
              const data = await res.json();
              setRecalcResult(`Pago: ${data.pagoUpdated} org, Dirigidas: ${data.dirigidasUpdated} lic, Republicadas: ${data.republicadasDetected}, Oportunidad: ${data.oportunidadUpdated} lic`);
            } catch {
              setRecalcResult('Error al recalcular');
            } finally {
              setRecalculating(false);
            }
          }}
          disabled={recalculating}
          className="flex items-center gap-1.5 px-4 py-2 bg-pulso-accent text-white text-sm font-medium
                     rounded-lg hover:bg-pulso-accent-hover transition-colors disabled:opacity-50"
        >
          {recalculating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Recalcular todos los scores
        </button>
        {recalcResult && (
          <div className="mt-3 p-2 rounded-lg text-xs bg-green-500/10 text-green-400">
            <Check className="w-3 h-3 inline mr-1" />
            {recalcResult}
          </div>
        )}
        <p className="text-xs text-pulso-dim mt-2">
          Recalcula scores de pago, dirigidas, republicadas y oportunidad para todas las licitaciones.
        </p>
      </div>
    </div>
  );
}
