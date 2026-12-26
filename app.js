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
      <div class="video-vazio" hidden>${ILU.ex(ex.id)}<strong>Vídeo em preparação</strong><span>${esc(ex.nome)}</span></div>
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
      <section class="cartao hero">
        ${ILU.hero()}
        <p class="rotulo">${estado.inicio ? (terminou ? "Programa concluído" : `Semana ${s} de ${PROGRAMA.semanas}`) : "Programa de 12 semanas"}</p>
        <h1>${esc(fase.nome)}</h1>
        <p>${esc(fase.descricao)}</p>
        <div class="pilha">
          <div class="pontos" role="img" aria-label="${nesta} de ${PROGRAMA.sessoesPorSemana} sessões feitas esta semana">${pontos}</div>
          <p class="secundario numeros">${nesta} de ${PROGRAMA.sessoesPorSemana} sessões esta semana${nesta > PROGRAMA.sessoesPorSemana ? " (bom trabalho, já passou o objetivo)" : ""}</p>
        </div>
        <a class="btn largo" href="#sessao">${nesta >= PROGRAMA.sessoesPorSemana ? "Fazer mais uma sessão" : "Começar a sessão de hoje"}</a>
        ${estado.inicio ? "" : `<p class="aviso-mini">A primeira sessão que fizer marca o início do programa.</p>`}
      </section>

      ${cartaoEstudoInicio()}

      <section class="cartao">
        <div class="sessao-topo"><h2>Progresso</h2><span class="chip numeros">${total} de ${TOTAL_SESSOES}</span></div>
        <div class="barra" role="img" aria-label="${total} de ${TOTAL_SESSOES} sessões"><span style="width:${Math.min(100, (total / TOTAL_SESSOES) * 100)}%"></span></div>
        <p class="secundario">${estado.inicio ? `Início do programa: ${dataCurta(estado.inicio)}. ` : ""}${ultima ? `Última sessão: ${dataCurta(ultima.data)}.` : "Ainda não fez nenhuma sessão."} Se falhar um dia, pode fazer a sessão noutro dia da mesma semana.</p>
      </section>

      <section class="pilha">
        <p class="rotulo">Em todas as sessões · cerca de 20 minutos</p>
        <ol class="lista">${fase.exercicios.map((id, i) => {
          const ex = MAPA[id];
          return `<li><a class="item" href="#ex-${ex.id}"><span class="item-num com-ilu">${ILU.ex(ex.id)}</span><span class="item-txt"><strong>${i + 1}. ${esc(ex.nome)}</strong><span>${esc(ex.regiao)} · ${esc(ex.dose)}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`;
        }).join("")}</ol>
      </section>

      <section class="cartao">
        <h2>Porquê mexer a coluna todos os dias</h2>
        ${estado.razao ? `<div class="razao"><p class="rotulo">A sua razão</p><p>“${esc(estado.razao)}”</p></div>` : ""}
        <p>Horas sentado deixam a coluna quase parada, e é daí que vem boa parte da rigidez ao fim do dia. Mantê-la a mexer alivia hoje e ajuda a evitar que a dor apareça ou volte.</p>
        <p class="secundario">Sabemos que nem sempre há tempo ou vontade. Faça a sessão quando lhe der mais jeito, 4 vezes por semana, e nos dias difíceis fazer só parte dela já ajuda.</p>
        <a class="btn sec largo" href="#porque">${estado.razao ? "Ler porquê e rever a sua razão" : "Ler porquê e escrever a sua razão"}</a>
      </section>

      <a class="item" href="#instalar"><span class="item-num">↓</span><span class="item-txt"><strong>Instalar no telemóvel</strong><span>Pôr a app no ecrã principal, como uma app normal</span></span><span class="seta" aria-hidden="true">›</span></a>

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
            `<li><a class="item" href="#ex-${ex.id}"><span class="item-num com-ilu">${ILU.ex(ex.id)}</span><span class="item-txt"><strong>${EXERCICIOS.indexOf(ex) + 1}. ${esc(ex.nome)}</strong><span>${esc(ex.dose)}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`).join("")}</ul>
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
      <div class="cab-ex"><div class="ilu-grande">${ILU.ex(ex.id)}</div><div class="pilha"><span class="chip">${esc(ex.regiao)}</span><h1>${esc(ex.nome)}</h1><p class="secundario">${esc(ex.dose)}</p></div></div>
      ${videoHTML(ex, "detalhe")}
      <section class="cartao destaque"><h2>Para que serve</h2><p>${esc(ex.paraQue)}</p></section>
      <section class="cartao">${blocoInstrucoes(ex)}</section>`;
  }

  function vSeguranca() {
    return `
      <div class="pilha"><h1>Segurança</h1><p class="secundario">Leia antes da primeira sessão.</p></div>
      <section class="cartao destaque">
        <div class="tit-ilu">${ILU.sec("ok")}<h2>O que é normal</h2></div>
        <p>Um ligeiro desconforto durante o movimento, que passa pouco depois, é normal e esperado nas primeiras semanas. Mover-se não estraga a coluna: é assim que ela se mantém saudável.</p>
      </section>
      <section class="cartao alerta">
        <div class="tit-ilu">${ILU.sec("pare")}<p class="rotulo">Pare e contacte quem o acompanha</p></div>
        <ul class="erros">
          <li>A dor aumenta 2 ou mais pontos (numa escala de 0 a 10) e não alivia em 24 horas.</li>
          <li>Aparece formigueiro, dormência ou perda de força nos braços ou nas pernas.</li>
          <li>A dor espalha-se para os braços ou para as pernas.</li>
          <li>Sente tonturas durante os exercícios do pescoço.</li>
        </ul>
      </section>
      <section class="cartao alerta">
        <div class="tit-ilu">${ILU.sec("urgente")}<p class="rotulo">Procure ajuda médica urgente</p></div>
        <ul class="erros">
          <li>Perda de controlo da bexiga ou do intestino.</li>
          <li>Dormência na zona entre as pernas.</li>
          <li>Fraqueza nas pernas que vai piorando.</li>
          <li>Dor nas costas com febre, ou com perda de peso sem explicação.</li>
        </ul>
      </section>
      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("escudo")}<h2>Esta app não substitui uma consulta</h2></div>
        <p>Os exercícios são para dor cervical ou lombar mecânica, ou seja, que varia com a postura e o movimento. Se ainda não foi avaliado por um profissional de saúde, faça-o antes de começar.</p>
      </section>`;
  }

  // ---------- Porquê fazer os exercícios ----------
  // Texto baseado na revisão "Explicar para que se cumpra" (João Martins, FMH, 2027):
  // explicação do corpo + benefício que a pessoa sente + prevenção sem medo, linguagem que propõe
  // em vez de ordenar, escolha, reconhecer que custa, como retomar e uma razão escrita pela própria pessoa.
  function vPorque() {
    return `
      <a class="btn texto" href="#inicio">‹ Início</a>
      <div class="pilha"><h1>Porquê fazer estes exercícios</h1><p class="secundario">Dois minutos de leitura, em três partes: a razão, o reconhecer que custa, e a escolha que é sua. Volte aqui nos dias em que custar mais.</p></div>

      <section class="cartao destaque">
        <div class="tit-ilu">${ILU.sec("razao")}<h2>1. A razão</h2></div>
        <p>Horas sentado deixam a coluna quase parada na mesma posição. As articulações e os músculos habituam-se a mover pouco, e é daí que vem boa parte da rigidez e do desconforto ao fim do dia.</p>
        <p>Cada exercício leva uma zona da coluna a mover-se em toda a amplitude, devagar e sem carga. Mexer-se não estraga a coluna: ela é forte e foi feita para se mover.</p>
        <p>Quando a coluna se mexe, os músculos recebem mais sangue e oxigénio, e as articulações e os discos são mais bem nutridos, porque o movimento ajuda os nutrientes a chegar lá. Com isso a rigidez diminui e, em muitas pessoas, a dor também. É por isso que vale a pena fazer os exercícios e continuar a fazê-los, mesmo quando já se sente melhor: é assim que a coluna se mantém ágil, com boa mobilidade.</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("ver")}<h2>O que vai notar</h2></div>
        <p>Ao fim de algumas semanas, a maioria das pessoas nota que se levanta da cadeira com menos rigidez e chega ao fim do dia com menos desconforto. Na dor lombar que dura há muito tempo, o exercício é dos tratamentos com melhor prova de que reduz a dor.</p>
        <p>Escolha um sinal seu para ir verificando. Por exemplo: rodar a cabeça para fazer marcha-atrás no carro, ou levantar-se da secretária sem ficar “preso”.</p>
      </section>

      <section class="cartao">
        <h2>Evitar problemas maiores</h2>
        <p>Os exercícios não servem só para hoje. Num estudo com 567 trabalhadores de escritório sem dor no pescoço, mas com o pescoço já rígido ou pouco resistente, quem fez alongamentos todos os dias e treino do pescoço duas vezes por semana teve menos de metade dos casos novos de dor ao fim de um ano: 12 em cada 100, contra 27 em cada 100.</p>
        <p>Manter a coluna a mexer é uma forma de cuidar dela antes de a dor aparecer ou voltar. Não é para ter medo: é só devolver-lhe o movimento que as horas sentado lhe tiram.</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("custa")}<h2>2. Sabemos que custa</h2></div>
        <p>Nem sempre há tempo, espaço ou vontade. Depois de um dia de trabalho, fazer exercícios é a última coisa que apetece a muita gente, e isso é normal. Não é falta de força de vontade. Por isso mesmo é que vale a pena lembrar porquê: a coluna agradece, e os efeitos vêm da regularidade, não de uma sessão perfeita.</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("escolha")}<h2>3. A escolha é sua</h2></div>
        <p>Abra a app quando lhe der mais jeito. Pode ser enquanto o jantar está ao lume, antes do banho, ou num intervalo livre de 15 a 20 minutos. O que importa é fazer a sessão 4 vezes por semana, e é você quem escolhe os dias e as horas.</p>
        <ul class="passos">
          <li>Escolha a hora e o sítio que lhe der mais jeito: casa, trabalho ou ginásio.</li>
          <li>Nos dias sem vontade, fazer só parte da sessão já conta.</li>
          <li>Se falhar um dia, não perdeu nada. Faça a sessão noutro dia da mesma semana.</li>
          <li>Se um exercício lhe causar dor que não passa, deixe-o de lado e fale com quem o acompanha.</li>
        </ul>
      </section>

      <section class="cartao destaque">
        <h2>A sua razão</h2>
        <p>O que quer voltar a fazer, ou fazer melhor, quando a coluna se mexer melhor? Escreva numa frase. Vai vê-la no início da app.</p>
        <textarea id="razao" class="caixa-pergunta" maxlength="200" placeholder="Por exemplo: pegar no meu filho ao colo sem dores nas costas.">${esc(estado.razao || "")}</textarea>
        <button class="btn largo" id="guardar-razao" type="button">Guardar a minha razão</button>
        <p class="aviso-mini" id="razao-estado" aria-live="polite">Fica só neste telemóvel. Não é enviada para o estudo.</p>
      </section>

      <p class="aviso-mini">Fontes: Hayden et al., 2021 (Cochrane); Sihawong et al., 2014; Vlaeyen &amp; Linton, 2000. Estrutura em três partes (razão, reconhecer o que custa, escolha) segundo Deci et al., 1994; técnicas de apoio à autonomia segundo Teixeira et al., 2020. Texto baseado na revisão “Explicar para que se cumpra”, de João Martins (FMH, 2027).</p>`;
  }

  function ligarPorque() {
    const b = document.getElementById("guardar-razao");
    if (!b) return;
    b.onclick = () => {
      const t = document.getElementById("razao").value.trim();
      if (t) estado.razao = t; else delete estado.razao;
      gravar();
      const msg = document.getElementById("razao-estado");
      if (msg) msg.textContent = t ? "Guardada. Vai vê-la no início da app." : "Apagada.";
    };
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
        <div class="pilha"><p class="rotulo">${esc(fase.nome)}</p><h1>Sessão de hoje</h1>
        <p class="secundario">${fase.exercicios.length} exercícios, ${fase.series} séries de cada, com uma pausa curta entre eles. Cerca de 20 minutos.</p></div>
        <ol class="lista">${fase.exercicios.map((id, i) => `<li><div class="item"><span class="item-num com-ilu">${ILU.ex(id)}</span><span class="item-txt"><strong>${i + 1}. ${esc(MAPA[id].nome)}</strong><span>${esc(MAPA[id].dose)}</span></span></div></li>`).join("")}</ol>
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
          ${ILU.respirar()}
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
        <section class="cartao destaque centro">
          ${ILU.festa()}
          <p class="rotulo">Registado</p>
          <h1>Bom trabalho.</h1>
          <p class="numeros">Esta semana: ${sessoesNaSemana(s)} de ${PROGRAMA.sessoesPorSemana} sessões. No total: ${estado.sessoes.length} de ${TOTAL_SESSOES}.</p>
          ${estado.razao ? `<p class="secundario">Mais um passo para: “${esc(estado.razao)}”</p>` : ""}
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
    if (participante()) enviar("sessao", { fase: sessao.fase.numero, dorComparada: dor, parcial: sessao.parcial });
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
      <div class="pilha"><h1>Instalar no telemóvel</h1></div>
      <section class="cartao destaque">
        <h2>${instalada() ? "A app já está instalada" : "Pôr a app no ecrã do telemóvel"}</h2>
        ${pedidoInstalar && !instalada() ? `<button class="btn largo" id="instalar" type="button">Instalar app</button>` : ""}
        <div class="pilha"><h3>iPhone</h3><ol class="passos"><li>Abra este endereço no Safari.</li><li>Toque no botão Partilhar (o quadrado com a seta para cima).</li><li>Escolha “Adicionar ao ecrã principal” e confirme.</li></ol></div>
        <div class="pilha"><h3>Android</h3><ol class="passos"><li>Abra este endereço no Chrome.</li><li>Toque no menu ⋮ no canto superior direito.</li><li>Escolha “Instalar app” ou “Adicionar ao ecrã principal”.</li></ol></div>
      </section>
      <p class="aviso-mini">Depois de instalada, a app abre a partir do ícone no ecrã, como qualquer outra. Os vídeos precisam de ligação à internet.</p>`;
  }

  // Página de gestão: só para o autor, sem ligação em nenhum menu (endereço #gestao).
  function vGestao() {
    return `
      <div class="pilha"><p class="rotulo">Gestão</p><h1>Ferramentas do autor</h1><p class="secundario">Esta página não aparece nos menus da app.</p></div>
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

  // ---------- Estudo: adesão, consentimento, partilha e avaliação final ----------
  // Só se partilham dados clínicos ligados a um código de participante. Nunca nome, contacto ou localização.
  const REGIOES = { cervical: "Pescoço (cervical)", lombar: "Zona lombar" };
  const PGIC = ["Muito pior", "Pior", "Ligeiramente pior", "Sem alterações", "Ligeiramente melhor", "Melhor", "Muito melhor"];
  let inscricao = null;      // { passo: 1 | 2 | 3, codigo, regiao, dor, aceite }
  let avaliacao = null;      // { dor, pgic }
  let confirmarRetirada = false;

  const participante = () => !!(estado.estudo && estado.estudo.ativo);
  const diasDesdeInicioEstudo = () => estado.estudo ? Math.floor((meiaNoite(new Date()) - meiaNoite(estado.estudo.inicio)) / DIA) : 0;
  const avaliacaoDisponivel = () => participante() && !estado.estudo.final && diasDesdeInicioEstudo() >= ESTUDO.diasAvaliacaoFinal;

  function novoId() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }

  function enviar(tipo, dados) {
    if (!estado.estudo) return;
    if (!Array.isArray(estado.fila)) estado.fila = [];
    estado.fila.push(Object.assign({
      id: novoId(), codigo: estado.estudo.codigo, tipo, data: new Date().toISOString(),
      semana: semanaReal(), regiao: estado.estudo.regiao, consentimento: estado.estudo.consentimento.versao, app: "v4"
    }, dados));
    gravar();
    despacharFila();
  }

  let aDespachar = false;
  async function despacharFila() {
    if (aDespachar || !ESTUDO.endpoint || !navigator.onLine || !Array.isArray(estado.fila) || !estado.fila.length) return;
    aDespachar = true;
    try {
      while (estado.fila.length) {
        const reg = estado.fila[0];
        // text/plain evita o pedido prévio (CORS) que o Google Apps Script não aceita.
        await fetch(ESTUDO.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(reg) });
        estado.fila.shift();
        gravar();
      }
    } catch (e) { /* sem rede: tenta de novo mais tarde */ }
    aDespachar = false;
  }
  window.addEventListener("online", despacharFila);

  function escalaDor(id, valor) {
    return `<div class="escala" role="radiogroup" aria-label="Dor de 0 a 10" id="${id}">${Array.from({ length: 11 }, (_, i) =>
      `<button type="button" role="radio" aria-checked="${valor === i}" class="${valor === i ? "sel" : ""}" data-valor="${i}">${i}</button>`).join("")}</div>
      <div class="escala-legenda"><span>0 · sem dor</span><span>10 · pior dor imaginável</span></div>`;
  }

  function vEstudo() {
    if (participante()) {
      const e = estado.estudo;
      const pendentes = (estado.fila || []).length;
      return `
        <div class="pilha"><p class="rotulo">Estudo</p><h1>Participante ${esc(e.codigo)}</h1></div>
        <section class="cartao destaque">
          <p class="numeros">Início do programa: <strong>${dataCurta(e.inicio)}</strong> · ${diasDesdeInicioEstudo() + 1 > 84 ? "12 semanas concluídas" : `dia ${diasDesdeInicioEstudo() + 1} de 84`}</p>
          <p class="numeros">Região principal: ${esc(REGIOES[e.regiao])} · dor inicial: ${e.dorInicial} em 10</p>
          ${e.final ? `<p class="numeros">Avaliação final: dor ${e.final.dor} em 10 · ${esc(PGIC[e.final.pgic - 1])}</p>` : (avaliacaoDisponivel() ? "" : `<p class="secundario">A avaliação final fica disponível ao dia ${ESTUDO.diasAvaliacaoFinal}.</p>`)}
          <p class="aviso-mini">${pendentes ? `${pendentes} registo(s) à espera de ligação para serem enviados.` : "Todos os registos foram enviados."}</p>
        </section>
        ${avaliacaoDisponivel() ? `<a class="btn largo" href="#avaliacao">Fazer a avaliação das 12 semanas</a>` : ""}
        <section class="cartao">
          <h2>O que é partilhado</h2>
          <p>Só o seu código, as datas das sessões, a dor (0 a 10) e a impressão de melhoria. Nunca o nome, o contacto ou a localização.</p>
          ${confirmarRetirada ? `
            <div class="confirmar"><p><strong>Deixar de partilhar dados com o estudo?</strong> Pode continuar a usar a app. Os dados já enviados mantêm-se, a não ser que peça a sua eliminação ao investigador.</p>
            <div class="linha-btns"><button class="btn" id="retirar-sim" type="button">Deixar de partilhar</button><button class="btn sec" id="retirar-nao" type="button">Cancelar</button></div></div>`
          : `<button class="btn sec" id="retirar" type="button">Deixar de partilhar dados</button>`}
        </section>`;
    }

    if (!inscricao) inscricao = { passo: 1, codigo: "", regiao: null, dor: null, aceite: false };
    const passos = `<p class="rotulo">Participar no estudo · passo ${inscricao.passo} de 3</p>`;

    if (inscricao.passo === 1) {
      return `
        <div class="pilha">${passos}<h1>O seu código de participante</h1>
        <p class="secundario">Recebeu-o na consulta, quando aceitou participar. Se não participa no estudo, pode usar a app normalmente sem este passo.</p></div>
        <section class="cartao">
          <label class="rotulo" for="codigo">Código</label>
          <input id="codigo" class="campo" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" placeholder="PZ001" value="${esc(inscricao.codigo)}" maxlength="10">
          <p class="aviso-mini" id="erro-codigo" hidden>O código tem de ter o formato PZ seguido de três algarismos, por exemplo PZ001.</p>
          <button class="btn largo" id="seguinte1" type="button">Continuar</button>
        </section>`;
    }

    if (inscricao.passo === 2) {
      return `
        <div class="pilha">${passos}<h1>Consentimento para partilhar dados</h1></div>
        <section class="cartao">
          <p>Este programa faz parte de um estudo de doutoramento da Faculdade de Motricidade Humana, da Universidade de Lisboa, conduzido por João Martins, osteopata.</p>
          <h3>O que é partilhado</h3>
          <ul class="erros"><li>O código ${esc(inscricao.codigo)}.</li><li>As datas das sessões feitas.</li><li>A dor, de 0 a 10, no início e ao fim de 12 semanas, e se a dor ficou melhor, igual ou pior depois de cada sessão.</li><li>A impressão de melhoria no fim do programa.</li></ul>
          <h3>O que nunca é partilhado</h3>
          <ul class="erros"><li>Nome, contacto, morada, localização ou qualquer outro dado pessoal.</li></ul>
          <h3>Os seus direitos</h3>
          <ul class="erros"><li>Os dados são usados apenas para investigação, em forma codificada.</li><li>Pode deixar de partilhar a qualquer momento, sem qualquer consequência para o seu acompanhamento.</li><li>Pode pedir ao investigador a eliminação dos dados já enviados.</li></ul>
          <label class="aceitar"><input type="checkbox" id="aceito" ${inscricao.aceite ? "checked" : ""}> <span>Assinei o consentimento informado na consulta e aceito partilhar estes dados clínicos com o estudo.</span></label>
          <div class="linha-btns"><button class="btn" id="seguinte2" type="button" ${inscricao.aceite ? "" : "disabled"}>Aceito e continuo</button><button class="btn sec" id="voltar1" type="button">Voltar</button></div>
        </section>`;
    }

    return `
      <div class="pilha">${passos}<h1>Como está hoje</h1></div>
      <section class="cartao">
        <h3>Onde tem mais dor?</h3>
        <div class="linha-btns">${Object.entries(REGIOES).map(([k, v]) => `<button type="button" class="btn sec${inscricao.regiao === k ? " sel" : ""}" data-regiao="${k}" aria-pressed="${inscricao.regiao === k}">${v}</button>`).join("")}</div>
        <h3>Dor média nessa zona nos últimos 7 dias</h3>
        ${escalaDor("dor-inicial", inscricao.dor)}
        <button class="btn largo" id="concluir-inscricao" type="button" ${inscricao.regiao && inscricao.dor !== null ? "" : "disabled"}>Começar o programa</button>
      </section>`;
  }

  function ligarEstudo() {
    const q = (id) => document.getElementById(id);
    if (q("seguinte1")) q("seguinte1").onclick = () => {
      const v = q("codigo").value.trim().toUpperCase();
      if (!ESTUDO.padraoCodigo.test(v)) { q("erro-codigo").hidden = false; return; }
      inscricao.codigo = v; inscricao.passo = 2; desenhar();
    };
    if (q("aceito")) q("aceito").onchange = (e) => { inscricao.aceite = e.target.checked; q("seguinte2").disabled = !inscricao.aceite; };
    if (q("voltar1")) q("voltar1").onclick = () => { inscricao.passo = 1; desenhar(); };
    if (q("seguinte2")) q("seguinte2").onclick = () => { if (inscricao.aceite) { inscricao.passo = 3; desenhar(); } };
    vista.querySelectorAll("[data-regiao]").forEach((b) => (b.onclick = () => { inscricao.regiao = b.dataset.regiao; desenhar(); }));
    vista.querySelectorAll("#dor-inicial [data-valor]").forEach((b) => (b.onclick = () => { inscricao.dor = +b.dataset.valor; desenhar(); }));
    if (q("concluir-inscricao")) q("concluir-inscricao").onclick = () => {
      const agora = new Date().toISOString();
      estado.estudo = { codigo: inscricao.codigo, ativo: true, inicio: agora, regiao: inscricao.regiao, dorInicial: inscricao.dor,
        consentimento: { versao: ESTUDO.consentimentoVersao, data: agora }, final: null };
      if (!estado.inicio) estado.inicio = agora;
      gravar();
      enviar("inicio", { dor: inscricao.dor });
      inscricao = null;
      location.hash = "#inicio";
    };
    if (q("retirar")) q("retirar").onclick = () => { confirmarRetirada = true; desenhar(); };
    if (q("retirar-nao")) q("retirar-nao").onclick = () => { confirmarRetirada = false; desenhar(); };
    if (q("retirar-sim")) q("retirar-sim").onclick = () => { enviar("retirada", {}); estado.estudo.ativo = false; confirmarRetirada = false; gravar(); location.hash = "#inicio"; };
  }

  function vAvaliacao() {
    if (!participante()) return vEstudo();
    const e = estado.estudo;
    if (e.final) {
      const dif = e.dorInicial - e.final.dor;
      return `
        <section class="cartao destaque">
          <p class="rotulo">Avaliação das 12 semanas</p>
          <h1>Obrigado por ter completado o programa.</h1>
          <p class="numeros">Dor no início: <strong>${e.dorInicial}</strong> em 10 · agora: <strong>${e.final.dor}</strong> em 10.</p>
          <p>${dif > 0 ? `A sua dor baixou ${dif} ${dif === 1 ? "ponto" : "pontos"}.` : dif === 0 ? "A sua dor manteve-se igual." : "A sua dor aumentou. Fale com o profissional que o acompanha."}</p>
        </section>
        <a class="btn largo" href="#inicio">Voltar ao início</a>`;
    }
    if (!avaliacaoDisponivel()) return `<section class="cartao"><h1>Avaliação das 12 semanas</h1><p>Fica disponível ao dia ${ESTUDO.diasAvaliacaoFinal} do programa. Hoje é o dia ${diasDesdeInicioEstudo() + 1}.</p></section>`;
    if (!avaliacao) avaliacao = { dor: null, pgic: null };
    return `
      <div class="pilha"><p class="rotulo">Avaliação das 12 semanas</p><h1>Como está agora</h1></div>
      <section class="cartao">
        <h3>Dor média na zona ${e.regiao === "cervical" ? "do pescoço" : "lombar"} nos últimos 7 dias</h3>
        ${escalaDor("dor-final", avaliacao.dor)}
      </section>
      <section class="cartao">
        <h3>Desde que começou o programa, como descreve a mudança na sua condição?</h3>
        <div class="opcoes-pgic">${PGIC.map((t, i) => `<button type="button" class="btn sec${avaliacao.pgic === i + 1 ? " sel" : ""}" data-pgic="${i + 1}" aria-pressed="${avaliacao.pgic === i + 1}">${t}</button>`).join("")}</div>
      </section>
      <button class="btn largo" id="concluir-avaliacao" type="button" ${avaliacao.dor !== null && avaliacao.pgic ? "" : "disabled"}>Enviar avaliação</button>`;
  }

  function ligarAvaliacao() {
    vista.querySelectorAll("#dor-final [data-valor]").forEach((b) => (b.onclick = () => { avaliacao.dor = +b.dataset.valor; desenhar(); }));
    vista.querySelectorAll("[data-pgic]").forEach((b) => (b.onclick = () => { avaliacao.pgic = +b.dataset.pgic; desenhar(); }));
    const c = document.getElementById("concluir-avaliacao");
    if (c) c.onclick = () => {
      estado.estudo.final = { data: new Date().toISOString(), dor: avaliacao.dor, pgic: avaliacao.pgic };
      gravar();
      enviar("final", { dor: avaliacao.dor, pgic: avaliacao.pgic });
      avaliacao = null;
      desenhar(); window.scrollTo(0, 0);
    };
  }

  function cartaoEstudoInicio() {
    if (avaliacaoDisponivel()) return `<a class="item destaque-item" href="#avaliacao"><span class="item-num">✓</span><span class="item-txt"><strong>Avaliação das 12 semanas</strong><span>Dois minutos: a sua dor e a sua impressão de melhoria</span></span><span class="seta" aria-hidden="true">›</span></a>`;
    if (participante()) return `<a class="item" href="#estudo"><span class="item-num">ID</span><span class="item-txt"><strong>Participante ${esc(estado.estudo.codigo)}</strong><span>Início a ${dataCurta(estado.estudo.inicio)} · dados partilhados com o estudo</span></span><span class="seta" aria-hidden="true">›</span></a>`;
    return `<a class="item" href="#estudo"><span class="item-num">ID</span><span class="item-txt"><strong>Participa no estudo?</strong><span>Introduza o código que recebeu na consulta</span></span><span class="seta" aria-hidden="true">›</span></a>`;
  }

  // ---------- Perguntas: respostas automáticas com base em fontes científicas ----------
  const EXEMPLOS = [
    "Tenho a zona inchada, vermelha e quente: ponho gelo ou calor?",
    "Posso treinar com dores musculares do treino de ontem?",
    "Depois do tratamento fiquei dorido. É normal?",
    "Com dor lombar é melhor repousar ou mexer-me?"
  ];
  const conversa = [];     // [{ pergunta, resposta, fontes, erro }]  só em memória, não é guardada
  let aPerguntar = false;
  let rascunho = "";

  function idDispositivo() {
    try {
      let id = localStorage.getItem("coluna-dispositivo");
      if (!id) { id = novoId(); localStorage.setItem("coluna-dispositivo", id); }
      return id;
    } catch (e) { return "sem-armazenamento"; }
  }

  // Converte o texto da resposta (parágrafos, listas com "-", **negrito**) em HTML seguro.
  function formatarResposta(t) {
    const linhas = esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").split(/\n/);
    let html = "", lista = false;
    linhas.forEach((l) => {
      const m = /^\s*[-•*]\s+(.*)$/.exec(l);
      if (m) { if (!lista) { html += "<ul>"; lista = true; } html += `<li>${m[1]}</li>`; return; }
      if (lista) { html += "</ul>"; lista = false; }
      const s = l.replace(/^#+\s*/, "").trim();
      if (s) html += `<p>${s}</p>`;
    });
    if (lista) html += "</ul>";
    return html;
  }

  function vPerguntas() {
    const ativo = !!ESTUDO.endpoint;
    const itens = conversa.map((c) => `
      <div class="bolha-p">${esc(c.pergunta)}</div>
      ${c.erro ? `<div class="bolha-r erro"><p>${esc(c.erro)}</p></div>`
        : c.resposta ? `<div class="bolha-r">${formatarResposta(c.resposta)}
            ${c.fontes && c.fontes.length ? `<div class="fontes"><strong>Fontes</strong><ol>${c.fontes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`).join("")}</ol></div>` : ""}</div>`
        : `<div class="bolha-r"><p class="a-pensar">A pesquisar a evidência científica… pode demorar até um minuto.</p></div>`}`).join("");
    return `
      <div class="pilha"><h1>Perguntas</h1>
      <p class="secundario">Tire dúvidas sobre dor, inflamação, calor ou frio, exercício e o que pode ou não fazer. As respostas são geradas automaticamente por inteligência artificial, com base em fontes científicas.</p></div>
      <section class="cartao alerta">
        <p class="rotulo">Antes de perguntar</p>
        <ul class="erros"><li>É informação geral: não substitui a consulta nem faz diagnósticos.</li><li>Não escreva o seu nome nem outros dados pessoais.</li><li>Em emergência ligue <strong>112</strong>. Para aconselhamento, SNS 24: <strong>808 24 24 24</strong>.</li></ul>
      </section>
      ${conversa.length ? `<div class="conversa">${itens}</div>` : `<div class="pilha"><p class="rotulo">Exemplos</p><div class="exemplos">${EXEMPLOS.map((e, i) => `<button type="button" class="exemplo" data-exemplo="${i}">${esc(e)}</button>`).join("")}</div></div>`}
      ${ativo ? `
        <section class="cartao">
          <label class="rotulo" for="pergunta">A sua pergunta</label>
          <textarea id="pergunta" class="caixa-pergunta" maxlength="600" placeholder="Escreva aqui a sua dúvida…" ${aPerguntar ? "disabled" : ""}>${esc(rascunho)}</textarea>
          <button class="btn largo" id="enviar-pergunta" type="button" ${aPerguntar ? "disabled" : ""}>${aPerguntar ? "A responder…" : "Perguntar"}</button>
        </section>` : `<section class="cartao"><p>As perguntas ainda não estão disponíveis.</p></section>`}`;
  }

  async function perguntar(texto) {
    texto = texto.trim();
    if (texto.length < 5 || aPerguntar) return;
    const item = { pergunta: texto };
    conversa.push(item);
    aPerguntar = true; rascunho = "";
    desenhar();
    const ctrl = new AbortController();
    const limite = setTimeout(() => ctrl.abort(), 120000);
    try {
      const r = await fetch(ESTUDO.endpoint, { method: "POST", body: JSON.stringify({ acao: "pergunta", pergunta: texto, dispositivo: idDispositivo() }), signal: ctrl.signal });
      const d = await r.json();
      if (d.ok) { item.resposta = d.resposta; item.fontes = d.fontes || []; }
      else item.erro = d.erro || "Não foi possível responder agora. Tente daqui a pouco.";
    } catch (e) {
      item.erro = navigator.onLine ? "Não foi possível responder agora. Tente daqui a pouco." : "Sem ligação à internet. Ligue-se e tente outra vez.";
    }
    clearTimeout(limite);
    aPerguntar = false;
    if (rotaAtual() === "perguntas") { desenhar(); const u = vista.querySelectorAll(".bolha-r"); if (u.length) u[u.length - 1].scrollIntoView({ block: "start" }); }
  }

  function ligarPerguntas() {
    const caixa = document.getElementById("pergunta");
    if (caixa) caixa.oninput = (e) => { rascunho = e.target.value; };
    const b = document.getElementById("enviar-pergunta");
    if (b) b.onclick = () => perguntar(caixa.value);
    vista.querySelectorAll("[data-exemplo]").forEach((x) => (x.onclick = () => perguntar(EXEMPLOS[+x.dataset.exemplo])));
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
    else if (r === "gestao") { html = vGestao(); separador = ""; }
    else if (r === "estudo") { html = vEstudo(); separador = "inicio"; }
    else if (r === "perguntas") { html = vPerguntas(); separador = "perguntas"; }
    else if (r === "avaliacao") { html = vAvaliacao(); separador = "inicio"; }
    else if (r === "porque") { html = vPorque(); separador = "inicio"; }
    else { html = vInicio(); separador = "inicio"; }
    vista.innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === separador) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    ligarVideos();
    if (r === "sessao") ligarSessao();
    if (r === "instalar" || r === "gestao") ligarInstalar();
    if (r === "estudo") ligarEstudo();
    if (r === "perguntas") ligarPerguntas();
    if (r === "avaliacao") ligarAvaliacao();
    if (r === "porque") ligarPorque();
  }

  window.addEventListener("hashchange", () => { confirmarApagar = false; confirmarRetirada = false; if (sessao && sessao.passo === "fim") sessao = null; desenhar(); window.scrollTo(0, 0); vista.focus({ preventScroll: true }); });
  desenhar();
  despacharFila();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();
