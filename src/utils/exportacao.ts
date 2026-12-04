import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { formatarBRL } from '../data/fce';
import type { EstadoRegional, RegionalId, ResumoRegional } from '../types/organograma';

function formatarCarimboArquivo(data: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}${pad(data.getMonth() + 1)}${pad(data.getDate())}-${pad(data.getHours())}${pad(data.getMinutes())}`;
}

export function formatarDataHoraBR(data: Date): string {
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportarJsonRegional(
  regionalId: RegionalId,
  regionalNome: string,
  estado: EstadoRegional,
  resumo: ResumoRegional,
) {
  const agora = new Date();
  const payload = {
    aplicacao: 'organograma-paf',
    versao: 1,
    exportado_em: agora.toISOString(),
    regional_id: regionalId,
    regional_nome: regionalNome,
    total_funcoes: resumo.totalFuncoes,
    total_valor_brl: formatarBRL(resumo.totalCentavos),
    total_centavos: resumo.totalCentavos,
    estado,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `organograma-${regionalId.toLowerCase()}-${formatarCarimboArquivo(agora)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function capturarElementoComoPng(elemento: HTMLElement): Promise<string> {
  return toPng(elemento, {
    backgroundColor: '#ffffff',
    pixelRatio: 2,
    cacheBust: true,
    filter: (node) => {
      if (!(node instanceof HTMLElement)) return true;
      return !node.classList.contains('nao-exportar');
    },
  });
}

export async function exportarPngRegional(
  elemento: HTMLElement,
  regionalId: RegionalId,
  regionalNome: string,
): Promise<void> {
  const agora = new Date();
  const dataPng = await capturarElementoComoPng(elemento);

  // Compor cabeçalho e data/hora sobre uma imagem final limpa
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Falha ao montar imagem PNG'));
    img.src = dataPng;
  });

  const barraTopo = 76;
  const barraRodape = 42;
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height + barraTopo + barraRodape;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Contexto 2D indisponível');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0B4F4A';
  ctx.fillRect(0, 0, canvas.width, barraTopo);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Open Sans", Arial, sans-serif';
  ctx.fillText(`PAF em rede — ${regionalId} (${regionalNome})`, 28, 46);
  ctx.font = '20px "Open Sans", Arial, sans-serif';
  ctx.fillStyle = '#CFE3DE';
  const carimbo = `Gerado em ${formatarDataHoraBR(agora)}`;
  const larguraCarimbo = ctx.measureText(carimbo).width;
  ctx.fillText(carimbo, canvas.width - larguraCarimbo - 28, 46);

  ctx.drawImage(img, 0, barraTopo);

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, barraTopo + img.height, canvas.width, barraRodape);
  ctx.fillStyle = '#475569';
  ctx.font = '18px "Open Sans", Arial, sans-serif';
  ctx.fillText(
    'Valores pela tabela FCE (Lei nº 11.526/2007, Anexo I, tabela f, jan/2026). PdE designados: lista da Anvisa, atualizada em 19/11/2026.',
    28,
    barraTopo + img.height + 27,
  );

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `organograma-${regionalId.toLowerCase()}-${formatarCarimboArquivo(agora)}.png`;
  link.click();
}

export async function exportarPdfRegional(
  elemento: HTMLElement,
  regionalId: RegionalId,
  regionalNome: string,
  resumo: ResumoRegional,
): Promise<void> {
  const agora = new Date();
  const dataPng = await capturarElementoComoPng(elemento);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margem = 8;

  pdf.setFillColor(11, 79, 74);
  pdf.rect(0, 0, pageW, 16, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text(`PAF em rede — ${regionalId} (${regionalNome})`, margem, 10);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  const infoDir = `${resumo.totalFuncoes} funcoes · ${formatarBRL(resumo.totalCentavos)} · ${formatarDataHoraBR(agora)}`;
  pdf.text(infoDir, pageW - margem, 10, { align: 'right' });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Falha ao carregar imagem para PDF'));
    img.src = dataPng;
  });

  const areaW = pageW - margem * 2;
  const areaH = pageH - 28;
  const proporcao = Math.min(areaW / img.width, areaH / img.height);
  const desenhaW = img.width * proporcao;
  const desenhaH = img.height * proporcao;
  const offsetX = margem + (areaW - desenhaW) / 2;
  const offsetY = 19 + (areaH - desenhaH) / 2;

  pdf.addImage(dataPng, 'PNG', offsetX, offsetY, desenhaW, desenhaH);

  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(7.5);
  pdf.text(
    'Valores pela tabela FCE (Lei n. 11.526/2007, Anexo I, tabela f, jan/2026). PdE designados: lista da Anvisa, atualizada em 19/11/2026.',
    margem,
    pageH - 4,
  );

  pdf.save(`organograma-${regionalId.toLowerCase()}-${formatarCarimboArquivo(agora)}.pdf`);
}
