import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import propostaBaseRaw from '../data/proposta-base.json';
import { ORDEM_ESCOPOS } from '../data/justificativas';
import { SEDE_PROPOSTA_BASE, SEDE_PROPOSTA_GGPAF } from '../data/sede';
import { validarPropostaBase, validarPropostaSede } from '../domain/calculos';
import {
  aplicarLayoutDagre,
  construirEstadoSede,
  construirTodosEstadosComSede,
  criarEdgePadrao,
} from '../domain/layout';
import type {
  EscopoId,
  EstadoRegional,
  FuncaoItem,
  MapaEstadosEscopos,
  NivelFce,
  OrganogramaEdge,
  PropostaBaseJson,
  TipoUnidade,
  UnidadeNode,
} from '../types/organograma';

const STORAGE_ESTADOS_KEY = 'organograma_paf_estados_v1';
const LIMITE_HISTORICO = 60;

export const PROPOSTA_BASE = propostaBaseRaw as PropostaBaseJson;

interface HistoricoRegional {
  passado: EstadoRegional[];
  futuro: EstadoRegional[];
}

type MapaHistorico = Record<EscopoId, HistoricoRegional>;

function clonarEstado(estado: EstadoRegional): EstadoRegional {
  return {
    nodes: estado.nodes.map((n) => ({
      ...n,
      position: { ...n.position },
      data: {
        ...n.data,
        funcoes: n.data.funcoes.map((f) => ({ ...f })),
      },
    })),
    edges: estado.edges.map((e) => ({ ...e })),
  };
}

