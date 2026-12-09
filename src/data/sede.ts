import type { FuncaoJson, NivelFce } from '../types/organograma';

export interface UnidadeSedeJson {
  id: string;
  rotulo: string;
  pai?: string;
  obs?: string;
  destaqueAmbar?: boolean;
  postoVirtual?: boolean;
  /** Coordenações transversais ligadas diretamente ao eixo da GGPAF */
  staffLado?: 'left' | 'right';
  /** Unidade subordinada exibida lateralmente ao lado do pai (ex.: PVCIV à esquerda da COVIG) */
  subordinadoLado?: 'left' | 'right';
  gerencia?: boolean;
  funcoes: FuncaoJson[];
}

export interface PropostaSedeJson {
  id: string;
  titulo: string;
  total_funcoes: number;
  total_valor: number;
  unidades: UnidadeSedeJson[];
}

function repetir(cargo: string, fce: NivelFce, qtd: number): FuncaoJson[] {
  return Array.from({ length: qtd }, () => ({ cargo, fce }));
}

/**
 * Organograma proposto pela Sede (GGPAF) — referência para conferência matemática.
 * Na interface é exibido como figura fixa (slide 3 em PNG de alta resolução).
 * Fonte: apresentação PAF em rede, slide 3 (41 funções · R$ 137.345,71).
 */
export const SEDE_PROPOSTA_GGPAF: PropostaSedeJson = {
  id: 'SEDE-GGPAF',
  titulo: 'Organograma proposto pela Sede da GGPAF',
  total_funcoes: 41,
  total_valor: 137345.71,
  unidades: [
    {
      id: 'GGPAF-Sede',
      rotulo: 'GGPAF',
      obs: 'Gabinete da Gerência-Geral',
      funcoes: [{ cargo: 'Gerente-Geral', fce: 15 }, ...repetir('Assessor', 8, 5)],
    },
    {
      id: 'GGPAF-COVIG',
      rotulo: 'COVIG',
      pai: 'GGPAF-Sede',
      funcoes: [{ cargo: 'Coordenador', fce: 11 }, ...repetir('Assistente', 4, 2)],
    },
    {
      id: 'GGPAF-PVCIV',
      rotulo: 'PVCIV',
      pai: 'GGPAF-COVIG',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }],
    },
    {
      id: 'GGPAF-CMPAF',
      rotulo: 'CMPAF',
      pai: 'GGPAF-Sede',
      destaqueAmbar: true,
      funcoes: [
        { cargo: 'Coordenador', fce: 11 },
        { cargo: 'Assessor', fce: 8 },
        ...repetir('Assistente', 4, 2),
      ],
    },
    {
      id: 'GGPAF-COPIS',
      rotulo: 'COPIS',
      pai: 'GGPAF-Sede',
      funcoes: [
        { cargo: 'Coordenador', fce: 11 },
        { cargo: 'Assessor', fce: 8 },
        ...repetir('Assistente', 4, 2),
      ],
    },
    {
      id: 'GGPAF-GCPAF',
      rotulo: 'GCPAF',
      pai: 'GGPAF-Sede',
      gerencia: true,
      funcoes: [{ cargo: 'Gerente', fce: 13 }, ...repetir('Assessor', 8, 2)],
    },
    {
      id: 'GGPAF-COPAF',
      rotulo: 'COPAF (nova)',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Coordenador', fce: 11 }],
    },
    {
      id: 'GGPAF-PAFPS',
      rotulo: 'PAFPS',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFME',
      rotulo: 'PAFME',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFCO',
      rotulo: 'PAFCO (ex-PAFAL)',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFRE',
      rotulo: 'PAFRE',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-GFPAF',
      rotulo: 'GFPAF',
      pai: 'GGPAF-Sede',
      gerencia: true,
      destaqueAmbar: true,
      funcoes: [
        { cargo: 'Gerente', fce: 13 },
        { cargo: 'Assessor', fce: 8 },
        { cargo: 'Assistente', fce: 4 },
      ],
    },
    {
      id: 'GGPAF-PVAFE',
      rotulo: 'PVAFE',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Portos',
      rotulo: 'Portos e Embarcações',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Aeroportos',
      rotulo: 'Aeroportos e Emp. Aéreas',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Recintos',
      rotulo: 'Recintos',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
  ],
};

