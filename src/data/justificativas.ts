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
      'Cada gerência e coordenação da Sede já tem unidades abaixo que a apoiam diretamente — Integração. Por isso há 2 assessores, e não 10 como na proposta da GGPAF. Chefes de posto da Sede ficam em FCE 07 por isonomia com a base. CMPAF, COPIS e NAIPE são coordenações transversais ligadas diretamente à GGPAF.',
    possibilidade:
      'NAIPE: Núcleo de Articulação, Inovação, Projetos e Estratégia (coordenação nova). Na Proposta da Base, a Sede soma 28 funções (R$ 95.992,83), contra 41 funções (R$ 137.345,71) na proposta da GGPAF.',
  },
  'CRPAF-CO': {
    siglaCurta: 'CO',
    nome: 'Centro-Oeste',
    porQue:
      'DF opera o aeroporto de Brasília (designado) sem posto: assistente FCE 03. Corumbá e Porto Murtinho não são PdE designados: FCE 05. MS e MT não têm PdE designado: coordenação sem assistente. O PVPAF-Palmas saiu da proposta: TO não tem PdE designado, fronteira nem recinto alfandegado.',
    possibilidade:
      'CVPAF-MS e CVPAF-MT estão sem assistente. Com FCE 03 (R$ 1.294,43 cada): +R$ 2.588,86. A CRPAF-CO passaria de R$ 22.735,62 para R$ 25.324,48 e a Proposta da Base de R$ 312.433,13 para R$ 315.021,99.',
  },
  'CRPAF-N': {
    siglaCurta: 'N',
    nome: 'Norte',
    porQue:
      'AM opera o porto e o aeroporto de Manaus (designados) sem posto: assistente FCE 03. PA tem posto em Vila do Conde (designado, FCE 07) e o aeroporto de Belém sem posto: assistente FCE 03. Tabatinga, Epitaciolândia e Pacaraima são fronteiras não designadas: FCE 05. AP e RO não têm PdE designado: coordenação sem assistente.',
    possibilidade:
      'CVPAF-AC, CVPAF-AP, CVPAF-RO e CVPAF-RR estão sem assistente. Com FCE 03 (R$ 1.294,43 cada): +R$ 5.177,72. A CRPAF-N passaria de R$ 39.533,19 para R$ 44.710,91 e a Proposta da Base de R$ 312.433,13 para R$ 317.610,85.',
  },
  'CRPAF-NE': {
    siglaCurta: 'NE',
    nome: 'Nordeste',
    porQue:
      'CE e PE (3 PdE designados cada) e BA (2) ganham posto na capital, FCE 07, e assistente FCE 03 na coordenação. MA e RN operam PdE designados sem posto: assistente FCE 03. PB, AL, PI e SE não têm PdE designado: coordenação sem assistente.',
    possibilidade:
      'CVPAF-PB, CVPAF-AL, CVPAF-PI e CVPAF-SE estão sem assistente. Com FCE 03 (R$ 1.294,43 cada): +R$ 5.177,72. A CRPAF-NE passaria de R$ 54.985,63 para R$ 60.163,35 e a Proposta da Base de R$ 312.433,13 para R$ 317.610,85.',
  },
  'CRPAF-S': {
    siglaCurta: 'S',
    nome: 'Sul',
    porQue:
      'Os 8 PdE designados da regional têm posto (FCE 07). Foz do Iguaçu, única fronteira designada do país, tem assistente de posto FCE 03. Uruguaiana não é PdE designado: FCE 05. Cada coordenação apoia 3 postos: assistente FCE 03.',
  },
  'CRPAF-SE': {
    siglaCurta: 'SE',
    nome: 'Sudeste',
    porQue:
      'Os 5 PdE designados de SP e RJ, os de maior movimento do país, têm posto FCE 07 com assistente FCE 03. Campos dos Goytacazes não é PdE designado, mas fica com FCE 07 por exceção. SP e RJ apoiam 3 postos, e ES (Vitória) e MG (Confins) operam 1 PdE designado sem posto: assistente FCE 03.',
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
