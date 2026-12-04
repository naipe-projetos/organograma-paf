/**
 * Registro automático de acessos (Mapa PAF e Organograma PAF) e propostas de organograma.
 * Retrocompatível com a planilha existente de "mapa-cobertura-paf":
 *   - Acessos (sem campo tipo) continuam sendo gravados na aba principal.
 *   - Propostas enviadas pelo botão "Enviar minha proposta" (tipo === "proposta_organograma")
 *     são gravadas automaticamente na aba separada "Propostas Organograma".
 *
 * Como atualizar na Planilha Google:
 *   1. Abra a planilha de controle > Extensões > Apps Script.
 *   2. Substitua o código por este e salve (Ctrl+S).
 *   3. Clique em Implantar > Gerenciar implantações > Editar (ícone de lápis) >
 *      Versão: Nova versão > Implantar (mantém exatamente a mesma URL /exec).
 */
function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var dados = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var agora = Utilities.formatDate(new Date(), "America/Sao_Paulo", "dd/MM/yyyy HH:mm:ss");

    if (dados.tipo === "proposta_organograma") {
      var abaPropostas = ss.getSheetByName("Propostas Organograma");
      if (!abaPropostas) {
        abaPropostas = ss.insertSheet("Propostas Organograma");
      }

      if (abaPropostas.getLastRow() === 0) {
        abaPropostas.appendRow([
          "Data e Hora (Brasília)",
          "Regional",
          "Nome",
          "Unidade / Setor",
          "Município / UF",
          "Total Funções",
          "Valor Regional",
          "Diferença vs. Base",
          "Total Nacional",
          "Resumo das Alterações",
          "JSON da Regional"
        ]);
        abaPropostas.getRange(1, 1, 1, 11).setFontWeight("bold");
        abaPropostas.setFrozenRows(1);
      }

      abaPropostas.appendRow([
        agora,
        dados.regional_id || "-",
        dados.nome || "-",
        dados.unidade || "-",
        (dados.municipio_informado || "-") + "/" + (dados.uf_informada || "-"),
        dados.total_funcoes || 0,
        dados.total_valor_brl || "-",
        dados.diferenca_base_brl || "-",
        dados.total_nacional_brl || "-",
        dados.resumo_alteracoes || "-",
        dados.proposta_json || "{}"
      ]);

      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, destino: "Propostas Organograma" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Data e Hora (Brasília)",
        "Nome",
        "Unidade / Setor",
        "Município (Informado)",
        "UF (Informada)",
        "Cidade (via IP)",
        "Estado (via IP)",
        "País (via IP)",
        "Navegador / Dispositivo",
        "Página / Regional"
      ]);
      sheet.getRange(1, 1, 1, 10).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      agora,
      dados.nome || "-",
      dados.unidade || "-",
      dados.municipio_informado || "-",
      dados.uf_informada || "-",
      dados.cidade_ip || "-",
      dados.estado_ip || "-",
      dados.pais_ip || "-",
      dados.navegador || "-",
      (dados.crpaf_escolhida ? dados.crpaf_escolhida + " | " : "") + (dados.pagina || "-")
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, destino: "Acessos" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, erro: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput("Registro de acessos e propostas PAF/Anvisa ativo.");
}
