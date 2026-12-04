import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import {
  CONFIG_ACESSO,
  enviarPropostaPlanilha,
} from './config/acesso';
import { formatarBRL, formatarDiferencaBRL, REFERENCIA_SEDE_BASE } from './data/fce';
import { NOTAS_REGIONAIS, ORDEM_ESCOPOS } from './data/justificativas';
import {
  calcularImpactoNacional,
  calcularResumoRegional,
  compararComPropostaBase,
  detectarAlertasRegional,
} from './domain/calculos';
import { useOrganogramaStore } from './hooks/useOrganogramaStore';
import { OrganogramaAcoesContext } from './context/OrganogramaAcoesContext';
import { TelaAcesso } from './components/TelaAcesso';
import { Cabecalho } from './components/Cabecalho';
import { MenuPecas } from './components/MenuPecas';
import { CanvasRegional } from './components/CanvasRegional';
import { PainelValores } from './components/PainelValores';
import { PainelSedeFixo } from './components/PainelSedeFixo';
import { ResumoBrasil } from './components/ResumoBrasil';
import { ModalAjuda } from './components/ModalAjuda';
import {
  exportarJsonRegional,
  exportarPdfRegional,
  exportarPngRegional,
} from './utils/exportacao';
import type { AbaAtiva, EscopoId, SessaoUsuario } from './types/organograma';

