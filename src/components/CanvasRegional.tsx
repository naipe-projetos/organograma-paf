import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type RefObject,
} from 'react';
import {
  applyNodeChanges,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Connection,
  type NodeChange,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Download,
  FileImage,
  FileJson,
  FileText,
  GitCompare,
  LayoutGrid,
  Redo2,
  RotateCcw,
  Send,
  Undo2,
  Upload,
} from 'lucide-react';
import { MIME_PECA_ORGANOGRAMA, UnidadeNodeMemo, type PayloadArrasto } from './UnidadeNode';
import type {
  EstadoRegional,
  RegionalId,
  ResultadoComparacao,
  TipoUnidade,
  UnidadeNode,
} from '../types/organograma';

const NODE_TYPES: NodeTypes = {
  unidade: UnidadeNodeMemo,
};

interface CanvasRegionalProps {
  regionalId: RegionalId;
  estado: EstadoRegional;
  somenteLeitura: boolean;
  modoComparacao: boolean;
  comparacao: ResultadoComparacao;
  podeDesfazer: boolean;
  podeRefazer: boolean;
  menuRef: RefObject<HTMLElement | null>;
  enviandoProposta: boolean;
  mensagemStatus: string;
  onDesfazer: () => void;
  onRefazer: () => void;
  onReorganizar: () => void;
  onToggleComparacao: () => void;
  onRestaurarBase: () => void;
  onExportarPng: () => void;
  onExportarPdf: () => void;
  onExportarJson: () => void;
  onImportarJson: (texto: string) => void;
  onEnviarProposta: () => void;
  onRegistrarSnapshot: (snapshot: EstadoRegional) => void;
  onAtualizarNodesSemHistorico: (updater: (nodes: UnidadeNode[]) => UnidadeNode[]) => void;
  onAdicionarUnidade: (tipo: TipoUnidade, position: { x: number; y: number }) => void;
  onConectar: (source: string, target: string) => void;
  onApagarUnidades: (ids: string[]) => void;
  onApagarArestas: (ids: string[]) => void;
  onArrastandoNoChange: (arrastando: boolean, sobreLixeira: boolean) => void;
}

