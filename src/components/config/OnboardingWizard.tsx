'use client';

import { useState } from 'react';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { REGIONES_CHILE, RUBROS_PRINCIPALES } from '@/lib/utils/constants';

interface OnboardingWizardProps {
  onComplete: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [nombreEmpresa, setNombreEmpresa] = useState('');
  const [rut, setRut] = useState('');
  const [rubros, setRubros] = useState<string[]>([]);
  const [regiones, setRegiones] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleRubro = (codigo: string) => {
    setRubros(prev => prev.includes(codigo) ? prev.filter(r => r !== codigo) : [...prev, codigo]);
  };

  const toggleRegion = (region: string) => {
    setRegiones(prev => prev.includes(region) ? prev.filter(r => r !== region) : [...prev, region]);
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreEmpresa,
          rut,
          rubros: JSON.stringify(rubros),
          regiones: JSON.stringify(regiones),
          onboardingCompleto: 1,
        }),
      });
      onComplete();
    } catch {
      onComplete(); // Still proceed even if save fails
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    // Step 0: Welcome
    <div key="welcome" className="text-center py-8">
      <Sparkles className="w-12 h-12 text-pulso-accent mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">Bienvenido a PULSO</h2>
      <p className="text-sm text-pulso-muted max-w-md mx-auto mb-6">
        Inteligencia para compras públicas de Chile. Configura tu perfil para recibir oportunidades relevantes.
      </p>
      <button
        onClick={() => setStep(1)}
        className="inline-flex items-center gap-2 px-6 py-2.5 bg-pulso-accent text-white font-medium rounded-lg
                   hover:bg-pulso-accent-hover transition-colors"
      >
        Comenzar <ArrowRight className="w-4 h-4" />
      </button>
    </div>,

    // Step 1: Company info
    <div key="company" className="py-6">
      <h2 className="text-lg font-bold mb-1">Tu empresa</h2>
      <p className="text-sm text-pulso-muted mb-6">Información básica de tu empresa proveedora</p>
      <div className="space-y-4 max-w-md">
        <div>
          <label className="text-xs text-pulso-dim block mb-1">Nombre de la empresa</label>
          <input
            type="text"
            value={nombreEmpresa}
            onChange={(e) => setNombreEmpresa(e.target.value)}
            placeholder="Ej: Constructora Vial Sur SpA"
            className="w-full px-4 py-2.5 bg-pulso-card border border-pulso-border/50 rounded-lg text-sm text-pulso-text
                       placeholder:text-pulso-dim focus:outline-none focus:border-pulso-accent/50"
          />
        </div>
        <div>
          <label className="text-xs text-pulso-dim block mb-1">RUT (opcional)</label>
          <input
            type="text"
            value={rut}
            onChange={(e) => setRut(e.target.value)}
            placeholder="76.123.456-7"
            className="w-full px-4 py-2.5 bg-pulso-card border border-pulso-border/50 rounded-lg text-sm text-pulso-text
                       placeholder:text-pulso-dim focus:outline-none focus:border-pulso-accent/50"
          />
        </div>
      </div>
      <div className="flex justify-end mt-6">
        <button
          onClick={() => setStep(2)}
          className="inline-flex items-center gap-2 px-5 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg
                     hover:bg-pulso-accent-hover transition-colors"
        >
          Siguiente <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>,

    // Step 2: Rubros
    <div key="rubros" className="py-6">
      <h2 className="text-lg font-bold mb-1">¿Qué vendes?</h2>
      <p className="text-sm text-pulso-muted mb-4">Selecciona los rubros en que participas</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {RUBROS_PRINCIPALES.map(rubro => (
          <button
            key={rubro.codigo}
            onClick={() => toggleRubro(rubro.codigo)}
            className={`text-left px-3 py-2.5 rounded-lg border text-sm transition-colors
              ${rubros.includes(rubro.codigo)
                ? 'bg-pulso-accent/10 border-pulso-accent/50 text-pulso-accent'
                : 'bg-pulso-card border-pulso-border/50 text-pulso-muted hover:border-pulso-accent/30'
              }`}
          >
            <div className="flex items-center gap-2">
              {rubros.includes(rubro.codigo) && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
              <span>{rubro.alias}</span>
            </div>
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setStep(1)}
          className="px-5 py-2 text-sm text-pulso-muted hover:text-pulso-text transition-colors"
        >
          Atrás
        </button>
        <button
          onClick={() => setStep(3)}
          className="inline-flex items-center gap-2 px-5 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg
                     hover:bg-pulso-accent-hover transition-colors"
        >
          Siguiente <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>,

    // Step 3: Regions
    <div key="regiones" className="py-6">
      <h2 className="text-lg font-bold mb-1">¿Dónde operas?</h2>
      <p className="text-sm text-pulso-muted mb-4">Selecciona las regiones donde trabajas</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {REGIONES_CHILE.map(region => (
          <button
            key={region}
            onClick={() => toggleRegion(region)}
            className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors
              ${regiones.includes(region)
                ? 'bg-pulso-accent/10 border-pulso-accent/50 text-pulso-accent'
                : 'bg-pulso-card border-pulso-border/50 text-pulso-muted hover:border-pulso-accent/30'
              }`}
          >
            <div className="flex items-center gap-1.5">
              {regiones.includes(region) && <Check className="w-3 h-3 flex-shrink-0" />}
              <span>{region}</span>
            </div>
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setStep(2)}
          className="px-5 py-2 text-sm text-pulso-muted hover:text-pulso-text transition-colors"
        >
          Atrás
        </button>
        <button
          onClick={handleFinish}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2 bg-pulso-accent text-white text-sm font-medium rounded-lg
                     hover:bg-pulso-accent-hover transition-colors disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Finalizar'}
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="min-h-[60vh] flex flex-col">
      {/* Progress */}
      <div className="flex items-center gap-1 mb-6">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= step ? 'bg-pulso-accent' : 'bg-pulso-border/50'
            }`}
          />
        ))}
      </div>
      {steps[step]}
    </div>
  );
}
