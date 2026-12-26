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
                 'dor_0a10', 'pgic_1a7', 'dor_depois_sessao', 'sessao_parcial', 'consentimento', 'app',
                 'grupo', 'local', 'respostas'];
const PADRAO_CODIGO = /^PZ\d{3}$/;
const TIPOS = ['inicio', 'sessao', 'intermedia', 'final', 'retirada'];

// Sorteio: listas em blocos de tamanho variável (4 e 6), uma por local e região principal da dor.
const LOCAIS = ['clinica', 'empresa'];
const REGIOES_SORTEIO = ['cervical', 'lombar'];
const GRUPOS = ['programa', 'espera'];
const TAMANHOS_BLOCO = [4, 6];
const POSICOES_POR_ESTRATO = 120;      // mais do que o necessário (100 participantes no total)
const F_AUTORIZADOS = 'Autorizados';   // código, local, região: o investigador acrescenta depois da avaliação inicial
const F_LISTA = 'Lista';               // a lista do sorteio (esconder e proteger esta folha)
const F_GRUPOS = 'Grupos';             // quem foi sorteado para quê, com data e hora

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
  if (d && d.acao === 'alocar') return alocar(d);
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
    folha.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]);   // garante os cabeçalhos das colunas novas

    // Ignora repetições do mesmo registo (a app pode reenviar se a ligação falhar).
    if (d.id && folha.getLastRow() > 1) {
      const ids = folha.getRange(2, 2, folha.getLastRow() - 1, 1).getValues().flat();
      if (ids.indexOf(d.id) >= 0) return resposta({ ok: true, repetido: true });
    }

    const v = (x) => (x === undefined || x === null) ? '' : x;
    folha.appendRow([new Date(), v(d.id), d.codigo, d.tipo, v(d.data), v(d.semana), v(d.fase), v(d.regiao),
                     v(d.dor), v(d.pgic), v(d.dorComparada), v(d.parcial), v(d.consentimento), v(d.app),
                     v(d.grupo), v(d.local), d.respostas ? JSON.stringify(d.respostas) : '']);
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// ---------- Sorteio (aleatorização central) ----------
// Gera uma sequência equilibrada por blocos de tamanho 4 ou 6 (metade para cada grupo em cada bloco).
function gerarBlocos(n, rnd) {
  const seq = [];
  while (seq.length < n) {
    const tam = TAMANHOS_BLOCO[Math.floor(rnd() * TAMANHOS_BLOCO.length)];
    const bloco = [];
    for (let i = 0; i < tam / 2; i++) { bloco.push(GRUPOS[0]); bloco.push(GRUPOS[1]); }
    for (let i = bloco.length - 1; i > 0; i--) {            // baralhar (Fisher-Yates)
      const j = Math.floor(rnd() * (i + 1));
      const t = bloco[i]; bloco[i] = bloco[j]; bloco[j] = t;
    }
    for (let i = 0; i < bloco.length; i++) seq.push(bloco[i]);
  }
  return seq.slice(0, n);
}

// Menu na folha: gera a lista do sorteio (só uma vez) e esconde-a.
function gerarLista() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(F_LISTA) && ss.getSheetByName(F_LISTA).getLastRow() > 1) {
    ui.alert('A lista do sorteio já existe. Não é gerada outra vez, para não alterar o sorteio.');
    return;
  }
  const f = ss.getSheetByName(F_LISTA) || ss.insertSheet(F_LISTA);
  f.clear();
  f.appendRow(['estrato', 'posicao', 'grupo', 'usado_por', 'usado_em']);
  const linhas = [];
  LOCAIS.forEach(function (loc) {
    REGIOES_SORTEIO.forEach(function (reg) {
      gerarBlocos(POSICOES_POR_ESTRATO, Math.random).forEach(function (g, i) {
        linhas.push([loc + '|' + reg, i + 1, g, '', '']);
      });
    });
  });
  f.getRange(2, 1, linhas.length, 5).setValues(linhas);
  f.setFrozenRows(1);
  f.hideSheet();
  [F_AUTORIZADOS, F_GRUPOS].forEach(function (nome) {
    if (!ss.getSheetByName(nome)) {
      const x = ss.insertSheet(nome);
      x.appendRow(nome === F_AUTORIZADOS ? ['codigo', 'local', 'regiao', 'autorizado_em'] : ['codigo', 'local', 'regiao', 'grupo', 'data_hora']);
      x.setFrozenRows(1);
    }
  });
  ui.alert('Lista gerada e escondida (' + linhas.length + ' posições). Folhas "' + F_AUTORIZADOS + '" e "' + F_GRUPOS + '" criadas.');
}

