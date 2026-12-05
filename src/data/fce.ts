import type { NivelFce } from '../types/organograma';

/**
 * Tabela de valores mensais das Funções Comissionadas Executivas (FCE)
 * Fonte: Lei nº 11.526/2007, Anexo I, tabela f, valores de janeiro de 2026.
 * Todos os valores são armazenados em centavos inteiros para evitar erros de ponto flutuante.
 */
export const FCE_CENTAVOS: Record<NivelFce, number> = {
  15: 1219647,
  13: 865181,
  11: 519387,
  9: 349847,
  8: 335601,
  7: 290864,
  5: 209909,
  4: 155373,
  3: 129443,
};

export const NIVEIS_FCE_ORDENADOS: NivelFce[] = [3, 4, 5, 7, 8, 9, 11];
export const NIVEIS_FCE_SEDE_ORDENADOS: NivelFce[] = [3, 4, 5, 7, 8, 9, 11, 13, 15];

export const NIVEIS_FCE_DECRESCENTE: NivelFce[] = [15, 13, 11, 9, 8, 7, 5, 4, 3];

export function valorFceCentavos(fce: NivelFce | null | undefined): number {
  if (fce == null) return 0;
  return FCE_CENTAVOS[fce] ?? 0;
}

export function formatarFce(fce: NivelFce | null | undefined): string {
  if (fce == null) return 'Sem FCE';
  return `FCE ${String(fce).padStart(2, '0')}`;
}

const FORMATADOR_BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatarBRL(centavos: number): string {
  return FORMATADOR_BRL.format(centavos / 100);
}

export function formatarDiferencaBRL(deltaCentavos: number): string {
  if (deltaCentavos === 0) return formatarBRL(0);
  const sinal = deltaCentavos > 0 ? '+' : '−';
  return `${sinal}${formatarBRL(Math.abs(deltaCentavos))}`;
}

export function formatarPercentual(deltaCentavos: number, baseCentavos: number): string {
  if (baseCentavos === 0) return '0,0%';
  const pct = (deltaCentavos / baseCentavos) * 100;
  const sinal = pct > 0 ? '+' : pct < 0 ? '−' : '';
  const absFormatado = Math.abs(pct).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${sinal}${absFormatado}%`;
}

/** Referências nacionais fixas em centavos inteiros (Lei 11.526/2007, jan/2026) */
export const REFERENCIA_SEDE_BASE = {
  funcoes: 28,
  centavos: 9599283, // R$ 95.992,83
};

export const REFERENCIA_UDS_BASE = {
  funcoes: 82,
  centavos: 21644030, // R$ 216.440,30
};

export const REFERENCIA_TOTAL_BASE = {
  funcoes: 110,
  centavos: 31243313, // R$ 312.433,13
};

export const REFERENCIA_GGPAF = {
  sedeFuncoes: 41,
  sedeCentavos: 13734571, // R$ 137.345,71
  udsFuncoes: 56,
  udsCentavos: 17415173, // R$ 174.151,73
  totalFuncoes: 97,
  totalCentavos: 31149744, // R$ 311.497,44
};

export const REFERENCIA_ATUAL = {
  sedeFuncoes: 25,
  sedeCentavos: 8611186, // R$ 86.111,86
  udsFuncoes: 59,
  udsCentavos: 14120909, // R$ 141.209,09
  totalFuncoes: 84,
  totalCentavos: 22732095, // R$ 227.320,95
};

/** Quantitativo de servidores no PAF (fonte: apresentação PAF em rede, slide 4) */
export const SERVIDORES_PAF = {
  sede: 62,
  uds: 343,
  total: 405,
};
