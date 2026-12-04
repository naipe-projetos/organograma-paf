import { HelpCircle, LogOut } from 'lucide-react';
import { NOTAS_REGIONAIS, ORDEM_REGIONAIS } from '../data/justificativas';
import type { AbaAtiva, RegionalId, SessaoUsuario } from '../types/organograma';

interface CabecalhoProps {
  sessao: SessaoUsuario;
  abaAtiva: AbaAtiva;
  alteradasPorRegional: Record<RegionalId, boolean>;
  onSelecionarAba: (aba: AbaAtiva) => void;
  onAbrirAjuda: () => void;
  onSair: () => void;
}

export function Cabecalho({
  sessao,
  abaAtiva,
  alteradasPorRegional,
  onSelecionarAba,
  onAbrirAjuda,
  onSair,
}: CabecalhoProps) {
  return (
    <header className="app-header">
      <div className="topbar">
        <div className="topbar-left">
          <span className="topbar-badge">PAF / Anvisa</span>
          <div className="topbar-titles">
            <h1>PAF em rede — Monte o organograma da sua regional</h1>
            <p>
              Ponto de partida: Proposta da Base (110 funções, R$ 312.680,79). Altere, inclua ou
              retire peças; os valores são recalculados a cada mudança.
            </p>
          </div>
        </div>

        <div className="topbar-right">
          <span className="topbar-user">
            {sessao.nome} • {sessao.municipio_informado}/{sessao.uf_informada}
          </span>
          <button
            type="button"
            className="btn-topbar"
            onClick={onAbrirAjuda}
            title="Ajuda rápida"
            aria-label="Abrir ajuda"
          >
            <HelpCircle size={15} />
            <span>?</span>
          </button>
          <button type="button" className="btn-topbar btn-sair" onClick={onSair}>
            <LogOut size={14} />
            <span>Sair</span>
          </button>
        </div>
      </div>

      <nav className="tabs-bar" aria-label="Seletor de regional">
        <div className="tabs-list" role="tablist">
          {ORDEM_REGIONAIS.map((id) => {
            const ativa = abaAtiva === id;
            const escolhidaNaEntrada = sessao.crpaf_escolhida === id;
            const modificada = alteradasPorRegional[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={ativa}
                className={`tab-btn ${ativa ? 'ativa' : ''} ${escolhidaNaEntrada ? 'sua-regional' : ''}`}
                onClick={() => onSelecionarAba(id)}
              >
                <span>{NOTAS_REGIONAIS[id].siglaCurta}</span>
                {escolhidaNaEntrada && <span className="tab-tag-sua">sua</span>}
                {modificada && (
                  <span className="tab-ponto-mod" title="Regional com alterações salvas" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === 'BRASIL'}
            className={`tab-btn tab-brasil ${abaAtiva === 'BRASIL' ? 'ativa' : ''}`}
            onClick={() => onSelecionarAba('BRASIL')}
          >
            Brasil
          </button>
        </div>
      </nav>
    </header>
  );
}
