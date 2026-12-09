import { useState, type DragEvent, type RefObject } from 'react';
import {
  Box,
  Building2,
  GitBranch,
  Landmark,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  formatarBRL,
  NIVEIS_FCE_ORDENADOS,
  NIVEIS_FCE_SEDE_ORDENADOS,
  valorFceCentavos,
} from '../data/fce';
import { MIME_PECA_ORGANOGRAMA, type PayloadArrasto } from './UnidadeNode';
import type { NivelFce } from '../types/organograma';

interface MenuPecasProps {
  menuRef: RefObject<HTMLElement | null>;
  ehSede?: boolean;
  modoConector: boolean;
  onToggleModoConector: () => void;
  arrastandoDoCanvas: boolean;
  noSobreLixeira: boolean;
  onDescartarFuncao: (origemNodeId: string, funcaoId: string) => void;
  onFinalizarArrastoFuncao: () => void;
}

export function MenuPecas({
  menuRef,
  ehSede = false,
  modoConector,
  onToggleModoConector,
  arrastandoDoCanvas,
  noSobreLixeira,
  onDescartarFuncao,
  onFinalizarArrastoFuncao,
}: MenuPecasProps) {
  const [cargoLivre, setCargoLivre] = useState('Assessor técnico');
  const [fceCargoLivre, setFceCargoLivre] = useState<NivelFce | ''>(4);
  const [funcaoSobreLixeira, setFuncaoSobreLixeira] = useState(false);
  const niveisFce = ehSede ? NIVEIS_FCE_SEDE_ORDENADOS : NIVEIS_FCE_ORDENADOS;

  function iniciarDrag(e: DragEvent, payload: PayloadArrasto) {
    e.dataTransfer.setData(MIME_PECA_ORGANOGRAMA, JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copy';
  }

  function handleDragOverMenu(e: DragEvent) {
    if (!e.dataTransfer.types.includes(MIME_PECA_ORGANOGRAMA)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setFuncaoSobreLixeira(true);
  }

  function handleDropMenu(e: DragEvent) {
    setFuncaoSobreLixeira(false);
    const raw = e.dataTransfer.getData(MIME_PECA_ORGANOGRAMA);
    if (!raw) return;
    try {
      const payload = JSON.parse(raw) as PayloadArrasto;
      if (payload.kind === 'funcao-existente') {
        e.preventDefault();
        onDescartarFuncao(payload.origemNodeId, payload.funcaoId);
        onFinalizarArrastoFuncao();
      }
    } catch {
      // ignora payload externo
    }
  }

  const lixeiraAtiva = arrastandoDoCanvas || funcaoSobreLixeira || noSobreLixeira;

  return (
    <aside
      ref={menuRef}
      className={`menu-pecas ${lixeiraAtiva ? 'lixeira-ativa' : ''} ${
        noSobreLixeira || funcaoSobreLixeira ? 'lixeira-pronta' : ''
      }`}
      onDragOver={handleDragOverMenu}
      onDragLeave={() => setFuncaoSobreLixeira(false)}
      onDrop={handleDropMenu}
      aria-label="Menu de peças do organograma"
    >
      {lixeiraAtiva && (
        <div className="zona-devolucao">
          <Trash2 size={22} />
          <strong>Solte aqui para remover</strong>
          <span>Devolva caixas ou funções ao menu para retirá-las do organograma</span>
        </div>
      )}

      <div className="menu-secao">
        <h3>Unidades</h3>
        <p className="menu-dica">Arraste para o quadro central</p>
        <div className="menu-lista">
          {ehSede ? (
            <>
              <div
                className="peca-item peca-unidade"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'unidade', tipo: 'SEDE' })}
              >
                <Landmark size={15} />
                <div>
                  <strong>Coordenação / Posto</strong>
                  <span>Unidade da Sede</span>
                </div>
              </div>
              <div
                className="peca-item peca-unidade"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'unidade', tipo: 'CAIXA' })}
              >
                <Box size={15} />
                <div>
                  <strong>Caixa livre</strong>
                  <span>Nova unidade personalizada</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className="peca-item peca-unidade"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'unidade', tipo: 'CVPAF' })}
              >
                <Landmark size={15} />
                <div>
                  <strong>CVPAF</strong>
                  <span>Coordenação Estadual</span>
                </div>
              </div>
              <div
                className="peca-item peca-unidade"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'unidade', tipo: 'PVPAF' })}
              >
                <Building2 size={15} />
                <div>
                  <strong>PVPAF</strong>
                  <span>Posto de Vigilância</span>
                </div>
              </div>
              <div
                className="peca-item peca-unidade"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'unidade', tipo: 'CAIXA' })}
              >
                <Box size={15} />
                <div>
                  <strong>Caixa livre</strong>
                  <span>Nova unidade personalizada</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="menu-secao">
        <h3>Funções</h3>
        <p className="menu-dica">Solte sobre uma caixa</p>
        <div className="menu-lista">
          {ehSede ? (
            <>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'funcao', cargo: 'Gerente', fce: 13 })}
              >
                <UserCog size={15} />
                <div>
                  <strong>Gerente</strong>
                  <span>FCE 13 · {formatarBRL(valorFceCentavos(13))}</span>
                </div>
              </div>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) =>
                  iniciarDrag(e, { kind: 'funcao', cargo: 'Coordenador', fce: 10 })
                }
              >
                <UserCog size={15} />
                <div>
                  <strong>Coordenador</strong>
                  <span>FCE 10 · {formatarBRL(valorFceCentavos(10))}</span>
                </div>
              </div>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) =>
                  iniciarDrag(e, { kind: 'funcao', cargo: 'Assessor', fce: 8 })
                }
              >
                <UserCheck size={15} />
                <div>
                  <strong>Assessor</strong>
                  <span>FCE 08 · {formatarBRL(valorFceCentavos(8))}</span>
                </div>
              </div>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) =>
                  iniciarDrag(e, { kind: 'funcao', cargo: 'Chefe de posto', fce: 6 })
                }
              >
                <UserCheck size={15} />
                <div>
                  <strong>Chefe de posto</strong>
                  <span>FCE 06 · {formatarBRL(valorFceCentavos(6))}</span>
                </div>
              </div>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'funcao', cargo: 'Assistente', fce: 4 })}
              >
                <Users size={15} />
                <div>
                  <strong>Assistente</strong>
                  <span>FCE 04 · {formatarBRL(valorFceCentavos(4))}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) =>
                  iniciarDrag(e, { kind: 'funcao', cargo: 'Chefe de posto', fce: 6 })
                }
              >
                <UserCheck size={15} />
                <div>
                  <strong>Chefe de posto</strong>
                  <span>FCE 06 · {formatarBRL(valorFceCentavos(6))}</span>
                </div>
              </div>

              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) => iniciarDrag(e, { kind: 'funcao', cargo: 'Assistente', fce: 3 })}
              >
                <Users size={15} />
                <div>
                  <strong>Assistente</strong>
                  <span>FCE 03 · {formatarBRL(valorFceCentavos(3))}</span>
                </div>
              </div>

              <div
                className="peca-item peca-funcao"
                draggable
                onDragStart={(e) =>
                  iniciarDrag(e, { kind: 'funcao', cargo: 'Coordenador Estadual', fce: 8 })
                }
              >
                <UserCog size={15} />
                <div>
                  <strong>Coordenador</strong>
                  <span>FCE 08 · {formatarBRL(valorFceCentavos(8))}</span>
                </div>
              </div>
            </>
          )}

          <div className="cargo-livre-box">
            <label htmlFor="cargoLivreInput">Cargo livre</label>
            <input
              id="cargoLivreInput"
              type="text"
              value={cargoLivre}
              onChange={(e) => setCargoLivre(e.target.value)}
              placeholder="Nome do cargo"
            />
            <div className="cargo-livre-linha">
              <select
                aria-label="FCE do cargo livre"
                value={fceCargoLivre}
                onChange={(e) =>
                  setFceCargoLivre(e.target.value === '' ? '' : (Number(e.target.value) as NivelFce))
                }
              >
                {niveisFce.map((n) => (
                  <option key={n} value={n}>
                    FCE {String(n).padStart(2, '0')}
                  </option>
                ))}
                <option value="">Sem FCE</option>
              </select>
              <div
                className="peca-arrastar-mini"
                draggable
                title="Arraste para uma caixa do organograma"
                onDragStart={(e) =>
                  iniciarDrag(e, {
                    kind: 'funcao',
                    cargo: cargoLivre.trim() || 'Função',
                    fce: fceCargoLivre === '' ? null : fceCargoLivre,
                  })
                }
              >
                <UserPlus size={13} />
                Arrastar
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="menu-secao">
        <h3>Fichas FCE</h3>
        <p className="menu-dica">Sobre função troca o nível; sobre caixa cria Assistente</p>
        <div className="fce-grid">
          {niveisFce.map((nivel) => (
            <div
              key={nivel}
              className="ficha-fce"
              draggable
              title={`Arraste FCE ${String(nivel).padStart(2, '0')} (${formatarBRL(valorFceCentavos(nivel))})`}
              onDragStart={(e) => iniciarDrag(e, { kind: 'fce', fce: nivel })}
            >
              <strong>FCE {String(nivel).padStart(2, '0')}</strong>
              <span>{formatarBRL(valorFceCentavos(nivel))}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="menu-secao">
        <h3>Conector</h3>
        <button
          type="button"
          className={`btn-conector ${modoConector ? 'ativo' : ''}`}
          onClick={onToggleModoConector}
        >
          <GitBranch size={15} />
          {modoConector ? 'Modo conector ativo (Esc sai)' : 'Ligar caixas'}
        </button>
        <p className="menu-dica">
          Clique na unidade superior e depois na subordinada, ou arraste a alça inferior até outra
          caixa.
        </p>
      </div>
    </aside>
  );
}
