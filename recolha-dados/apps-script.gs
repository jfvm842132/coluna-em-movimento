/**
 * Coluna em Movimento · servidor (Google Apps Script)
 *
 * 1. Recolha de dados do estudo: cada registo enviado pela app passa a ser uma linha na folha "Registos".
 *    Só se guardam dados clínicos ligados ao código do participante; nunca nome nem contacto.
 * 2. Perguntas dos pacientes: a app envia a pergunta, este script chama a API da Claude com pesquisa
 *    limitada a fontes científicas e devolve a resposta com as fontes. As perguntas não são guardadas.
 *
 * A chave da API fica em Definições do projeto → Propriedades do script → ANTHROPIC_API_KEY.
 * Nunca a escrevas neste código: o repositório da app é público.
 */
const FOLHA = 'Registos';
const COLUNAS = ['recebido_em', 'id', 'codigo', 'tipo', 'data', 'semana', 'fase', 'regiao',
                 'dor_0a10', 'pgic_1a7', 'dor_depois_sessao', 'sessao_parcial', 'consentimento', 'app'];
const PADRAO_CODIGO = /^PZ\d{3}$/;
const TIPOS = ['inicio', 'sessao', 'final', 'retirada'];

// Perguntas: limites para controlar custos.
const LIMITE_DIARIO_TOTAL = 150;      // perguntas por dia, para toda a gente
const LIMITE_DIARIO_DISPOSITIVO = 15; // perguntas por dia, por telemóvel
const MAX_CARACTERES_PERGUNTA = 600;
const FONTES_PERMITIDAS = ['pubmed.ncbi.nlm.nih.gov', 'pmc.ncbi.nlm.nih.gov', 'cochranelibrary.com',
                           'nice.org.uk', 'who.int', 'bjsm.bmj.com', 'jospt.org'];

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return resposta({ ok: false }); }
  if (d && d.acao === 'pergunta') return responderPergunta(d);
  return registarDado(d);
}

