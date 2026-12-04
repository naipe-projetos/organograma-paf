import dagre from '@dagrejs/dagre';
import { SEDE_PROPOSTA_BASE, type PropostaSedeJson } from '../data/sede';
import type {
  EstadoRegional,
  MapaEstadosEscopos,
  MapaEstadosRegionais,
  OrganogramaEdge,
  PropostaBaseJson,
  RegionalId,
  RegionalJson,
  UnidadeNode,
} from '../types/organograma';

export const LARGURA_NO = 256;

export function estimarAlturaNo(node: UnidadeNode): number {
  const numFuncoes = node.data.funcoes.length;
  const temObs = Boolean(node.data.obs);
  const temBadges = Boolean(node.data.a_criar || (node.data.tipo === 'PVPAF' && node.data.pde_designado === false));
  const cabecalho = 48 + (temObs ? 18 : 0) + (temBadges ? 22 : 0);
  const linhasFuncoes = Math.max(1, numFuncoes) * 34;
  return cabecalho + linhasFuncoes + 22;
}

export function aplicarLayoutDagre(
  nodes: UnidadeNode[],
  edges: OrganogramaEdge[],
): UnidadeNode[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'TB',
    nodesep: 28,
    ranksep: 64,
    marginx: 32,
    marginy: 32,
  });

  for (const node of nodes) {
    const height = estimarAlturaNo(node);
    g.setNode(node.id, { width: LARGURA_NO, height });
  }

  for (const edge of edges) {
    if (g.hasNode(edge.source) && g.hasNode(edge.target)) {
      g.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    const height = estimarAlturaNo(node);
    if (!pos) return node;
    return {
      ...node,
      position: {
        x: Math.round(pos.x - LARGURA_NO / 2),
        y: Math.round(pos.y - height / 2),
      },
    };
  });
}

export function criarEdgePadrao(source: string, target: string): OrganogramaEdge {
  return {
    id: `edge::${source}->${target}`,
    source,
    target,
    type: 'smoothstep',
    style: { stroke: '#0B4F4A', strokeWidth: 2 },
  };
}

export function construirEstadoBaseRegional(regional: RegionalJson): EstadoRegional {
  const nodes: UnidadeNode[] = [];
  const edges: OrganogramaEdge[] = [];

  const crpafId = regional.id;
  nodes.push({
    id: crpafId,
    type: 'unidade',
    position: { x: 0, y: 0 },
    data: {
      baseId: crpafId,
      tipo: 'CRPAF',
      rotulo: `${regional.id} · ${regional.nome}`,
      funcoes: regional.funcoes.map((f, idx) => ({
        id: `${crpafId}::fn-${idx}`,
        cargo: f.cargo,
        fce: f.fce,
      })),
    },
  });

  for (const cvpaf of regional.cvpaf) {
    const cvpafId = cvpaf.id;
    nodes.push({
      id: cvpafId,
      type: 'unidade',
      position: { x: 0, y: 0 },
      data: {
        baseId: cvpafId,
        tipo: 'CVPAF',
        rotulo: cvpaf.id,
        uf: cvpaf.uf,
        funcoes: cvpaf.funcoes.map((f, idx) => ({
          id: `${cvpafId}::fn-${idx}`,
          cargo: f.cargo,
          fce: f.fce,
        })),
      },
    });
    edges.push(criarEdgePadrao(crpafId, cvpafId));

    for (const pvpaf of cvpaf.pvpaf) {
      const pvpafId = pvpaf.id;
      nodes.push({
        id: pvpafId,
        type: 'unidade',
        position: { x: 0, y: 0 },
        data: {
          baseId: pvpafId,
          tipo: 'PVPAF',
          rotulo: pvpaf.id,
          obs: pvpaf.obs,
          pde_designado: pvpaf.pde_designado,
          a_criar: pvpaf.a_criar,
          funcoes: pvpaf.funcoes.map((f, idx) => ({
            id: `${pvpafId}::fn-${idx}`,
            cargo: f.cargo,
            fce: f.fce,
          })),
        },
      });
      edges.push(criarEdgePadrao(cvpafId, pvpafId));
    }
  }

  return {
    nodes: aplicarLayoutDagre(nodes, edges),
    edges,
  };
}

export function construirEstadoSede(propostaSede: PropostaSedeJson): EstadoRegional {
  const nodes: UnidadeNode[] = [];
  const edges: OrganogramaEdge[] = [];

  for (const unidade of propostaSede.unidades) {
    const ehTopo = !unidade.pai;
    nodes.push({
      id: unidade.id,
      type: 'unidade',
      position: { x: 0, y: 0 },
      data: {
        baseId: unidade.id,
        tipo: ehTopo ? 'CRPAF' : unidade.destaqueAmbar ? 'SEDE' : 'CVPAF',
        rotulo: unidade.rotulo,
        obs: unidade.obs,
        pde_designado: unidade.destaqueAmbar ? false : undefined,
        funcoes: unidade.funcoes.map((f, idx) => ({
          id: `${unidade.id}::fn-${idx}`,
          cargo: f.cargo,
          fce: f.fce,
        })),
      },
    });

    if (unidade.pai) {
      edges.push(criarEdgePadrao(unidade.pai, unidade.id));
    }
  }

  return {
    nodes: aplicarLayoutDagre(nodes, edges),
    edges,
  };
}

export function construirTodosEstadosBase(proposta: PropostaBaseJson): MapaEstadosRegionais {
  const mapa = {} as MapaEstadosRegionais;
  for (const regional of proposta.regionais) {
    mapa[regional.id as RegionalId] = construirEstadoBaseRegional(regional);
  }
  return mapa;
}

export function construirTodosEstadosComSede(proposta: PropostaBaseJson): MapaEstadosEscopos {
  return {
    SEDE: construirEstadoSede(SEDE_PROPOSTA_BASE),
    ...construirTodosEstadosBase(proposta),
  };
}
