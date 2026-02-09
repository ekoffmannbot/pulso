export function formatMontoCLP(monto: number): string {
  if (monto >= 1_000_000_000) {
    const valor = monto / 1_000_000_000;
    return `$${valor % 1 === 0 ? valor.toFixed(0) : valor.toFixed(1).replace('.', ',')}B`;
  }
  if (monto >= 1_000_000) {
    const valor = monto / 1_000_000;
    return `$${valor % 1 === 0 ? valor.toFixed(0) : valor.toFixed(1).replace('.', ',')}M`;
  }
  if (monto >= 1_000) {
    const valor = monto / 1_000;
    return `$${valor % 1 === 0 ? valor.toFixed(0) : valor.toFixed(0)}K`;
  }
  return `$${monto.toLocaleString('es-CL')}`;
}

export function formatMontoCompleto(monto: number): string {
  return `$${monto.toLocaleString('es-CL')}`;
}

export function formatFechaCorta(fecha: string): string {
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const d = new Date(fecha);
  return `${d.getDate()} ${meses[d.getMonth()]}`;
}

export function formatFechaCompleta(fecha: string): string {
  const d = new Date(fecha);
  const dia = d.getDate().toString().padStart(2, '0');
  const mes = (d.getMonth() + 1).toString().padStart(2, '0');
  const año = d.getFullYear();
  const hora = d.getHours().toString().padStart(2, '0');
  const min = d.getMinutes().toString().padStart(2, '0');
  return `${dia}/${mes}/${año} ${hora}:${min}`;
}

export function diasRestantes(fecha: string): number {
  const target = new Date(fecha);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function fechaMPtoISO(fechaMP: string): string {
  const dia = fechaMP.substring(0, 2);
  const mes = fechaMP.substring(2, 4);
  const año = fechaMP.substring(4, 8);
  return `${año}-${mes}-${dia}`;
}

export function fechaISOtoMP(fechaISO: string): string {
  const [año, mes, dia] = fechaISO.split('-');
  return `${dia}${mes}${año}`;
}

export function parseDateSafe(value: unknown): Date | null {
  if (!value || value === '' || value === 'null' || value === 'undefined') {
    return null;
  }
  const date = new Date(value as string);
  return isNaN(date.getTime()) ? null : date;
}
