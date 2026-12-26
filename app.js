(function () {
  "use strict";

  // ---------- Idioma (português / inglês) ----------
  const CHAVE_LINGUA = "coluna-lingua";
  let LANG = "pt";
  let linguaEscolhida = false;
  try { const l = localStorage.getItem(CHAVE_LINGUA); if (l === "pt" || l === "en") { LANG = l; linguaEscolhida = true; } } catch (e) { /* sem armazenamento */ }
  const temLingua = () => linguaEscolhida;
  const T = (pt, en) => (LANG === "en" ? en : pt);
  const X = (ex, campo) => (LANG === "en" && typeof EXERCICIOS_EN !== "undefined" && EXERCICIOS_EN[ex.id]) ? EXERCICIOS_EN[ex.id][campo] : ex[campo];
  function mudarLingua(l) {
    LANG = l; linguaEscolhida = true;
    try { localStorage.setItem(CHAVE_LINGUA, l); } catch (e) { /* continua só em memória */ }
    aplicarEstrutura();
    desenhar();
  }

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
  function dataCurta(iso) { return new Date(iso).toLocaleDateString(T("pt-PT", "en-GB"), { day: "numeric", month: "short" }); }
  let temporizador = null;
  function pararTemporizador() { if (temporizador) { clearInterval(temporizador); temporizador = null; } }

  function videoHTML(ex, modo) {
    const atrib = modo === "sessao" ? "autoplay muted loop playsinline" : "controls playsinline preload=\"metadata\"";
    return `<div class="video-caixa">
      <video src="${esc(ex.video)}" ${atrib} aria-label="${esc(T("Vídeo do exercício ", "Exercise video: ") + X(ex, "nome"))}"></video>
      <div class="video-vazio" hidden>${ILU.ex(ex.id)}<strong>${T("Vídeo em preparação", "Video coming soon")}</strong><span>${esc(X(ex, "nome"))}</span></div>
    </div>`;
  }
  function ligarVideos() {
    vista.querySelectorAll(".video-caixa video").forEach((v) => {
      const vazio = v.nextElementSibling;
      v.addEventListener("error", () => { v.hidden = true; vazio.hidden = false; });
    });
  }

  // ---------- Escolha do idioma e boas-vindas (só na primeira vez) ----------
  function vLingua() {
    return `
      <section class="cartao hero centro">
        ${ILU.hero()}
        <p class="rotulo">Coluna em Movimento · Spine in Motion</p>
        <h1>Escolha o idioma<br>Choose your language</h1>
      </section>
      <div class="pilha">
        <button class="btn lingua-grande" type="button" data-lingua="pt">${ILU.bandeira("pt")}<span>Português</span></button>
        <button class="btn lingua-grande" type="button" data-lingua="en">${ILU.bandeira("en")}<span>English</span></button>
      </div>
      <p class="aviso-mini centro">${T("Pode mudar mais tarde, nas bandeiras do topo.", "You can change it later with the flags at the top.")}</p>`;
  }

  function vBemvindo() {
    return `
      <div class="pilha"><h1>${T("Bem-vindo", "Welcome")}</h1>
      <p class="secundario">${T("Esta app tem os exercícios de mobilidade da coluna para quem trabalha sentado. Faz também parte de um estudo de doutoramento da Faculdade de Motricidade Humana (Universidade de Lisboa).", "This app has spine mobility exercises for people who work sitting down. It is also part of a doctoral study at the Faculty of Human Kinetics (University of Lisbon).")}</p></div>
      <a class="item destaque-item" href="#triagem" data-bemvindo="triagem">
        <span class="item-num com-ilu">${ILU.sec("ok")}</span>
        <span class="item-txt"><strong>${T("Ver se posso participar no estudo", "Check if I can take part in the study")}</strong><span>${T("Algumas perguntas rápidas, cerca de 2 minutos", "A few quick questions, about 2 minutes")}</span></span>
        <span class="seta" aria-hidden="true">›</span></a>
      <a class="item" href="#inicio" data-bemvindo="livre">
        <span class="item-num com-ilu">${ILU.sec("escolha")}</span>
        <span class="item-txt"><strong>${T("Só quero fazer os exercícios", "I only want to do the exercises")}</strong><span>${T("Não é preciso participar no estudo para usar a app", "You do not need to take part in the study to use the app")}</span></span>
        <span class="seta" aria-hidden="true">›</span></a>`;
  }

  // ---------- Vistas ----------
  function vInicio() {
    if (emEspera()) {
      return `
        <section class="cartao hero">
          ${ILU.hero()}
          <p class="rotulo">${T("Estudo · lista de espera", "Study · waiting list")}</p>
          <h1>${T("Está na lista de espera", "You are on the waiting list")}</h1>
          <p>${T("O programa abre ao fim das 12 semanas, depois da avaliação final.", "The programme opens after 12 weeks, once the final assessment is done.")}</p>
          <p class="secundario numeros">${T(`Dia ${diasDesdeInicioEstudo() + 1} de 84`, `Day ${diasDesdeInicioEstudo() + 1} of 84`)}</p>
        </section>
        ${cartaoEstudoInicio()}
        <section class="cartao"><h2>${T("Entretanto", "In the meantime")}</h2><p>${T("Continue a sua vida normal. Se começar outro tratamento ou programa de exercício para a coluna, diga-o ao investigador.", "Carry on with your normal life. If you start another treatment or exercise programme for your spine, tell the investigator.")}</p></section>
        <a class="item" href="#seguranca"><span class="item-num com-ilu">${ILU.sec("escudo")}</span><span class="item-txt"><strong>${T("Segurança", "Safety")}</strong><span>${T("Quando procurar ajuda", "When to seek help")}</span></span><span class="seta" aria-hidden="true">›</span></a>
        <section class="cartao-logo"><img src="icons/logo-completo.png" alt="João Martins, Osteopata" width="560" height="543"><p>${T("Programa criado por João Martins, osteopata.", "Programme created by João Martins, osteopath.")}</p></section>`;
    }
    const s = semanaPrograma();
    const fase = faseDaSemana(s);
    const nesta = sessoesNaSemana(s);
    const total = estado.sessoes.length;
    const terminou = estado.inicio && semanaReal() > PROGRAMA.semanas;
    const pontos = Array.from({ length: PROGRAMA.sessoesPorSemana }, (_, i) =>
      `<span class="ponto${i < nesta ? " feito" : ""}" aria-hidden="true">${i + 1}</span>`).join("");
    const ultima = estado.sessoes[estado.sessoes.length - 1];
    const nomeFase = T(fase.nome, "Spine mobility");
    const descFase = T(fase.descricao, "The same 8 exercises in every session, from week 1 to 12.");

    return `
      <section class="cartao hero">
        ${ILU.hero()}
        <p class="rotulo">${estado.inicio ? (terminou ? T("Programa concluído", "Programme completed") : T(`Semana ${s} de ${PROGRAMA.semanas}`, `Week ${s} of ${PROGRAMA.semanas}`)) : T("Programa de 12 semanas", "12-week programme")}</p>
        <h1>${esc(nomeFase)}</h1>
        <p>${esc(descFase)}</p>
        <div class="pilha">
          <div class="pontos" role="img" aria-label="${T(`${nesta} de ${PROGRAMA.sessoesPorSemana} sessões feitas esta semana`, `${nesta} of ${PROGRAMA.sessoesPorSemana} sessions done this week`)}">${pontos}</div>
          <p class="secundario numeros">${T(`${nesta} de ${PROGRAMA.sessoesPorSemana} sessões esta semana`, `${nesta} of ${PROGRAMA.sessoesPorSemana} sessions this week`)}${nesta > PROGRAMA.sessoesPorSemana ? T(" (bom trabalho, já passou o objetivo)", " (well done, you passed the goal)") : ""}</p>
        </div>
        <a class="btn largo" href="#sessao">${nesta >= PROGRAMA.sessoesPorSemana ? T("Fazer mais uma sessão", "Do another session") : T("Começar a sessão de hoje", "Start today's session")}</a>
        ${estado.inicio ? "" : `<p class="aviso-mini">${T("A primeira sessão que fizer marca o início do programa.", "Your first session marks the start of the programme.")}</p>`}
      </section>

      ${cartaoEstudoInicio()}

      <section class="cartao">
        <div class="sessao-topo"><h2>${T("Progresso", "Progress")}</h2><span class="chip numeros">${T(`${total} de ${TOTAL_SESSOES}`, `${total} of ${TOTAL_SESSOES}`)}</span></div>
        <div class="barra" role="img" aria-label="${T(`${total} de ${TOTAL_SESSOES} sessões`, `${total} of ${TOTAL_SESSOES} sessions`)}"><span style="width:${Math.min(100, (total / TOTAL_SESSOES) * 100)}%"></span></div>
        <p class="secundario">${estado.inicio ? T(`Início do programa: ${dataCurta(estado.inicio)}. `, `Programme start: ${dataCurta(estado.inicio)}. `) : ""}${ultima ? T(`Última sessão: ${dataCurta(ultima.data)}.`, `Last session: ${dataCurta(ultima.data)}.`) : T("Ainda não fez nenhuma sessão.", "You have not done any session yet.")} ${T("Se falhar um dia, pode fazer a sessão noutro dia da mesma semana.", "If you miss a day, you can do the session on another day of the same week.")}</p>
      </section>

      <section class="pilha">
        <p class="rotulo">${T("Em todas as sessões · cerca de 20 minutos", "In every session · about 20 minutes")}</p>
        <ol class="lista">${fase.exercicios.map((id, i) => {
          const ex = MAPA[id];
          return `<li><a class="item" href="#ex-${ex.id}"><span class="item-num com-ilu">${ILU.ex(ex.id)}</span><span class="item-txt"><strong>${i + 1}. ${esc(X(ex, "nome"))}</strong><span>${esc(X(ex, "regiao"))} · ${esc(X(ex, "dose"))}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`;
        }).join("")}</ol>
      </section>

      <section class="cartao">
        <h2>${T("Porquê mexer a coluna todos os dias", "Why move your spine every day")}</h2>
        ${estado.razao ? `<div class="razao"><p class="rotulo">${T("A sua razão", "Your reason")}</p><p>“${esc(estado.razao)}”</p></div>` : ""}
        <p>${T("Horas sentado deixam a coluna quase parada, e é daí que vem boa parte da rigidez ao fim do dia. Mantê-la a mexer alivia hoje e ajuda a evitar que a dor apareça ou volte.", "Hours of sitting leave the spine almost still, and that is where much of the end-of-day stiffness comes from. Keeping it moving helps today and helps prevent pain from appearing or coming back.")}</p>
        <p class="secundario">${T("Sabemos que nem sempre há tempo ou vontade. Faça a sessão quando lhe der mais jeito, 4 vezes por semana, e nos dias difíceis fazer só parte dela já ajuda.", "We know there is not always time or motivation. Do the session whenever suits you best, 4 times a week, and on hard days doing only part of it still helps.")}</p>
        <a class="btn sec largo" href="#porque">${estado.razao ? T("Ler porquê e rever a sua razão", "Read why and review your reason") : T("Ler porquê e escrever a sua razão", "Read why and write your reason")}</a>
      </section>

      <a class="item" href="#instalar"><span class="item-num">↓</span><span class="item-txt"><strong>${T("Instalar no telemóvel", "Install on your phone")}</strong><span>${T("Pôr a app no ecrã principal, como uma app normal", "Put the app on your home screen, like a normal app")}</span></span><span class="seta" aria-hidden="true">›</span></a>

      <section class="cartao-logo">
        <img src="icons/logo-completo.png" alt="João Martins, Osteopata" width="560" height="543">
        <p>${T("Programa criado por João Martins, osteopata.", "Programme created by João Martins, osteopath.")}</p>
      </section>`;
  }

  function vExercicios() {
    const regioes = [...new Set(EXERCICIOS.map((e) => e.regiao))];
    return `
      <div class="pilha"><h1>${T("Exercícios", "Exercises")}</h1><p class="secundario">${T(`Os ${EXERCICIOS.length} exercícios do programa. Toque num para ver o vídeo e as instruções.`, `The ${EXERCICIOS.length} exercises of the programme. Tap one to see the video and instructions.`)}</p></div>
      ${regioes.map((r) => {
        const grupo = EXERCICIOS.filter((e) => e.regiao === r);
        return `
        <section class="pilha">
          <p class="rotulo">${esc(X(grupo[0], "regiao"))}</p>
          <ul class="lista">${grupo.map((ex) =>
            `<li><a class="item" href="#ex-${ex.id}"><span class="item-num com-ilu">${ILU.ex(ex.id)}</span><span class="item-txt"><strong>${EXERCICIOS.indexOf(ex) + 1}. ${esc(X(ex, "nome"))}</strong><span>${esc(X(ex, "dose"))}</span></span><span class="seta" aria-hidden="true">›</span></a></li>`).join("")}</ul>
        </section>`;
      }).join("")}`;
  }

  function blocoInstrucoes(ex) {
    return `
      <div class="pilha"><h3>${T("Como fazer", "How to do it")}</h3><ol class="passos">${X(ex, "passos").map((p) => `<li>${esc(p)}</li>`).join("")}</ol></div>
      <div class="pilha"><h3>${T("Erros comuns", "Common mistakes")}</h3><ul class="erros">${X(ex, "erros").map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
      <div class="pilha"><h3>${T("O que deve sentir", "What you should feel")}</h3><p>${esc(X(ex, "sentir"))}</p></div>`;
  }

  function vDetalhe(id) {
    const ex = MAPA[id];
    if (!ex) return vExercicios();
    return `
      <a class="btn texto" href="#exercicios">‹ ${T("Todos os exercícios", "All exercises")}</a>
      <div class="cab-ex"><div class="ilu-grande">${ILU.ex(ex.id)}</div><div class="pilha"><span class="chip">${esc(X(ex, "regiao"))}</span><h1>${esc(X(ex, "nome"))}</h1><p class="secundario">${esc(X(ex, "dose"))}</p></div></div>
      ${videoHTML(ex, "detalhe")}
      <section class="cartao destaque"><h2>${T("Para que serve", "What it is for")}</h2><p>${esc(X(ex, "paraQue"))}</p></section>
      <section class="cartao">${blocoInstrucoes(ex)}</section>`;
  }

  function vSeguranca() {
    return `
      <div class="pilha"><h1>${T("Segurança", "Safety")}</h1><p class="secundario">${T("Leia antes da primeira sessão.", "Read this before your first session.")}</p></div>
      <section class="cartao destaque">
        <div class="tit-ilu">${ILU.sec("ok")}<h2>${T("O que é normal", "What is normal")}</h2></div>
        <p>${T("Um ligeiro desconforto durante o movimento, que passa pouco depois, é normal e esperado nas primeiras semanas. Mover-se não estraga a coluna: é assim que ela se mantém saudável.", "A slight discomfort during the movement, which passes soon afterwards, is normal and expected in the first weeks. Moving does not damage the spine: that is how it stays healthy.")}</p>
      </section>
      <section class="cartao alerta">
        <div class="tit-ilu">${ILU.sec("pare")}<p class="rotulo">${T("Pare e contacte quem o acompanha", "Stop and contact your practitioner")}</p></div>
        <ul class="erros">
          <li>${T("A dor aumenta 2 ou mais pontos (numa escala de 0 a 10) e não alivia em 24 horas.", "Pain increases by 2 or more points (on a scale of 0 to 10) and does not ease within 24 hours.")}</li>
          <li>${T("Aparece formigueiro, dormência ou perda de força nos braços ou nas pernas.", "You get tingling, numbness or loss of strength in your arms or legs.")}</li>
          <li>${T("A dor espalha-se para os braços ou para as pernas.", "The pain spreads to your arms or legs.")}</li>
          <li>${T("Sente tonturas durante os exercícios do pescoço.", "You feel dizzy during the neck exercises.")}</li>
        </ul>
      </section>
      <section class="cartao alerta">
        <div class="tit-ilu">${ILU.sec("urgente")}<p class="rotulo">${T("Procure ajuda médica urgente", "Seek urgent medical help")}</p></div>
        <ul class="erros">
          <li>${T("Perda de controlo da bexiga ou do intestino.", "Loss of bladder or bowel control.")}</li>
          <li>${T("Dormência na zona entre as pernas.", "Numbness in the area between your legs.")}</li>
          <li>${T("Fraqueza nas pernas que vai piorando.", "Leg weakness that keeps getting worse.")}</li>
          <li>${T("Dor nas costas com febre, ou com perda de peso sem explicação.", "Back pain with fever, or with unexplained weight loss.")}</li>
        </ul>
      </section>
      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("escudo")}<h2>${T("Esta app não substitui uma consulta", "This app does not replace a consultation")}</h2></div>
        <p>${T("Os exercícios são para dor cervical ou lombar mecânica, ou seja, que varia com a postura e o movimento. Se ainda não foi avaliado por um profissional de saúde, faça-o antes de começar.", "The exercises are for mechanical neck or low back pain, that is, pain that varies with posture and movement. If you have not yet been assessed by a health professional, do so before you start.")}</p>
      </section>`;
  }

  // ---------- Porquê fazer os exercícios ----------
  // Texto baseado na revisão "Explicar para que se cumpra" (João Martins, FMH, 2027):
  // três condições de Deci et al. (1994): razão com significado, reconhecer o que custa e escolha.
  function vPorque() {
    return `
      <a class="btn texto" href="#inicio">‹ ${T("Início", "Home")}</a>
      <div class="pilha"><h1>${T("Porquê fazer estes exercícios", "Why do these exercises")}</h1><p class="secundario">${T("Dois minutos de leitura, em três partes: a razão, o reconhecer que custa, e a escolha que é sua. Volte aqui nos dias em que custar mais.", "A two-minute read, in three parts: the reason, acknowledging that it is hard, and the choice that is yours. Come back here on the days when it is harder.")}</p></div>

      <section class="cartao destaque">
        <div class="tit-ilu">${ILU.sec("razao")}<h2>${T("1. A razão", "1. The reason")}</h2></div>
        <p>${T("Horas sentado deixam a coluna quase parada na mesma posição. As articulações e os músculos habituam-se a mover pouco, e é daí que vem boa parte da rigidez e do desconforto ao fim do dia.", "Hours of sitting leave the spine almost still in the same position. Joints and muscles get used to moving little, and that is where much of the stiffness and discomfort at the end of the day comes from.")}</p>
        <p>${T("Cada exercício leva uma zona da coluna a mover-se em toda a amplitude, devagar e sem carga. Mexer-se não estraga a coluna: ela é forte e foi feita para se mover.", "Each exercise takes one area of the spine through its full range, slowly and without load. Moving does not damage the spine: it is strong and made to move.")}</p>
        <p>${T("Quando a coluna se mexe, os músculos recebem mais sangue e oxigénio, e as articulações e os discos são mais bem nutridos, porque o movimento ajuda os nutrientes a chegar lá. Com isso a rigidez diminui e, em muitas pessoas, a dor também. É por isso que vale a pena fazer os exercícios e continuar a fazê-los, mesmo quando já se sente melhor: é assim que a coluna se mantém ágil, com boa mobilidade.", "When the spine moves, the muscles receive more blood and oxygen, and the joints and discs are better nourished, because movement helps nutrients reach them. As a result stiffness decreases and, in many people, so does pain. That is why it is worth doing the exercises and keeping on doing them, even when you already feel better: that is how the spine stays agile, with good mobility.")}</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("ver")}<h2>${T("O que vai notar", "What you will notice")}</h2></div>
        <p>${T("Ao fim de algumas semanas, a maioria das pessoas nota que se levanta da cadeira com menos rigidez e chega ao fim do dia com menos desconforto. Na dor lombar que dura há muito tempo, o exercício é dos tratamentos com melhor prova de que reduz a dor.", "After a few weeks, most people notice that they get up from the chair with less stiffness and reach the end of the day with less discomfort. In long-lasting low back pain, exercise is one of the treatments with the best evidence that it reduces pain.")}</p>
        <p>${T("Escolha um sinal seu para ir verificando. Por exemplo: rodar a cabeça para fazer marcha-atrás no carro, ou levantar-se da secretária sem ficar “preso”.", "Choose a sign of your own to keep checking. For example: turning your head to reverse the car, or getting up from the desk without feeling “stuck”.")}</p>
      </section>

      <section class="cartao">
        <h2>${T("Evitar problemas maiores", "Preventing bigger problems")}</h2>
        <p>${T("Os exercícios não servem só para hoje. Num estudo com 567 trabalhadores de escritório sem dor no pescoço, mas com o pescoço já rígido ou pouco resistente, quem fez alongamentos todos os dias e treino do pescoço duas vezes por semana teve menos de metade dos casos novos de dor ao fim de um ano: 12 em cada 100, contra 27 em cada 100.", "The exercises are not only for today. In a study of 567 office workers with no neck pain, but whose necks were already stiff or had little endurance, those who stretched every day and trained their neck twice a week had less than half the new cases of pain after one year: 12 in every 100, against 27 in every 100.")}</p>
        <p>${T("Manter a coluna a mexer é uma forma de cuidar dela antes de a dor aparecer ou voltar. Não é para ter medo: é só devolver-lhe o movimento que as horas sentado lhe tiram.", "Keeping the spine moving is a way of looking after it before pain appears or comes back. There is nothing to fear: it is just giving back the movement that hours of sitting take away.")}</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("custa")}<h2>${T("2. Sabemos que custa", "2. We know it is hard")}</h2></div>
        <p>${T("Nem sempre há tempo, espaço ou vontade. Depois de um dia de trabalho, fazer exercícios é a última coisa que apetece a muita gente, e isso é normal. Não é falta de força de vontade. Por isso mesmo é que vale a pena lembrar porquê: a coluna agradece, e os efeitos vêm da regularidade, não de uma sessão perfeita.", "There is not always time, space or motivation. After a day's work, exercising is the last thing many people feel like, and that is normal. It is not a lack of willpower. That is exactly why it is worth remembering why: your spine will thank you, and the effects come from regularity, not from one perfect session.")}</p>
      </section>

      <section class="cartao">
        <div class="tit-ilu">${ILU.sec("escolha")}<h2>${T("3. A escolha é sua", "3. The choice is yours")}</h2></div>
        <p>${T("Abra a app quando lhe der mais jeito. Pode ser enquanto o jantar está ao lume, antes do banho, ou num intervalo livre de 15 a 20 minutos. O que importa é fazer a sessão 4 vezes por semana, e é você quem escolhe os dias e as horas.", "Open the app whenever suits you best. It can be while dinner is cooking, before a shower, or in a free gap of 15 to 20 minutes. What matters is doing the session 4 times a week, and you choose the days and the times.")}</p>
        <ul class="passos">
          <li>${T("Escolha a hora e o sítio que lhe der mais jeito: casa, trabalho ou ginásio.", "Choose the time and place that suits you best: home, work or the gym.")}</li>
          <li>${T("Nos dias sem vontade, fazer só parte da sessão já conta.", "On days when you do not feel like it, doing only part of the session still counts.")}</li>
          <li>${T("Se falhar um dia, não perdeu nada. Faça a sessão noutro dia da mesma semana.", "If you miss a day, you have lost nothing. Do the session on another day of the same week.")}</li>
          <li>${T("Se um exercício lhe causar dor que não passa, deixe-o de lado e fale com quem o acompanha.", "If an exercise causes pain that does not go away, leave it out and talk to your practitioner.")}</li>
        </ul>
      </section>

      <section class="cartao destaque">
        <h2>${T("A sua razão", "Your reason")}</h2>
        <p>${T("O que quer voltar a fazer, ou fazer melhor, quando a coluna se mexer melhor? Escreva numa frase. Vai vê-la no início da app.", "What do you want to go back to doing, or do better, when your spine moves better? Write it in one sentence. You will see it on the home screen of the app.")}</p>
        <textarea id="razao" class="caixa-pergunta" maxlength="200" placeholder="${esc(T("Por exemplo: pegar no meu filho ao colo sem dores nas costas.", "For example: picking up my child without back pain."))}">${esc(estado.razao || "")}</textarea>
        <button class="btn largo" id="guardar-razao" type="button">${T("Guardar a minha razão", "Save my reason")}</button>
        <p class="aviso-mini" id="razao-estado" aria-live="polite">${T("Fica só neste telemóvel. Não é enviada para o estudo.", "It stays only on this phone. It is not sent to the study.")}</p>
      </section>

      <p class="aviso-mini">${T("Fontes: Hayden et al., 2021 (Cochrane); Sihawong et al., 2014; Vlaeyen &amp; Linton, 2000. Estrutura em três partes (razão, reconhecer o que custa, escolha) segundo Deci et al., 1994; técnicas de apoio à autonomia segundo Teixeira et al., 2020. Texto baseado na revisão “Explicar para que se cumpra”, de João Martins (FMH, 2027).", "Sources: Hayden et al., 2021 (Cochrane); Sihawong et al., 2014; Vlaeyen &amp; Linton, 2000. Three-part structure (reason, acknowledging difficulty, choice) after Deci et al., 1994; autonomy-supportive techniques after Teixeira et al., 2020. Text based on the review “Explaining so that people comply” by João Martins (FMH, 2027).")}</p>`;
  }

  function ligarPorque() {
    const b = document.getElementById("guardar-razao");
    if (!b) return;
    b.onclick = () => {
      const t = document.getElementById("razao").value.trim();
      if (t) estado.razao = t; else delete estado.razao;
      gravar();
      const msg = document.getElementById("razao-estado");
      if (msg) msg.textContent = t ? T("Guardada. Vai vê-la no início da app.", "Saved. You will see it on the home screen.") : T("Apagada.", "Deleted.");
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
        <div class="pilha"><p class="rotulo">${esc(T(fase.nome, "Spine mobility"))}</p><h1>${T("Sessão de hoje", "Today's session")}</h1>
        <p class="secundario">${T(`${fase.exercicios.length} exercícios, ${fase.series} séries de cada, com uma pausa curta entre eles. Cerca de 20 minutos.`, `${fase.exercicios.length} exercises, ${fase.series} sets of each, with a short break between them. About 20 minutes.`)}</p></div>
        <ol class="lista">${fase.exercicios.map((id, i) => `<li><div class="item"><span class="item-num com-ilu">${ILU.ex(id)}</span><span class="item-txt"><strong>${i + 1}. ${esc(X(MAPA[id], "nome"))}</strong><span>${esc(X(MAPA[id], "dose"))}</span></span></div></li>`).join("")}</ol>
        <button class="btn largo" id="comecar" type="button">${T("Começar", "Start")}</button>
        <p class="aviso-mini">${T("Pode fazê-la em casa ou no trabalho. Precisa de uma cadeira e de um espaço no chão.", "You can do it at home or at work. You need a chair and some space on the floor.")}</p>`;
    }

    const n = sessao.lista.length;
    const progresso = `<div class="barra" role="img" aria-label="${T(`Exercício ${Math.min(sessao.i + 1, n)} de ${n}`, `Exercise ${Math.min(sessao.i + 1, n)} of ${n}`)}"><span style="width:${(sessao.i / n) * 100}%"></span></div>`;

    if (sessao.passo === "pausa") {
      const prox = MAPA[sessao.lista[sessao.i]];
      return `${progresso}
        <section class="cartao destaque pausa">
          <p class="rotulo">${T("Pausa", "Break")}</p>
          ${ILU.respirar()}
          <div class="contador" id="contador" aria-live="polite">${PROGRAMA.pausaSegundos}</div>
          <p>${T("A seguir:", "Next:")} <strong>${esc(X(prox, "nome"))}</strong></p>
          <button class="btn sec" id="saltar" type="button">${T("Continuar já", "Continue now")}</button>
        </section>`;
    }

    if (sessao.passo === "dor") {
      return `
        <section class="cartao destaque">
          <p class="rotulo">${sessao.parcial ? T("Sessão terminada mais cedo", "Session ended early") : T("Sessão concluída", "Session complete")}</p>
          <h1>${T("Como está a dor, comparada com antes da sessão?", "How is your pain, compared with before the session?")}</h1>
          <div class="opcoes-dor">
            <button class="btn sec" type="button" data-dor="melhor">${T("Melhor", "Better")}</button>
            <button class="btn sec" type="button" data-dor="igual">${T("Igual", "The same")}</button>
            <button class="btn sec" type="button" data-dor="pior">${T("Pior", "Worse")}</button>
          </div>
        </section>`;
    }

    if (sessao.passo === "fim") {
      const s = semanaPrograma();
      const aviso = sessao.dor === "pior" ? `
        <section class="cartao alerta">
          <p class="rotulo">${T("Atenção à dor", "Watch your pain")}</p>
          <p>${T("Um aumento ligeiro que passa em poucas horas é comum no início. Se a dor subir 2 ou mais pontos e não aliviar em 24 horas, ou se aparecer formigueiro ou perda de força, pare os exercícios e contacte quem o acompanha.", "A slight increase that passes within a few hours is common at the start. If the pain goes up by 2 or more points and does not ease within 24 hours, or if you get tingling or loss of strength, stop the exercises and contact your practitioner.")}</p>
          <a href="#seguranca">${T("Ver regras de segurança", "See safety rules")}</a>
        </section>` : "";
      return `
        <section class="cartao destaque centro">
          ${ILU.festa()}
          <p class="rotulo">${T("Registado", "Recorded")}</p>
          <h1>${T("Bom trabalho.", "Well done.")}</h1>
          <p class="numeros">${T(`Esta semana: ${sessoesNaSemana(s)} de ${PROGRAMA.sessoesPorSemana} sessões. No total: ${estado.sessoes.length} de ${TOTAL_SESSOES}.`, `This week: ${sessoesNaSemana(s)} of ${PROGRAMA.sessoesPorSemana} sessions. In total: ${estado.sessoes.length} of ${TOTAL_SESSOES}.`)}</p>
          ${estado.razao ? `<p class="secundario">${T("Mais um passo para:", "One more step towards:")} “${esc(estado.razao)}”</p>` : ""}
        </section>
        ${aviso}
        <a class="btn largo" href="#inicio" id="voltar">${T("Voltar ao início", "Back to home")}</a>`;
    }

    const ex = MAPA[sessao.lista[sessao.i]];
    return `${progresso}
      <div class="sessao-topo"><p class="rotulo numeros">${T(`Exercício ${sessao.i + 1} de ${n}`, `Exercise ${sessao.i + 1} of ${n}`)}</p><button class="btn texto" id="terminar" type="button">${T("Terminar", "Finish")}</button></div>
      <h1>${esc(X(ex, "nome"))}</h1>
      ${videoHTML(ex, "sessao")}
      <section class="cartao">
        <p class="serie numeros">${T(`Série ${sessao.serie} de ${sessao.fase.series}`, `Set ${sessao.serie} of ${sessao.fase.series}`)} · ${esc(X(ex, "dose"))}</p>
        <p class="secundario">${esc(X(ex, "sentir"))}</p>
        <details class="como"><summary>${T("Como fazer", "How to do it")}</summary>${blocoInstrucoes(ex)}</details>
      </section>
      <button class="btn largo" id="feito" type="button">${sessao.serie < sessao.fase.series ? T("Série feita", "Set done") : (sessao.i + 1 < n ? T("Exercício feito", "Exercise done") : T("Terminar sessão", "Finish session"))}</button>`;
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
    if (participante() && !emEspera()) enviar("sessao", { fase: sessao.fase.numero, dorComparada: dor, parcial: sessao.parcial });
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
      <div class="pilha"><h1>${T("Instalar no telemóvel", "Install on your phone")}</h1></div>
      <section class="cartao destaque">
        <h2>${instalada() ? T("A app já está instalada", "The app is already installed") : T("Pôr a app no ecrã do telemóvel", "Put the app on your phone screen")}</h2>
        ${pedidoInstalar && !instalada() ? `<button class="btn largo" id="instalar" type="button">${T("Instalar app", "Install app")}</button>` : ""}
        <div class="pilha"><h3>iPhone</h3><ol class="passos"><li>${T("Abra este endereço no Safari.", "Open this address in Safari.")}</li><li>${T("Toque no botão Partilhar (o quadrado com a seta para cima).", "Tap the Share button (the square with an arrow pointing up).")}</li><li>${T("Escolha “Adicionar ao ecrã principal” e confirme.", "Choose “Add to Home Screen” and confirm.")}</li></ol></div>
        <div class="pilha"><h3>Android</h3><ol class="passos"><li>${T("Abra este endereço no Chrome.", "Open this address in Chrome.")}</li><li>${T("Toque no menu ⋮ no canto superior direito.", "Tap the ⋮ menu at the top right.")}</li><li>${T("Escolha “Instalar app” ou “Adicionar ao ecrã principal”.", "Choose “Install app” or “Add to Home screen”.")}</li></ol></div>
      </section>
      <p class="aviso-mini">${T("Depois de instalada, a app abre a partir do ícone no ecrã, como qualquer outra. Os vídeos precisam de ligação à internet.", "Once installed, the app opens from the icon on your screen, like any other. The videos need an internet connection.")}</p>`;
  }

  // Página de gestão: só para o autor, sem ligação em nenhum menu (endereço #gestao).
  function vGestao() {
    return `
      <div class="pilha"><p class="rotulo">${T("Gestão", "Admin")}</p><h1>${T("Ferramentas do autor", "Author tools")}</h1><p class="secundario">${T("Esta página não aparece nos menus da app.", "This page does not appear in the app menus.")}</p></div>
      <section class="cartao">
        <h2>${T("Vídeos sem internet", "Videos without internet")}</h2>
        <p>${T("Guarde os vídeos no telemóvel uma vez, com Wi-Fi, e depois pode fazer as sessões em qualquer sítio.", "Save the videos on your phone once, on Wi-Fi, and then you can do the sessions anywhere.")}</p>
        <p class="secundario numeros" id="estado-videos">${T("A verificar…", "Checking…")}</p>
        <button class="btn largo" id="guardar-videos" type="button">${T("Guardar vídeos no telemóvel", "Save videos on this phone")}</button>
      </section>
      <section class="cartao">
        <h2>${T("O seu registo", "Your record")}</h2>
        <p class="secundario">${T("As sessões ficam guardadas só neste telemóvel.", "Sessions are stored only on this phone.")}</p>
        ${confirmarApagar ? `
          <div class="confirmar"><p><strong>${T("Apagar todas as sessões registadas?", "Delete all recorded sessions?")}</strong> ${T("Não é possível desfazer.", "This cannot be undone.")}</p>
          <div class="linha-btns"><button class="btn" id="apagar-sim" type="button">${T("Apagar", "Delete")}</button><button class="btn sec" id="apagar-nao" type="button">${T("Cancelar", "Cancel")}</button></div></div>`
        : `<button class="btn sec" id="apagar" type="button">${T("Apagar registo e recomeçar", "Delete record and start over")}</button>`}
      </section>`;
  }

  const urlVideo = (ex) => new URL(ex.video, location.href).href;

  async function estadoVideos() {
    const el = document.getElementById("estado-videos");
    if (!el) return;
    if (!("caches" in window)) { el.textContent = T("Este browser não permite guardar vídeos.", "This browser cannot save videos."); return; }
    try {
      const cache = await caches.open("videos-v1");
      let n = 0;
      for (const ex of EXERCICIOS) if (await cache.match(urlVideo(ex))) n++;
      el.textContent = T(`${n} de ${EXERCICIOS.length} vídeos guardados neste telemóvel.`, `${n} of ${EXERCICIOS.length} videos saved on this phone.`);
    } catch (e) { el.textContent = T("Não foi possível verificar os vídeos guardados.", "Could not check the saved videos."); }
  }

  async function guardarVideos(botao) {
    const el = document.getElementById("estado-videos");
    botao.disabled = true;
    let ok = 0, falta = 0;
    try {
      const cache = await caches.open("videos-v1");
      for (const [i, ex] of EXERCICIOS.entries()) {
        el.textContent = T(`A guardar ${i + 1} de ${EXERCICIOS.length}…`, `Saving ${i + 1} of ${EXERCICIOS.length}…`);
        try {
          const r = await fetch(urlVideo(ex), { cache: "reload" });
          if (r.ok) { await cache.put(urlVideo(ex), r); ok++; } else { falta++; }
        } catch (e) { falta++; }
      }
      el.textContent = T(`${ok} de ${EXERCICIOS.length} vídeos guardados.`, `${ok} of ${EXERCICIOS.length} videos saved.`) + (falta ? T(` ${falta} ainda não estão disponíveis.`, ` ${falta} not available yet.`) : "");
    } catch (e) {
      el.textContent = T("Não foi possível guardar. Verifique a ligação e o espaço livre e tente outra vez.", "Could not save. Check your connection and free space and try again.");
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

  // ---------- Triagem: os critérios do estudo, em perguntas ----------
  // Critérios do projeto de doutoramento (secção 7.3). A triagem NÃO decide a entrada no estudo:
  // diz se a pessoa pode ser candidata. A decisão final é do investigador, depois da consulta e do exame clínico.
  // As respostas ficam só neste telemóvel e não são enviadas.
  // tipo "inc": critério de inclusão (tem de responder Sim). "seg" e "out": exclusão (Sim exclui).
  const TRIAGEM = [
    { id: "idade", tipo: "inc", pt: "Tem entre 20 e 55 anos?", en: "Are you between 20 and 55 years old?" },
    { id: "sentado", tipo: "inc", pt: "O seu trabalho obriga-o a estar sentado ao computador mais de 6 horas por dia?", en: "Does your work require you to sit at a computer for more than 6 hours a day?" },
    { id: "dor", tipo: "inc", pt: "Tem dor no pescoço (cervical) e/ou na zona lombar há mais de 3 meses, de forma recorrente ou contínua?", en: "Have you had neck (cervical) and/or low back pain for more than 3 months, either recurring or constant?" },
    { id: "consulta", tipo: "inc", pt: "Procurou, por iniciativa própria, a consulta de osteopatia do investigador (João Martins) por causa desta dor?", en: "Did you, on your own initiative, book an osteopathy consultation with the investigator (João Martins) because of this pain?" },
    { id: "neuro", tipo: "seg", pt: "Tem perda de força ou de sensibilidade nos braços ou nas pernas, ou que esteja a piorar?", en: "Do you have loss of strength or sensation in your arms or legs, or is it getting worse?" },
    { id: "grave", tipo: "seg", pt: "Algum médico suspeitou, ou confirmou, infeção, fratura, tumor, doença inflamatória sistémica ou problema vascular no pescoço?", en: "Has a doctor suspected or confirmed an infection, fracture, tumour, systemic inflammatory disease or a vascular problem in the neck?" },
    { id: "osso", tipo: "seg", pt: "Tem osteoporose grave ou uma fratura anterior por osteoporose, uma doença de coagulação, ou toma anticoagulantes?", en: "Do you have severe osteoporosis or a previous osteoporotic fracture, a bleeding disorder, or do you take anticoagulants?" },
    { id: "gravidez", tipo: "seg", pt: "Está grávida?", en: "Are you pregnant?" },
    { id: "cirurgia", tipo: "seg", pt: "Fez alguma cirurgia à coluna nos últimos 12 meses?", en: "Have you had spine surgery in the last 12 months?" },
    { id: "digital", tipo: "seg", pt: "Tem dificuldade em seguir instruções em formato digital (vídeos no telemóvel ou no tablet)?", en: "Do you have difficulty following instructions in digital format (videos on a phone or tablet)?" },
    { id: "programa", tipo: "out", pt: "Está a fazer um programa estruturado de exercício terapêutico ou de reabilitação para a coluna (por exemplo, fisioterapia com exercício ou pilates clínico)?", en: "Are you doing a structured therapeutic exercise or rehabilitation programme for your spine (for example, physiotherapy with exercise or clinical pilates)?" },
    { id: "medicacao", tipo: "out", pt: "Mudou a medicação para a dor nas últimas 4 semanas?", en: "Have you changed your pain medication in the last 4 weeks?" },
    { id: "outroestudo", tipo: "out", pt: "Participa noutro estudo de intervenção?", en: "Are you taking part in another intervention study?" }
  ];
  const NOTA_TRIAGEM = {
    pt: "Fazer exercício, desporto ou ginásio por si só não impede a participação.",
    en: "Doing exercise, sport or going to the gym does not, on its own, prevent you from taking part."
  };
  let triagem = null;   // { i, resp: { id: true|false } }

  function resultadoTriagem(resp) {
    const falhas = TRIAGEM.filter((q) => q.tipo === "inc" ? resp[q.id] === false : resp[q.id] === true);
    return { elegivel: falhas.length === 0, falhas, seguranca: falhas.some((q) => q.tipo === "seg") };
  }

  function vTriagem() {
    // Resultado guardado: mostrar de novo
    if (!triagem && estado.triagem && estado.triagem.resp) triagem = { i: TRIAGEM.length, resp: estado.triagem.resp };
    if (!triagem) triagem = { i: 0, resp: {} };

    if (triagem.i >= TRIAGEM.length) {
      const r = resultadoTriagem(triagem.resp);
      if (r.elegivel) {
        return `
          <section class="cartao destaque centro">
            ${ILU.festa()}
            <p class="rotulo">${T("Resultado da triagem", "Screening result")}</p>
            <h1>${T("Pode ser candidato ao estudo", "You may be a candidate for the study")}</h1>
            <p>${T("Pelas suas respostas, cumpre os critérios. Isto ainda não é a entrada no estudo.", "From your answers, you meet the criteria. This is not yet enrolment in the study.")}</p>
          </section>
          <section class="cartao">
            <h2>${T("O que acontece a seguir", "What happens next")}</h2>
            <ol class="passos">
              <li>${T("Na consulta, o investigador faz a sua história clínica e o exame, e confirma se pode entrar no estudo. A decisão final é dele.", "At the consultation, the investigator takes your history and examines you, and confirms whether you can enter the study. The final decision is theirs.")}</li>
              <li>${T("Se puder, lê a informação sobre o estudo na app. Nesse dia não tem de decidir nada.", "If you can, you read the information about the study in the app. You do not have to decide anything that day.")} <a href="#informacao">${T("Ler a informação", "Read the information")}</a></li>
              <li>${T("Se quiser participar, volta pelo menos 48 horas depois e dá o consentimento na própria app, com o investigador a ajudar se precisar.", "If you want to take part, you come back at least 48 hours later and give consent in the app itself, with the investigator helping if needed.")}</li>
              <li>${T("Recebe então um código de participante (por exemplo PZ001) e responde às escalas iniciais.", "You then receive a participant code (for example PZ001) and answer the initial scales.")}</li>
              <li>${T("O grupo (programa já, ou lista de espera de 12 semanas) é sorteado numa proporção de 1 para 1. Nem você nem o investigador escolhem.", "Your group (programme now, or a 12-week waiting list) is drawn at random, 1 to 1. Neither you nor the investigator chooses.")}</li>
            </ol>
          </section>
          <p class="aviso-mini">${T("As respostas desta triagem ficam só neste telemóvel e não são enviadas. Não é um diagnóstico.", "Your answers to this screening stay only on this phone and are not sent. It is not a diagnosis.")}</p>
          <a class="btn largo" href="#estudo">${T("Já tenho o meu código", "I already have my code")}</a>
          <a class="btn sec largo" href="#inicio">${T("Ver os exercícios", "See the exercises")}</a>
          <button class="btn texto" id="refazer-triagem" type="button">${T("Refazer a triagem", "Redo the screening")}</button>`;
      }
      return `
        <section class="cartao destaque">
          <p class="rotulo">${T("Resultado da triagem", "Screening result")}</p>
          <h1>${T("Para já não cumpre os critérios do estudo", "You do not currently meet the study criteria")}</h1>
          <p>${T("Isto não diz nada sobre si ou sobre a sua dor: o estudo tem critérios apertados para os resultados serem fiáveis.", "This says nothing about you or your pain: the study has strict criteria so that the results are reliable.")}</p>
        </section>
        <section class="cartao">
          <h2>${T("Critérios não cumpridos", "Criteria not met")}</h2>
          <ul class="erros">${r.falhas.map((q) => `<li>${esc(T(q.pt, q.en))}</li>`).join("")}</ul>
        </section>
        ${r.seguranca ? `<section class="cartao alerta"><p class="rotulo">${T("Atenção", "Please note")}</p><p>${T("Uma das respostas pede avaliação por um profissional de saúde. Faça-a antes de começar os exercícios.", "One of your answers calls for an assessment by a health professional. Please have one before starting the exercises.")}</p><a href="#seguranca">${T("Ver regras de segurança", "See safety rules")}</a></section>` : `<p class="secundario">${T("Pode usar a app e os exercícios à mesma, sem fazer parte do estudo.", "You can still use the app and the exercises without being part of the study.")}</p>`}
        <p class="aviso-mini">${T("As respostas desta triagem ficam só neste telemóvel e não são enviadas.", "Your answers to this screening stay only on this phone and are not sent.")}</p>
        <a class="btn largo" href="#inicio">${T("Ir para os exercícios", "Go to the exercises")}</a>
        <button class="btn texto" id="refazer-triagem" type="button">${T("Refazer a triagem", "Redo the screening")}</button>`;
    }

    const q = TRIAGEM[triagem.i];
    const n = TRIAGEM.length;
    return `
      <div class="barra" role="img" aria-label="${T(`Pergunta ${triagem.i + 1} de ${n}`, `Question ${triagem.i + 1} of ${n}`)}"><span style="width:${(triagem.i / n) * 100}%"></span></div>
      <a class="btn texto" href="#inicio">‹ ${T("Início", "Home")}</a>
      <div class="pilha"><p class="rotulo numeros">${T("Triagem do estudo", "Study screening")} · ${triagem.i + 1}/${n}</p>
      <h1>${esc(T(q.pt, q.en))}</h1>
      ${q.id === "programa" ? `<p class="secundario">${esc(T(NOTA_TRIAGEM.pt, NOTA_TRIAGEM.en))}</p>` : ""}</div>
      <div class="opcoes-dor duas">
        <button class="btn sec${triagem.resp[q.id] === true ? " sel" : ""}" type="button" data-resp="1">${T("Sim", "Yes")}</button>
        <button class="btn sec${triagem.resp[q.id] === false ? " sel" : ""}" type="button" data-resp="0">${T("Não", "No")}</button>
      </div>
      ${triagem.i > 0 ? `<button class="btn texto" id="triagem-voltar" type="button">‹ ${T("Pergunta anterior", "Previous question")}</button>` : ""}
      <p class="aviso-mini">${T("Nada do que responder aqui sai do seu telemóvel.", "Nothing you answer here leaves your phone.")}</p>`;
  }

  function ligarTriagem() {
    vista.querySelectorAll("[data-resp]").forEach((b) => (b.onclick = () => {
      const q = TRIAGEM[triagem.i];
      triagem.resp[q.id] = b.dataset.resp === "1";
      triagem.i++;
      if (triagem.i >= TRIAGEM.length) {
        const r = resultadoTriagem(triagem.resp);
        estado.triagem = { data: new Date().toISOString(), elegivel: r.elegivel, resp: triagem.resp };
        gravar();
      }
      desenhar(); window.scrollTo(0, 0);
    }));
    const v = document.getElementById("triagem-voltar");
    if (v) v.onclick = () => { triagem.i--; desenhar(); };
    const r = document.getElementById("refazer-triagem");
    if (r) r.onclick = () => { triagem = { i: 0, resp: {} }; delete estado.triagem; gravar(); desenhar(); window.scrollTo(0, 0); };
  }

  // ---------- Informação ao participante (consentimento informado, só na app) ----------
  function infoEstudoHtml() {
    return `
      <h3>${T("Para que serve o estudo", "What the study is for")}</h3>
      <p>${T("Este estudo, de doutoramento na Faculdade de Motricidade Humana (Universidade de Lisboa), conduzido por João Martins, osteopata, quer saber se um programa de 8 exercícios feito em casa ajuda a reduzir a dor na coluna cervical e/ou lombar em pessoas que passam muito tempo sentadas ao computador.", "This study, a doctoral project at the Faculty of Human Kinetics (University of Lisbon), conducted by João Martins, osteopath, aims to find out whether a programme of 8 exercises done at home helps reduce neck and/or low back pain in people who spend a lot of time sitting at a computer.")}</p>
      <h3>${T("O que lhe é pedido", "What you are asked to do")}</h3>
      <ul class="erros">
        <li>${T("Fica num de dois grupos, sorteado por computador (1 para 1): o programa começa já, ou fica 12 semanas em lista de espera e recebe o programa no fim.", "You are placed in one of two groups, drawn by computer (1 to 1): the programme starts now, or you wait 12 weeks on a waiting list and receive the programme at the end.")}</li>
        <li>${T("Programa: 8 exercícios, 2 séries de 10 repetições, 4 vezes por semana, cerca de 15 a 20 minutos, durante 12 semanas.", "Programme: 8 exercises, 2 sets of 10 repetitions, 4 times a week, about 15 to 20 minutes, for 12 weeks.")}</li>
        <li>${T("Responde na app à dor e a questionários no início, às 6 semanas e às 12 semanas.", "You answer pain scales and questionnaires in the app at the start, at 6 weeks and at 12 weeks.")}</li>
        <li>${T("No início e às 12 semanas o investigador faz medições simples, em que faz movimentos sozinho(a), sem dor intencional: amplitude do pescoço e das costas, força da mão e levantar de uma cadeira.", "At the start and at 12 weeks the investigator takes simple measurements in which you move on your own, without intended pain: range of motion of the neck and back, hand grip strength and standing up from a chair.")}</li>
      </ul>
      <h3>${T("Riscos e benefícios", "Risks and benefits")}</h3>
      <ul class="erros">
        <li>${T("Riscos: cansaço ou dor muscular ligeira nos primeiros dias, como em qualquer exercício novo. Se a dor subir, aparecer formigueiro ou perder força, pare e fale com o investigador.", "Risks: mild tiredness or muscle soreness in the first days, as with any new exercise. If pain increases, or you get tingling or lose strength, stop and speak to the investigator.")}</li>
        <li>${T("Benefícios: pode melhorar a dor e a mobilidade. Quem fica em lista de espera recebe o programa depois das 12 semanas. O resultado ajuda a tratar melhor outras pessoas.", "Benefits: your pain and mobility may improve. If you are on the waiting list you receive the programme after 12 weeks. The results help to treat other people better.")}</li>
      </ul>
      <h3>${T("A sua decisão é livre", "Your decision is free")}</h3>
      <ul class="erros">
        <li>${T("Participar é voluntário. Pode recusar, ou sair a qualquer momento, sem qualquer consequência para o seu acompanhamento.", "Taking part is voluntary. You can refuse, or leave at any time, with no consequence for your care.")}</li>
        <li>${T("Deve ter pelo menos 48 horas para pensar, e pode fazer todas as perguntas ao investigador antes de decidir.", "You should have at least 48 hours to think, and you can ask the investigator any questions before deciding.")}</li>
        <li>${T("O estudo só começa depois do parecer favorável da Comissão de Ética.", "The study only starts after a favourable opinion from the Ethics Committee.")}</li>
      </ul>`;
  }
  function vInformacao() {
    return `
      <div class="pilha"><p class="rotulo">${T("Estudo Coluna em Movimento", "Spine in Motion study")}</p><h1>${T("Informação para participantes", "Information for participants")}</h1></div>
      <section class="cartao">${infoEstudoHtml()}</section>
      <p class="aviso-mini">${T("Se quiser participar, o consentimento é dado nesta app, na visita em que receber o código, pelo menos 48 horas depois de ler isto.", "If you want to take part, consent is given in this app, at the visit where you receive your code, at least 48 hours after reading this.")}</p>
      <a class="btn largo" href="#estudo">${T("Já tenho o meu código", "I already have my code")}</a>`;
  }

  // ---------- Estudo: adesão, consentimento, partilha e avaliação final ----------
  // Só se partilham dados clínicos ligados a um código de participante. Nunca nome, contacto ou localização.
  const REGIOES = { cervical: { pt: "Pescoço (cervical)", en: "Neck (cervical)" }, lombar: { pt: "Zona lombar", en: "Low back (lumbar)" } };
  const regiaoNome = (k) => (REGIOES[k] ? T(REGIOES[k].pt, REGIOES[k].en) : k);
  const PGIC = [
    ["Muito pior", "Very much worse"], ["Pior", "Much worse"], ["Ligeiramente pior", "A little worse"], ["Sem alterações", "No change"],
    ["Ligeiramente melhor", "A little better"], ["Melhor", "Much better"], ["Muito melhor", "Very much better"]
  ];
  const pgicNome = (i) => T(PGIC[i][0], PGIC[i][1]);
  let inscricao = null;      // { passo: 1 | 2 | 3, codigo, regiao, dor, aceite }
  let avaliacao = null;      // { dor, pgic, resp }
  let avaliacao6 = null;     // { dor, resp }
  let confirmarRetirada = false;

  const participante = () => !!(estado.estudo && estado.estudo.ativo);
  const emEspera = () => participante() && estado.estudo.grupo === "espera" && !estado.estudo.final;
  const intermediaDisponivel = () => participante() && !estado.estudo.intermedia && diasDesdeInicioEstudo() >= 36;

  // Escalas definidas em escalas.js (para cada momento e região)
  function escalasPara(momento, regiao) {
    return (typeof ESCALAS === "undefined" ? [] : ESCALAS).filter((e) => e.momentos.indexOf(momento) >= 0 && (!e.regiao || e.regiao === regiao));
  }
  function htmlEscalas(lista, resp) {
    return lista.map((e) => `
      <section class="cartao">
        <h3>${esc(T(e.nome.pt, e.nome.en))}</h3>
        ${e.instrucao ? `<p class="secundario">${esc(T(e.instrucao.pt, e.instrucao.en))}</p>` : ""}
        ${e.itens.map((it, i) => `
          <div class="pilha"><p><strong>${i + 1}.</strong> ${esc(T(it.pt, it.en))}</p>
          <div class="opcoes-pgic">${e.opcoes.map((o) => `<button type="button" class="btn sec${(resp[e.id] || [])[i] === o.v ? " sel" : ""}" data-esc="${e.id}" data-item="${i}" data-v="${o.v}" aria-pressed="${(resp[e.id] || [])[i] === o.v}">${esc(T(o.pt, o.en))}</button>`).join("")}</div></div>`).join("")}
      </section>`).join("");
  }
  const escalasCompletas = (lista, resp) => lista.every((e) => e.itens.every((_, i) => (resp[e.id] || [])[i] !== undefined));
  function ligarEscalas(resp) {
    vista.querySelectorAll("[data-esc]").forEach((b) => (b.onclick = () => {
      const id = b.dataset.esc;
      if (!resp[id]) resp[id] = [];
      resp[id][+b.dataset.item] = +b.dataset.v;
      const y = window.scrollY; desenhar(); window.scrollTo(0, y);
    }));
  }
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
    return `<div class="escala" role="radiogroup" aria-label="${T("Dor de 0 a 10", "Pain from 0 to 10")}" id="${id}">${Array.from({ length: 11 }, (_, i) =>
      `<button type="button" role="radio" aria-checked="${valor === i}" class="${valor === i ? "sel" : ""}" data-valor="${i}">${i}</button>`).join("")}</div>
      <div class="escala-legenda"><span>${T("0 · sem dor", "0 · no pain")}</span><span>${T("10 · pior dor imaginável", "10 · worst pain imaginable")}</span></div>`;
  }

  function vEstudo() {
    if (participante()) {
      const e = estado.estudo;
      const pendentes = (estado.fila || []).length;
      return `
        <div class="pilha"><p class="rotulo">${T("Estudo", "Study")}</p><h1>${T("Participante", "Participant")} ${esc(e.codigo)}</h1></div>
        <section class="cartao destaque">
          <p class="numeros">${T("Início do programa:", "Programme start:")} <strong>${dataCurta(e.inicio)}</strong> · ${diasDesdeInicioEstudo() + 1 > 84 ? T("12 semanas concluídas", "12 weeks completed") : T(`dia ${diasDesdeInicioEstudo() + 1} de 84`, `day ${diasDesdeInicioEstudo() + 1} of 84`)}</p>
          <p class="numeros">${T("Grupo:", "Group:")} ${e.grupo === "espera" ? T("lista de espera", "waiting list") : T("programa", "programme")}</p>
          <p class="numeros">${T("Região principal:", "Main region:")} ${esc(regiaoNome(e.regiao))} · ${T("dor inicial:", "initial pain:")} ${e.dorInicial} ${T("em 10", "out of 10")}</p>
          ${e.final ? `<p class="numeros">${T("Avaliação final: dor", "Final assessment: pain")} ${e.final.dor} ${T("em 10", "out of 10")} · ${esc(pgicNome(e.final.pgic - 1))}</p>` : (avaliacaoDisponivel() ? "" : `<p class="secundario">${T(`A avaliação final fica disponível ao dia ${ESTUDO.diasAvaliacaoFinal}.`, `The final assessment becomes available on day ${ESTUDO.diasAvaliacaoFinal}.`)}</p>`)}
          <p class="aviso-mini">${pendentes ? T(`${pendentes} registo(s) à espera de ligação para serem enviados.`, `${pendentes} record(s) waiting for a connection to be sent.`) : T("Todos os registos foram enviados.", "All records have been sent.")}</p>
        </section>
        ${avaliacaoDisponivel() ? `<a class="btn largo" href="#avaliacao">${T("Fazer a avaliação das 12 semanas", "Do the 12-week assessment")}</a>` : ""}
        <section class="cartao">
          <h2>${T("O que é partilhado", "What is shared")}</h2>
          <p>${T("Só o seu código, as datas das sessões, a dor (0 a 10) e a impressão de melhoria. Nunca o nome, o contacto ou a localização.", "Only your code, the session dates, your pain (0 to 10) and your impression of improvement. Never your name, contact details or location.")}</p>
          ${confirmarRetirada ? `
            <div class="confirmar"><p><strong>${T("Deixar de partilhar dados com o estudo?", "Stop sharing data with the study?")}</strong> ${T("Pode continuar a usar a app. Os dados já enviados mantêm-se, a não ser que peça a sua eliminação ao investigador.", "You can keep using the app. Data already sent is kept, unless you ask the investigator to delete it.")}</p>
            <div class="linha-btns"><button class="btn" id="retirar-sim" type="button">${T("Deixar de partilhar", "Stop sharing")}</button><button class="btn sec" id="retirar-nao" type="button">${T("Cancelar", "Cancel")}</button></div></div>`
          : `<button class="btn sec" id="retirar" type="button">${T("Deixar de partilhar dados", "Stop sharing data")}</button>`}
        </section>`;
    }

    if (!inscricao) inscricao = { passo: 1, codigo: "", regiao: null, dor: null, aceite: false, resp: {}, a: false, erro: "" };
    const passos = `<p class="rotulo">${T("Participar no estudo · passo", "Take part in the study · step")} ${inscricao.passo} ${T("de", "of")} 3</p>`;

    if (inscricao.passo === 1) {
      return `
        <div class="pilha">${passos}<h1>${T("O seu código de participante", "Your participant code")}</h1>
        <p class="secundario">${T("Recebeu-o na consulta, quando aceitou participar. Se não participa no estudo, pode usar a app normalmente sem este passo.", "You received it at the consultation, when you agreed to take part. If you are not in the study, you can use the app normally without this step.")}</p></div>
        <section class="cartao">
          <label class="rotulo" for="codigo">${T("Código", "Code")}</label>
          <input id="codigo" class="campo" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" placeholder="PZ001" value="${esc(inscricao.codigo)}" maxlength="10">
          <p class="aviso-mini" id="erro-codigo" hidden>${T("O código tem de ter o formato PZ seguido de três algarismos, por exemplo PZ001.", "The code must be PZ followed by three digits, for example PZ001.")}</p>
          <button class="btn largo" id="seguinte1" type="button">${T("Continuar", "Continue")}</button>
        </section>
        <a class="item" href="#triagem"><span class="item-num com-ilu">${ILU.sec("ok")}</span><span class="item-txt"><strong>${T("Ainda não tenho código", "I do not have a code yet")}</strong><span>${T("Ver se posso participar no estudo", "Check if I can take part in the study")}</span></span><span class="seta" aria-hidden="true">›</span></a>`;
    }

    if (inscricao.passo === 2) {
      return `
        <div class="pilha">${passos}<h1>${T("Consentimento informado", "Informed consent")}</h1></div>
        <section class="cartao">
          ${infoEstudoHtml()}
          <h3>${T("O que é partilhado", "What is shared")}</h3>
          <ul class="erros"><li>${T("O código", "The code")} ${esc(inscricao.codigo)}.</li><li>${T("O grupo para que for sorteado (programa já, ou lista de espera) e a data do sorteio.", "The group you are drawn into (programme now, or waiting list) and the date of the draw.")}</li><li>${T("As datas das sessões feitas.", "The dates of the sessions done.")}</li><li>${T("A dor, de 0 a 10, no início, às 6 semanas e ao fim de 12 semanas, e se a dor ficou melhor, igual ou pior depois de cada sessão.", "Your pain, from 0 to 10, at the start, at 6 weeks and after 12 weeks, and whether the pain was better, the same or worse after each session.")}</li><li>${T("As respostas às escalas e questionários do estudo, e a impressão de melhoria no fim do programa.", "Your answers to the study scales and questionnaires, and your impression of improvement at the end of the programme.")}</li></ul>
          <h3>${T("Como funciona o sorteio", "How the draw works")}</h3>
          <ul class="erros"><li>${T("Quando o investigador registar a sua avaliação inicial, a app pede o grupo a um servidor. O grupo é sorteado por computador, 1 para 1. Nem você nem o investigador o escolhem.", "Once the investigator has recorded your baseline assessment, the app asks a server for your group. The group is drawn by computer, 1 to 1. Neither you nor the investigator chooses it.")}</li><li>${T("Quem fica na lista de espera recebe o programa ao fim de 12 semanas, depois da avaliação final, e não faz outro programa de exercício para a coluna entretanto.", "If you are on the waiting list, you receive the programme after 12 weeks, once the final assessment is done, and you do not start another exercise programme for your spine in the meantime.")}</li></ul>
          <h3>${T("O que nunca é partilhado", "What is never shared")}</h3>
          <ul class="erros"><li>${T("Nome, contacto, morada, localização ou qualquer outro dado pessoal.", "Name, contact details, address, location or any other personal data.")}</li></ul>
          <p class="aviso-mini">${T("Os dados seguem para uma folha de cálculo Google, numa conta criada só para o estudo e com acesso apenas da equipa de investigação. O separador Perguntas, se o usar, envia a sua pergunta a um serviço de inteligência artificial da Google, sem o seu código e sem ligação ao estudo.", "The data go to a Google spreadsheet, in an account created only for the study and accessible only to the research team. The Questions tab, if you use it, sends your question to a Google artificial intelligence service, without your code and with no link to the study.")}</p>
          <h3>${T("Os seus direitos", "Your rights")}</h3>
          <ul class="erros"><li>${T("Os dados são usados apenas para investigação, em forma codificada.", "The data are used only for research, in coded form.")}</li><li>${T("Pode deixar de partilhar a qualquer momento, sem qualquer consequência para o seu acompanhamento.", "You can stop sharing at any time, with no consequence for your care.")}</li><li>${T("Pode pedir ao investigador a eliminação dos dados já enviados.", "You can ask the investigator to delete the data already sent.")}</li></ul>
          <label class="aceitar"><input type="checkbox" id="aceito" ${inscricao.aceite ? "checked" : ""}> <span>${T("Li e compreendi esta informação, tive oportunidade de fazer perguntas e decido, de forma livre, participar no estudo e partilhar estes dados codificados.", "I have read and understood this information, I had the chance to ask questions, and I freely decide to take part in the study and to share these coded data.")}</span></label>
          <div class="linha-btns"><button class="btn" id="seguinte2" type="button" ${inscricao.aceite ? "" : "disabled"}>${T("Aceito e continuo", "I accept and continue")}</button><button class="btn sec" id="voltar1" type="button">${T("Voltar", "Back")}</button></div>
        </section>`;
    }

    const lista = escalasPara("inicio", inscricao.regiao);
    const pronto = inscricao.regiao && inscricao.dor !== null && escalasCompletas(lista, inscricao.resp) && !inscricao.a;
    return `
      <div class="pilha">${passos}<h1>${T("Como está hoje", "How you are today")}</h1></div>
      <section class="cartao">
        <h3>${T("Onde tem mais dor?", "Where is your pain worst?")}</h3>
        <div class="linha-btns">${Object.keys(REGIOES).map((k) => `<button type="button" class="btn sec${inscricao.regiao === k ? " sel" : ""}" data-regiao="${k}" aria-pressed="${inscricao.regiao === k}">${regiaoNome(k)}</button>`).join("")}</div>
        <h3>${T("Dor média nessa zona nos últimos 7 dias", "Average pain in that area over the last 7 days")}</h3>
        ${escalaDor("dor-inicial", inscricao.dor)}
      </section>
      ${htmlEscalas(lista, inscricao.resp)}
      <section class="cartao destaque">
        <p>${T("No fim, a app pede o seu grupo: programa já, ou lista de espera de 12 semanas. O grupo é sorteado, 1 para 1, e nem você nem o investigador o escolhem.", "At the end, the app asks for your group: programme now, or a 12-week waiting list. The group is drawn at random, 1 to 1, and neither you nor the investigator chooses it.")}</p>
        ${inscricao.erro ? `<p class="aviso-mini" role="alert"><strong>${esc(inscricao.erro)}</strong></p>` : ""}
        <button class="btn largo" id="concluir-inscricao" type="button" ${pronto ? "" : "disabled"}>${inscricao.a ? T("A contactar o sorteio…", "Contacting the draw…") : T("Pedir o meu grupo", "Get my group")}</button>
      </section>`;
  }

  function vGrupo() {
    if (!participante()) return vEstudo();
    const prog = estado.estudo.grupo === "programa";
    return `
      <section class="cartao destaque centro">
        ${ILU.festa()}
        <p class="rotulo">${T("O seu grupo", "Your group")}</p>
        <h1>${prog ? T("Programa já", "Programme now") : T("Lista de espera", "Waiting list")}</h1>
        <p>${prog
          ? T("Pode começar o programa já: 4 sessões por semana, de 15 a 20 minutos, durante 12 semanas.", "You can start the programme now: 4 sessions a week, 15 to 20 minutes each, for 12 weeks.")
          : T("O programa abre ao fim de 12 semanas, depois da avaliação final. Até lá, continue a sua vida normal e não comece outro programa de exercício para a coluna.", "The programme opens after 12 weeks, once the final assessment is done. Until then, carry on with your normal life and do not start another exercise programme for your spine.")}</p>
      </section>
      <p class="aviso-mini">${T("Foi sorteado, 1 para 1. Nem você nem o investigador escolheram.", "You were drawn at random, 1 to 1. Neither you nor the investigator chose.")}</p>
      <a class="btn largo" href="#inicio">${prog ? T("Ir para o programa", "Go to the programme") : T("Continuar", "Continue")}</a>`;
  }

  function vEspera() {
    return `
      <section class="cartao destaque centro">
        <div class="tit-ilu centro">${ILU.sec("escolha")}<h2>${T("Está na lista de espera", "You are on the waiting list")}</h2></div>
        <p>${T("O programa de exercícios abre ao fim de 12 semanas, depois da avaliação final, que fica disponível ao dia", "The exercise programme opens after 12 weeks, once the final assessment is done. It becomes available on day")} ${ESTUDO.diasAvaliacaoFinal}. ${T(`Hoje é o dia ${diasDesdeInicioEstudo() + 1}.`, `Today is day ${diasDesdeInicioEstudo() + 1}.`)}</p>
        <p class="secundario">${T("Até lá, continue a sua vida normal. Se começar outro tratamento ou programa de exercício para a coluna, diga-o ao investigador.", "Until then, carry on with your normal life. If you start another treatment or exercise programme for your spine, tell the investigator.")}</p>
      </section>
      <a class="btn largo" href="#inicio">${T("Voltar ao início", "Back to home")}</a>`;
  }

  function vIntermedia() {
    if (!participante()) return vEstudo();
    const e = estado.estudo;
    if (e.intermedia) return `<section class="cartao destaque"><h1>${T("Obrigado.", "Thank you.")}</h1><p>${T("A avaliação das 6 semanas já está registada.", "Your 6-week assessment is already recorded.")}</p></section><a class="btn largo" href="#inicio">${T("Voltar ao início", "Back to home")}</a>`;
    if (!avaliacao6) avaliacao6 = { dor: null, resp: {} };
    const lista = escalasPara("6s", e.regiao);
    const pronto = avaliacao6.dor !== null && escalasCompletas(lista, avaliacao6.resp);
    return `
      <div class="pilha"><p class="rotulo">${T("Avaliação das 6 semanas", "6-week assessment")}</p><h1>${T("Como está agora", "How you are now")}</h1></div>
      <section class="cartao">
        <h3>${T(`Dor média na zona ${e.regiao === "cervical" ? "do pescoço" : "lombar"} nos últimos 7 dias`, `Average pain in the ${e.regiao === "cervical" ? "neck" : "low back"} area over the last 7 days`)}</h3>
        ${escalaDor("dor-6s", avaliacao6.dor)}
      </section>
      ${htmlEscalas(lista, avaliacao6.resp)}
      <button class="btn largo" id="concluir-6s" type="button" ${pronto ? "" : "disabled"}>${T("Enviar avaliação", "Submit assessment")}</button>`;
  }

  function ligarIntermedia() {
    ligarEscalas(avaliacao6 ? avaliacao6.resp : {});
    vista.querySelectorAll("#dor-6s [data-valor]").forEach((b) => (b.onclick = () => { avaliacao6.dor = +b.dataset.valor; desenhar(); }));
    const c = document.getElementById("concluir-6s");
    if (c) c.onclick = () => {
      estado.estudo.intermedia = { data: new Date().toISOString(), dor: avaliacao6.dor };
      gravar();
      enviar("intermedia", { dor: avaliacao6.dor, respostas: avaliacao6.resp });
      avaliacao6 = null;
      desenhar(); window.scrollTo(0, 0);
    };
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
    ligarEscalas(inscricao ? inscricao.resp : {});
    if (q("concluir-inscricao")) q("concluir-inscricao").onclick = async () => {
      inscricao.a = true; inscricao.erro = ""; desenhar();
      let d = null;
      try {
        const r = await fetch(ESTUDO.endpoint, { method: "POST", body: JSON.stringify({ acao: "alocar", codigo: inscricao.codigo }) });
        d = await r.json();
      } catch (e) { d = { ok: false, erro: navigator.onLine ? "indisponivel" : "sem-rede" }; }
      inscricao.a = false;
      if (!d || !d.ok) {
        const erros = {
          "nao-autorizado": T("O investigador ainda não registou a sua avaliação inicial. Tente depois de a fazer.", "The investigator has not yet registered your baseline assessment. Please try again after it is done."),
          "sem-rede": T("Sem ligação à internet. Ligue-se e tente outra vez.", "No internet connection. Connect and try again."),
          "codigo": T("Código não reconhecido. Confirme-o com o investigador.", "Code not recognised. Please check it with the investigator.")
        };
        inscricao.erro = erros[d && d.erro] || T("Não foi possível pedir o grupo agora. Tente daqui a pouco.", "Could not get your group right now. Please try again shortly.");
        desenhar(); return;
      }
      const agora = new Date().toISOString();
      estado.estudo = { codigo: inscricao.codigo, ativo: true, inicio: agora, regiao: d.regiao || inscricao.regiao, dorInicial: inscricao.dor,
        grupo: d.grupo, local: d.local || "", consentimento: { versao: ESTUDO.consentimentoVersao, data: agora }, final: null, intermedia: null };
      if (d.grupo === "programa" && !estado.inicio) estado.inicio = agora;
      gravar();
      enviar("inicio", { dor: inscricao.dor, grupo: d.grupo, local: d.local || "", respostas: inscricao.resp });
      inscricao = null;
      location.hash = "#grupo";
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
          <p class="rotulo">${T("Avaliação das 12 semanas", "12-week assessment")}</p>
          <h1>${T("Obrigado por ter completado o programa.", "Thank you for completing the programme.")}</h1>
          <p class="numeros">${T("Dor no início:", "Pain at the start:")} <strong>${e.dorInicial}</strong> ${T("em 10 · agora:", "out of 10 · now:")} <strong>${e.final.dor}</strong> ${T("em 10.", "out of 10.")}</p>
          <p>${dif > 0 ? T(`A sua dor baixou ${dif} ${dif === 1 ? "ponto" : "pontos"}.`, `Your pain went down by ${dif} ${dif === 1 ? "point" : "points"}.`) : dif === 0 ? T("A sua dor manteve-se igual.", "Your pain stayed the same.") : T("A sua dor aumentou. Fale com o profissional que o acompanha.", "Your pain has increased. Talk to the professional who is following you.")}</p>
        </section>
        <a class="btn largo" href="#inicio">${T("Voltar ao início", "Back to home")}</a>`;
    }
    if (!avaliacaoDisponivel()) return `<section class="cartao"><h1>${T("Avaliação das 12 semanas", "12-week assessment")}</h1><p>${T(`Fica disponível ao dia ${ESTUDO.diasAvaliacaoFinal} do programa. Hoje é o dia ${diasDesdeInicioEstudo() + 1}.`, `It becomes available on day ${ESTUDO.diasAvaliacaoFinal} of the programme. Today is day ${diasDesdeInicioEstudo() + 1}.`)}</p></section>`;
    if (!avaliacao) avaliacao = { dor: null, pgic: null, resp: {} };
    const listaF = escalasPara("12s", e.regiao);
    return `
      <div class="pilha"><p class="rotulo">${T("Avaliação das 12 semanas", "12-week assessment")}</p><h1>${T("Como está agora", "How you are now")}</h1></div>
      <section class="cartao">
        <h3>${T(`Dor média na zona ${e.regiao === "cervical" ? "do pescoço" : "lombar"} nos últimos 7 dias`, `Average pain in the ${e.regiao === "cervical" ? "neck" : "low back"} area over the last 7 days`)}</h3>
        ${escalaDor("dor-final", avaliacao.dor)}
      </section>
      <section class="cartao">
        <h3>${T("Desde que começou o programa, como descreve a mudança na sua condição?", "Since you started the programme, how would you describe the change in your condition?")}</h3>
        <div class="opcoes-pgic">${PGIC.map((t, i) => `<button type="button" class="btn sec${avaliacao.pgic === i + 1 ? " sel" : ""}" data-pgic="${i + 1}" aria-pressed="${avaliacao.pgic === i + 1}">${pgicNome(i)}</button>`).join("")}</div>
      </section>
      ${htmlEscalas(listaF, avaliacao.resp)}
      <button class="btn largo" id="concluir-avaliacao" type="button" ${avaliacao.dor !== null && avaliacao.pgic && escalasCompletas(listaF, avaliacao.resp) ? "" : "disabled"}>${T("Enviar avaliação", "Submit assessment")}</button>`;
  }

  function ligarAvaliacao() {
    ligarEscalas(avaliacao ? avaliacao.resp : {});
    vista.querySelectorAll("#dor-final [data-valor]").forEach((b) => (b.onclick = () => { avaliacao.dor = +b.dataset.valor; desenhar(); }));
    vista.querySelectorAll("[data-pgic]").forEach((b) => (b.onclick = () => { avaliacao.pgic = +b.dataset.pgic; desenhar(); }));
    const c = document.getElementById("concluir-avaliacao");
    if (c) c.onclick = () => {
      estado.estudo.final = { data: new Date().toISOString(), dor: avaliacao.dor, pgic: avaliacao.pgic };
      gravar();
      enviar("final", { dor: avaliacao.dor, pgic: avaliacao.pgic, respostas: avaliacao.resp });
      if (estado.estudo.grupo === "espera" && !estado.inicio) { /* o programa abre agora; o início conta a partir da primeira sessão */ }
      avaliacao = null;
      desenhar(); window.scrollTo(0, 0);
    };
  }

  function cartaoEstudoInicio() {
    const seta = `<span class="seta" aria-hidden="true">›</span>`;
    if (avaliacaoDisponivel()) return `<a class="item destaque-item" href="#avaliacao"><span class="item-num">✓</span><span class="item-txt"><strong>${T("Avaliação das 12 semanas", "12-week assessment")}</strong><span>${T("Dois minutos: a sua dor e a sua impressão de melhoria", "Two minutes: your pain and your impression of improvement")}</span></span>${seta}</a>`;
    if (intermediaDisponivel()) return `<a class="item destaque-item" href="#intermedia"><span class="item-num">✓</span><span class="item-txt"><strong>${T("Avaliação das 6 semanas", "6-week assessment")}</strong><span>${T("Um minuto: a sua dor", "One minute: your pain")}</span></span>${seta}</a>`;
    if (participante()) return `<a class="item" href="#estudo"><span class="item-num">ID</span><span class="item-txt"><strong>${T("Participante", "Participant")} ${esc(estado.estudo.codigo)}</strong><span>${T(`Início a ${dataCurta(estado.estudo.inicio)} · dados partilhados com o estudo`, `Started ${dataCurta(estado.estudo.inicio)} · data shared with the study`)}</span></span>${seta}</a>`;
    const tri = estado.triagem;
    const itemTriagem = tri
      ? `<a class="item${tri.elegivel ? " destaque-item" : ""}" href="#triagem"><span class="item-num com-ilu">${ILU.sec(tri.elegivel ? "ok" : "pare")}</span><span class="item-txt"><strong>${tri.elegivel ? T("Pode ser candidato ao estudo", "You may be a candidate for the study") : T("Triagem do estudo feita", "Study screening done")}</strong><span>${tri.elegivel ? T("Fale com o investigador na consulta", "Talk to the investigator at the consultation") : T("Ver o resultado", "See the result")}</span></span>${seta}</a>`
      : `<a class="item destaque-item" href="#triagem"><span class="item-num com-ilu">${ILU.sec("ok")}</span><span class="item-txt"><strong>${T("Quer participar no estudo?", "Do you want to take part in the study?")}</strong><span>${T("Ver se cumpre os critérios (2 minutos)", "Check if you meet the criteria (2 minutes)")}</span></span>${seta}</a>`;
    return `<div class="pilha">${itemTriagem}<a class="item" href="#estudo"><span class="item-num">ID</span><span class="item-txt"><strong>${T("Já tenho um código de participante", "I already have a participant code")}</strong><span>${T("Introduza o código que recebeu na consulta", "Enter the code you received at the consultation")}</span></span>${seta}</a></div>`;
  }

  // ---------- Perguntas: respostas automáticas com base em fontes científicas ----------
  const EXEMPLOS = [
    ["Tenho a zona inchada, vermelha e quente: ponho gelo ou calor?", "The area is swollen, red and warm: should I use ice or heat?"],
    ["Posso treinar com dores musculares do treino de ontem?", "Can I train with muscle soreness from yesterday's workout?"],
    ["Depois do tratamento fiquei dorido. É normal?", "I felt sore after the treatment. Is that normal?"],
    ["Com dor lombar é melhor repousar ou mexer-me?", "With low back pain, is it better to rest or keep moving?"]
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
            ${c.fontes && c.fontes.length ? `<div class="fontes"><strong>${T("Fontes", "Sources")}</strong><ol>${c.fontes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`).join("")}</ol></div>` : ""}</div>`
        : `<div class="bolha-r"><p class="a-pensar">${T("A pesquisar a evidência científica… pode demorar até um minuto.", "Searching the scientific evidence… it can take up to a minute.")}</p></div>`}`).join("");
    return `
      <div class="pilha"><h1>${T("Perguntas", "Questions")}</h1>
      <p class="secundario">${T("Tire dúvidas sobre dor, inflamação, calor ou frio, exercício e o que pode ou não fazer. As respostas são geradas automaticamente por inteligência artificial, com base em fontes científicas.", "Ask about pain, inflammation, heat or cold, exercise and what you can or cannot do. Answers are generated automatically by artificial intelligence, based on scientific sources.")}</p></div>
      <section class="cartao alerta">
        <p class="rotulo">${T("Antes de perguntar", "Before you ask")}</p>
        <ul class="erros"><li>${T("É informação geral: não substitui a consulta nem faz diagnósticos.", "This is general information: it does not replace a consultation or give diagnoses.")}</li><li>${T("Não escreva o seu nome nem outros dados pessoais.", "Do not write your name or other personal data.")}</li><li>${T("A pergunta é enviada a um serviço de inteligência artificial da Google (Gemini), que a pode usar para melhorar os seus produtos. Não é guardada com o seu código nem ligada ao estudo.", "Your question is sent to a Google artificial intelligence service (Gemini), which may use it to improve its products. It is not stored with your code or linked to the study.")}</li><li>${T("Em emergência ligue <strong>112</strong>. Para aconselhamento, SNS 24: <strong>808 24 24 24</strong>.", "In an emergency in Portugal call <strong>112</strong>. For health advice, SNS 24: <strong>808 24 24 24</strong>.")}</li></ul>
      </section>
      ${conversa.length ? `<div class="conversa">${itens}</div>` : `<div class="pilha"><p class="rotulo">${T("Exemplos", "Examples")}</p><div class="exemplos">${EXEMPLOS.map((e, i) => `<button type="button" class="exemplo" data-exemplo="${i}">${esc(T(e[0], e[1]))}</button>`).join("")}</div></div>`}
      ${ativo ? `
        <section class="cartao">
          <label class="rotulo" for="pergunta">${T("A sua pergunta", "Your question")}</label>
          <textarea id="pergunta" class="caixa-pergunta" maxlength="600" placeholder="${esc(T("Escreva aqui a sua dúvida…", "Write your question here…"))}" ${aPerguntar ? "disabled" : ""}>${esc(rascunho)}</textarea>
          <button class="btn largo" id="enviar-pergunta" type="button" ${aPerguntar ? "disabled" : ""}>${aPerguntar ? T("A responder…", "Answering…") : T("Perguntar", "Ask")}</button>
        </section>` : `<section class="cartao"><p>${T("As perguntas ainda não estão disponíveis.", "Questions are not available yet.")}</p></section>`}`;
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
    const falha = T("Não foi possível responder agora. Tente daqui a pouco.", "Could not answer right now. Please try again shortly.");
    try {
      const corpo = LANG === "en" ? texto + "\n\n(Please answer in English.)" : texto;
      const r = await fetch(ESTUDO.endpoint, { method: "POST", body: JSON.stringify({ acao: "pergunta", pergunta: corpo, idioma: LANG, dispositivo: idDispositivo() }), signal: ctrl.signal });
      const d = await r.json();
      if (d.ok) { item.resposta = d.resposta; item.fontes = d.fontes || []; }
      else item.erro = d.erro || falha;
    } catch (e) {
      item.erro = navigator.onLine ? falha : T("Sem ligação à internet. Ligue-se e tente outra vez.", "No internet connection. Connect and try again.");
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
    vista.querySelectorAll("[data-exemplo]").forEach((x) => (x.onclick = () => perguntar(T(EXEMPLOS[+x.dataset.exemplo][0], EXEMPLOS[+x.dataset.exemplo][1]))));
  }

  // ---------- Estrutura fixa (cabeçalho, menu, bandeiras) ----------
  const NAV = { inicio: ["Início", "Home"], sessao: ["Sessão", "Session"], exercicios: ["Exercícios", "Exercises"], perguntas: ["Perguntas", "Questions"], seguranca: ["Segurança", "Safety"] };
  // Repor tudo (para demonstrações): 7 toques seguidos no nome da app, no cabeçalho, em 4 segundos.
  (function () {
    const marca = document.querySelector(".marca");
    if (!marca) return;
    let toques = [];
    marca.addEventListener("click", () => {
      const t = Date.now();
      toques = toques.filter((x) => t - x < 4000); toques.push(t);
      if (toques.length < 7) return;
      toques = [];
      if (window.confirm(T("Repor a app e apagar tudo neste telemóvel (modo demonstração)?", "Reset the app and erase everything on this phone (demo mode)?"))) {
        try { localStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE_LINGUA); localStorage.removeItem("coluna-dispositivo"); } catch (e) { /* ignora */ }
        location.href = location.pathname; location.reload();
      }
    });
  })();
  function aplicarEstrutura() {
    document.documentElement.lang = T("pt-PT", "en");
    document.title = T("Coluna em Movimento", "Spine in Motion");
    const nome = document.getElementById("marca-nome");
    if (nome) nome.textContent = T("Coluna em Movimento", "Spine in Motion");
    document.querySelectorAll("[data-nav]").forEach((a) => { const t = NAV[a.dataset.nav]; if (t) a.lastChild.textContent = T(t[0], t[1]); });
    const nav = document.querySelector(".nav"); if (nav) nav.setAttribute("aria-label", T("Navegação principal", "Main navigation"));
    const l = document.getElementById("lingua");
    if (l) {
      l.hidden = !temLingua();
      l.innerHTML = ["pt", "en"].map((k) => `<button type="button" class="bandeira${LANG === k ? " ativa" : ""}" data-lingua="${k}" aria-pressed="${LANG === k}" aria-label="${k === "pt" ? "Português" : "English"}">${ILU.bandeira(k)}</button>`).join("");
    }
  }

  // ---------- Navegação ----------
  function rotaAtual() { return (location.hash || "#inicio").slice(1) || "inicio"; }

  function desenhar() {
    pararTemporizador();
    let r = rotaAtual();
    let html, separador;
    if (!temLingua()) { html = vLingua(); separador = ""; r = "lingua"; }
    else if (emEspera() && (r === "sessao" || r === "exercicios" || r.startsWith("ex-"))) { html = vEspera(); separador = "inicio"; }
    else if (!estado.bemvindo && (r === "inicio") ) { html = vBemvindo(); separador = ""; r = "bemvindo"; }
    else if (r.startsWith("ex-")) { html = vDetalhe(r.slice(3)); separador = "exercicios"; }
    else if (r === "exercicios") { html = vExercicios(); separador = "exercicios"; }
    else if (r === "sessao") { html = vSessao(); separador = "sessao"; }
    else if (r === "seguranca") { html = vSeguranca(); separador = "seguranca"; }
    else if (r === "instalar") { html = vInstalar(); separador = "inicio"; }
    else if (r === "gestao") { html = vGestao(); separador = ""; }
    else if (r === "estudo") { html = vEstudo(); separador = "inicio"; }
    else if (r === "triagem") { html = vTriagem(); separador = "inicio"; }
    else if (r === "informacao") { html = vInformacao(); separador = "inicio"; }
    else if (r === "grupo") { html = vGrupo(); separador = "inicio"; }
    else if (r === "intermedia") { html = vIntermedia(); separador = "inicio"; }
    else if (r === "perguntas") { html = vPerguntas(); separador = "perguntas"; }
    else if (r === "avaliacao") { html = vAvaliacao(); separador = "inicio"; }
    else if (r === "porque") { html = vPorque(); separador = "inicio"; }
    else { html = vInicio(); separador = "inicio"; }
    vista.innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === separador) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    vista.querySelectorAll("[data-lingua]").forEach((b) => (b.onclick = () => { mudarLingua(b.dataset.lingua); }));
    vista.querySelectorAll("[data-bemvindo]").forEach((a) => (a.onclick = () => { estado.bemvindo = true; gravar(); }));
    ligarVideos();
    if (r === "sessao") ligarSessao();
    if (r === "instalar" || r === "gestao") ligarInstalar();
    if (r === "estudo") ligarEstudo();
    if (r === "triagem") ligarTriagem();
    if (r === "intermedia") ligarIntermedia();
    if (r === "perguntas") ligarPerguntas();
    if (r === "avaliacao") ligarAvaliacao();
    if (r === "porque") ligarPorque();
  }

  // Bandeiras do cabeçalho
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#lingua [data-lingua]");
    if (b) mudarLingua(b.dataset.lingua);
  });

  window.addEventListener("hashchange", () => { confirmarApagar = false; confirmarRetirada = false; if (sessao && sessao.passo === "fim") sessao = null; desenhar(); window.scrollTo(0, 0); vista.focus({ preventScroll: true }); });
  aplicarEstrutura();
  desenhar();
  despacharFila();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();
