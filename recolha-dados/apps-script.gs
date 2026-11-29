/**
 * Coluna em Movimento · recolha de dados do estudo
 *
 * Cola este código em Extensões → Apps Script, numa folha de cálculo Google tua,
 * e publica-o como "App da Web" (ver README da app, secção "Recolha de dados").
 * Cada registo enviado pela app passa a ser uma linha na folha "Registos".
 * Só se guardam dados clínicos ligados ao código do participante; nunca nome nem contacto.
 */
const FOLHA = 'Registos';
const COLUNAS = ['recebido_em', 'id', 'codigo', 'tipo', 'data', 'semana', 'fase', 'regiao',
                 'dor_0a10', 'pgic_1a7', 'dor_depois_sessao', 'sessao_parcial', 'consentimento', 'app'];
const PADRAO_CODIGO = /^PZ\d{3}$/;
const TIPOS = ['inicio', 'sessao', 'final', 'retirada'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!PADRAO_CODIGO.test(d.codigo || '') || TIPOS.indexOf(d.tipo) < 0) return resposta({ ok: false });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const folha = ss.getSheetByName(FOLHA) || ss.insertSheet(FOLHA);
    if (folha.getLastRow() === 0) { folha.appendRow(COLUNAS); folha.setFrozenRows(1); }

    // Ignora repetições do mesmo registo (a app pode reenviar se a ligação falhar).
    if (d.id && folha.getLastRow() > 1) {
      const ids = folha.getRange(2, 2, folha.getLastRow() - 1, 1).getValues().flat();
      if (ids.indexOf(d.id) >= 0) return resposta({ ok: true, repetido: true });
    }

    const v = (x) => (x === undefined || x === null) ? '' : x;
    folha.appendRow([new Date(), v(d.id), d.codigo, d.tipo, v(d.data), v(d.semana), v(d.fase), v(d.regiao),
                     v(d.dor), v(d.pgic), v(d.dorComparada), v(d.parcial), v(d.consentimento), v(d.app)]);
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// Abrir o endereço /exec no browser mostra esta página e permite ao dono autorizar o script.
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">Recolha de dados ativa. Folha: ' + ss.getName() + '</p>');
}

function resposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
