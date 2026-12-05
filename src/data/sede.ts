import type { FuncaoJson, NivelFce } from '../types/organograma';

export interface UnidadeSedeJson {
  id: string;
  rotulo: string;
  pai?: string;
  obs?: string;
  destaqueAmbar?: boolean;
  /** Coordenações transversais ligadas diretamente ao eixo da GGPAF */
  staffLado?: 'left' | 'right';
  /** Unidade subordinada exibida lateralmente ao lado do pai (ex.: PVCIV ao lado da COVIG) */
  subordinadoLateral?: boolean;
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
  titulo: 'Organograma proposto pela Sede (GGPAF)',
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
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFME',
      rotulo: 'PAFME',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFCO',
      rotulo: 'PAFCO (ex-PAFAL)',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-PAFRE',
      rotulo: 'PAFRE',
      pai: 'GGPAF-GCPAF',
      destaqueAmbar: true,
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
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Portos',
      rotulo: 'Portos e Embarcações',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Aeroportos',
      rotulo: 'Aeroportos e Empresas Aéreas',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'GGPAF-Recintos',
      rotulo: 'Recintos',
      pai: 'GGPAF-GFPAF',
      destaqueAmbar: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 8 }, { cargo: 'Assistente', fce: 4 }],
    },
  ],
};

/**
 * Organograma da Sede na Proposta da Base — EDITÁVEL.
 * Fonte: apresentação PAF em rede, slide 13 atualizado (28 funções · R$ 95.992,83).
 * - Coordenações transversais ligadas diretamente à GGPAF: CMPAF e COPIS (esquerda), NAIPE (direita).
 * - Duas gerências: GCPAF (PAFPS, PAFME, PAFCO, PAFRE) e GFPAF (COVIG -> PVCIV, PVAFE + Recintos + Fronteiras, Portos + Aeroportos).
 * - Chefes de posto da Sede em FCE 07 por isonomia com os postos da base.
 */
export const SEDE_PROPOSTA_BASE: PropostaSedeJson = {
  id: 'SEDE-BASE',
  titulo: 'Organograma da Sede — Proposta da Base',
  total_funcoes: 28,
  total_valor: 95992.83,
  unidades: [
    {
      id: 'SEDE-GGPAF',
      rotulo: 'GGPAF · Sede',
      funcoes: [{ cargo: 'Gerente-Geral', fce: 15 }, ...repetir('Assessor', 8, 2)],
    },
    {
      id: 'SEDE-CMPAF',
      rotulo: 'CMPAF',
      pai: 'SEDE-GGPAF',
      obs: 'Coordenação transversal',
      staffLado: 'left',
      funcoes: [{ cargo: 'Coordenador', fce: 11 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-COPIS',
      rotulo: 'COPIS',
      pai: 'SEDE-GGPAF',
      obs: 'Coordenação transversal',
      staffLado: 'left',
      funcoes: [{ cargo: 'Coordenador', fce: 11 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-NAIPE',
      rotulo: 'NAIPE',
      pai: 'SEDE-GGPAF',
      obs: 'Núcleo de Articulação, Inovação, Projetos e Estratégia',
      destaqueAmbar: true,
      staffLado: 'right',
      funcoes: [{ cargo: 'Coordenador', fce: 11 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-GCPAF',
      rotulo: 'GCPAF',
      pai: 'SEDE-GGPAF',
      gerencia: true,
      funcoes: [{ cargo: 'Gerente', fce: 13 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-PAFPS',
      rotulo: 'PAFPS',
      pai: 'SEDE-GCPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-PAFME',
      rotulo: 'PAFME',
      pai: 'SEDE-GCPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-PAFCO',
      rotulo: 'PAFCO',
      pai: 'SEDE-GCPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-PAFRE',
      rotulo: 'PAFRE',
      pai: 'SEDE-GCPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-GFPAF',
      rotulo: 'GFPAF',
      pai: 'SEDE-GGPAF',
      gerencia: true,
      funcoes: [{ cargo: 'Gerente', fce: 13 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-COVIG',
      rotulo: 'COVIG',
      pai: 'SEDE-GFPAF',
      funcoes: [{ cargo: 'Coordenador', fce: 11 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-PVCIV',
      rotulo: 'PVCIV',
      pai: 'SEDE-COVIG',
      subordinadoLateral: true,
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }],
    },
    {
      id: 'SEDE-PVAFE-RF',
      rotulo: 'PVAFE + Recintos + Fronteiras',
      pai: 'SEDE-GFPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
    {
      id: 'SEDE-Portos-Aero',
      rotulo: 'Portos + Aeroportos',
      pai: 'SEDE-GFPAF',
      funcoes: [{ cargo: 'Chefe de posto', fce: 7 }, { cargo: 'Assistente', fce: 4 }],
    },
  ],
};
