import { describe, expect, it } from 'vitest';
import propostaBaseRaw from '../data/proposta-base.json';
import { SEDE_PROPOSTA_BASE, SEDE_PROPOSTA_GGPAF } from '../data/sede';
import {
  formatarBRL,
  REFERENCIA_GGPAF,
  REFERENCIA_SEDE_BASE,
  REFERENCIA_TOTAL_BASE,
  REFERENCIA_UDS_BASE,
  valorFceCentavos,
} from '../data/fce';
import type { PropostaBaseJson, RegionalId } from '../types/organograma';
import {
  calcularImpactoNacional,
  calcularResumoRegional,
  compararComPropostaBase,
  detectarAlertasRegional,
  validarPropostaBase,
  validarPropostaSede,
} from './calculos';
import {
  construirEstadoSede,
  construirTodosEstadosBase,
  construirTodosEstadosComSede,
} from './layout';

const propostaBase = propostaBaseRaw as PropostaBaseJson;

describe('Cálculos do Organograma PAF (Proposta da Base — dez/2026)', () => {
  it('Critério 1: todas as 5 regionais, UDs (85 fn.) e total nacional (121 fn. / R$ 312.456,76) batem centavo por centavo', () => {
    const erros = validarPropostaBase(propostaBase);
    expect(erros).toEqual([]);

    const estados = construirTodosEstadosBase(propostaBase);
    const impacto = calcularImpactoNacional(estados);

    const esperadoPorRegional: Record<RegionalId, { funcoes: number; centavos: number }> = {
      'CRPAF-CO': { funcoes: 9, centavos: 2177395 },
      'CRPAF-N': { funcoes: 15, centavos: 3715314 },
      'CRPAF-NE': { funcoes: 20, centavos: 5162857 },
      'CRPAF-S': { funcoes: 19, centavos: 4425315 },
      'CRPAF-SE': { funcoes: 22, centavos: 4964344 },
    };

    for (const [id, esperado] of Object.entries(esperadoPorRegional) as Array<
      [RegionalId, { funcoes: number; centavos: number }]
    >) {
      expect(impacto.porRegional[id].totalFuncoes).toBe(esperado.funcoes);
      expect(impacto.porRegional[id].totalCentavos).toBe(esperado.centavos);
    }

    expect(impacto.udsFuncoes).toBe(REFERENCIA_UDS_BASE.funcoes);
    expect(impacto.udsCentavos).toBe(REFERENCIA_UDS_BASE.centavos);
    expect(impacto.nacionalFuncoes).toBe(REFERENCIA_TOTAL_BASE.funcoes);
    expect(impacto.nacionalCentavos).toBe(REFERENCIA_TOTAL_BASE.centavos);
    expect(formatarBRL(impacto.nacionalCentavos)).toBe('R$\u00a0312.456,76');
    expect(impacto.deltaGgpafCentavos).toBe(95932); // +R$ 959,32 vs. GGPAF
  });

  it('Critério 2: incluir Assistente FCE 03 em CVPAF-MS e CVPAF-MT aumenta CO em R$ 2.588,86', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const co = estados['CRPAF-CO'];

    const nodesEditados = co.nodes.map((node) => {
      if (node.id === 'CVPAF-MS' || node.id === 'CVPAF-MT') {
        return {
          ...node,
          data: {
            ...node.data,
            funcoes: [
              ...node.data.funcoes,
              { id: `nova-fn-${node.id}`, cargo: 'Assistente estadual', fce: 3 as const },
            ],
          },
        };
      }
      return node;
    });

    const resumoCO = calcularResumoRegional(nodesEditados);
    expect(resumoCO.totalFuncoes).toBe(11);
    expect(resumoCO.totalCentavos).toBe(2177395 + 2 * valorFceCentavos(3));
    expect(formatarBRL(resumoCO.totalCentavos)).toBe('R$\u00a024.362,81');

    const impacto = calcularImpactoNacional({
      ...estados,
      'CRPAF-CO': { ...co, nodes: nodesEditados },
    });
    expect(impacto.nacionalFuncoes).toBe(123);
    expect(impacto.nacionalCentavos).toBe(31245676 + 2 * valorFceCentavos(3));
  });

  it('Critério 3: trocar chefe do PVPAF-Tabatinga de FCE 04 para FCE 06 aumenta CRPAF-N em exatamente R$ 909,27', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const norte = estados['CRPAF-N'];
    const baseCentavos = calcularResumoRegional(norte.nodes).totalCentavos;

    const nodesEditados = norte.nodes.map((node) => {
      if (node.id === 'PVPAF-Tabatinga') {
        return {
          ...node,
          data: {
            ...node.data,
            funcoes: node.data.funcoes.map((fn) => ({ ...fn, fce: 6 as const })),
          },
        };
      }
      return node;
    });

    const novoResumo = calcularResumoRegional(nodesEditados);
    const deltaEsperado = valorFceCentavos(6) - valorFceCentavos(4); // 90927 centavos = R$ 909,27
    expect(deltaEsperado).toBe(90927);
    expect(novoResumo.totalCentavos - baseCentavos).toBe(90927);
    expect(novoResumo.totalCentavos).toBe(3715314 + 90927);

    const diff = compararComPropostaBase(nodesEditados, norte.nodes);
    expect(diff.statusPorNodeId['PVPAF-Tabatinga']).toBe('alterada');
    expect(diff.alteracoes).toHaveLength(1);
    expect(diff.alteracoes[0].deltaCentavos).toBe(90927);
  });

  it('Critério 4 e alertas: apagar caixa reduz o valor na hora e detecta caixas soltas e funções sem FCE', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const co = estados['CRPAF-CO'];

    // Remove PVPAF-Corumbá (FCE 04 = 155373 centavos)
    const nodesSemCorumba = co.nodes.filter((n) => n.id !== 'PVPAF-Corumbá');
    const resumo = calcularResumoRegional(nodesSemCorumba);
    expect(resumo.totalFuncoes).toBe(8);
    expect(resumo.totalCentavos).toBe(2177395 - valorFceCentavos(4));

    const nodesComAlertas = [
      ...nodesSemCorumba,
      {
        id: 'caixa-nova',
        type: 'unidade' as const,
        position: { x: 0, y: 0 },
        data: {
          tipo: 'CAIXA' as const,
          rotulo: 'Núcleo Experimental',
          funcoes: [{ id: 'fn-sem-fce', cargo: 'Assistente', fce: null }],
        },
      },
    ];
    const alertas = detectarAlertasRegional(nodesComAlertas, co.edges);
    expect(alertas.caixasSoltas).toHaveLength(1);
    expect(alertas.caixasSoltas[0].nodeId).toBe('caixa-nova');
    expect(alertas.funcoesSemFce).toHaveLength(1);
    expect(alertas.funcoesSemFce[0].funcaoId).toBe('fn-sem-fce');
  });

  it('Sede: proposta GGPAF (41 fn. / R$ 137.345,71) e Sede enxuta da Base (36 fn. / R$ 108.004,51) batem centavo por centavo', () => {
    expect(validarPropostaSede(SEDE_PROPOSTA_GGPAF)).toEqual([]);
    expect(validarPropostaSede(SEDE_PROPOSTA_BASE)).toEqual([]);

    const resumoGgpaf = calcularResumoRegional(construirEstadoSede(SEDE_PROPOSTA_GGPAF).nodes);
    expect(resumoGgpaf.totalFuncoes).toBe(REFERENCIA_GGPAF.sedeFuncoes);
    expect(resumoGgpaf.totalCentavos).toBe(REFERENCIA_GGPAF.sedeCentavos);

    const estadoBaseSede = construirEstadoSede(SEDE_PROPOSTA_BASE);
    const resumoBaseSede = calcularResumoRegional(estadoBaseSede.nodes);
    expect(resumoBaseSede.totalFuncoes).toBe(REFERENCIA_SEDE_BASE.funcoes);
    expect(resumoBaseSede.totalCentavos).toBe(REFERENCIA_SEDE_BASE.centavos);

    // Verifica hierarquia nova: COVIG ligada à GGPAF com PVCIV à esquerda, e COPAF ligada à GCPAF
    expect(
      estadoBaseSede.edges.some((e) => e.source === 'SEDE-GGPAF' && e.target === 'SEDE-COVIG'),
    ).toBe(true);
    expect(
      estadoBaseSede.edges.some((e) => e.source === 'SEDE-COVIG' && e.target === 'SEDE-PVCIV'),
    ).toBe(true);
    expect(
      estadoBaseSede.edges.some((e) => e.source === 'SEDE-GCPAF' && e.target === 'SEDE-COPAF'),
    ).toBe(true);
  });

  it('Sede editável: incluir um Assessor FCE 08 na GGPAF atualiza o total da Sede e o nacional', () => {
    const estados = construirTodosEstadosComSede(propostaBase);
    const sedeEditada = {
      ...estados.SEDE,
      nodes: estados.SEDE.nodes.map((node) =>
        node.id === 'SEDE-GGPAF'
          ? {
              ...node,
              data: {
                ...node.data,
                funcoes: [
                  ...node.data.funcoes,
                  { id: 'novo-assessor', cargo: 'Assessor', fce: 8 as const },
                ],
              },
            }
          : node,
      ),
    };

    const impacto = calcularImpactoNacional({ ...estados, SEDE: sedeEditada });
    expect(impacto.sedeFuncoes).toBe(37);
    expect(impacto.sedeCentavos).toBe(REFERENCIA_SEDE_BASE.centavos + valorFceCentavos(8));
    expect(impacto.nacionalFuncoes).toBe(122);
    expect(impacto.nacionalCentavos).toBe(REFERENCIA_TOTAL_BASE.centavos + valorFceCentavos(8));
  });
});
