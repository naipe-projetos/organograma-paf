# Organograma PAF — Monte a sua regional

Aplicação web estática para visualizar, desmontar e remontar o organograma das Unidades Descentralizadas do PAF (Portos, Aeroportos e Fronteiras — Anvisa) a partir da Proposta da Base.

Ao abrir a página, o coordenador informa nome, município/UF, escolhe a sua Coordenação Regional (CRPAF-CO, CRPAF-N, CRPAF-NE, CRPAF-S ou CRPAF-SE) e digita a senha de acesso. O organograma da regional escolhida abre montado e pronto para edição: dá para arrastar unidades, funções e fichas FCE do menu esquerdo para o quadro, ligar caixas, trocar níveis FCE, devolver peças ao menu para removê-las e acompanhar o recálculo dos valores na hora.

Tudo roda no navegador, sem servidor próprio. As alterações ficam salvas automaticamente no `localStorage` por regional.

## Como rodar localmente

Requer Node.js 20 ou superior.

```powershell
npm install
npm run dev
```

Para executar os testes unitários dos cálculos (Vitest) e gerar a compilação de produção:

```powershell
npm test
npm run build
```

A compilação gera os arquivos estáticos em `dist/`, já configurados com `base: '/organograma-paf/'` no `vite.config.ts`.

## Como atualizar os dados em `src/data/`

- `src/data/fce.ts`: valores mensais das FCEs 03 a 15 (Lei nº 11.526/2007, Anexo I, tabela f, jan/2026) armazenados em centavos inteiros, quantitativo de servidores (62 na Sede e 343 nas UDs) e referências fixas da Proposta da Base, da GGPAF e da estrutura atual.
- `src/data/sede.ts`: estrutura da Sede proposta pela GGPAF (fixa, 41 funções, R$ 137.345,71) e estrutura da Sede na Proposta da Base (editável, 28 funções, R$ 95.992,83, com chefes de posto em FCE 07 por isonomia com a base).
- `src/data/proposta-base.json`: estrutura das 5 CRPAFs, suas CVPAFs, PVPAFs, flags `pde_designado` e `a_criar`, funções e totais de conferência (`total_funcoes` e `total_valor`).
- `src/data/justificativas.ts`: textos resumidos dos critérios da Sede e de cada regional exibidos no painel lateral.

Sempre que alterar `fce.ts` ou `proposta-base.json`, rode `npm test`. A validação inicial confere cada regional centavo por centavo contra os totais de referência; se houver divergência, o teste falha e a página exibe um alerta na tela e no console.

## Acesso e planilha de controle

A tela de entrada reaproveita o padrão e o endpoint do Google Apps Script do projeto `mapa-cobertura-paf` (`src/config/acesso.ts`). O registro de acessos funciona imediatamente com a planilha existente.

Para que o botão "Enviar minha proposta" grave as montagens em uma aba separada chamada `Propostas Organograma` (sem interferir na aba de acessos do mapa), atualize o script na Planilha Google com o conteúdo de `google_apps_script_planilha.gs` e salve uma nova versão da implantação do App da Web.

## Publicação no GitHub Pages

O workflow em `.github/workflows/deploy-pages.yml` executa `npm ci`, `npm test`, `npm run build` e publica `dist/` automaticamente no GitHub Pages a cada push na branch `main` do repositório `naipe-projetos/organograma-paf`.

No GitHub, basta deixar **Settings → Pages → Source** configurado como **GitHub Actions**. O endereço publicado fica em `https://naipe-projetos.github.io/organograma-paf/`.
