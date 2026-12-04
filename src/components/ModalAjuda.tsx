import { X } from 'lucide-react';

interface ModalAjudaProps {
  aberto: boolean;
  onFechar: () => void;
}

export function ModalAjuda({ aberto, onFechar }: ModalAjudaProps) {
  if (!aberto) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ajuda-titulo">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="ajuda-titulo">Como usar o montador de organograma</h2>
          <button type="button" className="modal-fechar" onClick={onFechar} aria-label="Fechar ajuda">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <ul className="ajuda-lista">
            <li>
              <strong>Arrastar peças do menu esquerdo:</strong> arraste <em>CVPAF</em>, <em>PVPAF</em> ou{' '}
              <em>Caixa livre</em> para o quadro central. Arraste peças de <em>Função</em> (ou um{' '}
              <em>Cargo livre</em>) e solte dentro de qualquer caixa.
            </li>
            <li>
              <strong>Trocar ou incluir FCE:</strong> arraste uma ficha de <em>FCE (03 a 11)</em> e
              solte sobre uma função para trocar o nível dela, ou solte sobre uma caixa para criar um{' '}
              <em>Assistente</em> naquele nível. Você também pode trocar o FCE direto no seletor da
              linha.
            </li>
            <li>
              <strong>Desmontar ou mover funções:</strong> para remover uma caixa ou função, arraste-a{' '}
              <strong>de volta para o menu esquerdo</strong>, clique no ícone de lixeira/× ou selecione
              a caixa/conector e pressione a tecla <code>Delete</code>. Você também pode arrastar uma
              função de uma caixa para outra.
            </li>
            <li>
              <strong>Renomear unidades e cargos:</strong> dê <strong>duplo clique</strong> no nome da
              caixa ou no nome do cargo, digite o novo texto e pressione <code>Enter</code>.
            </li>
            <li>
              <strong>Ligar caixas:</strong> arraste o ponto inferior de uma unidade até o ponto
              superior da subordinada, ou ative o botão <em>Ligar caixas</em> no menu esquerdo e clique
              primeiro na unidade superior e depois na subordinada.
            </li>
            <li>
              <strong>Desfazer, refazer e restaurar:</strong> use os botões no topo ou os atalhos{' '}
              <code>Ctrl+Z</code> e <code>Ctrl+Y</code> (histórico de até 60 passos por regional). O
              botão <em>Restaurar Base</em> volta a regional exatamente à Proposta da Base.
            </li>
            <li>
              <strong>Comparar e exportar:</strong> ative <em>Comparar com a Base</em> para destacar
              peças incluídas (verde), removidas (vermelho) e alteradas de FCE (âmbar). Exporte sua
              montagem em <strong>PNG</strong>, <strong>PDF</strong> ou <strong>JSON</strong>, ou envie
              pelo botão <em>Enviar minha proposta</em>.
            </li>
          </ul>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primario" onClick={onFechar}>
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
