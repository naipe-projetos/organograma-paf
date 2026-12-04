import {
  formatarBRL,
  formatarFce,
  REFERENCIA_GGPAF,
  REFERENCIA_SEDE_BASE,
  REFERENCIA_TOTAL_BASE,
  REFERENCIA_UDS_BASE,
  SERVIDORES_PAF,
  valorFceCentavos,
} from '../data/fce';
import type {
  AlertasRegional,
  AlteracaoDiff,
  LinhaTabelaCargoFce,
  MapaEstadosEscopos,
  MapaEstadosRegionais,
  NivelFce,
  PropostaBaseJson,
  RegionalId,
  ResultadoComparacao,
  ResumoRegional,
  TipoAlteracaoDiff,
  UnidadeNode,
  OrganogramaEdge,
} from '../types/organograma';
import { ORDEM_REGIONAIS } from '../data/justificativas';
import type { PropostaSedeJson } from '../data/sede';
import { construirEstadoBaseRegional, construirEstadoSede } from './layout';

export function calcularResumoRegional(nodes: UnidadeNode[]): ResumoRegional {
  let totalFuncoes = 0;
  let totalCentavos = 0;
  let funcoesSemFce = 0;

  const mapaTabela = new Map<
    string,
    { cargo: string; fce: NivelFce | null; quantidade: number; valorUnitarioCentavos: number }
  >();

  for (const node of nodes) {
    if (node.data.removidaNaComparacao) continue;

    for (const fn of node.data.funcoes) {
      totalFuncoes += 1;
      const valorUnit = valorFceCentavos(fn.fce);
      totalCentavos += valorUnit;
      if (fn.fce == null) {
        funcoesSemFce += 1;
      }

      const cargoLimpo = fn.cargo.trim() || 'Função sem nome';
      const chave = `${cargoLimpo}::${fn.fce ?? 'NONE'}`;
      const existente = mapaTabela.get(chave);
      if (existente) {
        existente.quantidade += 1;
      } else {
        mapaTabela.set(chave, {
          cargo: cargoLimpo,
          fce: fn.fce,
          quantidade: 1,
          valorUnitarioCentavos: valorUnit,
        });
      }
    }
  }

  const tabela: LinhaTabelaCargoFce[] = Array.from(mapaTabela.values())
    .map((item) => ({
      ...item,
      subtotalCentavos: item.quantidade * item.valorUnitarioCentavos,
    }))
    .sort((a, b) => {
      const fceA = a.fce ?? -1;
      const fceB = b.fce ?? -1;
      if (fceB !== fceA) return fceB - fceA;
      return a.cargo.localeCompare(b.cargo, 'pt-BR');
    });

  return {
    totalFuncoes,
    totalCentavos,
    funcoesSemFce,
    tabela,
  };
}

export function validarPropostaBase(proposta: PropostaBaseJson): string[] {
  const erros: string[] = [];
  let somaFuncoesUds = 0;
  let somaCentavosUds = 0;

  for (const regional of proposta.regionais) {
    const estado = construirEstadoBaseRegional(regional);
    const resumo = calcularResumoRegional(estado.nodes);
    const esperadoCentavos = Math.round(regional.total_valor * 100);

    somaFuncoesUds += resumo.totalFuncoes;
    somaCentavosUds += resumo.totalCentavos;

    if (resumo.totalFuncoes !== regional.total_funcoes) {
      erros.push(
        `${regional.id}: total de funções calculado (${resumo.totalFuncoes}) difere do esperado (${regional.total_funcoes}).`,
      );
    }
    if (resumo.totalCentavos !== esperadoCentavos) {
      erros.push(
        `${regional.id}: valor calculado (${formatarBRL(resumo.totalCentavos)}) difere do esperado (${formatarBRL(esperadoCentavos)}).`,
      );
    }
  }

  if (somaFuncoesUds !== REFERENCIA_UDS_BASE.funcoes) {
    erros.push(
      `Total das UDs: funções (${somaFuncoesUds}) difere da referência (${REFERENCIA_UDS_BASE.funcoes}).`,
    );
  }
  if (somaCentavosUds !== REFERENCIA_UDS_BASE.centavos) {
    erros.push(
      `Total das UDs: valor (${formatarBRL(somaCentavosUds)}) difere da referência (${formatarBRL(REFERENCIA_UDS_BASE.centavos)}).`,
    );
  }
  const totalNacionalCentavos = somaCentavosUds + REFERENCIA_SEDE_BASE.centavos;
  if (totalNacionalCentavos !== REFERENCIA_TOTAL_BASE.centavos) {
    erros.push(
      `Total nacional: valor (${formatarBRL(totalNacionalCentavos)}) difere da referência (${formatarBRL(REFERENCIA_TOTAL_BASE.centavos)}).`,
    );
  }

  return erros;
}

