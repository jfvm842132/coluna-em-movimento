(function () {
  "use strict";

  // ---------- Estado guardado no telemóvel ----------
  const CHAVE = "coluna-em-movimento";
  const VAZIO = () => ({ inicio: null, sessoes: [] });
  function ler() {
    try { const v = JSON.parse(localStorage.getItem(CHAVE)); return v && Array.isArray(v.sessoes) ? v : VAZIO(); }
    catch (e) { return VAZIO(); }
  }
  function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem armazenamento: continua só em memória */ } }
  let estado = ler();

  const MAPA = Object.fromEntries(EXERCICIOS.map((e) => [e.id, e]));
  const TOTAL_SESSOES = PROGRAMA.semanas * PROGRAMA.sessoesPorSemana;
  const DIA = 86400000;

  // ---------- Datas e programa ----------
  function meiaNoite(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function semanaDe(data) {
    if (!estado.inicio) return 1;
    return Math.floor((meiaNoite(data) - meiaNoite(estado.inicio)) / DIA / 7) + 1;
  }
  function semanaReal() { return estado.inicio ? semanaDe(new Date()) : 1; }
  function semanaPrograma() { return Math.min(Math.max(semanaReal(), 1), PROGRAMA.semanas); }
  function faseDaSemana(s) { return FASES.find((f) => s >= f.semanas[0] && s <= f.semanas[1]) || FASES[FASES.length - 1]; }
  function sessoesNaSemana(s) { return estado.sessoes.filter((x) => semanaDe(x.data) === s).length; }

  // ---------- Utilitários ----------
  const vista = document.getElementById("vista");
  function esc(t) { return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function dataCurta(iso) { return new Date(iso).toLocaleDateString("pt-PT", { day: "numeric", month: "short" }); }
  let temporizador = null;
  function pararTemporizador() { if (temporizador) { clearInterval(temporizador); temporizador = null; } }

  function videoHTML(ex, modo) {
    const atrib = modo === "sessao" ? "autoplay muted loop playsinline" : "controls playsinline preload=\"metadata\"";
    return `<div class="video-caixa">
      <video src="${esc(ex.video)}" ${atrib} aria-label="Vídeo do exercício ${esc(ex.nome)}"></video>
      <div class="video-vazio" hidden><strong>Vídeo em preparação</strong><span>${esc(ex.nome)}</span></div>
    </div>`;
  }
  function ligarVideos() {
    vista.querySelectorAll(".video-caixa video").forEach((v) => {
      const vazio = v.nextElementSibling;
      v.addEventListener("error", () => { v.hidden = true; vazio.hidden = false; });
    });
  }

  // ---------- Vistas ----------
  function vInicio() {
    const s = semanaPrograma();
    const fase = faseDaSemana(s);
    const nesta = sessoesNaSemana(s);
    const total = estado.sessoes.length;
    const terminou = estado.inicio && semanaReal() > PROGRAMA.semanas;
    const pontos = Array.from({ length: PROGRAMA.sessoesPorSemana }, (_, i) =>
      `<span class="ponto${i < nesta ? " feito" : ""}" aria-hidden="true">${i + 1}</span>`).join("");
    const ultima = estado.sessoes[estado.sessoes.length - 1];

    return `
      <section class="cartao destaque">
        <p class="rotulo">${estado.inicio ? (terminou ? "Programa concluído" : `Semana ${s} de ${PROGRAMA.semanas}`) : "Programa de 12 semanas"}</p>
        <h1>Fase ${fase.numero}: ${esc(fase.nome)}</h1>
        <p>${esc(fase.descricao)}</p>
        <div class="pilha">
          <div class="pontos" role="img" aria-label="${nesta} de ${PROGRAMA.sessoesPorSemana} sessões feitas esta semana">${pontos}</div>
          <p class="secundario numeros">${nesta} de ${PROGRAMA.sessoesPorSemana} sessões esta semana${nesta > PROGRAMA.sessoesPorSemana ? " (bom trabalho, já passou o objetivo)" : ""}</p>
        </div>
        <a class="btn largo" href="#sessao">${nesta >= PROGRAMA.sessoesPorSemana ? "Fazer mais uma sessão" : "Começar a sessão de hoje"}</a>
        ${estado.inicio ? "" : `<p class="aviso-mini">A primeira sessão que fizer marca o início do programa.</p>`}
      </section>

      <section class="cartao">
        <div class="sessao-topo"><h2>Progresso</h2><span class="chip numeros">${total} de ${TOTAL_SESSOES}</span></div>
        <div class="barra" role="img" aria-label="${total} de ${TOTAL_SESSOES} sessões"><span style="width:${Math.min(100, (total / TOTAL_SESSOES) * 100)}%"></span></div>
        <p class="secundario">${ultima ? `Última sessão: ${dataCurta(ultima.data)}.` : "Ainda não fez nenhuma sessão."} Se falhar um dia, pode fazer a sessão noutro dia da mesma semana.</p>
      </section>

      <section class="pilha">
        <p class="rotulo">Na sessão de hoje · cerca de 15 a 20 minutos</p>
        <ol class="lista">${fase.exercicios.map((id, i) => {
          const ex = MAPA[id];
          return `<li><a class="item" href="#ex-${ex.id}"><span class="item-num">${i + 1}</span><span class="item-txt"><strong>${esc(ex.nome)}</strong><span>${esc(ex.regiao)} · ${esc(ex.dose)}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`;
        }).join("")}</ol>
      </section>

      <section class="cartao">
        <h2>Porquê mexer a coluna todos os dias</h2>
        <p>Horas sentado deixam as articulações da coluna quase paradas, e é daí que vem boa parte da rigidez ao fim do dia. Estes exercícios levam cada zona a mover-se em toda a amplitude. Ao fim de algumas semanas, a maioria das pessoas nota que se levanta da cadeira com menos rigidez.</p>
        <p class="secundario">Sabemos que é repetitivo e que vai haver dias sem vontade. Nesses dias, fazer só parte da sessão já ajuda.</p>
      </section>

      <a class="item" href="#instalar"><span class="item-num">↓</span><span class="item-txt"><strong>Instalar e usar sem internet</strong><span>Pôr a app no ecrã do telemóvel e guardar os vídeos</span></span><span class="seta" aria-hidden="true">›</span></a>

      <section class="cartao-logo">
        <img src="icons/logo-completo.png" alt="João Martins, Osteopata" width="560" height="543">
        <p>Programa criado por João Martins, osteopata.</p>
      </section>`;
  }

  function vExercicios() {
    const regioes = [...new Set(EXERCICIOS.map((e) => e.regiao))];
    return `
      <div class="pilha"><h1>Exercícios</h1><p class="secundario">Os ${EXERCICIOS.length} exercícios do programa. Toque num para ver o vídeo e as instruções.</p></div>
      ${regioes.map((r) => `
        <section class="pilha">
          <p class="rotulo">${esc(r)}</p>
          <ul class="lista">${EXERCICIOS.filter((e) => e.regiao === r).map((ex) =>
            `<li><a class="item" href="#ex-${ex.id}"><span class="item-num">${EXERCICIOS.indexOf(ex) + 1}</span><span class="item-txt"><strong>${esc(ex.nome)}</strong><span>${esc(ex.dose)}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`).join("")}</ul>
        </section>`).join("")}`;
  }

  function blocoInstrucoes(ex) {
    return `
      <div class="pilha"><h3>Como fazer</h3><ol class="passos">${ex.passos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol></div>
      <div class="pilha"><h3>Erros comuns</h3><ul class="erros">${ex.erros.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
      <div class="pilha"><h3>O que deve sentir</h3><p>${esc(ex.sentir)}</p></div>`;
  }

  function vDetalhe(id) {
    const ex = MAPA[id];
    if (!ex) return vExercicios();
    return `
      <a class="btn texto" href="#exercicios">‹ Todos os exercícios</a>
      <div class="pilha"><span class="chip">${esc(ex.regiao)}</span><h1>${esc(ex.nome)}</h1><p class="secundario">${esc(ex.dose)}</p></div>
      ${videoHTML(ex, "detalhe")}
      <section class="cartao destaque"><h2>Para que serve</h2><p>${esc(ex.paraQue)}</p></section>
      <section class="cartao">${blocoInstrucoes(ex)}</section>`;
  }

  function vSeguranca() {
    return `
      <div class="pilha"><h1>Segurança</h1><p class="secundario">Leia antes da primeira sessão.</p></div>
      <section class="cartao destaque">
        <h2>O que é normal</h2>
        <p>Um ligeiro desconforto durante o movimento, que passa pouco depois, é normal e esperado nas primeiras semanas. Mover-se não estraga a coluna: é assim que ela se mantém saudável.</p>
      </section>
      <section class="cartao alerta">
        <p class="rotulo">Pare e contacte quem o acompanha</p>
        <ul class="erros">
          <li>A dor aumenta 2 ou mais pontos (numa escala de 0 a 10) e não alivia em 24 horas.</li>
          <li>Aparece formigueiro, dormência ou perda de força nos braços ou nas pernas.</li>
          <li>A dor espalha-se para os braços ou para as pernas.</li>
          <li>Sente tonturas durante os exercícios do pescoço.</li>
        </ul>
      </section>
      <section class="cartao alerta">
        <p class="rotulo">Procure ajuda médica urgente</p>
        <ul class="erros">
          <li>Perda de controlo da bexiga ou do intestino.</li>
          <li>Dormência na zona entre as pernas.</li>
          <li>Fraqueza nas pernas que vai piorando.</li>
          <li>Dor nas costas com febre, ou com perda de peso sem explicação.</li>
        </ul>
      </section>
      <section class="cartao">
        <h2>Esta app não substitui uma consulta</h2>
        <p>Os exercícios são para dor cervical ou lombar mecânica, ou seja, que varia com a postura e o movimento. Se ainda não foi avaliado por um profissional de saúde, faça-o antes de começar.</p>
      </section>`;
  }

  // ---------- Sessão guiada ----------
  let sessao = null; // { fase, lista, i, serie, passo: "ex" | "pausa" | "dor" | "fim", parcial, dor }

  function novaSessao() {
    const fase = faseDaSemana(semanaPrograma());
    sessao = { fase, lista: fase.exercicios.slice(), i: 0, serie: 1, passo: "ex", parcial: false, dor: null };
  }

  function vSessao() {
    if (!sessao) {
      const fase = faseDaSemana(semanaPrograma());
      return `
        <div class="pilha"><p class="rotulo">Fase ${fase.numero} · ${esc(fase.nome)}</p><h1>Sessão de hoje</h1>
        <p class="secundario">${fase.exercicios.length} exercícios, ${fase.series} séries de cada, com uma pausa curta entre eles. Cerca de 15 a 20 minutos.</p></div>
        <ol class="lista">${fase.exercicios.map((id, i) => `<li><div class="item"><span class="item-num">${i + 1}</span><span class="item-txt"><strong>${esc(MAPA[id].nome)}</strong><span>${esc(MAPA[id].dose)}</span></span></div></li>`).join("")}</ol>
        <button class="btn largo" id="comecar" type="button">Começar</button>
        <p class="aviso-mini">Pode fazê-la em casa ou no trabalho. Precisa de uma cadeira e de um espaço no chão.</p>`;
    }

    const n = sessao.lista.length;
    const progresso = `<div class="barra" role="img" aria-label="Exercício ${Math.min(sessao.i + 1, n)} de ${n}"><span style="width:${(sessao.i / n) * 100}%"></span></div>`;

    if (sessao.passo === "pausa") {
      const prox = MAPA[sessao.lista[sessao.i]];
      return `${progresso}
        <section class="cartao destaque pausa">
          <p class="rotulo">Pausa</p>
          <div class="contador" id="contador" aria-live="polite">${PROGRAMA.pausaSegundos}</div>
          <p>A seguir: <strong>${esc(prox.nome)}</strong></p>
          <button class="btn sec" id="saltar" type="button">Continuar já</button>
        </section>`;
    }

    if (sessao.passo === "dor") {
      return `
        <section class="cartao destaque">
          <p class="rotulo">${sessao.parcial ? "Sessão terminada mais cedo" : "Sessão concluída"}</p>
          <h1>Como está a dor, comparada com antes da sessão?</h1>
          <div class="opcoes-dor">
            <button class="btn sec" type="button" data-dor="melhor">Melhor</button>
            <button class="btn sec" type="button" data-dor="igual">Igual</button>
            <button class="btn sec" type="button" data-dor="pior">Pior</button>
          </div>
        </section>`;
    }

    if (sessao.passo === "fim") {
      const s = semanaPrograma();
      const aviso = sessao.dor === "pior" ? `
        <section class="cartao alerta">
          <p class="rotulo">Atenção à dor</p>
          <p>Um aumento ligeiro que passa em poucas horas é comum no início. Se a dor subir 2 ou mais pontos e não aliviar em 24 horas, ou se aparecer formigueiro ou perda de força, pare os exercícios e contacte quem o acompanha.</p>
          <a href="#seguranca">Ver regras de segurança</a>
        </section>` : "";
      return `
        <section class="cartao destaque">
          <p class="rotulo">Registado</p>
          <h1>Bom trabalho.</h1>
          <p class="numeros">Esta semana: ${sessoesNaSemana(s)} de ${PROGRAMA.sessoesPorSemana} sessões. No total: ${estado.sessoes.length} de ${TOTAL_SESSOES}.</p>
        </section>
        ${aviso}
        <a class="btn largo" href="#inicio" id="voltar">Voltar ao início</a>`;
    }

    const ex = MAPA[sessao.lista[sessao.i]];
    return `${progresso}
      <div class="sessao-topo"><p class="rotulo numeros">Exercício ${sessao.i + 1} de ${n}</p><button class="btn texto" id="terminar" type="button">Terminar</button></div>
      <h1>${esc(ex.nome)}</h1>
      ${videoHTML(ex, "sessao")}
      <section class="cartao">
        <p class="serie numeros">Série ${sessao.serie} de ${sessao.fase.series} · ${esc(ex.dose)}</p>
        <p class="secundario">${esc(ex.sentir)}</p>
        <details class="como"><summary>Como fazer</summary>${blocoInstrucoes(ex)}</details>
      </section>
      <button class="btn largo" id="feito" type="button">${sessao.serie < sessao.fase.series ? "Série feita" : (sessao.i + 1 < n ? "Exercício feito" : "Terminar sessão")}</button>`;
  }

  function avancar() {
    if (sessao.serie < sessao.fase.series) { sessao.serie++; }
    else if (sessao.i + 1 < sessao.lista.length) { sessao.i++; sessao.serie = 1; sessao.passo = "pausa"; }
    else { sessao.i = sessao.lista.length; sessao.passo = "dor"; }
    desenhar();
    window.scrollTo(0, 0);
  }

  function registar(dor) {
    const agora = new Date().toISOString();
    if (!estado.inicio) estado.inicio = agora;
    estado.sessoes.push({ data: agora, fase: sessao.fase.numero, dor, parcial: sessao.parcial });
    gravar();
    sessao.dor = dor;
    sessao.passo = "fim";
    desenhar();
  }

  function ligarSessao() {
    const q = (id) => document.getElementById(id);
    if (q("comecar")) q("comecar").onclick = () => { novaSessao(); desenhar(); };
    if (q("feito")) q("feito").onclick = avancar;
    if (q("terminar")) q("terminar").onclick = () => { sessao.parcial = true; sessao.passo = "dor"; desenhar(); };
    vista.querySelectorAll("[data-dor]").forEach((b) => (b.onclick = () => registar(b.dataset.dor)));
    if (q("voltar")) q("voltar").onclick = () => { sessao = null; };
    if (sessao && sessao.passo === "pausa") {
      let resta = PROGRAMA.pausaSegundos;
      const fimPausa = () => { pararTemporizador(); sessao.passo = "ex"; desenhar(); };
      q("saltar").onclick = fimPausa;
      temporizador = setInterval(() => {
        resta--;
        const c = q("contador");
        if (c) c.textContent = resta;
        if (resta <= 0) fimPausa();
      }, 1000);
    }
  }

  // ---------- Instalar e vídeos sem internet ----------
  let pedidoInstalar = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedidoInstalar = e; if (location.hash === "#instalar") desenhar(); });
  const instalada = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  let confirmarApagar = false;

  function vInstalar() {
    return `
      <div class="pilha"><h1>Instalar e usar sem internet</h1></div>
      <section class="cartao destaque">
        <h2>${instalada() ? "A app já está instalada" : "Pôr a app no ecrã do telemóvel"}</h2>
        ${pedidoInstalar && !instalada() ? `<button class="btn largo" id="instalar" type="button">Instalar app</button>` : ""}
        <div class="pilha"><h3>iPhone</h3><ol class="passos"><li>Abra este endereço no Safari.</li><li>Toque no botão Partilhar (o quadrado com a seta para cima).</li><li>Escolha “Adicionar ao ecrã principal” e confirme.</li></ol></div>
        <div class="pilha"><h3>Android</h3><ol class="passos"><li>Abra este endereço no Chrome.</li><li>Toque no menu ⋮ no canto superior direito.</li><li>Escolha “Instalar app” ou “Adicionar ao ecrã principal”.</li></ol></div>
      </section>
      <section class="cartao">
        <h2>Vídeos sem internet</h2>
        <p>Guarde os vídeos no telemóvel uma vez, com Wi-Fi, e depois pode fazer as sessões em qualquer sítio.</p>
        <p class="secundario numeros" id="estado-videos">A verificar…</p>
        <button class="btn largo" id="guardar-videos" type="button">Guardar vídeos no telemóvel</button>
      </section>
      <section class="cartao">
        <h2>O seu registo</h2>
        <p class="secundario">As sessões ficam guardadas só neste telemóvel.</p>
        ${confirmarApagar ? `
          <div class="confirmar"><p><strong>Apagar todas as sessões registadas?</strong> Não é possível desfazer.</p>
          <div class="linha-btns"><button class="btn" id="apagar-sim" type="button">Apagar</button><button class="btn sec" id="apagar-nao" type="button">Cancelar</button></div></div>`
        : `<button class="btn sec" id="apagar" type="button">Apagar registo e recomeçar</button>`}
      </section>`;
  }

  const urlVideo = (ex) => new URL(ex.video, location.href).href;

  async function estadoVideos() {
    const el = document.getElementById("estado-videos");
    if (!el) return;
    if (!("caches" in window)) { el.textContent = "Este browser não permite guardar vídeos."; return; }
    try {
      const cache = await caches.open("videos-v1");
      let n = 0;
      for (const ex of EXERCICIOS) if (await cache.match(urlVideo(ex))) n++;
      el.textContent = `${n} de ${EXERCICIOS.length} vídeos guardados neste telemóvel.`;
    } catch (e) { el.textContent = "Não foi possível verificar os vídeos guardados."; }
  }

  async function guardarVideos(botao) {
    const el = document.getElementById("estado-videos");
    botao.disabled = true;
    let ok = 0, falta = 0;
    try {
      const cache = await caches.open("videos-v1");
      for (const [i, ex] of EXERCICIOS.entries()) {
        el.textContent = `A guardar ${i + 1} de ${EXERCICIOS.length}…`;
        try {
          const r = await fetch(urlVideo(ex), { cache: "reload" });
          if (r.ok) { await cache.put(urlVideo(ex), r); ok++; } else { falta++; }
        } catch (e) { falta++; }
      }
      el.textContent = `${ok} de ${EXERCICIOS.length} vídeos guardados.` + (falta ? ` ${falta} ainda não estão disponíveis.` : "");
    } catch (e) {
      el.textContent = "Não foi possível guardar. Verifique a ligação e o espaço livre e tente outra vez.";
    }
    botao.disabled = false;
  }

  function ligarInstalar() {
    const q = (id) => document.getElementById(id);
    if (q("instalar")) q("instalar").onclick = async () => { pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; desenhar(); };
    if (q("guardar-videos")) q("guardar-videos").onclick = (e) => guardarVideos(e.currentTarget);
    if (q("apagar")) q("apagar").onclick = () => { confirmarApagar = true; desenhar(); };
    if (q("apagar-nao")) q("apagar-nao").onclick = () => { confirmarApagar = false; desenhar(); };
    if (q("apagar-sim")) q("apagar-sim").onclick = () => { estado = VAZIO(); gravar(); confirmarApagar = false; sessao = null; desenhar(); };
    estadoVideos();
  }

  // ---------- Navegação ----------
  function rotaAtual() { return (location.hash || "#inicio").slice(1) || "inicio"; }

  function desenhar() {
    pararTemporizador();
    const r = rotaAtual();
    let html, separador;
    if (r.startsWith("ex-")) { html = vDetalhe(r.slice(3)); separador = "exercicios"; }
    else if (r === "exercicios") { html = vExercicios(); separador = "exercicios"; }
    else if (r === "sessao") { html = vSessao(); separador = "sessao"; }
    else if (r === "seguranca") { html = vSeguranca(); separador = "seguranca"; }
    else if (r === "instalar") { html = vInstalar(); separador = "inicio"; }
    else { html = vInicio(); separador = "inicio"; }
    vista.innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === separador) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    ligarVideos();
    if (r === "sessao") ligarSessao();
    if (r === "instalar") ligarInstalar();
  }

  window.addEventListener("hashchange", () => { confirmarApagar = false; if (sessao && sessao.passo === "fim") sessao = null; desenhar(); window.scrollTo(0, 0); vista.focus({ preventScroll: true }); });
  desenhar();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();