// Menu na folha: acrescenta um código à folha "Autorizados" depois da avaliação inicial feita pelo investigador.
function autorizarParticipante() {
  const ui = SpreadsheetApp.getUi();
  const r1 = ui.prompt('Autorizar participante', 'Código (por exemplo PZ001):', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  const codigo = r1.getResponseText().trim().toUpperCase();
  if (!PADRAO_CODIGO.test(codigo)) { ui.alert('Código inválido.'); return; }
  const r2 = ui.prompt('Local', 'Escreva: clinica ou empresa', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  const local = r2.getResponseText().trim().toLowerCase();
  const r3 = ui.prompt('Região principal da dor', 'Escreva: cervical ou lombar', ui.ButtonSet.OK_CANCEL);
  if (r3.getSelectedButton() !== ui.Button.OK) return;
  const regiao = r3.getResponseText().trim().toLowerCase();
  if (LOCAIS.indexOf(local) < 0 || REGIOES_SORTEIO.indexOf(regiao) < 0) { ui.alert('Local ou região inválidos.'); return; }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const f = ss.getSheetByName(F_AUTORIZADOS) || ss.insertSheet(F_AUTORIZADOS);
  if (f.getLastRow() === 0) f.appendRow(['codigo', 'local', 'regiao', 'autorizado_em']);
  f.appendRow([codigo, local, regiao, new Date()]);
  ui.alert(codigo + ' autorizado. O participante já pode pedir o grupo na app.');
}

// A app pede o grupo. Só responde se o código tiver sido autorizado depois da avaliação inicial,
// e devolve sempre o mesmo grupo para o mesmo código.
function alocar(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const codigo = String(d.codigo || '').toUpperCase();
    if (!PADRAO_CODIGO.test(codigo)) return resposta({ ok: false, erro: 'codigo' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const fG = ss.getSheetByName(F_GRUPOS), fA = ss.getSheetByName(F_AUTORIZADOS), fL = ss.getSheetByName(F_LISTA);
    if (!fG || !fA || !fL) return resposta({ ok: false, erro: 'indisponivel' });

    if (fG.getLastRow() > 1) {
      const gs = fG.getRange(2, 1, fG.getLastRow() - 1, 5).getValues();
      for (let i = 0; i < gs.length; i++) {
        if (gs[i][0] === codigo) return resposta({ ok: true, grupo: gs[i][3], local: gs[i][1], regiao: gs[i][2], repetido: true });
      }
    }
    let local = '', regiao = '';
    if (fA.getLastRow() > 1) {
      const as = fA.getRange(2, 1, fA.getLastRow() - 1, 3).getValues();
      for (let i = 0; i < as.length; i++) {
        if (String(as[i][0]).toUpperCase() === codigo) { local = String(as[i][1]); regiao = String(as[i][2]); break; }
      }
    }
    if (!local) return resposta({ ok: false, erro: 'nao-autorizado' });

    const estrato = local + '|' + regiao;
    const n = fL.getLastRow() - 1;
    const dados = fL.getRange(2, 1, n, 5).getValues();
    for (let i = 0; i < dados.length; i++) {
      if (dados[i][0] === estrato && !dados[i][3]) {
        const agora = new Date();
        fL.getRange(i + 2, 4, 1, 2).setValues([[codigo, agora]]);
        fG.appendRow([codigo, local, regiao, dados[i][2], agora]);
        return resposta({ ok: true, grupo: dados[i][2], local: local, regiao: regiao });
      }
    }
    return resposta({ ok: false, erro: 'lista-esgotada' });
  } catch (err) {
    return resposta({ ok: false, erro: 'indisponivel' });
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
  '- Escreve em português de Portugal, em linguagem simples, como um profissional de saúde a falar com um doente. Entre 120 e 250 palavras. Se a pergunta pedir a resposta em inglês, responde em inglês simples.',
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

  const props = PropertiesService.getScriptProperties();
  const chaveGemini = props.getProperty('GEMINI_API_KEY');
  const chave = props.getProperty('ANTHROPIC_API_KEY');
  if (!chave && !chaveGemini) return resposta({ ok: false, erro: 'As perguntas ainda não estão ativas. Tente mais tarde.' });

  if (!dentroDoLimite(String(d.dispositivo || 'desconhecido'))) {
    return resposta({ ok: false, erro: 'Atingiu o limite de perguntas de hoje. Volte a tentar amanhã.' });
  }
  if (chaveGemini) return responderComGemini(pergunta, chaveGemini);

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

// Alternativa gratuita: Google Gemini (chave em aistudio.google.com/apikey). Usa a pesquisa do Google para as fontes.
function responderComGemini(pergunta, chave) {
  const modelo = PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL');
  const modelos = modelo ? [modelo] : ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest', 'gemini-flash-latest'];
  let cand = null, ultimo = '';
  // Tenta cada modelo, primeiro com pesquisa do Google (fontes) e depois sem, até haver quota.
  for (let m = 0; m < modelos.length && !cand; m++) {
    for (let p = 0; p < 2 && !cand; p++) {
      const corpo = {
        systemInstruction: { parts: [{ text: SISTEMA }] },
        contents: [{ role: 'user', parts: [{ text: pergunta }] }],
        generationConfig: { maxOutputTokens: 2000 }
      };
      if (p === 0) corpo.tools = [{ google_search: {} }];
      const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + modelos[m] + ':generateContent', {
        method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': chave },
        payload: JSON.stringify(corpo), muteHttpExceptions: true
      });
      if (r.getResponseCode() === 200) {
        const c = (JSON.parse(r.getContentText()).candidates || [])[0];
        if (c && c.content) cand = c;
      } else {
        ultimo = modelos[m] + (p === 0 ? '+pesquisa ' : ' ') + r.getResponseCode() + ': ' + r.getContentText().slice(0, 300);
        console.error('Gemini ' + ultimo);
      }
    }
  }
  if (!cand) return resposta({ ok: false, erro: 'Não foi possível responder agora. Tente daqui a pouco.' });
  const texto = (cand.content.parts || []).map(function (p) { return p.text || ''; }).join('').trim();
  if (!texto) return resposta({ ok: false, erro: 'Não foi possível responder agora. Tente daqui a pouco.' });
  const fontes = [];
  const vistas = {};
  ((cand.groundingMetadata || {}).groundingChunks || []).forEach(function (c) {
    const w = c.web;
    if (w && w.uri && !vistas[w.uri]) { vistas[w.uri] = true; fontes.push({ titulo: w.title || w.uri, url: w.uri }); }
  });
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
    const chave = !!(PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY') || PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY'));
    const nomes = PropertiesService.getScriptProperties().getKeys().filter(function (k) { return k !== 'contagem'; });
    return resposta({ folha: ss.getName(), separador: FOLHA, linhas: n, tipos: tipos, perguntasAtivas: chave, propriedades: nomes });
  }
  return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">Recolha de dados ativa. Folha: ' + ss.getName() + '</p>');
}

// Menu na folha: "Coluna em Movimento → Configurar chave da IA". Guarda a chave nas propriedades do script.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Coluna em Movimento')
    .addItem('Configurar chave da IA', 'configurarChave')
    .addItem('Testar perguntas', 'testarPerguntas')
    .addSeparator()
    .addItem('Gerar a lista do sorteio (uma vez)', 'gerarLista')
    .addItem('Autorizar participante (depois da avaliação inicial)', 'autorizarParticipante')
    .addToUi();
}

function configurarChave() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Chave do Google Gemini (gratuita)', 'Cola aqui a chave (chave do AI Studio). Cria-a em aistudio.google.com/apikey:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const chave = r.getResponseText().trim();
  if (!/^[A-Za-z0-9._-]{20,}$/.test(chave)) { ui.alert('Esta não parece uma chave. Cola só a chave, sem espaços.'); return; }
  PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', chave);
  UrlFetchApp.fetch('https://generativelanguage.googleapis.com', { muteHttpExceptions: true }); // pede a autorização de acesso à internet, se faltar
  ui.alert('Chave guardada. As perguntas na app ficam ativas.');
}

function testarPerguntas() {
  const r = JSON.parse(responderPergunta({ pergunta: 'Devo pôr gelo ou calor numa entorse recente?', dispositivo: 'teste-folha' }).getContent());
  SpreadsheetApp.getUi().alert(r.ok ? 'Funciona. Início da resposta:\n\n' + r.resposta.slice(0, 300) + '…' : 'Erro: ' + r.erro);
}
// Corre esta função uma vez no editor para autorizar o acesso à internet (UrlFetchApp).
function autorizar() {
  UrlFetchApp.fetch('https://api.anthropic.com', { muteHttpExceptions: true });
}

function resposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
