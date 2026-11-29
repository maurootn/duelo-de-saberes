/* Duelo de Saberes 2.0 · Tema de Física (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/fisica/. O app carrega os dois sozinho
   quando disciplinas.json marca a Física com "tema": true.
   Universo: planta técnica (blueprint) e circuitos. O que este arquivo desenha:
   - a planta ao fundo, com quadriculado, desenhos técnicos (plano inclinado, pêndulo, lançamento, mola,
     engrenagem), um circuito com a corrente correndo e o carimbo da folha;
   - a revelação da carta: o interruptor fecha, uma faísca percorre o circuito da carta e acende o valor;
   - a tela do passe: um pêndulo que balança sobre as equipes e para na sorteada;
   - os sons do universo (zumbido elétrico, faísca, relé, lâmpada), registrados em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais. */

window.TEMAS = window.TEMAS || {};
window.TEMAS.fisica = (function () {
  "use strict";

  /* tempo que a faísca leva para percorrer o circuito e acender o valor, antes de a pergunta abrir */
  var REVELACAO_MS = 3100;

  /* ---------- fundo: planta técnica ---------- */
  var T = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var SETA = '<defs><marker id="fs-seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>';
  var DESENHOS = {
    /* plano inclinado com o bloco e as forças */
    plano: '<svg viewBox="0 0 150 110">' + SETA + '<path d="M8 100H142L8 30Z" ' + T + '/><path d="M30 100A22 22 0 0 0 28 90" ' + T + '/>' +
      '<g transform="rotate(27.6 70 66)"><rect x="56" y="52" width="28" height="18" ' + T + '/></g>' +
      '<path d="M72 64L72 98" ' + T + ' marker-end="url(#fs-seta)" class="fs-amarelo"/><path d="M70 60L54 30" ' + T + ' marker-end="url(#fs-seta)"/>' +
      '<text x="76" y="96" class="fs-rotulo">P</text><text x="44" y="32" class="fs-rotulo">N</text><text x="34" y="96" class="fs-rotulo">θ</text></svg>',
    /* pêndulo com a trajetória e o ângulo */
    pendulo: '<svg viewBox="0 0 120 120"><path d="M20 10H100" ' + T + '/><path d="M28 10l-6 -6M40 10l-6 -6M52 10l-6 -6M64 10l-6 -6M76 10l-6 -6M88 10l-6 -6" ' + T + ' stroke-width="1"/>' +
      '<path d="M60 10V96" ' + T + ' stroke-dasharray="3 4"/><path d="M60 10L96 84" ' + T + '/><circle cx="96" cy="84" r="8" ' + T + '/>' +
      '<path d="M24 84Q60 112 96 84" ' + T + ' stroke-dasharray="3 4"/><path d="M60 34A24 24 0 0 0 70 32" ' + T + '/><text x="66" y="48" class="fs-rotulo">θ</text><text x="82" y="54" class="fs-rotulo">L</text></svg>',
    /* lançamento oblíquo com a trajetória e o vetor velocidade */
    lancamento: '<svg viewBox="0 0 170 100">' + SETA + '<path d="M6 92H166" ' + T + '/><path d="M12 92Q86 -40 160 92" ' + T + ' stroke-dasharray="4 4" class="fs-amarelo"/>' +
      '<path d="M12 92L40 54" ' + T + ' marker-end="url(#fs-seta)"/><circle cx="86" cy="26" r="4" fill="currentColor"/><path d="M86 26H112" ' + T + ' marker-end="url(#fs-seta)"/>' +
      '<text x="30" y="52" class="fs-rotulo">v₀</text><text x="104" y="20" class="fs-rotulo">vₓ</text><path d="M12 98H160M12 95v6M160 95v6" ' + T + ' stroke-width="1"/><text x="76" y="110" class="fs-rotulo">A</text></svg>',
    /* mola com a massa presa */
    mola: '<svg viewBox="0 0 60 130"><path d="M8 6H52" ' + T + '/><path d="M30 6V18L44 24L16 34L44 44L16 54L44 64L16 74L30 80V88" ' + T + '/><rect x="16" y="88" width="28" height="22" ' + T + '/>' +
      '<text x="24" y="104" class="fs-rotulo">m</text><path d="M50 18V88" ' + T + ' stroke-width="1"/><text x="52" y="58" class="fs-rotulo">x</text></svg>',
    /* engrenagem com a cota do diâmetro */
    engrenagem: '<svg viewBox="0 0 120 120"><g class="fs-gira"><path d="M60 14l6 0 2 10a36 36 0 0 1 9 4l9-6 8 8-6 9a36 36 0 0 1 4 9l10 2 0 12-10 2a36 36 0 0 1-4 9l6 9-8 8-9-6a36 36 0 0 1-9 4l-2 10h-12l-2-10a36 36 0 0 1-9-4l-9 6-8-8 6-9a36 36 0 0 1-4-9l-10-2 0-12 10-2a36 36 0 0 1 4-9l-6-9 8-8 9 6a36 36 0 0 1 9-4l2-10Z" ' + T + '/>' +
      '<circle cx="60" cy="60" r="12" ' + T + '/></g><path d="M14 112H106M14 108v8M106 108v8" ' + T + ' stroke-width="1"/><text x="48" y="108" class="fs-rotulo">Ø 92</text></svg>',
    /* fórmulas escritas na planta */
    f1: '<svg viewBox="0 0 150 34"><text x="2" y="26" class="fs-escrita">F = m · a</text></svg>',
    f2: '<svg viewBox="0 0 170 34"><text x="2" y="26" class="fs-escrita">Ec = m·v²/2</text></svg>',
    f3: '<svg viewBox="0 0 150 34"><text x="2" y="26" class="fs-escrita">v = Δs/Δt</text></svg>'
  };
  /* circuito do fundo: pilha, resistor, lâmpada e interruptor, com a corrente correndo pelo fio */
  var CIRCUITO_FIO = "M20 52V14H70l4-8 8 16 8-16 8 16 8-16 4 8H170V96H110M86 96H20V60";
  var CIRCUITO = '<svg viewBox="0 0 190 110"><path d="' + CIRCUITO_FIO + '" ' + T + '/>' +
    '<path d="' + CIRCUITO_FIO + '" class="fs-corrente" pathLength="100"/>' +
    '<path d="M8 52H32M14 60H26" ' + T + ' stroke-width="2.4"/><text x="34" y="50" class="fs-rotulo">+</text>' +
    '<circle cx="170" cy="55" r="11" ' + T + '/><path d="M162 47l16 16M178 47l-16 16" ' + T + '/>' +
    '<circle cx="86" cy="96" r="2.4" fill="currentColor"/><circle cx="110" cy="96" r="2.4" fill="currentColor"/><path d="M86 96L108 88" ' + T + '/>' +
    '<text x="88" y="34" class="fs-rotulo">R</text><text x="140" y="58" class="fs-rotulo">L</text></svg>';
  /* carimbo da folha, no canto como nas plantas */
  var CARIMBO = '<div class="fs-carimbo"><b>DUELO DE SABERES</b><span>FÍSICA</span><span>FOLHA 01</span><span>ESC 1:1</span></div>';
  /* [desenho, x (%), y (%), largura (rem)] — longe do centro, onde ficam cartas e pergunta */
  var PLANTA = [["plano", 4, 8, 8], ["f1", 30, 3, 8], ["lancamento", 64, 5, 9], ["pendulo", 88, 18, 6],
    ["mola", 5, 44, 3.4], ["f2", 82, 50, 9], ["engrenagem", 4, 72, 6], ["f3", 34, 88, 8], ["circuito", 58, 74, 10]];
  function fundo() {
    var h = '<div class="fs-planta" aria-hidden="true"><div class="fs-grade"></div><div class="fs-luz"></div><div class="fs-moldura"></div>';
    PLANTA.forEach(function (d) {
      h += '<span class="fs-desenho" style="left:' + d[1] + '%;top:' + d[2] + '%;width:' + d[3] + 'rem">' + (d[0] === "circuito" ? CIRCUITO : DESENHOS[d[0]]) + '</span>';
    });
    return h + CARIMBO + '</div>';
  }

  /* ---------- revelação: a faísca no circuito da carta ----------
     O fio sai do polo + da pilha (à esquerda), sobe, passa pelo resistor (em cima), desce pela lâmpada
     (à direita), atravessa o interruptor (embaixo) e volta ao polo −. */
  var FIO = "M30 70V30H78l4-8 8 16 8-16 8 16 8-16 4 8H170V120H30V80";
  function camadaCircuito(valor) {
    return '<span class="circuito" aria-hidden="true"><svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet">' +
      '<defs><radialGradient id="fs-brilho" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C2"/><stop offset=".4" stop-color="#FFD21F" stop-opacity=".8"/><stop offset="1" stop-color="#FFD21F" stop-opacity="0"/></radialGradient></defs>' +
      '<rect class="ct-placa" x="8" y="8" width="184" height="134" rx="6"/>' +
      '<path class="ct-fio" d="' + FIO + '"/>' +
      '<path class="ct-aceso" pathLength="100" d="' + FIO + '"/>' +
      /* pilha: placa longa (+) e curta (−) */
      '<path class="ct-pilha" d="M18 70H42M23 80H37"/><text class="ct-sinal" x="44" y="68">+</text><text class="ct-sinal" x="40" y="88">−</text>' +
      /* lâmpada */
      '<circle class="ct-luz" cx="170" cy="75" r="22" fill="url(#fs-brilho)"/>' +
      '<circle class="ct-lampada" cx="170" cy="75" r="10"/><path class="ct-filamento" d="M163 68l14 14M177 68l-14 14"/>' +
      /* interruptor: começa aberto e fecha */
      '<circle class="ct-borne" cx="88" cy="120" r="3"/><circle class="ct-borne" cx="112" cy="120" r="3"/>' +
      '<path class="ct-alavanca" d="M88 120H112"/>' +
      /* a faísca */
      '<g class="ct-faisca"><circle r="9" fill="url(#fs-brilho)"/><circle r="3" fill="#FFFFFF"/>' +
        '<animateMotion dur="1.25s" begin="0.62s" fill="freeze" path="' + FIO + '"/></g>' +
      '<text class="ct-valor" x="100" y="80" text-anchor="middle" dominant-baseline="central">' + valor + '</text>' +
      '</svg></span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--fs-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--fs-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--fs-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaCircuito(v ? v.textContent : ""));
    carta.classList.add("no-circuito");
  }

  /* ---------- passe: pêndulo ----------
     O pêndulo pende do suporte no alto; as equipes ficam num arco embaixo, de −45° a 45°.
     Antes do sorteio ele está preso de lado, pronto para soltar. */
  var PRESO = -62;
  function angulos(n) {
    if (n <= 1) return [0];
    var r = [];
    for (var k = 0; k < n; k++) r.push(-45 + 90 * k / (n - 1));
    return r;
  }
  /* posição no quadro (em % da largura e da altura) de um ponto a uma distância do suporte, no ângulo dado */
  function ponto(ang, raio) {
    var a = ang * Math.PI / 180;
    return [50 + Math.sin(a) * raio * 100, (0.06 + Math.cos(a) * raio) / 0.75 * 100];
  }
  /* equipes: [{ nome, cor, ficha }] · foco: índice da equipe sorteada (ou null) · classe: "pequeno" depois do sorteio */
  function pendulo(equipes, foco, classe, etiqueta) {
    var n = equipes.length, ang = angulos(n), temFoco = foco !== null && foco !== undefined;
    var inicial = temFoco ? ang[foco] : PRESO;
    var h = '<div class="pd ' + (classe || "") + (temFoco ? " parado" : " preso") + '" style="--ang:' + (-inicial).toFixed(2) + 'deg">' +
      '<div class="pd-quadro">' +
        '<svg class="pd-escala" viewBox="0 0 100 75" aria-hidden="true">';
    /* arco graduado por onde passa a massa, com marcas a cada 15° */
    var p0 = ponto(-60, 0.44), p1 = ponto(60, 0.44);
    h += '<path class="pd-arco" d="M' + p0[0].toFixed(2) + ' ' + (p0[1] * 0.75).toFixed(2) + 'A44 44 0 0 0 ' + p1[0].toFixed(2) + ' ' + (p1[1] * 0.75).toFixed(2) + '"/>';
    for (var g = -60; g <= 60; g += 15) {
      var a1 = ponto(g, 0.42), a2 = ponto(g, g % 30 === 0 ? 0.47 : 0.455);
      h += '<path class="pd-marca" d="M' + a1[0].toFixed(2) + ' ' + (a1[1] * 0.75).toFixed(2) + 'L' + a2[0].toFixed(2) + ' ' + (a2[1] * 0.75).toFixed(2) + '"/>';
    }
    h += '<path class="pd-vertical" d="M50 4.5V62"/></svg>' +
      '<div class="pd-suporte" aria-hidden="true"></div>';
    equipes.forEach(function (e, k) {
      var p = ponto(ang[k], 0.57);
      h += '<span class="pd-equipe' + (k === foco ? " escolhida" : "") + '" data-ang="' + ang[k].toFixed(2) + '" style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%;--cor-equipe:' + e.cor + ';--k:' + k + '">' +
        '<span class="pd-alvo">' + e.ficha + '</span><span class="pd-nome">' + e.nome + '</span></span>';
    });
    h += '<div class="pd-haste" aria-hidden="true"><span class="pd-fio"></span><span class="pd-massa"></span></div>' +
      '</div></div>';
    return h;
  }
  /* solta o pêndulo: ele oscila com amortecimento e para exatamente sobre a equipe sorteada */
  function sortear(raiz, alvo, op) {
    var pd = raiz.querySelector(".pd"), fim = op.aoFim || function () {};
    if (!pd) { fim(); return; }
    var eqs = pd.querySelectorAll(".pd-equipe"), n = eqs.length;
    var angs = [].map.call(eqs, function (e) { return Number(e.dataset.ang); });
    var destino = angs[alvo];
    function por(a) { pd.style.setProperty("--ang", (-a).toFixed(2) + "deg"); }
    function travar() {
      if (!op.vivo()) return;
      por(destino);
      pd.classList.remove("balancando", "preso"); pd.classList.add("parado", "travou");
      for (var i = 0; i < n; i++) { eqs[i].classList.toggle("escolhida", i === alvo); eqs[i].classList.remove("passando"); }
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1200);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    /* ângulo(t) = destino + (preso − destino) · e^(−t/τ) · cos(ωt): cerca de 4 idas e vindas em 4,6 s */
    var DUR = 4600, TAU = 1250, OMEGA = 2 * Math.PI / 1150, t0 = null, anterior = PRESO, apagar = {};
    pd.classList.remove("preso"); pd.classList.add("balancando");
    function quadro(agora) {
      if (!op.vivo()) return;
      if (t0 === null) t0 = agora;
      var t = agora - t0;
      if (t >= DUR) { travar(); return; }
      var a = destino + (PRESO - destino) * Math.exp(-t / TAU) * Math.cos(OMEGA * t);
      por(a);
      /* a massa passou por cima de uma equipe: ela acende por um instante e o tique toca */
      angs.forEach(function (ak, i) {
        if ((anterior - ak) * (a - ak) < 0 || a === ak) {
          eqs[i].classList.add("passando");
          clearTimeout(apagar[i]);
          apagar[i] = setTimeout(function () { eqs[i].classList.remove("passando"); }, 160);
          if (op.aoPasso) op.aoPasso();
        }
      });
      anterior = a;
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  /* ---------- sons: eletricidade e mecânica ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro, sino = P.sino;
  /* faísca: estalo elétrico curto */
  function faisca(t, v) { sopro({ t: t, d: 0.04, v: v, f: 5200, q: 1.2, tipoFiltro: "highpass" }); nota({ t: t, f: 2400, f2: 900, d: 0.04, v: v * 0.4, tipo: "square", filtro: 6000 }); }
  /* relé ou interruptor: clique seco */
  function clique(t, v) { sopro({ t: t, d: 0.02, v: v, f: 3000, q: 3 }); nota({ t: t, f: 1400, f2: 700, d: 0.03, v: v * 0.6, tipo: "square", filtro: 3000 }); }
  window.SONS.registrar("fisica", {
    /* acompanha o circuito: o interruptor fecha, a corrente zumbe, a faísca corre, a lâmpada e o valor acendem */
    revelar: function (op) {
      if (op && op.curto) { clique(0, 0.3); sino(0.1, 988, 0.2, 0.6); return; }
      clique(0.5, 0.34);
      nota({ t: 0.6, f: 60, f2: 120, d: 1.4, v: 0.1, a: 0.2, tipo: "sawtooth", filtro: 500, filtro2: 1400 });
      nota({ t: 0.6, f: 120, f2: 240, d: 1.4, v: 0.04, a: 0.2, tipo: "sawtooth", filtro: 900 });
      for (var i = 0; i < 12; i++) faisca(0.65 + i * 0.1 + Math.random() * 0.04, 0.14);
      /* a lâmpada do circuito acende */
      nota({ t: 1.28, f: 1760, d: 0.25, v: 0.12 });
      /* o valor acende como letreiro: pisca, zumbe e firma */
      [1.9, 2.0, 2.08, 2.24].forEach(function (t) { faisca(t, 0.22); nota({ t: t, f: 120, d: 0.06, v: 0.12, tipo: "square", filtro: 800 }); });
      nota({ t: 2.3, f: 120, d: 0.5, v: 0.06, tipo: "sawtooth", filtro: 700 });
      sino(2.55, 880, 0.2, 0.7); sino(2.66, 1319, 0.2, 0.8);
    },
    /* acertou: circuito ligando, tom subindo e campainha */
    acertar: function () {
      clique(0, 0.3);
      nota({ t: 0.03, f: 220, f2: 880, d: 0.35, v: 0.16, tipo: "sawtooth", filtro: 2000 });
      [659, 880, 1109, 1319].forEach(function (f, i) { nota({ t: 0.3 + i * 0.07, f: f, d: 0.35, v: 0.17, tipo: "triangle" }); });
      sino(0.6, 1760, 0.14, 0.8);
    },
    /* errou: curto-circuito e desligamento */
    errar: function () {
      for (var i = 0; i < 6; i++) faisca(i * 0.04, 0.24);
      nota({ t: 0.1, f: 440, f2: 70, d: 0.6, v: 0.24, tipo: "sawtooth", filtro: 1600, filtro2: 200 });
    },
    /* últimos segundos: relé batendo */
    tique: function () { clique(0, 0.34); nota({ f: 220, d: 0.06, v: 0.16, tipo: "square", filtro: 900 }); },
    tempo: function () {
      clique(0, 0.3);
      nota({ t: 0.02, f: 300, f2: 50, d: 0.9, v: 0.22, tipo: "sawtooth", filtro: 1200, filtro2: 150 });
    },
    /* passe: a chave vira e a corrente zumbe por um instante */
    passe: function () { clique(0, 0.34); nota({ t: 0.04, f: 120, d: 0.35, v: 0.1, tipo: "sawtooth", filtro: 700 }); },
    /* o pêndulo passando por cima de uma equipe */
    foco: function () { nota({ f: 1300, f2: 1000, d: 0.05, v: 0.14, tipo: "triangle" }); },
    /* o pêndulo para e a lâmpada da equipe acende */
    escolhida: function () {
      clique(0, 0.3); faisca(0.03, 0.2);
      nota({ t: 0.06, f: 120, d: 0.3, v: 0.08, tipo: "sawtooth", filtro: 800 });
      sino(0.2, 880, 0.22, 0.6); sino(0.32, 1319, 0.22, 0.9);
    }
  });

  return {
    id: "fisica", nome: "Física",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Oxanium" }, { id: "b", nome: "Saira Stencil" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: pendulo,
    sortear: sortear
  };
})();
