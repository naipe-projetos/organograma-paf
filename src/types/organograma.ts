import type { Edge, Node } from '@xyflow/react';

export type NivelFce = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 13 | 15;

export type TipoUnidade = 'CRPAF' | 'CVPAF' | 'PVPAF' | 'CAIXA' | 'SEDE';

export type RegionalId =
  | 'CRPAF-CO'
  | 'CRPAF-N'
  | 'CRPAF-NE'
  | 'CRPAF-S'
  | 'CRPAF-SE';

export type EscopoId = 'SEDE' | RegionalId;

export type AbaAtiva = EscopoId | 'BRASIL';

export interface FuncaoItem {
  id: string;
  cargo: string;
  fce: NivelFce | null;
}

export interface UnidadeNodeData extends Record<string, unknown> {
  baseId?: string;
  tipo: TipoUnidade;
  rotulo: string;
  uf?: string;
  obs?: string;
  pde_designado?: boolean;
  a_criar?: boolean;
  ehGerencia?: boolean;
  postoVirtual?: boolean;
  funcoes: FuncaoItem[];
  /** Usado apenas para exibir unidades removidas no modo comparação */
  removidaNaComparacao?: boolean;
}

export type UnidadeNode = Node<UnidadeNodeData, 'unidade'>;
export type OrganogramaEdge = Edge;

export interface EstadoRegional {
  nodes: UnidadeNode[];
  edges: OrganogramaEdge[];
}

export type MapaEstadosRegionais = Record<RegionalId, EstadoRegional>;
export type MapaEstadosEscopos = Record<EscopoId, EstadoRegional>;

export interface FuncaoJson {
  cargo: string;
  fce: NivelFce;
}

export interface PvpafJson {
  id: string;
  pde_designado: boolean;
  a_criar: boolean;
  obs?: string;
  funcoes: FuncaoJson[];
}

export interface CvpafJson {
  id: string;
  uf: string;
  pde_designados: number;
  funcoes: FuncaoJson[];
  pvpaf: PvpafJson[];
}

export interface RegionalJson {
  id: RegionalId;
  nome: string;
  total_funcoes: number;
  total_valor: number;
  funcoes: FuncaoJson[];
  cvpaf: CvpafJson[];
}

export interface PropostaBaseJson {
  regionais: RegionalJson[];
}

export interface LinhaTabelaCargoFce {
  cargo: string;
  fce: NivelFce | null;
  quantidade: number;
  valorUnitarioCentavos: number;
  subtotalCentavos: number;
}

export interface ResumoRegional {
  totalFuncoes: number;
  totalCentavos: number;
  funcoesSemFce: number;
  tabela: LinhaTabelaCargoFce[];
}

export interface AlertaFuncaoSemFce {
  nodeId: string;
  rotulo: string;
  funcaoId: string;
  cargo: string;
}

export interface AlertasRegional {
  caixasSoltas: Array<{ nodeId: string; rotulo: string }>;
  funcoesSemFce: AlertaFuncaoSemFce[];
}

export type TipoAlteracaoDiff = 'incluida' | 'removida' | 'alterada';

export interface AlteracaoDiff {
  id: string;
  tipo: TipoAlteracaoDiff;
  descricao: string;
  deltaCentavos: number;
  nodeId?: string;
}

export interface ResultadoComparacao {
  statusPorNodeId: Record<string, TipoAlteracaoDiff>;
  statusFuncaoPorChave: Record<string, TipoAlteracaoDiff>;
  nodesRemovidos: UnidadeNode[];
  alteracoes: AlteracaoDiff[];
}

export interface SessaoUsuario {
  nome: string;
  unidade: string;
  municipio_informado: string;
  uf_informada: string;
  crpaf_escolhida: EscopoId;
  cidade_ip: string;
  estado_ip: string;
  pais_ip: string;
  navegador: string;
  pagina: string;
}
