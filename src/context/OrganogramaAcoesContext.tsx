import { createContext, useContext } from 'react';
import type { NivelFce, TipoAlteracaoDiff } from '../types/organograma';

export interface OrganogramaAcoesContextValue {
  somenteLeitura: boolean;
  modoComparacao: boolean;
  modoConector: boolean;
  origemConectorId: string | null;
  statusPorNodeId: Record<string, TipoAlteracaoDiff>;
  statusFuncaoPorChave: Record<string, TipoAlteracaoDiff>;
  caixasSoltasIds: Set<string>;
  onCliqueModoConector: (nodeId: string) => void;
  onRenomearUnidade: (nodeId: string, novoRotulo: string) => void;
  onAtualizarMetadados: (
    nodeId: string,
    patch: Partial<{ pde_designado: boolean; a_criar: boolean; obs: string }>,
  ) => void;
  onDuplicarUnidade: (nodeId: string) => void;
  onApagarUnidade: (nodeId: string) => void;
  onAdicionarFuncao: (nodeId: string, cargo: string, fce: NivelFce | null) => void;
  onAtualizarFuncao: (
    nodeId: string,
    funcaoId: string,
    patch: Partial<{ cargo: string; fce: NivelFce | null }>,
  ) => void;
  onRemoverFuncao: (nodeId: string, funcaoId: string) => void;
  onMoverFuncao: (origemNodeId: string, funcaoId: string, destinoNodeId: string) => void;
  onIniciarArrastoFuncao: (ativo: boolean) => void;
}

export const OrganogramaAcoesContext = createContext<OrganogramaAcoesContextValue | null>(null);

export function useOrganogramaAcoes(): OrganogramaAcoesContextValue {
  const ctx = useContext(OrganogramaAcoesContext);
  if (!ctx) {
    throw new Error('useOrganogramaAcoes deve ser usado dentro de OrganogramaAcoesContext.Provider');
  }
  return ctx;
}
