import type { EscopoId, RegionalId, SessaoUsuario } from '../types/organograma';

// ponytail: client-side SHA-256 é uma barreira simples de compartilhamento interno,
// igual ao mapa-cobertura-paf, não controle criptográfico de servidor.
export const CONFIG_ACESSO = {
  GOOGLE_SCRIPT_URL:
    'https://script.google.com/macros/s/AKfycbwHkubW6wmxgjCiz5qICB1RNvPg4cYkDI4L67h4Fxc2vDCuP5l3LXIYZZxvApArTERhvg/exec',
  SENHA_SHA256: 'dd02fc067cf04aebca3e0d2c37b3e4d04c12a530e2fb314d0c169281b8260c35',
  SENHA_FALLBACK: '61cb5d26',
  SESSION_STORAGE_KEY: 'paf_anvisa_organograma_acesso_v1',
};

export const UFS_BRASIL: ReadonlyArray<{ sigla: string; nome: string }> = [
  { sigla: 'AC', nome: 'Acre' },
  { sigla: 'AL', nome: 'Alagoas' },
  { sigla: 'AP', nome: 'Amapá' },
  { sigla: 'AM', nome: 'Amazonas' },
  { sigla: 'BA', nome: 'Bahia' },
  { sigla: 'CE', nome: 'Ceará' },
  { sigla: 'DF', nome: 'Distrito Federal' },
  { sigla: 'ES', nome: 'Espírito Santo' },
  { sigla: 'GO', nome: 'Goiás' },
  { sigla: 'MA', nome: 'Maranhão' },
  { sigla: 'MT', nome: 'Mato Grosso' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul' },
  { sigla: 'MG', nome: 'Minas Gerais' },
  { sigla: 'PA', nome: 'Pará' },
  { sigla: 'PB', nome: 'Paraíba' },
  { sigla: 'PR', nome: 'Paraná' },
  { sigla: 'PE', nome: 'Pernambuco' },
  { sigla: 'PI', nome: 'Piauí' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  { sigla: 'RN', nome: 'Rio Grande do Norte' },
  { sigla: 'RS', nome: 'Rio Grande do Sul' },
  { sigla: 'RO', nome: 'Rondônia' },
  { sigla: 'RR', nome: 'Roraima' },
  { sigla: 'SC', nome: 'Santa Catarina' },
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'SE', nome: 'Sergipe' },
  { sigla: 'TO', nome: 'Tocantins' },
];

export const OPCOES_CRPAF: ReadonlyArray<{ id: EscopoId; sigla: string; nome: string; ufs: string }> = [
  { id: 'SEDE', sigla: 'Sede', nome: 'Sede (GGPAF)', ufs: 'Anvisa Brasília' },
  { id: 'CRPAF-CO', sigla: 'CO', nome: 'Centro-Oeste', ufs: 'DF, MS, MT, GO, TO' },
  { id: 'CRPAF-N', sigla: 'N', nome: 'Norte', ufs: 'AC, AM, AP, PA, RO, RR' },
  { id: 'CRPAF-NE', sigla: 'NE', nome: 'Nordeste', ufs: 'AL, BA, CE, MA, PB, PE, PI, RN, SE' },
  { id: 'CRPAF-S', sigla: 'S', nome: 'Sul', ufs: 'PR, RS, SC' },
  { id: 'CRPAF-SE', sigla: 'SE', nome: 'Sudeste', ufs: 'ES, MG, RJ, SP' },
];

const UF_PARA_CRPAF: Record<string, RegionalId> = {
  DF: 'CRPAF-CO', GO: 'CRPAF-CO', MS: 'CRPAF-CO', MT: 'CRPAF-CO', TO: 'CRPAF-CO',
  AC: 'CRPAF-N', AM: 'CRPAF-N', AP: 'CRPAF-N', PA: 'CRPAF-N', RO: 'CRPAF-N', RR: 'CRPAF-N',
  AL: 'CRPAF-NE', BA: 'CRPAF-NE', CE: 'CRPAF-NE', MA: 'CRPAF-NE', PB: 'CRPAF-NE',
  PE: 'CRPAF-NE', PI: 'CRPAF-NE', RN: 'CRPAF-NE', SE: 'CRPAF-NE',
  PR: 'CRPAF-S', RS: 'CRPAF-S', SC: 'CRPAF-S',
  ES: 'CRPAF-SE', MG: 'CRPAF-SE', RJ: 'CRPAF-SE', SP: 'CRPAF-SE',
};

export function sugerirCrpafPorUf(uf: string): RegionalId | '' {
  return UF_PARA_CRPAF[uf.toUpperCase()] ?? '';
}

const UF_NOME_PARA_SIGLA: Record<string, string> = {
  acre: 'AC', alagoas: 'AL', amapa: 'AP', amazonas: 'AM', bahia: 'BA',
  ceara: 'CE', 'distrito federal': 'DF', 'espirito santo': 'ES', goias: 'GO',
  maranhao: 'MA', 'mato grosso': 'MT', 'mato grosso do sul': 'MS', 'minas gerais': 'MG',
  para: 'PA', paraiba: 'PB', parana: 'PR', pernambuco: 'PE', piaui: 'PI',
  'rio de janeiro': 'RJ', 'rio grande do norte': 'RN', 'rio grande do sul': 'RS',
  rondonia: 'RO', roraima: 'RR', 'santa catarina': 'SC', 'sao paulo': 'SP',
  sergipe: 'SE', tocantins: 'TO',
};

function normalizarTexto(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface GeoInfo {
  cidade: string;
  estado: string;
  siglaUf: string;
  pais: string;
  fonte: string;
}

export async function detectarLocalizacaoIP(): Promise<GeoInfo | null> {
  const fontes = [
    async () => {
      const r = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(3500) });
      const d = (await r.json()) as {
        success?: boolean;
        city?: string;
        region_code?: string;
        region?: string;
        country?: string;
      };
      if (!d || d.success === false) throw new Error('ipwho.is indisponível');
      return {
        cidade: d.city || '',
        estado: d.region_code || d.region || '',
        pais: d.country || '',
        fonte: 'ipwho.is',
      };
    },
    async () => {
      const r = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3500) });
      const d = (await r.json()) as {
        error?: unknown;
        city?: string;
        region_code?: string;
        region?: string;
        country_name?: string;
      };
      if (!d || d.error) throw new Error('ipapi.co indisponível');
      return {
        cidade: d.city || '',
        estado: d.region_code || d.region || '',
        pais: d.country_name || '',
        fonte: 'ipapi.co',
      };
    },
  ];

  for (const fn of fontes) {
    try {
      const res = await fn();
      const siglaUf =
        res.estado.length === 2
          ? res.estado.toUpperCase()
          : UF_NOME_PARA_SIGLA[normalizarTexto(res.estado)] || '';
      return { ...res, siglaUf };
    } catch {
      // tenta a próxima fonte
    }
  }
  return null;
}