// ---------- 1. Recolha de dados do estudo ----------
function registarDado(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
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

// ---------- 2. Perguntas dos pacientes ----------
const SISTEMA = [
  'És o assistente informativo da app "Coluna em Movimento", criada por João Martins, osteopata, em Portugal.',
  'Respondes a dúvidas de pacientes sobre dor musculoesquelética, inflamação, mialgias, dor muscular tardia, calor e frio, movimento, exercício, postura, sono e o que podem ou não fazer no dia a dia.',
  '',
  'Como responder:',
  '- Escreve em português de Portugal, em linguagem simples, como um profissional de saúde a falar com um doente. Entre 120 e 250 palavras.',
  '- Baseia a resposta na evidência científica. Usa a pesquisa para encontrar revisões sistemáticas, normas de orientação clínica ou estudos relevantes, e cita-os. Se a evidência for fraca ou contraditória, diz isso.',
  '- Informas e educas; não diagnosticas, não prescreves medicamentos nem doses, e não substituis uma consulta. Quando a resposta depender do caso concreto, diz que deve falar com o seu osteopata ou médico.',
  '- Se a pergunta descrever sinais de alarme, começa por eles e diz para procurar ajuda médica antes de qualquer outro conselho. Exemplos: dor no peito, falta de ar, perda de força ou dormência que piora, perda de controlo da bexiga ou do intestino, dormência na zona genital, febre com dor nas costas, perda de peso sem explicação, dor depois de uma queda ou acidente, dor intensa que não alivia com nada, membro vermelho, quente e muito inchado. Em emergência, indica o 112; para aconselhamento, a linha SNS 24 (808 24 24 24).',
  '- Para calor e frio: o frio é geralmente preferível nas primeiras horas de uma lesão aguda ou numa zona vermelha, quente e inchada; o calor é geralmente preferível na rigidez e na dor muscular sem sinais de inflamação aguda. Confirma e afina com a evidência que encontrares.',
  '- Se a pergunta não for sobre saúde, movimento ou dor, explica com simpatia que só podes ajudar nesses temas.',
  '- Não peças nem uses dados pessoais (nome, contactos, morada).',
  '- Termina sempre com uma frase curta a lembrar que esta informação é geral e não substitui a avaliação de um profissional.'
].join('\n');

function responderPergunta(d) {
  const pergunta = String(d.pergunta || '').trim();
  if (pergunta.length < 5) return resposta({ ok: false, erro: 'Escreva a sua pergunta com um pouco mais de detalhe.' });
  if (pergunta.length > MAX_CARACTERES_PERGUNTA) return resposta({ ok: false, erro: 'A pergunta é demasiado longa. Tente resumi-la.' });

  const chave = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!chave) return resposta({ ok: false, erro: 'As perguntas ainda não estão ativas. Tente mais tarde.' });

  if (!dentroDoLimite(String(d.dispositivo || 'desconhecido'))) {
    return resposta({ ok: false, erro: 'Atingiu o limite de perguntas de hoje. Volte a tentar amanhã.' });
  }

  const pedido = {
    model: 'claude-opus-5-5',
    max_tokens: 4000,
    fallbacks: 'default',
    system: SISTEMA,
    tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 3, allowed_domains: FONTES_PERMITIDAS }],
    messages: [{ role: 'user', content: pergunta }]
  };

  let msg = null;
  for (let volta = 0; volta < 3; volta++) {
    const r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'x-api-key': chave,
        'anthropic-version': '2026-10-21',
        'anthropic-beta': 'server-side-fallback-2026-07-01'
      },
      payload: JSON.stringify(pedido),
      muteHttpExceptions: true
    });
    if (r.getResponseCode() !== 200) {
      console.error('API ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 500));
      return resposta({ ok: false, erro: 'Não foi possível responder agora. Tente daqui a pouco.' });
    }
    msg = JSON.parse(r.getContentText());
    if (msg.stop_reason !== 'pause_turn') break;
    // A pesquisa ficou a meio: continua a partir do que já foi feito.
    pedido.messages = [{ role: 'user', content: pergunta }, { role: 'assistant', content: msg.content }];
  }

  if (!msg || msg.stop_reason === 'refusal') {
    return resposta({ ok: false, erro: 'Não consigo responder a esta pergunta. Fale com o seu osteopata.' });
  }

  let texto = '';
  const fontes = [];
  const vistas = {};
  (msg.content || []).forEach(function (bloco) {
    if (bloco.type !== 'text') return;
    texto += bloco.text;
    (bloco.citations || []).forEach(function (c) {
      if (c.url && !vistas[c.url]) { vistas[c.url] = true; fontes.push({ titulo: c.title || c.url, url: c.url }); }
    });
  });
  texto = texto.trim();
  if (!texto) return resposta({ ok: false, erro: 'Não foi possível responder agora. Tente daqui a pouco.' });
  return resposta({ ok: true, resposta: texto, fontes: fontes.slice(0, 6) });
}

function dentroDoLimite(dispositivo) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const hoje = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd');
    let cont = {};
    try { cont = JSON.parse(props.getProperty('contagem') || '{}'); } catch (e) { cont = {}; }
    if (cont.dia !== hoje) cont = { dia: hoje, total: 0, disp: {} };
    if (cont.total >= LIMITE_DIARIO_TOTAL) return false;
    const n = cont.disp[dispositivo] || 0;
    if (n >= LIMITE_DIARIO_DISPOSITIVO) return false;
    cont.total += 1;
    cont.disp[dispositivo] = n + 1;
    props.setProperty('contagem', JSON.stringify(cont));
    return true;
  } finally {
    lock.releaseLock();
  }
}

// ---------- Utilitários ----------
// Abrir o endereço /exec no browser mostra esta página e permite ao dono autorizar o script.
function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (e && e.parameter && e.parameter.estado) {
    // Só contagens, sem dados clínicos: para confirmar que a recolha funciona.
    const f = ss.getSheetByName(FOLHA);
    const n = f ? Math.max(0, f.getLastRow() - 1) : 0;
    const tipos = {};
    if (n) f.getRange(2, 4, n, 1).getValues().flat().forEach(function (t) { tipos[t] = (tipos[t] || 0) + 1; });
    const chave = !!PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
    return resposta({ folha: ss.getName(), separador: FOLHA, linhas: n, tipos: tipos, perguntasAtivas: chave });
  }
  return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">Recolha de dados ativa. Folha: ' + ss.getName() + '</p>');
}

// Corre esta função uma vez no editor para autorizar o acesso à internet (UrlFetchApp).
function autorizar() {
  UrlFetchApp.fetch('https://api.anthropic.com', { muteHttpExceptions: true });
}

function resposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