function lerSessaoSalva(): SessaoUsuario | null {
  try {
    const raw = sessionStorage.getItem(CONFIG_ACESSO.SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessaoUsuario>;
    if (!parsed.nome || !parsed.crpaf_escolhida) return null;
    return parsed as SessaoUsuario;
  } catch {
    return null;
  }
}

export function App() {
  const [sessao, setSessao] = useState<SessaoUsuario | null>(() => lerSessaoSalva());
  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>(
    () => lerSessaoSalva()?.crpaf_escolhida ?? 'CRPAF-CO',
  );
  const [modoComparacao, setModoComparacao] = useState(false);
  const [modoConector, setModoConector] = useState(false);
  const [origemConectorId, setOrigemConectorId] = useState<string | null>(null);
  const [ajudaAberta, setAjudaAberta] = useState(false);
  const [ehMobile, setEhMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );
  const [arrastandoNoCanvas, setArrastandoNoCanvas] = useState(false);
  const [arrastandoFuncao, setArrastandoFuncao] = useState(false);
  const [noSobreLixeira, setNoSobreLixeira] = useState(false);
  const [enviandoProposta, setEnviandoProposta] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState('');

  const menuRef = useRef<HTMLElement | null>(null);
  const areaExportacaoRef = useRef<HTMLDivElement | null>(null);
  const timerStatusRef = useRef<number | null>(null);

  const store = useOrganogramaStore();

  const exibirStatus = useCallback((texto: string) => {
    setMensagemStatus(texto);
    if (timerStatusRef.current) window.clearTimeout(timerStatusRef.current);
    timerStatusRef.current = window.setTimeout(() => setMensagemStatus(''), 4500);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setEhMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const escopoAtualId: EscopoId =
    abaAtiva === 'BRASIL' ? (sessao?.crpaf_escolhida ?? 'CRPAF-CO') : abaAtiva;
  const ehAbaSede = abaAtiva === 'SEDE';

  // Atalhos globais de desfazer / refazer / Esc
  useEffect(() => {
    if (!sessao || abaAtiva === 'BRASIL' || ehMobile) return;
    function onKeyDown(e: KeyboardEvent) {
      const alvo = e.target as HTMLElement | null;
      const emCampoTexto =
        alvo &&
        (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT');

      if (e.key === 'Escape') {
        setModoConector(false);
        setOrigemConectorId(null);
        return;
      }
      if (emCampoTexto) return;

      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.desfazer(escopoAtualId);
      } else if (
        (ctrl && e.key.toLowerCase() === 'y') ||
        (ctrl && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        store.refazer(escopoAtualId);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sessao, abaAtiva, ehMobile, escopoAtualId, store]);

  const impactoNacional = useMemo(
    () => calcularImpactoNacional(store.estados),
    [store.estados],
  );

  const alteradasPorEscopo = useMemo(() => {
    const mapa = {} as Record<EscopoId, boolean>;
    for (const id of ORDEM_ESCOPOS) {
      const diff = compararComPropostaBase(store.estados[id].nodes, store.estadosBase[id].nodes);
      mapa[id] = diff.alteracoes.length > 0;
    }
    return mapa;
  }, [store.estados, store.estadosBase]);

  const escopoNome = NOTAS_REGIONAIS[escopoAtualId].nome;

  const estadoAtual = store.estados[escopoAtualId];
  const estadoBase = store.estadosBase[escopoAtualId];

  const resumoAtual = useMemo(() => calcularResumoRegional(estadoAtual.nodes), [estadoAtual.nodes]);
  const resumoBase = useMemo(() => calcularResumoRegional(estadoBase.nodes), [estadoBase.nodes]);
  const alertas = useMemo(
    () => detectarAlertasRegional(estadoAtual.nodes, estadoAtual.edges),
    [estadoAtual.nodes, estadoAtual.edges],
  );
  const comparacao = useMemo(
    () => compararComPropostaBase(estadoAtual.nodes, estadoBase.nodes),
    [estadoAtual.nodes, estadoBase.nodes],
  );
  const caixasSoltasIds = useMemo(
    () => new Set(alertas.caixasSoltas.map((c) => c.nodeId)),
    [alertas.caixasSoltas],
  );

  const handleCliqueModoConector = useCallback(
    (nodeId: string) => {
      if (!origemConectorId) {
        setOrigemConectorId(nodeId);
        exibirStatus('Unidade superior selecionada. Agora clique na unidade subordinada.');
        return;
      }
      if (origemConectorId === nodeId) {
        setOrigemConectorId(null);
        return;
      }
      store.conectarUnidades(escopoAtualId, origemConectorId, nodeId);
      setOrigemConectorId(null);
      exibirStatus('Conector criado entre as unidades.');
    },
    [origemConectorId, escopoAtualId, store, exibirStatus],
  );

  const contextoAcoes = useMemo(
    () => ({
      somenteLeitura: ehMobile,
      modoComparacao,
      modoConector,
      origemConectorId,
      statusPorNodeId: comparacao.statusPorNodeId,
      statusFuncaoPorChave: comparacao.statusFuncaoPorChave,
      caixasSoltasIds,
      onCliqueModoConector: handleCliqueModoConector,
      onRenomearUnidade: (nodeId: string, novoRotulo: string) =>
        store.renomearUnidade(escopoAtualId, nodeId, novoRotulo),
      onAtualizarMetadados: (
        nodeId: string,
        patch: Partial<{ pde_designado: boolean; a_criar: boolean; obs: string }>,
      ) => store.atualizarMetadadosUnidade(escopoAtualId, nodeId, patch),
      onDuplicarUnidade: (nodeId: string) => store.duplicarUnidade(escopoAtualId, nodeId),
      onApagarUnidade: (nodeId: string) => store.apagarUnidades(escopoAtualId, [nodeId]),
      onAdicionarFuncao: (
        nodeId: string,
        cargo: string,
        fce: Parameters<typeof store.adicionarFuncao>[3],
      ) => store.adicionarFuncao(escopoAtualId, nodeId, cargo, fce),
      onAtualizarFuncao: (
        nodeId: string,
        funcaoId: string,
        patch: Parameters<typeof store.atualizarFuncao>[3],
      ) => store.atualizarFuncao(escopoAtualId, nodeId, funcaoId, patch),
      onRemoverFuncao: (nodeId: string, funcaoId: string) =>
        store.removerFuncao(escopoAtualId, nodeId, funcaoId),
      onMoverFuncao: (origemNodeId: string, funcaoId: string, destinoNodeId: string) =>
        store.moverFuncaoEntreUnidades(escopoAtualId, origemNodeId, funcaoId, destinoNodeId),
      onIniciarArrastoFuncao: setArrastandoFuncao,
    }),
    [
      ehMobile,
      modoComparacao,
      modoConector,
      origemConectorId,
      comparacao.statusPorNodeId,
      comparacao.statusFuncaoPorChave,
      caixasSoltasIds,
      handleCliqueModoConector,
      escopoAtualId,
      store,
    ],
  );

  function handleAutenticado(novaSessao: SessaoUsuario) {
    setSessao(novaSessao);
    setAbaAtiva(novaSessao.crpaf_escolhida);
  }

  function handleSair() {
    sessionStorage.removeItem(CONFIG_ACESSO.SESSION_STORAGE_KEY);
    setSessao(null);
    setModoConector(false);
    setOrigemConectorId(null);
  }

  function handleSelecionarAba(aba: AbaAtiva) {
    setAbaAtiva(aba);
    setModoConector(false);
    setOrigemConectorId(null);
  }

  function handleRestaurarBase() {
    const confirmado = window.confirm(
      `Restaurar ${escopoAtualId} (${escopoNome}) exatamente para a Proposta da Base? As alterações atuais serão substituídas (você ainda poderá usar Desfazer).`,
    );
    if (!confirmado) return;
    store.restaurarBase(escopoAtualId);
    exibirStatus(`${escopoAtualId} restaurada para a Proposta da Base.`);
  }

  async function handleExportarPng() {
    if (!areaExportacaoRef.current) return;
    try {
      exibirStatus('Gerando imagem PNG...');
      await exportarPngRegional(areaExportacaoRef.current, escopoAtualId, escopoNome);
      exibirStatus('PNG baixado com sucesso.');
    } catch {
      exibirStatus('Não foi possível gerar o PNG neste navegador.');
    }
  }

  async function handleExportarPdf() {
    if (!areaExportacaoRef.current) return;
    try {
      exibirStatus('Gerando arquivo PDF...');
      await exportarPdfRegional(
        areaExportacaoRef.current,
        escopoAtualId,
        escopoNome,
        resumoAtual,
      );
      exibirStatus('PDF baixado com sucesso.');
    } catch {
      exibirStatus('Não foi possível gerar o PDF neste navegador.');
    }
  }

  function handleExportarJson() {
    exportarJsonRegional(escopoAtualId, escopoNome, estadoAtual, resumoAtual);
    exibirStatus(`JSON de ${escopoAtualId} baixado.`);
  }

  function handleImportarJson(texto: string) {
    const res = store.importarEstadoRegional(escopoAtualId, texto);
    if (res.ok) {
      exibirStatus(`Proposta importada para ${escopoAtualId}.`);
    } else {
      exibirStatus(res.erro || 'Erro ao importar JSON.');
    }
  }

  async function handleEnviarProposta() {
    if (!sessao) return;
    const delta = resumoAtual.totalCentavos - resumoBase.totalCentavos;
    const confirmado = window.confirm(
      `Enviar sua proposta de ${escopoAtualId} (${resumoAtual.totalFuncoes} funções · ${formatarBRL(resumoAtual.totalCentavos)}) para a planilha de controle?`,
    );
    if (!confirmado) return;

    setEnviandoProposta(true);
    const resumoAlteracoesTexto =
      comparacao.alteracoes.length === 0
        ? 'Sem alterações em relação à Proposta da Base'
        : comparacao.alteracoes.map((a) => a.descricao).join(' | ');

    const ok = await enviarPropostaPlanilha({
      tipo: 'proposta_organograma',
      regional_id: escopoAtualId,
      regional_nome: escopoNome,
      nome: sessao.nome,
      unidade: sessao.unidade,
      municipio_informado: sessao.municipio_informado,
      uf_informada: sessao.uf_informada,
      total_funcoes: resumoAtual.totalFuncoes,
      total_valor_brl: formatarBRL(resumoAtual.totalCentavos),
      diferenca_base_brl: formatarDiferencaBRL(delta),
      total_nacional_brl: formatarBRL(impactoNacional.nacionalCentavos),
      resumo_alteracoes: resumoAlteracoesTexto,
      proposta_json: JSON.stringify(estadoAtual),
      pagina: window.location.href,
    });
    setEnviandoProposta(false);
    exibirStatus(
      ok
        ? `Proposta de ${escopoAtualId} enviada para a planilha de controle.`
        : 'Não foi possível enviar para a planilha. Use "Exportar JSON" como alternativa.',
    );
  }

  if (!sessao) {
    return <TelaAcesso onAutenticado={handleAutenticado} />;
  }

  const histAtual = store.historico[escopoAtualId];

  const editorBloco = (
    <div className={`workspace-grid ${ehAbaSede ? 'sede-editor-bloco' : ''}`}>
      {!ehMobile && (
        <MenuPecas
          menuRef={menuRef}
          ehSede={ehAbaSede}
          modoConector={modoConector}
          onToggleModoConector={() => {
            setModoConector((v) => !v);
            setOrigemConectorId(null);
          }}
          arrastandoDoCanvas={arrastandoNoCanvas || arrastandoFuncao}
          noSobreLixeira={noSobreLixeira}
          onDescartarFuncao={(origemNodeId, funcaoId) => {
            store.removerFuncao(escopoAtualId, origemNodeId, funcaoId);
            exibirStatus('Função removida ao devolver para o menu.');
          }}
          onFinalizarArrastoFuncao={() => setArrastandoFuncao(false)}
        />
      )}

      <div ref={areaExportacaoRef} className="export-workspace">
        <OrganogramaAcoesContext.Provider value={contextoAcoes}>
          <ReactFlowProvider>
            <CanvasRegional
              regionalId={escopoAtualId}
              estado={estadoAtual}
              somenteLeitura={ehMobile}
              modoComparacao={modoComparacao}
              comparacao={comparacao}
              podeDesfazer={histAtual.passado.length > 0}
              podeRefazer={histAtual.futuro.length > 0}
              menuRef={menuRef}
              enviandoProposta={enviandoProposta}
              mensagemStatus={mensagemStatus}
              onDesfazer={() => store.desfazer(escopoAtualId)}
              onRefazer={() => store.refazer(escopoAtualId)}
              onReorganizar={() => store.reorganizarLayout(escopoAtualId)}
              onToggleComparacao={() => setModoComparacao((v) => !v)}
              onRestaurarBase={handleRestaurarBase}
              onExportarPng={handleExportarPng}
              onExportarPdf={handleExportarPdf}
              onExportarJson={handleExportarJson}
              onImportarJson={handleImportarJson}
              onEnviarProposta={handleEnviarProposta}
              onRegistrarSnapshot={(snap) => store.registrarSnapshotManual(escopoAtualId, snap)}
              onAtualizarNodesSemHistorico={(updater) =>
                store.atualizarNodesSemHistorico(escopoAtualId, updater)
              }
              onAdicionarUnidade={(tipo, position) =>
                store.adicionarUnidade(escopoAtualId, tipo, position)
              }
              onConectar={(source, target) => store.conectarUnidades(escopoAtualId, source, target)}
              onApagarUnidades={(ids) => {
                store.apagarUnidades(escopoAtualId, ids);
                exibirStatus(
                  ids.length === 1
                    ? 'Caixa removida do organograma.'
                    : `${ids.length} caixas removidas do organograma.`,
                );
              }}
              onApagarArestas={(ids) => store.apagarArestas(escopoAtualId, ids)}
              onArrastandoNoChange={(arrastando, sobre) => {
                setArrastandoNoCanvas(arrastando);
                setNoSobreLixeira(sobre);
              }}
            />
          </ReactFlowProvider>
        </OrganogramaAcoesContext.Provider>

        <PainelValores
          regionalId={escopoAtualId}
          regionalNome={escopoNome}
          resumoAtual={resumoAtual}
          resumoBase={resumoBase}
          impactoNacional={impactoNacional}
          alertas={alertas}
          modoComparacao={modoComparacao}
          comparacao={comparacao}
        />
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      <Cabecalho
        sessao={sessao}
        abaAtiva={abaAtiva}
        alteradasPorRegional={alteradasPorEscopo}
        onSelecionarAba={handleSelecionarAba}
        onAbrirAjuda={() => setAjudaAberta(true)}
        onSair={handleSair}
      />

      {store.errosValidacaoBase.length > 0 && (
        <div className="erro-validacao-base" role="alert">
          <strong>Erro na carga inicial da Proposta da Base:</strong>{' '}
          {store.errosValidacaoBase.join(' ')}
        </div>
      )}

      {abaAtiva === 'BRASIL' ? (
        <ResumoBrasil
          impactoNacional={impactoNacional}
          crpafEscolhida={sessao.crpaf_escolhida}
          onAbrirRegional={(id) => handleSelecionarAba(id)}
        />
      ) : ehAbaSede ? (
        <div className="sede-page-scroll">
          <PainelSedeFixo
            estadoGgpaf={store.estadoSedeGgpafFixo}
            impactoNacional={impactoNacional}
          />
          <div className="sede-editor-cabecalho">
            <div>
              <span className="selo-editavel">Editável · Proposta da Base para a Sede</span>
              <h2>Organograma proposto pela Base para a Sede</h2>
              <p>
                Ponto de partida: {REFERENCIA_SEDE_BASE.funcoes} funções (
                {formatarBRL(REFERENCIA_SEDE_BASE.centavos)}). Arraste, altere FCEs, inclua ou
                retire peças abaixo — os valores e a proporção Sede × UDs acima são recalculados na
                hora.
              </p>
            </div>
          </div>
          {editorBloco}
        </div>
      ) : (
        editorBloco
      )}

      <footer className="app-footer">
        Valores pela tabela FCE (Lei nº 11.526/2007, Anexo I, tabela f, jan/2026). PdE designados:
        lista da Anvisa, atualizada em 19/11/2026.
      </footer>

      <ModalAjuda aberto={ajudaAberta} onFechar={() => setAjudaAberta(false)} />
    </div>
  );
}

export default App;
