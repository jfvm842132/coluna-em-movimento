// Ilustrações da app, desenhadas em SVG (não precisam de ficheiros de imagem nem de internet).
// As cores vêm do CSS (--accent, --acento2), por isso acompanham o tema claro e escuro.

const ILU = (function () {
  const fig = (corpo, c) =>
    `<svg class="ilu c${c}" viewBox="0 0 64 64" role="img" aria-hidden="true" focusable="false">
      <circle class="ilu-fundo" cx="32" cy="32" r="31"/>
      <g class="ilu-tr" fill="none" stroke-linecap="round" stroke-linejoin="round">${corpo}</g>
    </svg>`;
  const seta = (d, cab) => `<path class="a2" d="${d}"/><path class="a2" d="${cab}"/>`;

  const EX = {
    // Retração cervical: cabeça a recuar na horizontal
    "retracao-cervical": fig(
      `<path class="a1" d="M30 58V33l3-7"/><circle class="a1 cheio" cx="35" cy="18" r="6"/>
       ${seta("M28 18H12", "M17 13l-5 5 5 5")}`, 1),
    // Flexão e extensão cervical: cabeça com setas para cima e para baixo
    "flexao-extensao-cervical": fig(
      `<path class="a1" d="M14 58q18-16 36 0"/><path class="a1" d="M32 44v-4"/><circle class="a1 cheio" cx="32" cy="29" r="9"/>
       ${seta("M52 22v-12", "M48 14l4-5 4 5")}${seta("M52 36v12", "M48 44l4 5 4-5")}`, 2),
    // Gato e camelo: quatro apoios com a coluna arqueada
    "gato-camelo": fig(
      `<path class="a1" d="M16 54V40M48 54V42"/><path class="a1" d="M16 40q16-26 32 2"/><circle class="a1 cheio" cx="10" cy="36" r="5"/>
       ${seta("M32 8v10", "M28 14l4 5 4-5")}`, 3),
    // Rotação torácica: quatro apoios com um braço aberto
    "rotacao-toracica": fig(
      `<path class="a1" d="M16 54V40M48 54V42"/><path class="a1" d="M16 40l32 2"/><circle class="a1 cheio" cx="11" cy="37" r="5"/>
       <path class="a2" d="M24 40L14 14"/><path class="a2" d="M30 24a10 10 0 0 1 12 6"/>`, 4),
    // Livro aberto: deitado de lado, braço a abrir em arco
    "livro-aberto": fig(
      `<path class="a1" d="M14 50h26l12-10M40 50l14 4"/><circle class="a1 cheio" cx="9" cy="48" r="5"/>
       ${seta("M16 44A22 22 0 0 1 56 40", "M51 33l6 8-9 2")}`, 5),
    // Basculação pélvica: sentado numa cadeira, bacia a rodar
    "basculacao-pelvica": fig(
      `<path class="a1" d="M30 40V20M30 40h16v16M20 44h30"/><circle class="a1 cheio" cx="30" cy="12" r="5"/>
       ${seta("M20 30q-6 8 0 16", "M25 44l-6 3-1-6")}`, 6),
    // Anca em 90/90: sentado no chão, joelhos para o mesmo lado
    "anca-90-90": fig(
      `<path class="a1" d="M30 38V18M30 38l18 8-6 10M30 38L14 46l5 10"/><circle class="a1 cheio" cx="30" cy="11" r="5"/>
       ${seta("M20 22q-8 4-8 12", "M9 30l3 6 5-5")}`, 7),
    // Extensão lombar: em pé, tronco a inclinar para trás
    "extensao-lombar": fig(
      `<path class="a1" d="M32 58V40l-6-20M28 28l8 10"/><circle class="a1 cheio" cx="23" cy="11" r="5"/>
       ${seta("M44 24q6 8 0 16", "M40 38l5 3 2-6")}`, 8)
  };

  // Ilustração do cartão principal: coluna estilizada sobre ondas azuis.
  function hero() {
    const v = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = 70 + Math.sin(t * Math.PI * 1.6) * 16 - t * 4;
      const y = 14 + t * 108;
      const w = 22 + Math.sin(t * Math.PI) * 14;
      v.push(`<rect x="${(x - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="9" rx="4.5" transform="rotate(${(Math.cos(t * Math.PI * 1.6) * 7).toFixed(1)} ${x.toFixed(1)} ${(y + 4.5).toFixed(1)})"/>`);
    }
    return `<svg class="hero-ilu" viewBox="0 0 140 140" aria-hidden="true" focusable="false">
      <circle cx="70" cy="70" r="66" fill="rgba(255,255,255,.10)"/>
      <circle cx="70" cy="70" r="46" fill="rgba(255,255,255,.10)"/>
      <g fill="rgba(255,255,255,.92)">${v.join("")}</g>
      <path d="M8 118q15-10 30 0t30 0 30 0 30 0" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 130q15-10 30 0t30 0 30 0 30 0" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  // Círculo que "respira" durante a pausa.
  function respirar() {
    return `<svg class="resp" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle class="resp-a" cx="60" cy="60" r="52"/><circle class="resp-b" cx="60" cy="60" r="34"/>
    </svg>`;
  }

  // Festejo no fim da sessão.
  function festa() {
    return `<svg class="festa" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="40" class="festa-c"/>
      <path d="M42 62l14 14 24-28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" class="festa-v"/>
      <g stroke-linecap="round" stroke-width="5" class="festa-r">
        <path d="M60 6v12M60 102v12M6 60h12M102 60h12M22 22l8 8M90 90l8 8M98 22l-8 8M30 90l-8 8"/>
      </g>
    </svg>`;
  }

  // Ícones pequenos para os títulos das secções (cada um com a sua cor).
  const sec = (c, d) => `<svg class="sec-ilu b${c}" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="sb" cx="20" cy="20" r="20"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" class="sc">${d}</g></svg>`;
  const SEC = {
    razao: sec(1, '<path d="M14 17a6 6 0 1 1 12 0c0 3-2 4-3 6h-6c-1-2-3-3-3-6z"/><path d="M17 27h6M18 31h4"/>'),
    custa: sec(2, '<path d="M20 30s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z"/>'),
    escolha: sec(3, '<circle cx="20" cy="20" r="9"/><path d="M20 14v6l4 3"/>'),
    ver: sec(4, '<path d="M9 20s4-7 11-7 11 7 11 7-4 7-11 7S9 20 9 20z"/><circle cx="20" cy="20" r="3"/>'),
    ok: sec(5, '<path d="M12 21l6 6 11-12"/>'),
    pare: sec(6, '<path d="M20 11v11"/><circle cx="20" cy="29" r="1.200"/>'),
    urgente: sec(7, '<path d="M20 11v18M11 20h18"/>'),
    escudo: sec(8, '<path d="M20 9l10 4v7c0 6-4.500 9.500-10 11-5.500-1.500-10-5-10-11v-7z"/>')
  };

  // Bandeiras (SVG, para aparecerem em qualquer telemóvel ou computador).
  let nBand = 0;
  function bandeira(l) {
    const id = "uk" + (++nBand);
    if (l === "pt") {
      return `<svg class="band" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#D80027"/><rect width="24" height="40" fill="#006600"/><circle cx="24" cy="20" r="7" fill="#FFDA44"/><circle cx="24" cy="20" r="4.200" fill="#D80027"/><rect x="21.800" y="17.500" width="4.400" height="5" rx="1" fill="#fff"/></svg>`;
    }
    return `<svg class="band" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><clipPath id="${id}"><path d="M30 20h30v20zM30 20v20H0zM30 20H0V0zM30 20V0h30z"/></clipPath><rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" clip-path="url(#${id})" stroke="#C8102E" stroke-width="4"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="7"/></svg>`;
  }

  return { ex: (id) => EX[id] || "", sec: (n) => SEC[n] || "", bandeira, hero, respirar, festa };
})();
