import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Info } from 'lucide-react';
import {
  formatarBRL,
  formatarDiferencaBRL,
  formatarFce,
  formatarPercentual,
  REFERENCIA_GGPAF,
  REFERENCIA_TOTAL_BASE,
} from '../data/fce';
import { NOTAS_REGIONAIS } from '../data/justificativas';
import type { ResumoNacional } from '../domain/calculos';
import type {
  AlertasRegional,
  EscopoId,
  ResultadoComparacao,
  ResumoRegional,
} from '../types/organograma';

interface PainelValoresProps {
  regionalId: EscopoId;
  regionalNome: string;
  resumoAtual: ResumoRegional;
  resumoBase: ResumoRegional;
  impactoNacional: ResumoNacional;
  alertas: AlertasRegional;
  modoComparacao: boolean;
  comparacao: ResultadoComparacao;
}

export function PainelValores({
  regionalId,
  regionalNome,
  resumoAtual,
  resumoBase,
  impactoNacional,
  alertas,
  modoComparacao,
  comparacao,
}: PainelValoresProps) {
  const [mostrarCriterios, setMostrarCriterios] = useState(false);

  const deltaRegionalCentavos = resumoAtual.totalCentavos - resumoBase.totalCentavos;
  const deltaRegionalFuncoes = resumoAtual.totalFuncoes - resumoBase.totalFuncoes;
  const acimaDaBase = deltaRegionalCentavos > 0;

  const nota = NOTAS_REGIONAIS[regionalId];
  const temAlertas = alertas.caixasSoltas.length > 0 || alertas.funcoesSemFce.length > 0;

  return (
    <aside className="painel-valores" aria-label="Painel de valores da regional">
      <div className="painel-cabecalho">
        <span className="painel-tag">
          {regionalId === 'SEDE' ? 'SEDE · GGPAF (Proposta da Base)' : `${regionalId} · ${regionalNome}`}
        </span>
        <div className="painel-total-principal">
          <div>
            <small>{regionalId === 'SEDE' ? 'Sede montada' : 'Regional montada'}</small>
            <strong>{formatarBRL(resumoAtual.totalCentavos)}</strong>
          </div>
          <span className="pill-funcoes">
            {resumoAtual.totalFuncoes}{' '}
            {resumoAtual.totalFuncoes === 1 ? 'função' : 'funções'}
          </span>
        </div>

        <div className={`painel-delta ${acimaDaBase ? 'delta-maior' : 'delta-ok'}`}>
          <div className="delta-linha">
            <span>Proposta da Base ({resumoBase.totalFuncoes} fn.)</span>
            <span>{formatarBRL(resumoBase.totalCentavos)}</span>
          </div>
          <div className="delta-destaque">
            <span>Diferença vs. Base</span>
            <strong>
              {formatarDiferencaBRL(deltaRegionalCentavos)} (
              {formatarPercentual(deltaRegionalCentavos, resumoBase.totalCentavos)})
            </strong>
          </div>
          {regionalId === 'SEDE' && (
            <div className="delta-sub">
              vs. Sede GGPAF ({formatarBRL(REFERENCIA_GGPAF.sedeCentavos)}):{' '}
              <strong>
                {formatarDiferencaBRL(resumoAtual.totalCentavos - REFERENCIA_GGPAF.sedeCentavos)}
              </strong>
            </div>
          )}
          {deltaRegionalFuncoes !== 0 && (
            <div className="delta-sub">
              {deltaRegionalFuncoes > 0 ? `+${deltaRegionalFuncoes}` : deltaRegionalFuncoes}{' '}
              {Math.abs(deltaRegionalFuncoes) === 1 ? 'função' : 'funções'} em relação à Base
            </div>
          )}
        </div>
      </div>

      <div className="painel-bloco impacto-nacional">
        <h4>Impacto no total nacional</h4>
        <p className="impacto-frase">
          Proposta da Base passaria de{' '}
          <strong>{formatarBRL(REFERENCIA_TOTAL_BASE.centavos)}</strong> para{' '}
          <strong className={impactoNacional.deltaBaseCentavos > 0 ? 'txt-ambar' : 'txt-verde'}>
            {formatarBRL(impactoNacional.nacionalCentavos)}
          </strong>
        </p>
        <div className="impacto-detalhes">
          <div>
            <span>5 Regionais (UDs)</span>
            <strong>
              {impactoNacional.udsFuncoes} fn. · {formatarBRL(impactoNacional.udsCentavos)}
            </strong>
          </div>
          <div>
            <span>Sede (GGPAF)</span>
            <strong>
              {impactoNacional.sedeFuncoes} fn. · {formatarBRL(impactoNacional.sedeCentavos)}
            </strong>
          </div>
          <div>
            <span>Total nacional ({impactoNacional.nacionalFuncoes} fn.)</span>
            <strong>{formatarDiferencaBRL(impactoNacional.deltaBaseCentavos)} vs. Base</strong>
          </div>
          <div className="impacto-ggpaf">
            <span>vs. GGPAF ({formatarBRL(REFERENCIA_GGPAF.totalCentavos)})</span>
            <span>{formatarDiferencaBRL(impactoNacional.deltaGgpafCentavos)}</span>
          </div>
        </div>
      </div>

      {temAlertas && (
        <div className="painel-bloco painel-alertas" role="status">
          <h4>
            <AlertTriangle size={14} /> Alertas de consistência
          </h4>
          {alertas.caixasSoltas.length > 0 && (
            <div className="alerta-grupo">
              <strong>Caixas sem conector ({alertas.caixasSoltas.length}):</strong>
              <ul>
                {alertas.caixasSoltas.map((c) => (
                  <li key={c.nodeId}>{c.rotulo}</li>
                ))}
              </ul>
            </div>
          )}
          {alertas.funcoesSemFce.length > 0 && (
            <div className="alerta-grupo">
              <strong>Funções sem FCE ({alertas.funcoesSemFce.length}):</strong>
              <ul>
                {alertas.funcoesSemFce.map((f) => (
                  <li key={f.funcaoId}>
                    {f.rotulo}: {f.cargo}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {modoComparacao && (
        <div className="painel-bloco painel-diff">
          <h4>Alterações frente à Proposta da Base ({comparacao.alteracoes.length})</h4>
          {comparacao.alteracoes.length === 0 ? (
            <p className="diff-vazio">Nenhuma alteração nesta regional em relação à Base.</p>
          ) : (
            <ul className="diff-lista">
              {comparacao.alteracoes.map((alt) => (
                <li key={alt.id} className={`diff-item diff-item-${alt.tipo}`}>
                  <span>{alt.descricao}</span>
                  {alt.deltaCentavos !== 0 && (
                    <strong>{formatarDiferencaBRL(alt.deltaCentavos)}</strong>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="painel-bloco">
        <h4>Tabela por cargo e FCE</h4>
        <div className="tabela-wrap">
          <table className="tabela-fce">
            <thead>
              <tr>
                <th>Cargo</th>
                <th>FCE</th>
                <th className="num">Qtd</th>
                <th className="num">Unit.</th>
                <th className="num">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {resumoAtual.tabela.map((linha) => (
                <tr key={`${linha.cargo}::${linha.fce ?? 'NONE'}`}>
                  <td>{linha.cargo}</td>
                  <td>{formatarFce(linha.fce)}</td>
                  <td className="num">{linha.quantidade}</td>
                  <td className="num">
                    {linha.fce == null ? '—' : formatarBRL(linha.valorUnitarioCentavos)}
                  </td>
                  <td className="num">
                    <strong>{formatarBRL(linha.subtotalCentavos)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>
                  <strong>Total</strong>
                </td>
                <td className="num">
                  <strong>{resumoAtual.totalFuncoes}</strong>
                </td>
                <td />
                <td className="num">
                  <strong>{formatarBRL(resumoAtual.totalCentavos)}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="painel-bloco criterios-bloco">
        <button
          type="button"
          className="criterios-toggle"
          onClick={() => setMostrarCriterios((v) => !v)}
          aria-expanded={mostrarCriterios}
        >
          <span>
            <Info size={13} /> Critérios da Proposta da Base ({regionalId})
          </span>
          {mostrarCriterios ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {mostrarCriterios && (
          <div className="criterios-corpo">
            <p>{nota.porQue}</p>
            {nota.possibilidade && (
              <p className="criterios-possibilidade">
                <strong>Possibilidade na apresentação:</strong> {nota.possibilidade}
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