export function validarPropostaSede(propostaSede: PropostaSedeJson): string[] {
  const erros: string[] = [];
  const estado = construirEstadoSede(propostaSede);
  const resumo = calcularResumoRegional(estado.nodes);
  const esperadoCentavos = Math.round(propostaSede.total_valor * 100);

  if (resumo.totalFuncoes !== propostaSede.total_funcoes) {
    erros.push(
      `${propostaSede.id}: total de funções calculado (${resumo.totalFuncoes}) difere do esperado (${propostaSede.total_funcoes}).`,
    );
  }
  if (resumo.totalCentavos !== esperadoCentavos) {
    erros.push(
      `${propostaSede.id}: valor calculado (${formatarBRL(resumo.totalCentavos)}) difere do esperado (${formatarBRL(esperadoCentavos)}).`,
    );
  }
  return erros;
}

export function detectarAlertasRegional(
  nodes: UnidadeNode[],
  edges: OrganogramaEdge[],
): AlertasRegional {
  const ativos = nodes.filter((n) => !n.data.removidaNaComparacao);
  const conectados = new Set<string>();
  const idsAtivos = new Set(ativos.map((n) => n.id));

  for (const edge of edges) {
    if (idsAtivos.has(edge.source) && idsAtivos.has(edge.target)) {
      conectados.add(edge.source);
      conectados.add(edge.target);
    }
  }

  const caixasSoltas =
    ativos.length > 1
      ? ativos
          .filter((n) => !conectados.has(n.id))
          .map((n) => ({ nodeId: n.id, rotulo: n.data.rotulo }))
      : [];

  const funcoesSemFce: AlertasRegional['funcoesSemFce'] = [];
  for (const node of ativos) {
    for (const fn of node.data.funcoes) {
      if (fn.fce == null) {
        funcoesSemFce.push({
          nodeId: node.id,
          rotulo: node.data.rotulo,
          funcaoId: fn.id,
          cargo: fn.cargo || 'Função sem nome',
        });
      }
    }
  }

  return { caixasSoltas, funcoesSemFce };
}

export interface ResumoNacional {
  porRegional: Record<RegionalId, ResumoRegional>;
  sedeFuncoes: number;
  sedeCentavos: number;
  udsFuncoes: number;
  udsCentavos: number;
  nacionalFuncoes: number;
  nacionalCentavos: number;
  deltaBaseCentavos: number;
  deltaBaseFuncoes: number;
  deltaGgpafCentavos: number;
  deltaGgpafFuncoes: number;
  pctFuncoesSede: number;
  pctFuncoesUds: number;
  pctServidoresComFuncaoSede: number;
  pctServidoresComFuncaoUds: number;
}

export function calcularImpactoNacional(
  estados: MapaEstadosRegionais | MapaEstadosEscopos,
): ResumoNacional {
  const porRegional = {} as Record<RegionalId, ResumoRegional>;
  let udsFuncoes = 0;
  let udsCentavos = 0;

  for (const id of ORDEM_REGIONAIS) {
    const resumo = calcularResumoRegional(estados[id].nodes);
    porRegional[id] = resumo;
    udsFuncoes += resumo.totalFuncoes;
    udsCentavos += resumo.totalCentavos;
  }

  let sedeFuncoes = REFERENCIA_SEDE_BASE.funcoes;
  let sedeCentavos = REFERENCIA_SEDE_BASE.centavos;
  if ('SEDE' in estados && estados.SEDE) {
    const resumoSede = calcularResumoRegional(estados.SEDE.nodes);
    sedeFuncoes = resumoSede.totalFuncoes;
    sedeCentavos = resumoSede.totalCentavos;
  }

  const nacionalFuncoes = udsFuncoes + sedeFuncoes;
  const nacionalCentavos = udsCentavos + sedeCentavos;

  return {
    porRegional,
    sedeFuncoes,
    sedeCentavos,
    udsFuncoes,
    udsCentavos,
    nacionalFuncoes,
    nacionalCentavos,
    deltaBaseCentavos: nacionalCentavos - REFERENCIA_TOTAL_BASE.centavos,
    deltaBaseFuncoes: nacionalFuncoes - REFERENCIA_TOTAL_BASE.funcoes,
    deltaGgpafCentavos: nacionalCentavos - REFERENCIA_GGPAF.totalCentavos,
    deltaGgpafFuncoes: nacionalFuncoes - REFERENCIA_GGPAF.totalFuncoes,
    pctFuncoesSede: nacionalFuncoes > 0 ? (sedeFuncoes / nacionalFuncoes) * 100 : 0,
    pctFuncoesUds: nacionalFuncoes > 0 ? (udsFuncoes / nacionalFuncoes) * 100 : 0,
    pctServidoresComFuncaoSede: (sedeFuncoes / SERVIDORES_PAF.sede) * 100,
    pctServidoresComFuncaoUds: (udsFuncoes / SERVIDORES_PAF.uds) * 100,
  };
}

