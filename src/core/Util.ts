export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(maximo, Math.max(minimo, valor));
}

export function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function formatarOuro(valor: number): string {
  return `${Math.max(0, Math.floor(valor)).toLocaleString('pt-BR')} ouro`;
}

export function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const restantes = total % 60;
  return [horas, minutos, restantes].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatarData(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '—';
  }
}

export function slug(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function nomeCurto(nome: string, limite = 16): string {
  return nome.length > limite ? `${nome.slice(0, limite - 1)}…` : nome;
}

export function embaralhar<T>(lista: T[], rng: { proximo(): number }): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.proximo() * (i + 1));
    const a = copia[i];
    const b = copia[j];
    if (a !== undefined && b !== undefined) {
      copia[i] = b;
      copia[j] = a;
    }
  }
  return copia;
}

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
