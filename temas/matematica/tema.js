/* Duelo de Saberes 2.0 · Tema de Matemática (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/matematica/. O app carrega os dois sozinho
   quando disciplinas.json marca a Matemática com "tema": true.
   Universo: caderno quadriculado, geometria e tangram. O que este arquivo desenha:
   - a folha quadriculada ao fundo, com margem vermelha, rabiscos de geometria, régua e peças de tangram;
   - a revelação da carta: a carta se desmonta nas 7 peças do tangram, que giram e remontam a carta com o valor;
   - a tela do passe: um plano cartesiano com as equipes nos quadrantes e um ponto que percorre os quadrantes;
   - os sons do universo (lápis, peças de madeira, borracha), registrados em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais. */

window.TEMAS = window.TEMAS || {};
window.TEMAS.matematica = (function () {
  "use strict";

  /* tempo que o tangram leva para desmontar e remontar, antes de a pergunta abrir */
  var REVELACAO_MS = 3100;

  /* ---------- as 7 peças do tangram, num quadrado de 4 × 4 ----------
     A(0,0) B(4,0) C(4,4) D(0,4) e o centro O(2,2): dois triângulos grandes, um médio, dois pequenos,
     o quadrado e o paralelogramo. Cada peça tem a cor e o caminho para onde voa ao desmontar. */
  var PECAS = [
    { id: "g1", pts: [[0, 0], [4, 0], [2, 2]], cor: "a", voo: [0, -60, -160] },
    { id: "g2", pts: [[0, 0], [2, 2], [0, 4]], cor: "b", voo: [-70, 0, 140] },
    { id: "md", pts: [[4, 4], [4, 2], [2, 4]], cor: "c", voo: [62, 48, 200] },
    { id: "p1", pts: [[2, 2], [3, 1], [3, 3]], cor: "d", voo: [58, -30, -230] },
    { id: "p2", pts: [[0, 4], [1, 3], [2, 4]], cor: "e", voo: [-52, 56, -190] },
    { id: "qd", pts: [[2, 2], [3, 3], [2, 4], [1, 3]], cor: "f", voo: [-8, 70, 135] },
    { id: "pl", pts: [[4, 0], [4, 2], [3, 3], [3, 1]], cor: "g", voo: [80, -40, 170] }
  ];
  function poligono(pts, escala, dx, dy) {
    return pts.map(function (p) { return (dx + p[0] * escala).toFixed(1) + "," + (dy + p[1] * escala).toFixed(1); }).join(" ");
  }

  /* ---------- fundo: folha de caderno quadriculado ---------- */
  var TRACO = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  var RABISCOS = {
    /* triângulo retângulo com o ângulo marcado */
    triangulo: '<svg viewBox="0 0 120 100"><path d="M14 86H106V14Z" ' + TRACO + '/><path d="M94 86V74H106" ' + TRACO + '/><path d="M40 86A26 26 0 0 0 36 72" ' + TRACO + '/>' +
      '<text x="44" y="80" class="mt-rotulo">α</text><text x="58" y="98" class="mt-rotulo">a</text><text x="110" y="54" class="mt-rotulo">b</text></svg>',
    /* parábola num par de eixos */
    parabola: '<svg viewBox="0 0 120 110"><path d="M10 90H112M60 104V8" ' + TRACO + ' stroke-width="1.6"/><path d="M108 90l4 0-6-3M60 8l0-4-3 6" ' + TRACO + ' stroke-width="1.6"/>' +
      '<path d="M22 14Q60 150 98 14" ' + TRACO + ' class="mt-vermelho"/><circle cx="60" cy="82" r="3" class="mt-ponto"/></svg>',
    /* circunferência feita a compasso, com o raio */
    compasso: '<svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="44" ' + TRACO + '/><path d="M55 55L91 30" ' + TRACO + ' stroke-dasharray="4 5"/><circle cx="55" cy="55" r="3" class="mt-ponto"/>' +
      '<text x="70" y="38" class="mt-rotulo">r</text></svg>',
    /* transferidor */
    transferidor: '<svg viewBox="0 0 140 76"><path d="M6 70A64 64 0 0 1 134 70Z" ' + TRACO + '/><path d="M70 70L70 12M70 70L26 25M70 70L114 25M70 70L10 52M70 70L130 52" ' + TRACO + ' stroke-width="1.1" opacity=".7"/>' +
      '<path d="M40 70A30 30 0 0 1 100 70" ' + TRACO + ' stroke-width="1.2"/></svg>',
    /* fórmulas escritas a lápis */
    formula1: '<svg viewBox="0 0 160 40"><text x="4" y="30" class="mt-escrita">a² + b² = c²</text></svg>',
    formula2: '<svg viewBox="0 0 160 40"><text x="4" y="30" class="mt-escrita">f(x) = ax + b</text></svg>',
    formula3: '<svg viewBox="0 0 130 40"><text x="4" y="30" class="mt-escrita">√2 ≈ 1,41</text></svg>',
    formula4: '<svg viewBox="0 0 120 40"><text x="4" y="30" class="mt-escrita">π ≈ 3,14</text></svg>',
    /* conta armada, com o "certo" vermelho */
    conta: '<svg viewBox="0 0 90 100"><text x="30" y="26" class="mt-escrita">125</text><text x="8" y="52" class="mt-escrita">+ 378</text><path d="M8 60H84" ' + TRACO + '/>' +
      '<text x="30" y="86" class="mt-escrita">503</text><path d="M66 84l6 8 14-20" ' + TRACO + ' class="mt-vermelho" stroke-width="3"/></svg>'
  };
  /* [rabisco, x (%), y (%), largura (rem), giro] — longe do centro, onde ficam cartas e pergunta */
  var FOLHA = [["triangulo", 9, 10, 6.5, -6], ["formula1", 32, 4, 9, 2], ["parabola", 70, 7, 6.5, 4], ["compasso", 88, 22, 6, 0],
    ["formula2", 12, 46, 9, -3], ["conta", 90, 52, 4.6, 5], ["transferidor", 6, 76, 8, 3], ["formula3", 40, 86, 8, -2],
    ["formula4", 64, 88, 7, 3], ["triangulo", 80, 78, 5, 12]];
  /* peças de tangram soltas na folha: [peça, x (%), y (%), largura (rem), duração da deriva (s)] */
  var SOLTAS = [["g1", 24, 22, 4.5, 48], ["pl", 56, 18, 3.8, 41], ["qd", 76, 40, 3, 52], ["md", 22, 66, 3.6, 45], ["p1", 52, 66, 2.6, 39]];
  function pecaSolta(id) {
    var p = PECAS.filter(function (x) { return x.id === id; })[0];
    return '<svg viewBox="-2 -2 124 124"><polygon points="' + poligono(p.pts, 30, 0, 0) + '" class="mt-peca mt-cor-' + p.cor + '"/></svg>';
  }
  function fundo() {
    var agora = Date.now() / 1000;
    var h = '<div class="mt-folha" aria-hidden="true"><div class="mt-quadriculado"></div><div class="mt-margem"></div><div class="mt-luz"></div>';
    FOLHA.forEach(function (r) {
      h += '<span class="mt-rabisco" style="left:' + r[1] + '%;top:' + r[2] + '%;width:' + r[3] + 'rem;transform:rotate(' + r[4] + 'deg)">' + RABISCOS[r[0]] + '</span>';
    });
    SOLTAS.forEach(function (s, i) {
      h += '<span class="mt-solta" style="left:' + s[1] + '%;top:' + s[2] + '%;width:' + s[3] + 'rem;--t:' + s[4] + 's;animation-delay:-' + (agora % s[4]).toFixed(2) + 's;--k:' + (i % 3) + '">' + pecaSolta(s[0]) + '</span>';
    });
    var marcas = "";
    for (var cm = 0; cm <= 30; cm++) marcas += '<i style="left:' + (cm / 30 * 100).toFixed(2) + '%" class="' + (cm % 5 === 0 ? "grande" : "") + '">' + (cm % 5 === 0 ? "<b>" + cm + "</b>" : "") + '</i>';
    h += '<div class="mt-regua">' + marcas + '</div>';
    return h + '</div>';
  }

  /* ---------- revelação: tangram ---------- */
  function camadaTangram(valor) {
    /* o quadrado de 4 × 4 vira um quadrado de 120 no centro do desenho (200 × 150) */
    var esc = 30, dx = 40, dy = 15, pecas = "";
    PECAS.forEach(function (p, k) {
      var cx = 0, cy = 0;
      p.pts.forEach(function (q) { cx += q[0]; cy += q[1]; });
      cx = dx + cx / p.pts.length * esc; cy = dy + cy / p.pts.length * esc;
      pecas += '<polygon points="' + poligono(p.pts, esc, dx, dy) + '" class="tg-peca mt-cor-' + p.cor + '" ' +
        'style="--vx:' + p.voo[0] + 'px;--vy:' + p.voo[1] + 'px;--vr:' + p.voo[2] + 'deg;--k:' + k + ';transform-origin:' + cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px"/>';
    });
    return '<span class="tangram" aria-hidden="true"><svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet">' +
      '<g class="tg-pecas">' + pecas + '</g>' +
      '<rect class="tg-contorno" x="40" y="15" width="120" height="120" rx="2"/>' +
      '<text class="tg-valor" x="100" y="75" text-anchor="middle" dominant-baseline="central">' + valor + '</text>' +
      '<path class="tg-sublinha" pathLength="100" d="M62 104q38 6 76 0M66 112q34 5 68 0"/>' +
      '</svg></span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--tg-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--tg-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--tg-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaTangram(v ? v.textContent : ""));
    carta.classList.add("no-tangram");
  }

  /* ---------- passe: plano cartesiano ---------- */
  /* lugar de cada equipe, em unidades do plano (de −5 a 5); até 4 equipes, uma por quadrante */
  var LUGARES_4 = [[3, 2.6], [-3, 2.6], [-3, -2.6], [3, -2.6]];
  var LUGARES_6 = [[2.2, 3.4], [-2.2, 3.4], [-2.2, -3.4], [2.2, -3.4], [4, 1.1], [-4, -1.1]];
  var ROMANOS = ["I", "II", "III", "IV"];
  function lugar(k, n) { return (n <= 4 ? LUGARES_4 : LUGARES_6)[k]; }
  function coord(v) { return String(Math.round(v)).replace("-", "−"); }
  function pct(v) { return (50 + v * 9).toFixed(2); }   // −5..5 → 5%..95%
  /* equipes: [{ nome, cor, ficha }] · foco: índice da equipe marcada (ou null) · classe: "pequeno" depois do sorteio */
  function plano(equipes, foco, classe, etiqueta) {
    var n = equipes.length, temFoco = foco !== null && foco !== undefined;
    var h = '<div class="pc ' + (classe || "") + (temFoco ? " parado" : "") + '"' +
      (temFoco ? ' style="--px:' + pct(lugar(foco, n)[0]) + '%;--py:' + pct(-lugar(foco, n)[1]) + '%"' : '') + '>' +
      '<div class="pc-folha">' +
        '<svg class="pc-eixos" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
          '<path class="pc-eixo" pathLength="1" d="M3 50H97"/><path class="pc-eixo pc-eixo-y" pathLength="1" d="M50 97V3"/><path class="pc-seta" d="M97 50l-2.4-1.4v2.8ZM50 3l-1.4 2.4h2.8Z"/>' +
        '</svg>';
    for (var t = -4; t <= 4; t++) {
      if (!t) continue;
      h += '<i class="pc-marca pc-mx" style="left:' + pct(t) + '%"><b>' + coord(t) + '</b></i><i class="pc-marca pc-my" style="top:' + pct(-t) + '%"><b>' + coord(t) + '</b></i>';
    }
    h += '<span class="pc-eixo-nome pc-nx">x</span><span class="pc-eixo-nome pc-ny">y</span><span class="pc-origem">0</span>';
    ROMANOS.forEach(function (r, i) {
      h += '<span class="pc-quadrante pc-q' + (i + 1) + '">' + r + '</span>';
    });
    equipes.forEach(function (e, k) {
      var l = lugar(k, n);
      h += '<span class="pc-equipe' + (k === foco ? " marcada" : "") + '" data-x="' + pct(l[0]) + '" data-y="' + pct(-l[1]) + '" style="left:' + pct(l[0]) + '%;top:' + pct(-l[1]) + '%;--cor-equipe:' + e.cor + ';--k:' + k + '">' +
        '<span class="pc-alvo">' + e.ficha + '</span>' +
        '<svg class="pc-circulo" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="100" d="M50 6C80 4 96 26 94 52C92 80 70 96 46 94C20 92 4 72 6 46C8 22 28 8 56 7"/></svg>' +
        '<span class="pc-nome">' + e.nome + '</span><span class="pc-coord">(' + coord(l[0]) + ', ' + coord(l[1]) + ')</span></span>';
    });
    h += '<span class="pc-ponto" aria-hidden="true"></span>' +
      '<span class="pc-legenda" aria-hidden="true">' + String(etiqueta || "Passe").replace(/<br>/g, " · ") + '</span>' +
      '</div></div>';
    return h;
  }
  /* o ponto vermelho anda de equipe em equipe pelos quadrantes, desacelera e para na sorteada */
  function sortear(raiz, alvo, op) {
    var pc = raiz.querySelector(".pc"), fim = op.aoFim || function () {};
    if (!pc) { fim(); return; }
    var eqs = pc.querySelectorAll(".pc-equipe"), n = eqs.length;
    function ir(k, ms) {
      for (var i = 0; i < n; i++) eqs[i].classList.toggle("visitada", i === k);
      pc.style.setProperty("--vel", ms + "ms");
      pc.style.setProperty("--px", eqs[k].dataset.x + "%");
      pc.style.setProperty("--py", eqs[k].dataset.y + "%");
    }
    function travar() {
      if (!op.vivo()) return;
      pc.classList.remove("sorteando"); pc.classList.add("parado", "travou");
      ir(alvo, 300);
      for (var i = 0; i < n; i++) eqs[i].classList.toggle("marcada", i === alvo);
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1300);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    /* o ponto sai da origem */
    pc.style.setProperty("--px", "50%"); pc.style.setProperty("--py", "50%");
    var inicio = Math.floor(Math.random() * n), passos = 2 * n + ((alvo - inicio + n) % n), k = 0;
    while (passos < 10) passos += n;
    pc.classList.add("sorteando");
    function passo() {
      if (!op.vivo()) return;
      if (k >= passos) { travar(); return; }
      var p = k / passos, espera = 140 + Math.pow(p, 2.4) * 560;
      ir((inicio + k) % n, Math.round(espera * 0.85));
      if (op.aoPasso) op.aoPasso();
      k++;
      setTimeout(passo, espera);
    }
    setTimeout(passo, 120);
  }

  /* ---------- sons: lápis, peças de madeira e borracha ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro, sino = P.sino;
  /* peça de madeira batendo na mesa */
  function madeira(t, f, v) {
    nota({ t: t, f: f, f2: f * 0.6, d: 0.08, df: 0.06, v: v, tipo: "triangle" });
    sopro({ t: t, d: 0.03, v: v * 0.8, f: 2800, q: 2 });
  }
  /* risco de lápis no papel */
  function lapis(t, d, v) { sopro({ t: t, d: d, v: v, f: 3600, f2: 4400, q: 1.6, a: 0.01 }); }
  window.SONS.registrar("matematica", {
    /* acompanha o tangram: as peças se soltam, giram no ar, voltam uma a uma e o valor é escrito */
    revelar: function (op) {
      if (op && op.curto) { madeira(0, 520, 0.24); sino(0.12, 1047, 0.2, 0.6); return; }
      [0.42, 0.46, 0.5, 0.53, 0.57, 0.6, 0.64].forEach(function (t, i) { madeira(t, 480 + i * 45, 0.16); });
      sopro({ t: 0.55, d: 0.9, v: 0.1, f: 600, f2: 2400, q: 0.9 });
      [1.55, 1.68, 1.8, 1.9, 2.0, 2.08, 2.16].forEach(function (t, i) { madeira(t, 760 - i * 40, 0.22); });
      lapis(2.3, 0.14, 0.12); lapis(2.46, 0.12, 0.12);
      sino(2.6, 784, 0.2, 0.6); sino(2.72, 1175, 0.2, 0.8);
    },
    /* acertou: o "certo" vermelho riscado e um acorde */
    acertar: function () {
      lapis(0, 0.07, 0.18); lapis(0.08, 0.16, 0.18);
      [523, 659, 784, 1047].forEach(function (f, i) { nota({ t: 0.18 + i * 0.07, f: f, d: 0.4, v: 0.18, tipo: "triangle" }); });
      sino(0.48, 1568, 0.16, 0.9);
    },
    /* errou: borracha esfregando e um tom grave */
    errar: function () {
      for (var i = 0; i < 4; i++) sopro({ t: i * 0.09, d: 0.08, v: 0.2, f: 900, f2: 600, q: 1.2 });
      nota({ t: 0.05, f: 196, f2: 147, d: 0.5, v: 0.22, tipo: "sawtooth", filtro: 900 });
    },
    /* últimos segundos: o lápis batendo na carteira */
    tique: function () { madeira(0, 900, 0.3); },
    tempo: function () {
      madeira(0, 300, 0.3); madeira(0.14, 240, 0.3);
      nota({ t: 0.2, f: 262, f2: 196, d: 0.7, v: 0.2, tipo: "triangle" });
    },
    /* passe: folha virando */
    passe: function () { sopro({ d: 0.32, v: 0.18, f: 1200, f2: 3800, q: 0.7 }); madeira(0.3, 640, 0.18); },
    /* sorteio do passe: o ponto pula para outro quadrante */
    foco: function () { nota({ f: 900 + Math.random() * 500, f2: 1600, d: 0.06, v: 0.14, tipo: "sine" }); },
    /* a caneta vermelha circula a equipe sorteada */
    escolhida: function () {
      sopro({ d: 0.45, v: 0.14, f: 2600, f2: 4200, q: 1.4 });
      sino(0.4, 784, 0.2, 0.6); sino(0.52, 1175, 0.22, 0.9);
    }
  });

  return {
    id: "matematica", nome: "Matemática",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Kalam" }, { id: "b", nome: "Righteous" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: plano,
    sortear: sortear
  };
})();