function criarIdUnico(prefixo: string): string {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function estadoValido(obj: unknown): obj is EstadoRegional {
  if (!obj || typeof obj !== 'object') return false;
  const cand = obj as Partial<EstadoRegional>;
  if (!Array.isArray(cand.nodes) || !Array.isArray(cand.edges)) return false;
  return cand.nodes.every(
    (n) =>
      n &&
      typeof n.id === 'string' &&
      n.position &&
      typeof n.position.x === 'number' &&
      typeof n.position.y === 'number' &&
      n.data &&
      typeof n.data.rotulo === 'string' &&
      Array.isArray(n.data.funcoes),
  );
}

function carregarEstadosIniciais(estadosBase: MapaEstadosEscopos): MapaEstadosEscopos {
  const resultado = {} as MapaEstadosEscopos;
  for (const id of ORDEM_ESCOPOS) {
    resultado[id] = clonarEstado(estadosBase[id]);
  }

  try {
    const salvo = localStorage.getItem(STORAGE_ESTADOS_KEY);
    if (!salvo) return resultado;
    const parsed = JSON.parse(salvo) as Partial<Record<EscopoId, unknown>>;
    for (const id of ORDEM_ESCOPOS) {
      if (estadoValido(parsed[id])) {
        // Atualiza automaticamente a SEDE se o estado salvo ainda for o layout antigo (sem NAIPE em staff)
        if (id === 'SEDE') {
          const salvoSede = parsed[id];
          const naipeAntiga = salvoSede.nodes.find((n) => n.id === 'SEDE-NAIPE');
          if (naipeAntiga && !naipeAntiga.data.obs) {
            resultado[id] = clonarEstado(estadosBase[id]);
            continue;
          }
        }
        resultado[id] = parsed[id];
      }
    }
  } catch {
    // Se o storage estiver corrompido, mantém a Proposta da Base intacta
  }
  return resultado;
}

function criarHistoricoVazio(): MapaHistorico {
  const mapa = {} as MapaHistorico;
  for (const id of ORDEM_ESCOPOS) {
    mapa[id] = { passado: [], futuro: [] };
  }
  return mapa;
}

export function useOrganogramaStore() {
  const estadosBase = useMemo(() => construirTodosEstadosComSede(PROPOSTA_BASE), []);
  const estadoSedeGgpafFixo = useMemo(() => construirEstadoSede(SEDE_PROPOSTA_GGPAF), []);
  const errosValidacaoBase = useMemo(
    () => [
      ...validarPropostaBase(PROPOSTA_BASE),
      ...validarPropostaSede(SEDE_PROPOSTA_BASE),
      ...validarPropostaSede(SEDE_PROPOSTA_GGPAF),
    ],
    [],
  );

  useEffect(() => {
    if (errosValidacaoBase.length > 0) {
      console.error('Erro de validação na carga inicial da Proposta da Base:', errosValidacaoBase);
    }
  }, [errosValidacaoBase]);

  const [estados, setEstados] = useState<MapaEstadosEscopos>(() =>
    carregarEstadosIniciais(estadosBase),
  );
  const [historico, setHistorico] = useState<MapaHistorico>(() => criarHistoricoVazio());

  const estadosRef = useRef(estados);
  estadosRef.current = estados;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ESTADOS_KEY, JSON.stringify(estados));
    } catch {
      // Ignora erro de cota em navegação privada restrita
    }
  }, [estados]);

  const aplicarMutacao = useCallback(
    (
      escopoId: EscopoId,
      transformar: (atual: EstadoRegional) => EstadoRegional,
      registrarHistorico = true,
    ) => {
      setEstados((prev) => {
        const atual = prev[escopoId];
        const proximo = transformar(atual);
        if (proximo === atual) return prev;

        if (registrarHistorico) {
          const snapshotAnterior = clonarEstado(atual);
          setHistorico((histPrev) => {
            const h = histPrev[escopoId];
            const novoPassado = [...h.passado, snapshotAnterior].slice(-LIMITE_HISTORICO);
            return {
              ...histPrev,
              [escopoId]: { passado: novoPassado, futuro: [] },
            };
          });
        }

        return {
          ...prev,
          [escopoId]: proximo,
        };
      });
    },
    [],
  );

  const registrarSnapshotManual = useCallback((escopoId: EscopoId, snapshot: EstadoRegional) => {
    setHistorico((histPrev) => {
      const h = histPrev[escopoId];
      const novoPassado = [...h.passado, clonarEstado(snapshot)].slice(-LIMITE_HISTORICO);
      return {
        ...histPrev,
        [escopoId]: { passado: novoPassado, futuro: [] },
      };
    });
  }, []);

  const desfazer = useCallback((escopoId: EscopoId) => {
    setHistorico((histPrev) => {
      const h = histPrev[escopoId];
      if (h.passado.length === 0) return histPrev;
      const anterior = h.passado[h.passado.length - 1];
      const atualSnapshot = clonarEstado(estadosRef.current[escopoId]);

      setEstados((prev) => ({
        ...prev,
        [escopoId]: clonarEstado(anterior),
      }));

      return {
        ...histPrev,
        [escopoId]: {
          passado: h.passado.slice(0, -1),
          futuro: [atualSnapshot, ...h.futuro].slice(0, LIMITE_HISTORICO),
        },
      };
    });
  }, []);

  const refazer = useCallback((escopoId: EscopoId) => {
    setHistorico((histPrev) => {
      const h = histPrev[escopoId];
      if (h.futuro.length === 0) return histPrev;
      const proximo = h.futuro[0];
      const atualSnapshot = clonarEstado(estadosRef.current[escopoId]);

      setEstados((prev) => ({
        ...prev,
        [escopoId]: clonarEstado(proximo),
      }));

      return {
        ...histPrev,
        [escopoId]: {
          passado: [...h.passado, atualSnapshot].slice(-LIMITE_HISTORICO),
          futuro: h.futuro.slice(1),
        },
      };
    });
  }, []);

  const adicionarUnidade = useCallback(
    (
      escopoId: EscopoId,
      tipo: TipoUnidade,
      position: { x: number; y: number },
      opcoes?: { rotulo?: string; funcoes?: FuncaoItem[]; pde_designado?: boolean; a_criar?: boolean },
    ) => {
      const id = criarIdUnico(tipo.toLowerCase());
      const rotuloPadrao =
        opcoes?.rotulo ??
        (tipo === 'CVPAF'
          ? 'CVPAF-Nova'
          : tipo === 'PVPAF'
            ? 'PVPAF-Novo Posto'
            : tipo === 'CRPAF'
              ? 'CRPAF'
              : tipo === 'SEDE'
                ? 'Nova Coordenação / Posto'
                : 'Nova Unidade');

      const funcoesPadrao: FuncaoItem[] =
        opcoes?.funcoes ??
        (tipo === 'CVPAF'
          ? [{ id: criarIdUnico('fn'), cargo: 'Coordenador Estadual', fce: 9 }]
          : tipo === 'PVPAF'
            ? [{ id: criarIdUnico('fn'), cargo: 'Chefe de posto', fce: opcoes?.pde_designado === false ? 5 : 7 }]
            : tipo === 'SEDE'
              ? [{ id: criarIdUnico('fn'), cargo: 'Chefe de posto', fce: 8 }]
              : []);

      const novoNo: UnidadeNode = {
        id,
        type: 'unidade',
        position,
        data: {
          tipo,
          rotulo: rotuloPadrao,
          pde_designado: tipo === 'PVPAF' ? (opcoes?.pde_designado ?? true) : undefined,
          a_criar: tipo === 'PVPAF' ? (opcoes?.a_criar ?? true) : undefined,
          funcoes: funcoesPadrao,
        },
      };

      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: [...atual.nodes, novoNo],
      }));
      return id;
    },
    [aplicarMutacao],
  );

  const atualizarNodesSemHistorico = useCallback(
    (escopoId: EscopoId, updater: (nodes: UnidadeNode[]) => UnidadeNode[]) => {
      aplicarMutacao(
        escopoId,
        (atual) => ({
          ...atual,
          nodes: updater(atual.nodes),
        }),
        false,
      );
    },
    [aplicarMutacao],
  );

  const atualizarEdgesComHistorico = useCallback(
    (escopoId: EscopoId, updater: (edges: OrganogramaEdge[]) => OrganogramaEdge[]) => {
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        edges: updater(atual.edges),
      }));
    },
    [aplicarMutacao],
  );

  const conectarUnidades = useCallback(
    (escopoId: EscopoId, source: string, target: string) => {
      if (!source || !target || source === target) return;
      aplicarMutacao(escopoId, (atual) => {
        const jaExiste = atual.edges.some((e) => e.source === source && e.target === target);
        if (jaExiste) return atual;
        return {
          ...atual,
          edges: [...atual.edges, criarEdgePadrao(source, target)],
        };
      });
    },
    [aplicarMutacao],
  );

  const renomearUnidade = useCallback(
    (escopoId: EscopoId, nodeId: string, novoRotulo: string) => {
      const limpo = novoRotulo.trim();
      if (!limpo) return;
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: atual.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, rotulo: limpo } } : n,
        ),
      }));
    },
    [aplicarMutacao],
  );

  const atualizarMetadadosUnidade = useCallback(
    (
      escopoId: EscopoId,
      nodeId: string,
      patch: Partial<{ pde_designado: boolean; a_criar: boolean; obs: string }>,
    ) => {
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: atual.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n,
        ),
      }));
    },
    [aplicarMutacao],
  );

  const duplicarUnidade = useCallback(
    (escopoId: EscopoId, nodeId: string) => {
      aplicarMutacao(escopoId, (atual) => {
        const origem = atual.nodes.find((n) => n.id === nodeId);
        if (!origem) return atual;
        const copiaId = criarIdUnico(origem.data.tipo.toLowerCase());
        const copia: UnidadeNode = {
          ...origem,
          id: copiaId,
          selected: false,
          position: {
            x: origem.position.x + 36,
            y: origem.position.y + 36,
          },
          data: {
            ...origem.data,
            baseId: undefined,
            rotulo: `${origem.data.rotulo} (cópia)`,
            funcoes: origem.data.funcoes.map((f) => ({
              ...f,
              id: criarIdUnico('fn'),
            })),
          },
        };
        return {
          ...atual,
          nodes: [...atual.nodes, copia],
        };
      });
    },
    [aplicarMutacao],
  );

  const apagarUnidades = useCallback(
    (escopoId: EscopoId, nodeIds: string[]) => {
      if (nodeIds.length === 0) return;
      const removerSet = new Set(nodeIds);
      aplicarMutacao(escopoId, (atual) => ({
        nodes: atual.nodes.filter((n) => !removerSet.has(n.id)),
        edges: atual.edges.filter((e) => !removerSet.has(e.source) && !removerSet.has(e.target)),
      }));
    },
    [aplicarMutacao],
  );

  const apagarArestas = useCallback(
    (escopoId: EscopoId, edgeIds: string[]) => {
      if (edgeIds.length === 0) return;
      const removerSet = new Set(edgeIds);
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        edges: atual.edges.filter((e) => !removerSet.has(e.id)),
      }));
    },
    [aplicarMutacao],
  );

  const adicionarFuncao = useCallback(
    (escopoId: EscopoId, nodeId: string, cargo: string, fce: NivelFce | null) => {
      const novaFn: FuncaoItem = {
        id: criarIdUnico('fn'),
        cargo: cargo.trim() || 'Assistente',
        fce,
      };
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: atual.nodes.map((n) =>
          n.id === nodeId
            ? { ...n, data: { ...n.data, funcoes: [...n.data.funcoes, novaFn] } }
            : n,
        ),
      }));
    },
    [aplicarMutacao],
  );

  const atualizarFuncao = useCallback(
    (
      escopoId: EscopoId,
      nodeId: string,
      funcaoId: string,
      patch: Partial<{ cargo: string; fce: NivelFce | null }>,
    ) => {
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: atual.nodes.map((n) => {
          if (n.id !== nodeId) return n;
          return {
            ...n,
            data: {
              ...n.data,
              funcoes: n.data.funcoes.map((f) => (f.id === funcaoId ? { ...f, ...patch } : f)),
            },
          };
        }),
      }));
    },
    [aplicarMutacao],
  );

  const removerFuncao = useCallback(
    (escopoId: EscopoId, nodeId: string, funcaoId: string) => {
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: atual.nodes.map((n) => {
          if (n.id !== nodeId) return n;
          return {
            ...n,
            data: {
              ...n.data,
              funcoes: n.data.funcoes.filter((f) => f.id !== funcaoId),
            },
          };
        }),
      }));
    },
    [aplicarMutacao],
  );

  const moverFuncaoEntreUnidades = useCallback(
    (escopoId: EscopoId, origemNodeId: string, funcaoId: string, destinoNodeId: string) => {
      if (origemNodeId === destinoNodeId) return;
      aplicarMutacao(escopoId, (atual) => {
        const origem = atual.nodes.find((n) => n.id === origemNodeId);
        const fn = origem?.data.funcoes.find((f) => f.id === funcaoId);
        if (!fn) return atual;
        return {
          ...atual,
          nodes: atual.nodes.map((n) => {
            if (n.id === origemNodeId) {
              return {
                ...n,
                data: {
                  ...n.data,
                  funcoes: n.data.funcoes.filter((f) => f.id !== funcaoId),
                },
              };
            }
            if (n.id === destinoNodeId) {
              return {
                ...n,
                data: {
                  ...n.data,
                  funcoes: [...n.data.funcoes, { ...fn, id: criarIdUnico('fn') }],
                },
              };
            }
            return n;
          }),
        };
      });
    },
    [aplicarMutacao],
  );

  const reorganizarLayout = useCallback(
    (escopoId: EscopoId) => {
      aplicarMutacao(escopoId, (atual) => ({
        ...atual,
        nodes: aplicarLayoutDagre(atual.nodes, atual.edges),
      }));
    },
    [aplicarMutacao],
  );

  const restaurarBase = useCallback(
    (escopoId: EscopoId) => {
      aplicarMutacao(escopoId, () => clonarEstado(estadosBase[escopoId]));
    },
    [aplicarMutacao, estadosBase],
  );

  const importarEstadoRegional = useCallback(
    (escopoId: EscopoId, jsonTexto: string): { ok: boolean; erro?: string } => {
      try {
        const parsed = JSON.parse(jsonTexto) as {
          estado?: unknown;
          nodes?: unknown;
          edges?: unknown;
        };
        const candidato = parsed.estado ?? parsed;
        if (!estadoValido(candidato)) {
          return {
            ok: false,
            erro: 'Arquivo JSON inválido: não contém unidades e conectores no formato esperado.',
          };
        }
        aplicarMutacao(escopoId, () => clonarEstado(candidato));
        return { ok: true };
      } catch {
        return { ok: false, erro: 'Não foi possível ler o JSON selecionado.' };
      }
    },
    [aplicarMutacao],
  );

  return {
    estados,
    estadosBase,
    estadoSedeGgpafFixo,
    errosValidacaoBase,
    historico,
    desfazer,
    refazer,
    registrarSnapshotManual,
    adicionarUnidade,
    atualizarNodesSemHistorico,
    atualizarEdgesComHistorico,
    conectarUnidades,
    renomearUnidade,
    atualizarMetadadosUnidade,
    duplicarUnidade,
    apagarUnidades,
    apagarArestas,
    adicionarFuncao,
    atualizarFuncao,
    removerFuncao,
    moverFuncaoEntreUnidades,
    reorganizarLayout,
    restaurarBase,
    importarEstadoRegional,
  };
}
