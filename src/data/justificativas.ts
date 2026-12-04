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
      'Cada gerência e coordenação da Sede já tem unidades abaixo que a apoiam diretamente. Por isso há 2 assessores, e não 10 como na proposta da GGPAF, deixando a Sede enxuta (28 funções, R$ 99.124,42) para reforçar quem opera os pontos de entrada.',
    possibilidade:
      'Na proposta da GGPAF, a Sede ficaria com 41 funções (R$ 137.345,71), ou 66,1% dos 62 servidores da Sede com função, contra 16,3% nas UDs.',
  },
  'CRPAF-CO': {
    siglaCurta: 'CO',
    nome: 'Centro-Oeste',
    porQue:
      'MS ganha assistente FCE 03: 2 postos e 5 passagens de fronteira, sem PdE designado. DF opera o aeroporto de Brasília (designado) sem posto: assistente FCE 03. Corumbá e Porto Murtinho não são PdE designados: FCE 05. O PVPAF-Palmas saiu da proposta: TO não tem PdE designado, fronteira nem recinto alfandegado.',
    possibilidade:
      'CVPAF-MT está sem assistente. Com FCE 03 (R$ 1.294,43), a CRPAF-CO passaria para R$ 25.324,48 e a Proposta da Base para R$ 313.975,22.',
  },
  'CRPAF-N': {
    siglaCurta: 'N',
    nome: 'Norte',
    porQue:
      'AM opera o porto e o aeroporto de Manaus (designados) sem posto: assistente FCE 03. PA tem posto em Vila do Conde (designado, FCE 07) e o aeroporto de Belém sem posto: assistente FCE 03. Tabatinga, Epitaciolândia e Pacaraima são fronteiras não designadas: FCE 05.',
    possibilidade:
      'CVPAF-AC, CVPAF-RO e CVPAF-RR estão sem assistente. Com FCE 03 em cada (+R$ 3.883,29), a CRPAF-N passaria para R$ 39.918,01.',
  },
  'CRPAF-NE': {
    siglaCurta: 'NE',
    nome: 'Nordeste',
    porQue:
      'CE e PE (3 PdE designados cada) e BA (2) ganham posto na capital (FCE 07) e assistente FCE 03 na coordenação. MA e RN operam PdE designados sem posto: assistente FCE 04. PB atende 1 porto e 2 aeroportos regionais, sem PdE designado: assistente FCE 03. AL e SE não têm PdE designado.',
    possibilidade:
      'CVPAF-AL e CVPAF-SE estão sem assistente. Com FCE 03 em cada (+R$ 2.588,86), a CRPAF-NE passaria para R$ 55.889,05.',
  },
  'CRPAF-S': {
    siglaCurta: 'S',
    nome: 'Sul',
    porQue:
      'Os 8 PdE designados da regional têm posto (FCE 07). Foz do Iguaçu, única fronteira designada do país, tem assistente de posto FCE 03. Uruguaiana não é PdE designado: FCE 05. Cada coordenação apoia 3 postos: assistente FCE 04.',
  },
  'CRPAF-SE': {
    siglaCurta: 'SE',
    nome: 'Sudeste',
    porQue:
      'Os 5 PdE designados de SP e RJ, os de maior movimento do país, têm posto FCE 07 com assistente FCE 03. Campos dos Goytacazes não é PdE designado: FCE 05. ES (Vitória) e MG (Confins) operam 1 PdE designado sem posto: assistente FCE 04.',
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
