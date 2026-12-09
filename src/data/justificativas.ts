import type { EscopoId, RegionalId } from '../types/organograma';

export interface NotaRegional {
  siglaCurta: string;
  nome: string;
  porQue: string;
  possibilidade?: string;
}

export const NOTAS_REGIONAIS: Record<EscopoId, NotaRegional> = {
  SEDE: {
    siglaCurta: 'Sede',
    nome: 'Sede (GGPAF)',
    porQue:
      'Versão enxuta da Sede: 36 funções (R$ 108.004,51), contra 41 na proposta da GGPAF (−5 funções, −R$ 29.341,20) e 32 na Sede atual (+4 funções, −R$ 6.495,84). Todos os postos da Sede são virtuais (FCE 06 + Assist. FCE 03; PVCIV sem assistente).',
    possibilidade:
      'Coordenações transversais (CMPAF, COPIS, COVIG e NAIPE) em FCE 10 com 2 assistentes FCE 04; gerências (GCPAF e GFPAF) em FCE 13 com 1 assessor FCE 08 e 1 assistente FCE 04.',
  },
  'CRPAF-CO': {
    siglaCurta: 'CO',
    nome: 'Centro-Oeste (ex-CRPAF-GO)',
    porQue:
      'Corumbá e Porto Murtinho são fronteiras em PdE não designado (FCE 04). A ponte da Rota Bioceânica justifica o posto em Porto Murtinho. Segundo assistente regional em FCE 03.',
    possibilidade:
      'Atual × Proposta da Base: de 7 cargos (R$ 19.470,76) para 9 funções (R$ 21.773,95) — diferença de +2 funções (+R$ 2.303,19). MS e MT são as 1ª e 2ª candidatas a assistente FCE 03.',
  },
  'CRPAF-N': {
    siglaCurta: 'N',
    nome: 'Norte',
    porQue:
      'Vila do Conde é PdE designado (FCE 06). Tabatinga, Epitaciolândia e Pacaraima são fronteiras não designadas (FCE 04). AM e PA têm assistente por terem PdE sem posto na capital. Segundo assistente regional em FCE 03: 10 unidades para acompanhar.',
    possibilidade:
      'Atual × Proposta da Base: de 10 cargos (R$ 29.570,92) para 15 funções (R$ 37.153,14) — diferença de +5 funções (+R$ 7.582,22).',
  },
  'CRPAF-NE': {
    siglaCurta: 'NE',
    nome: 'Nordeste',
    porQue:
      'Três postos novos em PdE designado (Salvador, Fortaleza e Recife, FCE 06). Regional de classe alta: 2 assistentes regionais FCE 04. AL, PB, PI e SE sem assistente; PB é a primeira candidata da regional quando houver novas funções.',
    possibilidade:
      'Atual × Proposta da Base: de 13 cargos (R$ 40.020,28) para 20 funções (R$ 51.628,57) — diferença de +7 funções (+R$ 11.608,29).',
  },
  'CRPAF-S': {
    siglaCurta: 'S',
    nome: 'Sul',
    porQue:
      'Cada coordenação apoia 3 postos e tem assistente FCE 03. Foz do Iguaçu, fronteira designada, tem assistente de posto. Rio Grande em FCE 07: porto de classe Muito Alto (hoje CCT IV), que também atende Chuí e Jaguarão. Uruguaiana atende em rede as demais fronteiras do RS (FCE 04). Segundo assistente regional em FCE 03: 12 unidades para acompanhar.',
    possibilidade:
      'Atual × Proposta da Base: de 14 cargos (R$ 32.735,74) para 19 funções (R$ 44.253,15) — diferença de +5 funções (+R$ 11.517,41).',
  },
  'CRPAF-SE': {
    siglaCurta: 'SE',
    nome: 'Sudeste (fusão RJ + SP)',
    porQue:
      'Fusão das regionais do RJ e de SP, com criação das CVPAF-RJ e SP. Galeão, Porto do Rio, Campos, Guarulhos e Santos em FCE 07 (eram CCT IV); Campinas em FCE 06. Os 5 maiores postos têm assistente FCE 03. Campos atende a região do Porto do Açu.',
    possibilidade:
      'Atual × Proposta da Base: de 14 cargos (R$ 41.415,13) para 22 funções (R$ 49.643,44) — diferença de +8 funções (+R$ 8.228,31).',
  },
};

export const ORDEM_REGIONAIS: RegionalId[] = [
  'CRPAF-CO',
  'CRPAF-N',
  'CRPAF-NE',
  'CRPAF-S',
  'CRPAF-SE',
];

export const ORDEM_ESCOPOS: EscopoId[] = ['SEDE', ...ORDEM_REGIONAIS];
