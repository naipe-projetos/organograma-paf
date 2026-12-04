import { useMemo, useState } from 'react';
import { Background, Controls, ReactFlow, ReactFlowProvider, type NodeTypes } from '@xyflow/react';
import { Lock, Maximize2, Minimize2 } from 'lucide-react';
import {
  formatarBRL,
  REFERENCIA_GGPAF,
  REFERENCIA_SEDE_BASE,
  SERVIDORES_PAF,
} from '../data/fce';
import { OrganogramaAcoesContext, type OrganogramaAcoesContextValue } from '../context/OrganogramaAcoesContext';
import { UnidadeNodeMemo } from './UnidadeNode';
import type { ResumoNacional } from '../domain/calculos';
import type { EstadoRegional } from '../types/organograma';

const NODE_TYPES_FIXO: NodeTypes = {
  unidade: UnidadeNodeMemo,
};

const ACOES_SOMENTE_LEITURA: OrganogramaAcoesContextValue = {
  somenteLeitura: true,
  modoComparacao: false,
  modoConector: false,
  origemConectorId: null,
  statusPorNodeId: {},
  statusFuncaoPorChave: {},
  caixasSoltasIds: new Set(),
  onCliqueModoConector: () => {},
  onRenomearUnidade: () => {},
  onAtualizarMetadados: () => {},
  onDuplicarUnidade: () => {},
  onApagarUnidade: () => {},
  onAdicionarFuncao: () => {},
  onAtualizarFuncao: () => {},
  onRemoverFuncao: () => {},
  onMoverFuncao: () => {},
  onIniciarArrastoFuncao: () => {},
};

