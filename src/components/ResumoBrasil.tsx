import { ArrowRight } from 'lucide-react';
import {
  formatarBRL,
  formatarDiferencaBRL,
  formatarPercentual,
  REFERENCIA_ATUAL,
  REFERENCIA_GGPAF,
  REFERENCIA_SEDE_BASE,
  REFERENCIA_TOTAL_BASE,
  REFERENCIA_UDS_BASE,
} from '../data/fce';
import { ORDEM_REGIONAIS } from '../data/justificativas';
import { PROPOSTA_BASE } from '../hooks/useOrganogramaStore';
import type { ResumoNacional } from '../domain/calculos';
import type { EscopoId } from '../types/organograma';

interface ResumoBrasilProps {
  impactoNacional: ResumoNacional;
  crpafEscolhida: EscopoId;
  onAbrirRegional: (id: EscopoId) => void;
}

export function ResumoBrasil({
  impactoNacional,
  crpafEscolhida,
  onAbrirRegional,
}: ResumoBrasilProps) {
  const regionaisPorId = Object.fromEntries(
    PROPOSTA_BASE.regionais.map((r) => [r.id, r]),
  );

  return (
    <main className="brasil-view">
      <div className="brasil-container">
        <div className="brasil-intro">
          <h2>Resumo Nacional — Consolidado das 5 Regionais + Sede</h2>
          <p>
            Visão consolidada somente leitura. Cada regional e a Sede abaixo refletem o estado atual
            salvo no seu navegador, comparados à Proposta da Base e à proposta da GGPAF.
          </p>
        </div>

        <div className="brasil-cards">
          <div className="brasil-card">
            <span className="brasil-card-label">Estrutura atual (CCT/CGE)</span>
            <strong>{formatarBRL(REFERENCIA_ATUAL.totalCentavos)}</strong>
            <small>
              {REFERENCIA_ATUAL.totalFuncoes} funções (Sede {REFERENCIA_ATUAL.sedeFuncoes} · UDs{' '}
              {REFERENCIA_ATUAL.udsFuncoes})
            </small>
          </div>

          <div className="brasil-card">
            <span className="brasil-card-label">Proposta da GGPAF</span>
            <strong>{formatarBRL(REFERENCIA_GGPAF.totalCentavos)}</strong>
            <small>
              {REFERENCIA_GGPAF.totalFuncoes} funções (Sede {REFERENCIA_GGPAF.sedeFuncoes} · UDs{' '}
              {REFERENCIA_GGPAF.udsFuncoes})
            </small>
          </div>

          <div className="brasil-card destaque-base">
            <span className="brasil-card-label">Proposta da Base</span>
            <strong>{formatarBRL(REFERENCIA_TOTAL_BASE.centavos)}</strong>
            <small>
              {REFERENCIA_TOTAL_BASE.funcoes} funções (Sede {REFERENCIA_SEDE_BASE.funcoes} · UDs{' '}
              {REFERENCIA_UDS_BASE.funcoes})
            </small>
          </div>

          <div
            className={`brasil-card destaque-montada ${
              impactoNacional.deltaBaseCentavos > 0 ? 'acima' : 'ok'
            }`}
          >
            <span className="brasil-card-label">Montagem atual (5 regionais + Sede)</span>
            <strong>{formatarBRL(impactoNacional.nacionalCentavos)}</strong>
            <small>
              {impactoNacional.nacionalFuncoes} funções ·{' '}
              {formatarDiferencaBRL(impactoNacional.deltaBaseCentavos)} (
              {formatarPercentual(
                impactoNacional.deltaBaseCentavos,
                REFERENCIA_TOTAL_BASE.centavos,
              )}
              ) vs. Base
            </small>
          </div>
        </div>

        <div className="brasil-tabela-card">
          <h3>Detalhamento por Coordenação Regional</h3>
          <div className="tabela-wrap">
            <table className="tabela-brasil">
              <thead>
                <tr>
                  <th>Bloco / Regional</th>
                  <th className="num">Base (fn.)</th>
                  <th className="num">Base (R$)</th>
                  <th className="num">Montado (fn.)</th>
                  <th className="num">Montado (R$)</th>
                  <th className="num">Diferença (R$)</th>
                  <th className="num">Diferença (%)</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {ORDEM_REGIONAIS.map((id) => {
                  const base = regionaisPorId[id];
                  const baseCentavos = Math.round(base.total_valor * 100);
                  const atual = impactoNacional.porRegional[id];
                  const delta = atual.totalCentavos - baseCentavos;
                  const deltaFn = atual.totalFuncoes - base.total_funcoes;

                  return (
                    <tr key={id} className={crpafEscolhida === id ? 'linha-sua-regional' : ''}>
                      <td>
                        <strong>{id}</strong> — {base.nome}
                        {crpafEscolhida === id && <span className="badge-sua-inline">sua</span>}
                      </td>
                      <td className="num">{base.total_funcoes}</td>
                      <td className="num">{formatarBRL(baseCentavos)}</td>
                      <td className="num">
                        <strong>{atual.totalFuncoes}</strong>
                        {deltaFn !== 0 && (
                          <span className="delta-fn-inline">
                            {' '}
                            ({deltaFn > 0 ? `+${deltaFn}` : deltaFn})
                          </span>
                        )}
                      </td>
                      <td className="num">
                        <strong>{formatarBRL(atual.totalCentavos)}</strong>
                      </td>
                      <td className={`num ${delta > 0 ? 'txt-ambar' : 'txt-verde'}`}>
                        {formatarDiferencaBRL(delta)}
                      </td>
                      <td className={`num ${delta > 0 ? 'txt-ambar' : 'txt-verde'}`}>
                        {formatarPercentual(delta, baseCentavos)}
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className="btn-abrir-reg"
                          onClick={() => onAbrirRegional(id)}
                        >
                          Abrir <ArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                <tr className="linha-subtotal">
                  <td>
                    <strong>Subtotal Unidades Descentralizadas (5 CRPAFs)</strong>
                  </td>
                  <td className="num">{REFERENCIA_UDS_BASE.funcoes}</td>
                  <td className="num">{formatarBRL(REFERENCIA_UDS_BASE.centavos)}</td>
                  <td className="num">
                    <strong>{impactoNacional.udsFuncoes}</strong>
                  </td>
                  <td className="num">
                    <strong>{formatarBRL(impactoNacional.udsCentavos)}</strong>
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.udsCentavos - REFERENCIA_UDS_BASE.centavos > 0
                        ? 'txt-ambar'
                        : 'txt-verde'
                    }`}
                  >
                    {formatarDiferencaBRL(
                      impactoNacional.udsCentavos - REFERENCIA_UDS_BASE.centavos,
                    )}
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.udsCentavos - REFERENCIA_UDS_BASE.centavos > 0
                        ? 'txt-ambar'
                        : 'txt-verde'
                    }`}
                  >
                    {formatarPercentual(
                      impactoNacional.udsCentavos - REFERENCIA_UDS_BASE.centavos,
                      REFERENCIA_UDS_BASE.centavos,
                    )}
                  </td>
                  <td />
                </tr>

                <tr className={`linha-sede ${crpafEscolhida === 'SEDE' ? 'linha-sua-regional' : ''}`}>
                  <td>
                    <strong>Sede (GGPAF)</strong>
                    {crpafEscolhida === 'SEDE' && <span className="badge-sua-inline">sua</span>}
                  </td>
                  <td className="num">{REFERENCIA_SEDE_BASE.funcoes}</td>
                  <td className="num">{formatarBRL(REFERENCIA_SEDE_BASE.centavos)}</td>
                  <td className="num">
                    <strong>{impactoNacional.sedeFuncoes}</strong>
                    {impactoNacional.sedeFuncoes - REFERENCIA_SEDE_BASE.funcoes !== 0 && (
                      <span className="delta-fn-inline">
                        {' '}
                        (
                        {impactoNacional.sedeFuncoes - REFERENCIA_SEDE_BASE.funcoes > 0
                          ? `+${impactoNacional.sedeFuncoes - REFERENCIA_SEDE_BASE.funcoes}`
                          : impactoNacional.sedeFuncoes - REFERENCIA_SEDE_BASE.funcoes}
                        )
                      </span>
                    )}
                  </td>
                  <td className="num">
                    <strong>{formatarBRL(impactoNacional.sedeCentavos)}</strong>
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.sedeCentavos - REFERENCIA_SEDE_BASE.centavos > 0
                        ? 'txt-ambar'
                        : 'txt-verde'
                    }`}
                  >
                    {formatarDiferencaBRL(
                      impactoNacional.sedeCentavos - REFERENCIA_SEDE_BASE.centavos,
                    )}
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.sedeCentavos - REFERENCIA_SEDE_BASE.centavos > 0
                        ? 'txt-ambar'
                        : 'txt-verde'
                    }`}
                  >
                    {formatarPercentual(
                      impactoNacional.sedeCentavos - REFERENCIA_SEDE_BASE.centavos,
                      REFERENCIA_SEDE_BASE.centavos,
                    )}
                  </td>
                  <td className="num">
                    <button
                      type="button"
                      className="btn-abrir-reg"
                      onClick={() => onAbrirRegional('SEDE')}
                    >
                      Abrir <ArrowRight size={13} />
                    </button>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td>
                    <strong>Total Nacional (UDs + Sede)</strong>
                  </td>
                  <td className="num">
                    <strong>{REFERENCIA_TOTAL_BASE.funcoes}</strong>
                  </td>
                  <td className="num">
                    <strong>{formatarBRL(REFERENCIA_TOTAL_BASE.centavos)}</strong>
                  </td>
                  <td className="num">
                    <strong>{impactoNacional.nacionalFuncoes}</strong>
                  </td>
                  <td className="num">
                    <strong>{formatarBRL(impactoNacional.nacionalCentavos)}</strong>
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.deltaBaseCentavos > 0 ? 'txt-ambar' : 'txt-verde'
                    }`}
                  >
                    <strong>{formatarDiferencaBRL(impactoNacional.deltaBaseCentavos)}</strong>
                  </td>
                  <td
                    className={`num ${
                      impactoNacional.deltaBaseCentavos > 0 ? 'txt-ambar' : 'txt-verde'
                    }`}
                  >
                    <strong>
                      {formatarPercentual(
                        impactoNacional.deltaBaseCentavos,
                        REFERENCIA_TOTAL_BASE.centavos,
                      )}
                    </strong>
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="brasil-nota-ggpaf">
            Referência GGPAF: {REFERENCIA_GGPAF.totalFuncoes} funções ·{' '}
            {formatarBRL(REFERENCIA_GGPAF.totalCentavos)} (UDs: {REFERENCIA_GGPAF.udsFuncoes} fn.,{' '}
            {formatarBRL(REFERENCIA_GGPAF.udsCentavos)}). Diferença da montagem atual para a GGPAF:{' '}
            <strong>
              {impactoNacional.deltaGgpafFuncoes >= 0 ? '+' : ''}
              {impactoNacional.deltaGgpafFuncoes} funções e{' '}
              {formatarDiferencaBRL(impactoNacional.deltaGgpafCentavos)}
            </strong>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