function fnv1aHex(texto: string): string {
  const bytes = new TextEncoder().encode('paf::' + texto);
  let h = 2166136261;
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export async function validarSenhaAcesso(texto: string): Promise<boolean> {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(texto);
    const buf = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex === CONFIG_ACESSO.SENHA_SHA256;
  }
  return fnv1aHex(texto) === CONFIG_ACESSO.SENHA_FALLBACK;
}

export async function registrarAcessoPlanilha(payload: SessaoUsuario): Promise<void> {
  if (!CONFIG_ACESSO.GOOGLE_SCRIPT_URL) return;
  try {
    await fetch(CONFIG_ACESSO.GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Não bloqueia o acesso caso a rede corporativa bloqueie o webhook
  }
}

export interface PayloadEnvioProposta {
  tipo: 'proposta_organograma';
  regional_id: EscopoId;
  regional_nome: string;
  nome: string;
  unidade: string;
  municipio_informado: string;
  uf_informada: string;
  total_funcoes: number;
  total_valor_brl: string;
  diferenca_base_brl: string;
  total_nacional_brl: string;
  resumo_alteracoes: string;
  proposta_json: string;
  pagina: string;
}

export async function enviarPropostaPlanilha(payload: PayloadEnvioProposta): Promise<boolean> {
  if (!CONFIG_ACESSO.GOOGLE_SCRIPT_URL) return false;
  try {
    await fetch(CONFIG_ACESSO.GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    return true;
  } catch {
    return false;
  }
}