function fmtPct(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

interface PainelSedeFixoProps {
  estadoGgpaf: EstadoRegional;
  impactoNacional: ResumoNacional;
}

export function PainelSedeFixo({ estadoGgpaf, impactoNacional }: PainelSedeFixoProps) {
  const [expandido, setExpandido] = useState(false);

  const indicadores = useMemo(() => {
    const pctServidoresSede = (SERVIDORES_PAF.sede / SERVIDORES_PAF.total) * 100;
    const pctServidoresUds = (SERVIDORES_PAF.uds / SERVIDORES_PAF.total) * 100;

    const ggpafPctFnSede = (REFERENCIA_GGPAF.sedeFuncoes / REFERENCIA_GGPAF.totalFuncoes) * 100;
    const ggpafPctFnUds = (REFERENCIA_GGPAF.udsFuncoes / REFERENCIA_GGPAF.totalFuncoes) * 100;
    const ggpafPctValSede = (REFERENCIA_GGPAF.sedeCentavos / REFERENCIA_GGPAF.totalCentavos) * 100;
    const ggpafServComFnSede = (REFERENCIA_GGPAF.sedeFuncoes / SERVIDORES_PAF.sede) * 100;
    const ggpafServComFnUds = (REFERENCIA_GGPAF.udsFuncoes / SERVIDORES_PAF.uds) * 100;

    const atualPctValSede =
      impactoNacional.nacionalCentavos > 0
        ? (impactoNacional.sedeCentavos / impactoNacional.nacionalCentavos) * 100
        : 0;

    return {
      pctServidoresSede,
      pctServidoresUds,
      ggpafPctFnSede,
      ggpafPctFnUds,
      ggpafPctValSede,
      ggpafServComFnSede,
      ggpafServComFnUds,
      atualPctValSede,
    };
  }, [impactoNacional]);

  return (
    <section className="sede-fixa-secao" aria-label="Proposta da Sede (GGPAF) — referência fixa">
      <div className="sede-fixa-topo">
        <div className="sede-fixa-titulo">
          <span className="selo-fixo">
            <Lock size={12} /> Referência fixa · Proposta da Sede (GGPAF)
          </span>
          <h2>Organograma proposto pela Sede (GGPAF) e proporção frente às UDs</h2>
          <p>
            Proposta elaborada pela Sede, exibida de forma fixa para comparação direta. Mais abaixo,
            você pode editar a <strong>Proposta da Base para a Sede</strong>.
          </p>
        </div>

        <button
          type="button"
          className="tool-btn"
          onClick={() => setExpandido((v) => !v)}
          title={expandido ? 'Reduzir altura do quadro fixo' : 'Ampliar altura do quadro fixo'}
        >
          {expandido ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          <span>{expandido ? 'Compactar quadro fixo' : 'Ampliar quadro fixo'}</span>
        </button>
      </div>

      <div className="sede-fixa-grid">
        <div className={`sede-fixa-canvas-wrap ${expandido ? 'expandido' : ''}`}>
          <OrganogramaAcoesContext.Provider value={ACOES_SOMENTE_LEITURA}>
            <ReactFlowProvider>
              <ReactFlow
                nodes={estadoGgpaf.nodes}
                edges={estadoGgpaf.edges}
                nodeTypes={NODE_TYPES_FIXO}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                fitView
                fitViewOptions={{ padding: 0.12 }}
                minZoom={0.2}
                maxZoom={1.5}
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#d6d3d1" gap={20} size={1} />
                <Controls showInteractive={false} />
              </ReactFlow>
            </ReactFlowProvider>
          </OrganogramaAcoesContext.Provider>
          <div className="sede-fixa-legenda">
            Borda âmbar: unidade que ganha funções na proposta da GGPAF · 41 funções na Sede (
            {formatarBRL(REFERENCIA_GGPAF.sedeCentavos)})
          </div>
        </div>

        <div className="sede-quadro-indicadores">
          <h3>Quadro de servidores, funções e proporção (Sede × UDs)</h3>

          <div className="sede-bloco-servidores">
            <div className="sede-metrica-linha">
              <span>Servidores no PAF (total)</span>
              <strong>{SERVIDORES_PAF.total} servidores</strong>
            </div>
            <div className="sede-barra-dupla">
              <div
                className="barra-sede"
                style={{ width: `${indicadores.pctServidoresSede}%` }}
                title={`Sede: ${SERVIDORES_PAF.sede} (${fmtPct(indicadores.pctServidoresSede)})`}
              />
              <div
                className="barra-uds"
                style={{ width: `${indicadores.pctServidoresUds}%` }}
                title={`UDs: ${SERVIDORES_PAF.uds} (${fmtPct(indicadores.pctServidoresUds)})`}
              />
            </div>
            <div className="sede-barra-legenda">
              <span>
                <strong>Sede:</strong> {SERVIDORES_PAF.sede} servidores (
                {fmtPct(indicadores.pctServidoresSede)})
              </span>
              <span>
                <strong>UDs:</strong> {SERVIDORES_PAF.uds} servidores (
                {fmtPct(indicadores.pctServidoresUds)})
              </span>
            </div>
          </div>

          <div className="sede-card-comp ggpaf">
            <div className="sede-card-comp-head">
              <strong>Proposta da Sede (GGPAF — fixa)</strong>
              <span>{REFERENCIA_GGPAF.sedeFuncoes} funções</span>
            </div>
            <div className="sede-card-comp-valor">{formatarBRL(REFERENCIA_GGPAF.sedeCentavos)}</div>
            <ul>
              <li>
                <span>Parte das funções (Sede × UDs):</span>
                <strong>
                  {fmtPct(indicadores.ggpafPctFnSede)} × {fmtPct(indicadores.ggpafPctFnUds)}
                </strong>
              </li>
              <li>
                <span>Funções nas UDs na GGPAF:</span>
                <strong>
                  {REFERENCIA_GGPAF.udsFuncoes} ({formatarBRL(REFERENCIA_GGPAF.udsCentavos)})
                </strong>
              </li>
              <li>
                <span>Servidores com função (Sede × UDs):</span>
                <strong className="txt-ambar">
                  {fmtPct(indicadores.ggpafServComFnSede)} × {fmtPct(indicadores.ggpafServComFnUds)}
                </strong>
              </li>
              <li>
                <span>Parte do valor na Sede:</span>
                <strong>{fmtPct(indicadores.ggpafPctValSede)} do total nacional</strong>
              </li>
            </ul>
            <p className="sede-alerta-proporcao">
              +26 funções na Sede acima da proporção de servidores (proporcional seria 15 na Sede e
              82 nas UDs).
            </p>
          </div>

          <div className="sede-card-comp base">
            <div className="sede-card-comp-head">
              <strong>Proposta da Base (montagem atual)</strong>
              <span>{impactoNacional.sedeFuncoes} funções</span>
            </div>
            <div className="sede-card-comp-valor">{formatarBRL(impactoNacional.sedeCentavos)}</div>
            <ul>
              <li>
                <span>Parte das funções (Sede × UDs):</span>
                <strong className="txt-verde">
                  {fmtPct(impactoNacional.pctFuncoesSede)} × {fmtPct(impactoNacional.pctFuncoesUds)}
                </strong>
              </li>
              <li>
                <span>Funções nas UDs (montagem atual):</span>
                <strong>
                  {impactoNacional.udsFuncoes} ({formatarBRL(impactoNacional.udsCentavos)})
                </strong>
              </li>
              <li>
                <span>Servidores com função (Sede × UDs):</span>
                <strong>
                  {fmtPct(impactoNacional.pctServidoresComFuncaoSede)} ×{' '}
                  {fmtPct(impactoNacional.pctServidoresComFuncaoUds)}
                </strong>
              </li>
              <li>
                <span>Parte do valor na Sede:</span>
                <strong>{fmtPct(indicadores.atualPctValSede)} do total nacional</strong>
              </li>
            </ul>
            <p className="sede-nota-base">
              Referência Base da Sede: {REFERENCIA_SEDE_BASE.funcoes} funções ·{' '}
              {formatarBRL(REFERENCIA_SEDE_BASE.centavos)}. Edite abaixo para simular ajustes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
