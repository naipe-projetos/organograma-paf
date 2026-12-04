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

describe('Cálculos do Organograma PAF (Proposta da Base)', () => {
  it('Critério 1: todas as 5 regionais, UDs e total nacional batem centavo por centavo na carga inicial', () => {
    const erros = validarPropostaBase(propostaBase);
    expect(erros).toEqual([]);

    const estados = construirTodosEstadosBase(propostaBase);
    const impacto = calcularImpactoNacional(estados);

    const esperadoPorRegional: Record<RegionalId, { funcoes: number; centavos: number }> = {
      'CRPAF-CO': { funcoes: 9, centavos: 2403005 },
      'CRPAF-N': { funcoes: 13, centavos: 3603472 },
      'CRPAF-NE': { funcoes: 20, centavos: 5330019 },
      'CRPAF-S': { funcoes: 18, centavos: 4856684 },
      'CRPAF-SE': { funcoes: 22, centavos: 5162457 },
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
  });

  it('Critério 2: incluir Assistente FCE 03 em uma CVPAF da CRPAF-CO leva CO a R$ 25.324,48 e total nacional a R$ 313.975,22', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const co = estados['CRPAF-CO'];

    const nodesEditados = co.nodes.map((node) => {
      if (node.id === 'CVPAF-MT') {
        return {
          ...node,
          data: {
            ...node.data,
            funcoes: [
              ...node.data.funcoes,
              { id: 'nova-fn-mt', cargo: 'Assistente estadual', fce: 3 as const },
            ],
          },
        };
      }
      return node;
    });

    const resumoCO = calcularResumoRegional(nodesEditados);
    expect(resumoCO.totalFuncoes).toBe(10);
    expect(resumoCO.totalCentavos).toBe(2532448);
    expect(formatarBRL(resumoCO.totalCentavos)).toBe('R$\u00a025.324,48');

    const impacto = calcularImpactoNacional({
      ...estados,
      'CRPAF-CO': { ...co, nodes: nodesEditados },
    });
    expect(impacto.nacionalFuncoes).toBe(111);
    expect(impacto.nacionalCentavos).toBe(31397522);
    expect(formatarBRL(impacto.nacionalCentavos)).toBe('R$\u00a0313.975,22');
  });

  it('Critério 3: trocar chefe do PVPAF-Tabatinga de FCE 05 para FCE 07 aumenta CRPAF-N em exatamente R$ 809,55', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const norte = estados['CRPAF-N'];
    const baseCentavos = calcularResumoRegional(norte.nodes).totalCentavos;

    const nodesEditados = norte.nodes.map((node) => {
      if (node.id === 'PVPAF-Tabatinga') {
        return {
          ...node,
          data: {
            ...node.data,
            funcoes: node.data.funcoes.map((fn) => ({ ...fn, fce: 7 as const })),
          },
        };
      }
      return node;
    });

    const novoResumo = calcularResumoRegional(nodesEditados);
    expect(novoResumo.totalCentavos - baseCentavos).toBe(80955);
    expect(novoResumo.totalCentavos).toBe(3603472 + 80955);

    const diff = compararComPropostaBase(nodesEditados, norte.nodes);
    expect(diff.statusPorNodeId['PVPAF-Tabatinga']).toBe('alterada');
    expect(diff.alteracoes).toHaveLength(1);
    expect(diff.alteracoes[0].deltaCentavos).toBe(80955);
  });

  it('Critério 4 e alertas: apagar caixa reduz o valor na hora e detecta caixas soltas e funções sem FCE', () => {
    const estados = construirTodosEstadosBase(propostaBase);
    const co = estados['CRPAF-CO'];

    // Remove PVPAF-Corumbá (FCE 05 = 209909 centavos)
    const nodesSemCorumba = co.nodes.filter((n) => n.id !== 'PVPAF-Corumbá');
    const resumo = calcularResumoRegional(nodesSemCorumba);
    expect(resumo.totalFuncoes).toBe(8);
    expect(resumo.totalCentavos).toBe(2403005 - valorFceCentavos(5));

    // Adiciona caixa solta com função sem FCE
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

  it('Sede: organograma fixo da GGPAF (41 fn. / R$ 137.345,71) e Proposta da Base (28 fn. / R$ 99.124,42) batem centavo por centavo', () => {
    expect(validarPropostaSede(SEDE_PROPOSTA_GGPAF)).toEqual([]);
    expect(validarPropostaSede(SEDE_PROPOSTA_BASE)).toEqual([]);

    const resumoGgpaf = calcularResumoRegional(construirEstadoSede(SEDE_PROPOSTA_GGPAF).nodes);
    expect(resumoGgpaf.totalFuncoes).toBe(REFERENCIA_GGPAF.sedeFuncoes);
    expect(resumoGgpaf.totalCentavos).toBe(REFERENCIA_GGPAF.sedeCentavos);

    const resumoBaseSede = calcularResumoRegional(construirEstadoSede(SEDE_PROPOSTA_BASE).nodes);
    expect(resumoBaseSede.totalFuncoes).toBe(REFERENCIA_SEDE_BASE.funcoes);
    expect(resumoBaseSede.totalCentavos).toBe(REFERENCIA_SEDE_BASE.centavos);
  });

  it('Sede editável: incluir um Assessor FCE 08 na GGPAF atualiza o total da Sede, o nacional e a proporção Sede × UDs', () => {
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
    expect(impacto.sedeFuncoes).toBe(29);
    expect(impacto.sedeCentavos).toBe(REFERENCIA_SEDE_BASE.centavos + valorFceCentavos(8));
    expect(impacto.nacionalFuncoes).toBe(111);
    expect(impacto.nacionalCentavos).toBe(REFERENCIA_TOTAL_BASE.centavos + valorFceCentavos(8));
  });
});