export function CanvasRegional({
  regionalId,
  estado,
  somenteLeitura,
  modoComparacao,
  comparacao,
  podeDesfazer,
  podeRefazer,
  menuRef,
  enviandoProposta,
  mensagemStatus,
  onDesfazer,
  onRefazer,
  onReorganizar,
  onToggleComparacao,
  onRestaurarBase,
  onExportarPng,
  onExportarPdf,
  onExportarJson,
  onImportarJson,
  onEnviarProposta,
  onRegistrarSnapshot,
  onAtualizarNodesSemHistorico,
  onAdicionarUnidade,
  onConectar,
  onApagarUnidades,
  onApagarArestas,
  onArrastandoNoChange,
}: CanvasRegionalProps) {
  const { screenToFlowPosition, fitView } = useReactFlow();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const snapshotAntesDragRef = useRef<EstadoRegional | null>(null);
  const posInicialDragRef = useRef<{ x: number; y: number } | null>(null);
  const [menuExportarAberto, setMenuExportarAberto] = useState(false);

  const nodesExibidos = useMemo(() => {
    if (!modoComparacao || comparacao.nodesRemovidos.length === 0) {
      return estado.nodes;
    }
    return [...estado.nodes, ...comparacao.nodesRemovidos];
  }, [estado.nodes, modoComparacao, comparacao.nodesRemovidos]);

  // Ajusta o enquadramento ao trocar de regional
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fitView({ padding: 0.14, duration: 220 });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [regionalId, fitView]);

  const verificarSobreMenu = useCallback(
    (clientX: number, clientY: number): boolean => {
      const rect = menuRef.current?.getBoundingClientRect();
      if (!rect) return false;
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );
    },
    [menuRef],
  );

  const extrairCoordenadasEvento = (evt: MouseEvent | TouchEvent): { x: number; y: number } => {
    if ('changedTouches' in evt && evt.changedTouches.length > 0) {
      return { x: evt.changedTouches[0].clientX, y: evt.changedTouches[0].clientY };
    }
    if ('clientX' in evt) {
      return { x: evt.clientX, y: evt.clientY };
    }
    return { x: -1, y: -1 };
  };

  const handleNodesChange = useCallback(
    (changes: NodeChange<UnidadeNode>[]) => {
      if (somenteLeitura) {
        const permitidas = changes.filter((c) => c.type === 'dimensions');
        if (permitidas.length === 0) return;
        onAtualizarNodesSemHistorico((nodes) => applyNodeChanges(permitidas, nodes));
        return;
      }

      const idsParaRemover = changes
        .filter((c) => c.type === 'remove')
        .map((c) => c.id)
        .filter((id) => !id.startsWith('removida::'));

      if (idsParaRemover.length > 0) {
        onApagarUnidades(idsParaRemover);
        return;
      }

      const changesReais = changes.filter(
        (c) => !('id' in c && typeof c.id === 'string' && c.id.startsWith('removida::')),
      );
      if (changesReais.length === 0) return;

      onAtualizarNodesSemHistorico((nodes) => applyNodeChanges(changesReais, nodes));
    },
    [somenteLeitura, onAtualizarNodesSemHistorico, onApagarUnidades],
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (somenteLeitura) return;
      if (connection.source && connection.target) {
        onConectar(connection.source, connection.target);
      }
    },
    [somenteLeitura, onConectar],
  );

  const handleDragOverCanvas = useCallback(
    (e: DragEvent) => {
      if (somenteLeitura) return;
      if (!e.dataTransfer.types.includes(MIME_PECA_ORGANOGRAMA)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    [somenteLeitura],
  );

  const handleDropCanvas = useCallback(
    (e: DragEvent) => {
      if (somenteLeitura) return;
      const raw = e.dataTransfer.getData(MIME_PECA_ORGANOGRAMA);
      if (!raw) return;
      try {
        const payload = JSON.parse(raw) as PayloadArrasto;
        if (payload.kind === 'unidade') {
          e.preventDefault();
          const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
          onAdicionarUnidade(payload.tipo, { x: Math.round(pos.x - 120), y: Math.round(pos.y - 40) });
        }
      } catch {
        // ignora
      }
    },
    [somenteLeitura, screenToFlowPosition, onAdicionarUnidade],
  );

  function handleSelecionarArquivoJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportarJson(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  }

  return (
    <section className="canvas-area" aria-label="Quadro do organograma">
      <div className="canvas-toolbar nao-exportar">
        <div className="toolbar-grupo">
          {!somenteLeitura && (
            <>
              <button
                type="button"
                className="tool-btn"
                disabled={!podeDesfazer}
                onClick={onDesfazer}
                title="Desfazer (Ctrl+Z)"
              >
                <Undo2 size={14} />
                <span>Desfazer</span>
              </button>
              <button
                type="button"
                className="tool-btn"
                disabled={!podeRefazer}
                onClick={onRefazer}
                title="Refazer (Ctrl+Y)"
              >
                <Redo2 size={14} />
                <span>Refazer</span>
              </button>
              <button
                type="button"
                className="tool-btn"
                onClick={() => {
                  onReorganizar();
                  window.setTimeout(() => fitView({ padding: 0.14, duration: 220 }), 40);
                }}
                title="Reorganizar caixas em árvore"
              >
                <LayoutGrid size={14} />
                <span>Alinhar</span>
              </button>
            </>
          )}

          <button
            type="button"
            className={`tool-btn ${modoComparacao ? 'tool-btn-ativo' : ''}`}
            onClick={onToggleComparacao}
            title="Destacar incluídas (verde), removidas (vermelho) e FCE alterado (âmbar)"
          >
            <GitCompare size={14} />
            <span>Comparar com a Base</span>
          </button>

          {!somenteLeitura && (
            <button
              type="button"
              className="tool-btn tool-btn-cuidado"
              onClick={onRestaurarBase}
              title="Restaurar esta regional para a Proposta da Base"
            >
              <RotateCcw size={14} />
              <span>Restaurar Base</span>
            </button>
          )}
        </div>

        <div className="toolbar-grupo">
          <div className="dropdown-wrap">
            <button
              type="button"
              className="tool-btn"
              onClick={() => setMenuExportarAberto((v) => !v)}
            >
              <Download size={14} />
              <span>Exportar</span>
            </button>
            {menuExportarAberto && (
              <div className="dropdown-menu" onMouseLeave={() => setMenuExportarAberto(false)}>
                <button
                  type="button"
                  onClick={() => {
                    setMenuExportarAberto(false);
                    onExportarPng();
                  }}
                >
                  <FileImage size={14} /> Exportar PNG (com painel)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuExportarAberto(false);
                    onExportarPdf();
                  }}
                >
                  <FileText size={14} /> Exportar PDF (com painel)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuExportarAberto(false);
                    onExportarJson();
                  }}
                >
                  <FileJson size={14} /> Exportar JSON
                </button>
              </div>
            )}
          </div>

          {!somenteLeitura && (
            <>
              <button
                type="button"
                className="tool-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Importar JSON salvo anteriormente"
              >
                <Upload size={14} />
                <span>Importar</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleSelecionarArquivoJson}
              />
            </>
          )}

          <button
            type="button"
            className="tool-btn tool-btn-enviar"
            disabled={enviandoProposta}
            onClick={onEnviarProposta}
            title="Enviar proposta desta regional para a planilha de controle"
          >
            <Send size={14} />
            <span>{enviandoProposta ? 'Enviando...' : 'Enviar minha proposta'}</span>
          </button>
        </div>
      </div>

      {somenteLeitura && (
        <div className="banner-mobile nao-exportar">
          Visualização em modo somente leitura para celular. Para arrastar e editar peças, abra em
          um computador ou tablet.
        </div>
      )}

      {mensagemStatus && (
        <div className="toast-status nao-exportar" role="status">
          {mensagemStatus}
        </div>
      )}

      <div
        className="canvas-flow-wrap"
        onDragOver={handleDragOverCanvas}
        onDrop={handleDropCanvas}
      >
        <ReactFlow
          nodes={nodesExibidos}
          edges={estado.edges}
          nodeTypes={NODE_TYPES}
          onNodesChange={handleNodesChange}
          onEdgesDelete={(edges) => {
            if (!somenteLeitura) {
              onApagarArestas(edges.map((e) => e.id));
            }
          }}
          onConnect={handleConnect}
          onNodeDragStart={(_evt, node) => {
            if (somenteLeitura) return;
            snapshotAntesDragRef.current = estado;
            posInicialDragRef.current = { ...node.position };
            onArrastandoNoChange(true, false);
          }}
          onNodeDrag={(evt) => {
            if (somenteLeitura) return;
            const { x, y } = extrairCoordenadasEvento(evt as unknown as MouseEvent | TouchEvent);
            onArrastandoNoChange(true, verificarSobreMenu(x, y));
          }}
          onNodeDragStop={(evt, node) => {
            if (somenteLeitura) return;
            const { x, y } = extrairCoordenadasEvento(evt as unknown as MouseEvent | TouchEvent);
            const descartou = verificarSobreMenu(x, y);
            onArrastandoNoChange(false, false);

            if (descartou && !node.id.startsWith('removida::')) {
              snapshotAntesDragRef.current = null;
              posInicialDragRef.current = null;
              onApagarUnidades([node.id]);
              return;
            }

            if (
              snapshotAntesDragRef.current &&
              posInicialDragRef.current &&
              (Math.abs(node.position.x - posInicialDragRef.current.x) > 3 ||
                Math.abs(node.position.y - posInicialDragRef.current.y) > 3)
            ) {
              onRegistrarSnapshot(snapshotAntesDragRef.current);
            }
            snapshotAntesDragRef.current = null;
            posInicialDragRef.current = null;
          }}
          nodesDraggable={!somenteLeitura}
          nodesConnectable={!somenteLeitura}
          elementsSelectable={!somenteLeitura}
          deleteKeyCode={somenteLeitura ? null : ['Delete', 'Backspace']}
          fitView
          fitViewOptions={{ padding: 0.14 }}
          minZoom={0.25}
          maxZoom={1.7}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#cbd5e1" gap={20} size={1} />
          <Controls showInteractive={false} className="nao-exportar" />
          <MiniMap
            className="nao-exportar"
            pannable
            zoomable
            nodeColor={(n) => {
              const data = (n as UnidadeNode).data;
              if (data?.removidaNaComparacao) return '#ef4444';
              if (data?.tipo === 'CRPAF') return '#0B4F4A';
              if (data?.tipo === 'PVPAF' && data?.pde_designado === false) return '#B8741A';
              return '#4b8681';
            }}
          />
        </ReactFlow>
      </div>
    </section>
  );
}