/**
 * Organograma da Sede na Proposta da Base (versão enxuta) — EDITÁVEL.
 * Fonte: apresentação PAF em rede, slide 10 atualizado (36 funções · R$ 108.004,51).
 * - GGPAF: Gerente-Geral FCE 15 + 3 Assessores FCE 08.
 * - Coordenações transversais (FCE 10 + 2 Assist. FCE 04 cada):
 *   CMPAF e COVIG (com PVCIV posto virtual à esquerda) à esquerda; COPIS e NAIPE (borda âmbar) à direita.
 * - Gerências (FCE 13 + Assessor FCE 08 + Assist. FCE 04 cada):
 *   GCPAF (COPAF Coord. FCE 08 + PAFPS, PAFME, PAFCO, PAFRE virtuais FCE 06 + Assist. FCE 03);
 *   GFPAF (PVAFE + Recintos + Fronteiras e Portos e Embarcações + Aeroportos e Aeronaves virtuais FCE 06 + Assist. FCE 03).
 */
export const SEDE_PROPOSTA_BASE: PropostaSedeJson = {
  id: 'SEDE-BASE',
  titulo: 'Proposta da Base referente à Sede da GGPAF',
  total_funcoes: 36,
  total_valor: 108004.51,
  unidades: [
    {
      id: 'SEDE-GGPAF',
      rotulo: 'GGPAF · Sede',
      funcoes: [{ cargo: 'Gerente-Geral', fce: 15 }, ...repetir('Assessor', 8, 3)],
    },
    {
      id: 'SEDE-CMPAF',
      rotulo: 'CMPAF',
      pai: 'SEDE-GGPAF',
      staffLado: 'left',
      funcoes: [{ cargo: 'Coordenador', fce: 10 }, ...repetir('Assistente', 4, 2)],
    },
    {
      id: 'SEDE-COVIG',
      rotulo: 'COVIG',
      pai: 'SEDE-GGPAF',
      staffLado: 'left',
      funcoes: [{ cargo: 'Coordenador', fce: 10 }, ...repetir('Assistente', 4, 2)],
    },
    {
      id: 'SEDE-PVCIV',
      rotulo: 'PVCIV',
      pai: 'SEDE-COVIG',
      postoVirtual: true,
      subordinadoLado: 'left',
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }],
    },
    {
      id: 'SEDE-COPIS',
      rotulo: 'COPIS',
      pai: 'SEDE-GGPAF',
      staffLado: 'right',
      funcoes: [{ cargo: 'Coordenador', fce: 10 }, ...repetir('Assistente', 4, 2)],
    },
    {
      id: 'SEDE-NAIPE',
      rotulo: 'NAIPE',
      pai: 'SEDE-GGPAF',
      obs: 'Núcleo de Articulação, Inovação, Projetos e Estratégia',
      destaqueAmbar: true,
      staffLado: 'right',
      funcoes: [{ cargo: 'Coordenador', fce: 10 }, ...repetir('Assistente', 4, 2)],
    },
    {
      id: 'SEDE-GCPAF',
      rotulo: 'GCPAF',
      pai: 'SEDE-GGPAF',
      gerencia: true,
      funcoes: [
        { cargo: 'Gerente', fce: 13 },
        { cargo: 'Assessor', fce: 8 },
        { cargo: 'Assistente', fce: 4 },
      ],
    },
    {
      id: 'SEDE-COPAF',
      rotulo: 'COPAF',
      pai: 'SEDE-GCPAF',
      funcoes: [{ cargo: 'Coordenador', fce: 8 }],
    },
    {
      id: 'SEDE-PAFPS',
      rotulo: 'PAFPS',
      pai: 'SEDE-GCPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
    {
      id: 'SEDE-PAFME',
      rotulo: 'PAFME',
      pai: 'SEDE-GCPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
    {
      id: 'SEDE-PAFCO',
      rotulo: 'PAFCO',
      pai: 'SEDE-GCPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
    {
      id: 'SEDE-PAFRE',
      rotulo: 'PAFRE',
      pai: 'SEDE-GCPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
    {
      id: 'SEDE-GFPAF',
      rotulo: 'GFPAF',
      pai: 'SEDE-GGPAF',
      gerencia: true,
      funcoes: [
        { cargo: 'Gerente', fce: 13 },
        { cargo: 'Assessor', fce: 8 },
        { cargo: 'Assistente', fce: 4 },
      ],
    },
    {
      id: 'SEDE-PVAFE-RF',
      rotulo: 'PVAFE + Recintos + Fronteiras',
      pai: 'SEDE-GFPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
    {
      id: 'SEDE-Portos-Aero',
      rotulo: 'Portos e Embarcações + Aeroportos e Aeronaves',
      pai: 'SEDE-GFPAF',
      postoVirtual: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 6 }, { cargo: 'Assistente', fce: 3 }],
    },
  ],
};