export function compararComPropostaBase(
  nodesAtuais: UnidadeNode[],
  nodesBase: UnidadeNode[],
): ResultadoComparacao {
  const ativos = nodesAtuais.filter((n) => !n.data.removidaNaComparacao);
  const statusPorNodeId: Record<string, TipoAlteracaoDiff> = {};
  const statusFuncaoPorChave: Record<string, TipoAlteracaoDiff> = {};
  const alteracoes: AlteracaoDiff[] = [];

  const mapaBase = new Map<string, UnidadeNode>();
  for (const node of nodesBase) {
    mapaBase.set(node.data.baseId ?? node.id, node);
  }

  const encontradosBase = new Set<string>();

  for (const atual of ativos) {
    const chaveBase = atual.data.baseId;
    const base = chaveBase ? mapaBase.get(chaveBase) : undefined;

    if (!base) {
      statusPorNodeId[atual.id] = 'incluida';
      const soma = atual.data.funcoes.reduce((acc, f) => acc + valorFceCentavos(f.fce), 0);
      for (const fn of atual.data.funcoes) {
        statusFuncaoPorChave[`${atual.id}::${fn.id}`] = 'incluida';
      }
      alteracoes.push({
        id: `add-node::${atual.id}`,
        tipo: 'incluida',
        descricao: `Unidade incluída: ${atual.data.rotulo} (${atual.data.funcoes.length} ${atual.data.funcoes.length === 1 ? 'função' : 'funções'})`,
        deltaCentavos: soma,
        nodeId: atual.id,
      });
      continue;
    }

    encontradosBase.add(base.data.baseId ?? base.id);

    let mudouFce = false;
    let incluiuFn = false;
    let removeuFn = false;
    const mudouRotulo = atual.data.rotulo.trim() !== base.data.rotulo.trim();

    if (mudouRotulo) {
      alteracoes.push({
        id: `rename::${atual.id}`,
        tipo: 'alterada',
        descricao: `Unidade renomeada: "${base.data.rotulo}" → "${atual.data.rotulo}"`,
        deltaCentavos: 0,
        nodeId: atual.id,
      });
    }

    const baseFnPorId = new Map(base.data.funcoes.map((f) => [f.id, f]));
    const atualFnPorId = new Map(atual.data.funcoes.map((f) => [f.id, f]));

    for (const fnAtual of atual.data.funcoes) {
      const fnBase = baseFnPorId.get(fnAtual.id);
      if (!fnBase) {
        incluiuFn = true;
        statusFuncaoPorChave[`${atual.id}::${fnAtual.id}`] = 'incluida';
        alteracoes.push({
          id: `add-fn::${atual.id}::${fnAtual.id}`,
          tipo: 'incluida',
          descricao: `${atual.data.rotulo}: incluído ${fnAtual.cargo} (${formatarFce(fnAtual.fce)})`,
          deltaCentavos: valorFceCentavos(fnAtual.fce),
          nodeId: atual.id,
        });
      } else if (fnBase.fce !== fnAtual.fce) {
        mudouFce = true;
        statusFuncaoPorChave[`${atual.id}::${fnAtual.id}`] = 'alterada';
        const delta = valorFceCentavos(fnAtual.fce) - valorFceCentavos(fnBase.fce);
        alteracoes.push({
          id: `chg-fce::${atual.id}::${fnAtual.id}`,
          tipo: 'alterada',
          descricao: `${atual.data.rotulo}: ${fnAtual.cargo} mudou de ${formatarFce(fnBase.fce)} para ${formatarFce(fnAtual.fce)}`,
          deltaCentavos: delta,
          nodeId: atual.id,
        });
      }
    }

    for (const fnBase of base.data.funcoes) {
      if (!atualFnPorId.has(fnBase.id)) {
        removeuFn = true;
        alteracoes.push({
          id: `del-fn::${atual.id}::${fnBase.id}`,
          tipo: 'removida',
          descricao: `${atual.data.rotulo}: removido ${fnBase.cargo} (${formatarFce(fnBase.fce)})`,
          deltaCentavos: -valorFceCentavos(fnBase.fce),
          nodeId: atual.id,
        });
      }
    }

    if (mudouFce || mudouRotulo || (incluiuFn && removeuFn)) {
      statusPorNodeId[atual.id] = 'alterada';
    } else if (incluiuFn) {
      statusPorNodeId[atual.id] = 'incluida';
    } else if (removeuFn) {
      statusPorNodeId[atual.id] = 'removida';
    }
  }

  const nodesRemovidos: UnidadeNode[] = [];
  for (const base of nodesBase) {
    const chave = base.data.baseId ?? base.id;
    if (!encontradosBase.has(chave)) {
      const soma = base.data.funcoes.reduce((acc, f) => acc + valorFceCentavos(f.fce), 0);
      const idFantasma = `removida::${base.id}`;
      statusPorNodeId[idFantasma] = 'removida';
      nodesRemovidos.push({
        ...base,
        id: idFantasma,
        draggable: false,
        selectable: false,
        data: {
          ...base.data,
          removidaNaComparacao: true,
        },
      });
      alteracoes.push({
        id: `del-node::${base.id}`,
        tipo: 'removida',
        descricao: `Unidade removida: ${base.data.rotulo} (${base.data.funcoes.length} ${base.data.funcoes.length === 1 ? 'função' : 'funções'})`,
        deltaCentavos: -soma,
        nodeId: idFantasma,
      });
    }
  }

  return {
    statusPorNodeId,
    statusFuncaoPorChave,
    nodesRemovidos,
    alteracoes,
  };
}
