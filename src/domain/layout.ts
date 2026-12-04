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

  const topo = propostaSede.unidades.find((u) => !u.pai);
  const staffs = propostaSede.unidades.filter((u) => u.staff);
  const nivel1 = propostaSede.unidades.filter((u) => u.pai === topo?.id && !u.staff);
  const filhosPorPai = new Map<string, typeof propostaSede.unidades>();

  for (const u of propostaSede.unidades) {
    if (!u.pai || u.pai === topo?.id) continue;
    const lista = filhosPorPai.get(u.pai) ?? [];
    lista.push(u);
    filhosPorPai.set(u.pai, lista);
  }

  const colGap = 34;
  const colStep = LARGURA_NO + colGap;
  const totalLargura = Math.max(1, nivel1.length) * LARGURA_NO + Math.max(0, nivel1.length - 1) * colGap;
  const centroX = Math.round(totalLargura / 2);

  const criarNo = (
    u: PropostaSedeJson['unidades'][number],
    x: number,
    y: number,
  ): UnidadeNode => ({
    id: u.id,
    type: 'unidade',
    position: { x, y },
    data: {
      baseId: u.id,
      tipo: !u.pai ? 'CRPAF' : u.destaqueAmbar ? 'SEDE' : 'CVPAF',
      rotulo: u.rotulo,
      obs: u.obs,
      pde_designado: u.destaqueAmbar ? false : undefined,
      ehGerencia: u.gerencia,
      funcoes: u.funcoes.map((f, idx) => ({
        id: `${u.id}::fn-${idx}`,
        cargo: f.cargo,
        fce: f.fce,
      })),
    },
  });

  // 1. Topo (GGPAF) centralizado
  let yCursor = 24;
  if (topo) {
    const noTopo = criarNo(topo, Math.round(centroX - LARGURA_NO / 2), yCursor);
    nodes.push(noTopo);
    yCursor += estimarAlturaNo(noTopo) + 28;
  }

  // 2. Unidades de staff/assessoria (ex.: NAIPE) à direita do tronco central, acima da linha das coordenações/gerências
  if (staffs.length > 0 && topo) {
    const staffX = centroX + 44;
    for (const st of staffs) {
      const noStaff = criarNo(st, staffX, yCursor);
      nodes.push(noStaff);
      edges.push({
        ...criarEdgePadrao(topo.id, st.id),
        targetHandle: 'left',
      });
      yCursor += estimarAlturaNo(noStaff) + 34;
    }
  } else {
    yCursor += 36;
  }

  // 3. Linha principal (COVIG, CMPAF, COPIS, GCPAF, GFPAF) + postos empilhados em coluna abaixo de cada uma
  const yNivel1 = yCursor;
  nivel1.forEach((u, idx) => {
    const x = idx * colStep;
    const noN1 = criarNo(u, x, yNivel1);
    nodes.push(noN1);
    if (topo) {
      edges.push(criarEdgePadrao(topo.id, u.id));
    }

    const filhos = filhosPorPai.get(u.id) ?? [];
    let yFilho = yNivel1 + estimarAlturaNo(noN1) + 28;
    for (const filho of filhos) {
      const noFilho = criarNo(filho, x + 16, yFilho);
      nodes.push(noFilho);
      edges.push({
        ...criarEdgePadrao(u.id, filho.id),
        targetHandle: 'left',
      });
      yFilho += estimarAlturaNo(noFilho) + 16;
    }
  });

  return { nodes, edges };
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
