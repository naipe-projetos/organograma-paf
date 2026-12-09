import { memo, useState, type DragEvent } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Copy, Plus, Trash2, AlertTriangle } from 'lucide-react';
import {
  formatarBRL,
  formatarFce,
  NIVEIS_FCE_DECRESCENTE,
  valorFceCentavos,
} from '../data/fce';
import { useOrganogramaAcoes } from '../context/OrganogramaAcoesContext';
import type { NivelFce, UnidadeNode } from '../types/organograma';

export const MIME_PECA_ORGANOGRAMA = 'application/x-organograma-paf';

export type PayloadArrasto =
  | { kind: 'unidade'; tipo: 'CAIXA' | 'PVPAF' | 'CVPAF' | 'SEDE' }
  | { kind: 'funcao'; cargo: string; fce: NivelFce | null }
  | { kind: 'fce'; fce: NivelFce }
  | { kind: 'funcao-existente'; origemNodeId: string; funcaoId: string; cargo: string };

export function UnidadeNodeComponent({ id, data, selected }: NodeProps<UnidadeNode>) {
  const acoes = useOrganogramaAcoes();
  const [editandoTitulo, setEditandoTitulo] = useState(false);
  const [rascunhoTitulo, setRascunhoTitulo] = useState(data.rotulo);
  const [editandoFnId, setEditandoFnId] = useState<string | null>(null);
  const [rascunhoCargo, setRascunhoCargo] = useState('');
  const [dropSobreCaixa, setDropSobreCaixa] = useState(false);
  const [dropSobreFnId, setDropSobreFnId] = useState<string | null>(null);

  const bloqueado = acoes.somenteLeitura || Boolean(data.removidaNaComparacao);
  const statusDiff = acoes.modoComparacao ? acoes.statusPorNodeId[id] : undefined;
  const ehSolta = !data.removidaNaComparacao && acoes.caixasSoltasIds.has(id);
  const ehPdeNaoDesignado = data.tipo === 'PVPAF' && data.pde_designado === false;
  const ehSedeAmbar = data.tipo === 'SEDE' && data.pde_designado === false;
  const ehOrigemConector = acoes.modoConector && acoes.origemConectorId === id;

  const classesCaixa = [
    'unidade-node',
    `tipo-${data.tipo.toLowerCase()}`,
    data.ehGerencia ? 'eh-gerencia' : '',
    data.postoVirtual ? 'posto-virtual' : '',
    ehPdeNaoDesignado || ehSedeAmbar ? 'pde-nao-designado' : '',
    selected ? 'selecionada' : '',
    statusDiff ? `diff-${statusDiff}` : '',
    data.removidaNaComparacao ? 'removida-fantasma' : '',
    dropSobreCaixa ? 'drop-alvo' : '',
    ehOrigemConector ? 'conector-origem' : '',
    acoes.modoConector && !bloqueado ? 'conector-clicavel' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function confirmarTitulo() {
    setEditandoTitulo(false);
    if (rascunhoTitulo.trim() && rascunhoTitulo.trim() !== data.rotulo) {
      acoes.onRenomearUnidade(id, rascunhoTitulo.trim());
    } else {
      setRascunhoTitulo(data.rotulo);
    }
  }

  function confirmarCargo(funcaoId: string) {
    setEditandoFnId(null);
    if (rascunhoCargo.trim()) {
      acoes.onAtualizarFuncao(id, funcaoId, { cargo: rascunhoCargo.trim() });
    }
  }

  function lerPayload(e: DragEvent): PayloadArrasto | null {
    const raw = e.dataTransfer.getData(MIME_PECA_ORGANOGRAMA);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PayloadArrasto;
    } catch {
      return null;
    }
  }

  function handleDragOverCaixa(e: DragEvent) {
    if (bloqueado) return;
    if (!e.dataTransfer.types.includes(MIME_PECA_ORGANOGRAMA)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setDropSobreCaixa(true);
  }

  function handleDropCaixa(e: DragEvent) {
    setDropSobreCaixa(false);
    setDropSobreFnId(null);
    if (bloqueado) return;
    const payload = lerPayload(e);
    if (!payload) return;

    if (payload.kind === 'fce') {
      e.preventDefault();
      e.stopPropagation();
      acoes.onAdicionarFuncao(id, 'Assistente', payload.fce);
    } else if (payload.kind === 'funcao') {
      e.preventDefault();
      e.stopPropagation();
      acoes.onAdicionarFuncao(id, payload.cargo, payload.fce);
    } else if (payload.kind === 'funcao-existente') {
      e.preventDefault();
      e.stopPropagation();
      acoes.onMoverFuncao(payload.origemNodeId, payload.funcaoId, id);
      acoes.onIniciarArrastoFuncao(false);
    }
  }

  function handleDropFuncao(e: DragEvent, funcaoId: string) {
    setDropSobreFnId(null);
    setDropSobreCaixa(false);
    if (bloqueado) return;
    const payload = lerPayload(e);
    if (!payload) return;

    if (payload.kind === 'fce') {
      e.preventDefault();
      e.stopPropagation();
      acoes.onAtualizarFuncao(id, funcaoId, { fce: payload.fce });
    }
  }

  const somaCaixaCentavos = data.funcoes.reduce((acc, f) => acc + valorFceCentavos(f.fce), 0);

  return (
    <div
      className={classesCaixa}
      onClick={(e) => {
        if (acoes.modoConector && !bloqueado) {
          e.stopPropagation();
          acoes.onCliqueModoConector(id);
        }
      }}
      onDragOver={handleDragOverCaixa}
      onDragLeave={() => setDropSobreCaixa(false)}
      onDrop={handleDropCaixa}
    >
      <Handle type="target" position={Position.Top} className="unidade-handle" />
      <Handle id="left" type="target" position={Position.Left} className="unidade-handle unidade-handle-lateral" />
      <Handle id="source-left" type="source" position={Position.Left} className="unidade-handle unidade-handle-lateral" />
      <Handle id="right" type="target" position={Position.Right} className="unidade-handle unidade-handle-lateral" />

      <div className="unidade-header">
        <div className="unidade-titulo-wrap">
          {editandoTitulo && !bloqueado ? (
            <input
              className="unidade-input-inline"
              value={rascunhoTitulo}
              autoFocus
              onChange={(e) => setRascunhoTitulo(e.target.value)}
              onBlur={confirmarTitulo}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmarTitulo();
                if (e.key === 'Escape') {
                  setRascunhoTitulo(data.rotulo);
                  setEditandoTitulo(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <div
              className="unidade-titulo"
              title={bloqueado ? data.rotulo : 'Duplo clique para renomear'}
              onDoubleClick={(e) => {
                if (bloqueado) return;
                e.stopPropagation();
                setRascunhoTitulo(data.rotulo);
                setEditandoTitulo(true);
              }}
            >
              {data.rotulo}
            </div>
          )}

          {data.obs && <div className="unidade-obs">{data.obs}</div>}
        </div>

        {!bloqueado && (
          <div className="unidade-acoes nodrag">
            <button
              type="button"
              className="unidade-btn-icon"
              title="Adicionar função"
              onClick={(e) => {
                e.stopPropagation();
                acoes.onAdicionarFuncao(id, 'Assistente', 3);
              }}
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              className="unidade-btn-icon"
              title="Duplicar caixa"
              onClick={(e) => {
                e.stopPropagation();
                acoes.onDuplicarUnidade(id);
              }}
            >
              <Copy size={12} />
            </button>
            <button
              type="button"
              className="unidade-btn-icon perigo"
              title="Apagar caixa"
              onClick={(e) => {
                e.stopPropagation();
                acoes.onApagarUnidade(id);
              }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>

      {(data.a_criar || data.postoVirtual || ehPdeNaoDesignado || statusDiff || ehSolta) && (
        <div className="unidade-badges">
          {data.a_criar && <span className="selo selo-criar">a criar</span>}
          {data.postoVirtual && <span className="selo selo-virtual">posto virtual</span>}
          {ehPdeNaoDesignado && <span className="selo selo-nao-designado">PdE não designado</span>}
          {statusDiff === 'incluida' && <span className="selo selo-diff-incluida">+ incluída</span>}
          {statusDiff === 'removida' && <span className="selo selo-diff-removida">− removida</span>}
          {statusDiff === 'alterada' && <span className="selo selo-diff-alterada">≠ alterada</span>}
          {ehSolta && (
            <span className="selo selo-solta" title="Caixa sem conector">
              <AlertTriangle size={10} /> sem conector
            </span>
          )}
        </div>
      )}

      {data.tipo === 'PVPAF' && !bloqueado && selected && (
        <div className="unidade-pvpaf-controles nodrag">
          <label className="pvpaf-check">
            <input
              type="checkbox"
              checked={data.pde_designado !== false}
              onChange={(e) =>
                acoes.onAtualizarMetadados(id, { pde_designado: e.target.checked })
              }
            />
            PdE designado
          </label>
          <label className="pvpaf-check">
            <input
              type="checkbox"
              checked={Boolean(data.a_criar)}
              onChange={(e) => acoes.onAtualizarMetadados(id, { a_criar: e.target.checked })}
            />
            a criar
          </label>
        </div>
      )}

      <div className="unidade-funcoes">
        {data.funcoes.length === 0 ? (
          <div className="unidade-sem-funcao">
            {bloqueado ? 'Sem funções' : 'Arraste uma função ou FCE aqui'}
          </div>
        ) : (
          data.funcoes.map((fn) => {
            const fnStatus = acoes.modoComparacao
              ? acoes.statusFuncaoPorChave[`${id}::${fn.id}`]
              : undefined;
            const semFce = fn.fce == null;

            return (
              <div
                key={fn.id}
                className={[
                  'funcao-linha',
                  'nodrag',
                  semFce ? 'funcao-sem-fce' : '',
                  fnStatus ? `fn-diff-${fnStatus}` : '',
                  dropSobreFnId === fn.id ? 'fn-drop-alvo' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                draggable={!bloqueado}
                onDragStart={(e) => {
                  if (bloqueado) return;
                  e.stopPropagation();
                  const payload: PayloadArrasto = {
                    kind: 'funcao-existente',
                    origemNodeId: id,
                    funcaoId: fn.id,
                    cargo: fn.cargo,
                  };
                  e.dataTransfer.setData(MIME_PECA_ORGANOGRAMA, JSON.stringify(payload));
                  e.dataTransfer.effectAllowed = 'move';
                  acoes.onIniciarArrastoFuncao(true);
                }}
                onDragEnd={() => acoes.onIniciarArrastoFuncao(false)}
                onDragOver={(e) => {
                  if (bloqueado) return;
                  if (!e.dataTransfer.types.includes(MIME_PECA_ORGANOGRAMA)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  setDropSobreFnId(fn.id);
                }}
                onDragLeave={() => setDropSobreFnId(null)}
                onDrop={(e) => handleDropFuncao(e, fn.id)}
              >
                <div className="funcao-cargo-wrap">
                  {editandoFnId === fn.id && !bloqueado ? (
                    <input
                      className="funcao-input-inline"
                      value={rascunhoCargo}
                      autoFocus
                      onChange={(e) => setRascunhoCargo(e.target.value)}
                      onBlur={() => confirmarCargo(fn.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') confirmarCargo(fn.id);
                        if (e.key === 'Escape') setEditandoFnId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      className="funcao-cargo"
                      title={
                        bloqueado
                          ? fn.cargo
                          : 'Duplo clique para editar cargo · Arraste ao menu esquerdo para remover'
                      }
                      onDoubleClick={(e) => {
                        if (bloqueado) return;
                        e.stopPropagation();
                        setRascunhoCargo(fn.cargo);
                        setEditandoFnId(fn.id);
                      }}
                    >
                      {fn.cargo}
                    </span>
                  )}

                  <span className="funcao-meta">
                    {bloqueado ? (
                      <span className="funcao-fce-tag">{formatarFce(fn.fce)}</span>
                    ) : (
                      <select
                        className="funcao-fce-select"
                        aria-label={`FCE de ${fn.cargo}`}
                        value={fn.fce ?? ''}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const val = e.target.value;
                          acoes.onAtualizarFuncao(id, fn.id, {
                            fce: val === '' ? null : (Number(val) as NivelFce),
                          });
                        }}
                      >
                        {NIVEIS_FCE_DECRESCENTE.map((n) => (
                          <option key={n} value={n}>
                            FCE {String(n).padStart(2, '0')}
                          </option>
                        ))}
                        <option value="">Sem FCE</option>
                      </select>
                    )}
                    <span className="funcao-valor">
                      {fn.fce == null ? '—' : formatarBRL(valorFceCentavos(fn.fce))}
                    </span>
                  </span>
                </div>

                {!bloqueado && (
                  <button
                    type="button"
                    className="funcao-btn-remover"
                    title="Remover função"
                    onClick={(e) => {
                      e.stopPropagation();
                      acoes.onRemoverFuncao(id, fn.id);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="unidade-rodape">
        <span>
          {data.funcoes.length} {data.funcoes.length === 1 ? 'função' : 'funções'}
        </span>
        <strong>{formatarBRL(somaCaixaCentavos)}</strong>
      </div>

      <Handle type="source" position={Position.Bottom} className="unidade-handle" />
    </div>
  );
}

export const UnidadeNodeMemo = memo(UnidadeNodeComponent);
