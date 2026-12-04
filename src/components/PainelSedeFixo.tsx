import { useMemo, useState } from 'react';
import { Lock, ZoomIn, X } from 'lucide-react';
import {
  formatarBRL,
  REFERENCIA_GGPAF,
  REFERENCIA_SEDE_BASE,
  SERVIDORES_PAF,
} from '../data/fce';
import type { ResumoNacional } from '../domain/calculos';

function fmtPct(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

interface PainelSedeFixoProps {
  impactoNacional: ResumoNacional;
}

export function PainelSedeFixo({ impactoNacional }: PainelSedeFixoProps) {
  const [zoomAberto, setZoomAberto] = useState(false);
  const imgUrl = `${import.meta.env.BASE_URL}organograma-sede-ggpaf.png`;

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
            Figura fixa da proposta elaborada pela Sede para comparação direta. Mais abaixo, você
            pode modificar livremente a <strong>Proposta da Base para a Sede</strong>.
          </p>
        </div>

        <button
          type="button"
          className="tool-btn"
          onClick={() => setZoomAberto(true)}
          title="Abrir figura do organograma proposto pela GGPAF em tela cheia"
        >
          <ZoomIn size={14} />
          <span>Ampliar figura</span>
        </button>
      </div>

      <div className="sede-fixa-grid">
        <figure className="sede-figura-card">
          <button
            type="button"
            className="sede-figura-btn"
            onClick={() => setZoomAberto(true)}
            title="Clique para ampliar a figura"
          >
            <img
              src={imgUrl}
              alt="Organograma proposto pela GGPAF — Total 97 funções (R$ 311.497,44), sendo 41 funções na Sede (R$ 137.345,71) e 56 nas UDs (R$ 174.151,73)"
              className="sede-figura-img"
            />
          </button>
          <figcaption className="sede-figura-legenda">
            <span>
              Proposta da GGPAF (fixa) · 41 funções na Sede ({formatarBRL(REFERENCIA_GGPAF.sedeCentavos)})
            </span>
            <span className="sede-figura-dica">Clique na imagem para ampliar</span>
          </figcaption>
        </figure>

        <div className="sede-quadro-indicadores">
          <h3>Quadro de servidores, funções e proporção (Sede × UDs)</h3>

          <div className="sede-bloco-servidores">
            <div className="sede-metrica-linha">
              <span>Servidores na PAF (total)</span>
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

      {zoomAberto && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Organograma proposto pela GGPAF ampliado"
          onClick={() => setZoomAberto(false)}
        >
          <div className="lightbox-conteudo" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-fechar"
              onClick={() => setZoomAberto(false)}
              aria-label="Fechar visualização ampliada"
            >
              <X size={20} />
            </button>
            <img
              src={imgUrl}
              alt="Organograma proposto pela GGPAF em alta resolução"
              className="lightbox-img"
            />
          </div>
        </div>
      )}
    </section>
  );
}
