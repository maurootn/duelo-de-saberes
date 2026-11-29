/* Duelo de Saberes 2.0 · Tema de Língua Portuguesa (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/portugues/. O app carrega os dois sozinho
   quando disciplinas.json marca a Língua Portuguesa com "tema": true.
   Universo: cordel e xilogravura, tipos de impressão. O que este arquivo desenha:
   - a feira de cordel ao fundo: gravuras em xilogravura (sol do sertão, mandacaru, casinha, pássaro,
     lua e estrelas, viola), friso entalhado no alto e tipos móveis de chumbo no pé;
   - a revelação da carta: o folheto de cordel abre a capa, mostra os versos e o valor é carimbado na página;
   - a tela do passe: um varal de cordéis balançando; o destaque pula de folheto em folheto e para no sorteado;
   - os sons do universo (página, carimbo, triângulo, zabumba e sanfona), registrados em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais. */

window.TEMAS = window.TEMAS || {};
window.TEMAS.portugues = (function () {
  "use strict";

  /* tempo que o folheto leva para abrir e o carimbo para bater, antes de a pergunta abrir */
  var REVELACAO_MS = 3200;

  /* ---------- gravuras em xilogravura (traço cheio, como talhado na madeira) ---------- */
  var G = {
    /* sol do sertão com raios em cunha */
    sol: function () {
      var r = "";
      for (var i = 0; i < 16; i++) {
        var a = i * Math.PI / 8, b = a + 0.12, c = a - 0.12, R = i % 2 ? 40 : 46;
        r += '<path d="M' + (50 + 22 * Math.cos(c)).toFixed(1) + ' ' + (50 + 22 * Math.sin(c)).toFixed(1) + 'L' + (50 + R * Math.cos(a)).toFixed(1) + ' ' + (50 + R * Math.sin(a)).toFixed(1) + 'L' + (50 + 22 * Math.cos(b)).toFixed(1) + ' ' + (50 + 22 * Math.sin(b)).toFixed(1) + 'Z"/>';
      }
      return '<svg viewBox="0 0 100 100" class="xg">' + r + '<circle cx="50" cy="50" r="18"/><path class="xg-talho" d="M41 46q4-3 7 0M52 46q4-3 7 0M42 57q8 6 16 0"/></svg>';
    },
    /* mandacaru com espinhos talhados */
    mandacaru: '<svg viewBox="0 0 80 120" class="xg"><path d="M34 118V22q0-8 6-8t6 8v96Z"/><path d="M34 70H22q-8 0-8-8V40q0-6 5-6t5 6v20h10Z"/><path d="M46 58h10V36q0-6 5-6t5 6v24q0 8-8 8H46Z"/>' +
      '<path class="xg-talho" d="M40 24V112M19 42V58M61 38V60M30 40l-4-2M50 32l4-2M30 90l-4-2M50 84l4-2M30 60l-4-2M50 100l4-2"/><path d="M4 118H76" stroke-width="4" class="xg-linha"/></svg>',
    /* casinha de taipa com porta e janela */
    casa: '<svg viewBox="0 0 110 80" class="xg"><path d="M8 34L55 6L102 34Z"/><path d="M16 34H94V76H16Z"/>' +
      '<path class="xg-vazado" d="M46 46H62V76H46ZM24 44H38V58H24ZM72 44H86V58H72Z"/><path class="xg-talho" d="M22 28L55 10L88 28M20 66H40M70 66H90"/><path d="M0 77H110" stroke-width="3" class="xg-linha"/></svg>',
    /* pássaro em voo */
    passaro: '<svg viewBox="0 0 100 60" class="xg"><path d="M6 30Q30 4 50 26Q70 4 94 30Q72 22 56 36L50 46L44 36Q28 22 6 30Z"/><path class="xg-talho" d="M18 26q10-8 20 0M62 26q10-8 20 0"/></svg>',
    /* lua e estrelas */
    lua: '<svg viewBox="0 0 110 80" class="xg"><path d="M40 6A32 32 0 1 0 72 56A26 26 0 1 1 40 6Z"/>' +
      '<path d="M86 12l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><path d="M96 50l2 5 5 .5-4 3 1 5-4-3-4 3 1-5-4-3 5-.5Z"/><path class="xg-talho" d="M22 30q2 12 12 18M18 44q6 10 16 12"/></svg>',
    /* viola de repentista */
    viola: '<svg viewBox="0 0 60 130" class="xg"><path d="M26 4h8v60h-8Z"/><path d="M30 60c-14 0-18 10-14 20-8 4-10 14-6 24 6 16 34 16 40 0 4-10 2-20-6-24 4-10 0-20-14-20Z"/>' +
      '<circle class="xg-vazado" cx="30" cy="90" r="7"/><path class="xg-talho" d="M28 8V70M32 8V70M20 108h20"/></svg>'
  };
  /* [gravura, x (%), y (%), largura (rem), giro] — longe do centro, onde ficam cartas e pergunta */
  var FEIRA = [["sol", 2, 9, 6, 0], ["lua", 84, 9, 6.5, 0], ["mandacaru", 3, 52, 4.4, 0], ["casa", 86, 56, 7, 0],
    ["passaro", 30, 4, 4.4, -6], ["passaro", 62, 6, 3.4, 8], ["viola", 94, 30, 2.6, 10], ["mandacaru", 78, 74, 3, 0]];
  function gravura(nome) { return typeof G[nome] === "function" ? G[nome]() : G[nome]; }
  function fundo() {
    var h = '<div class="pt-feira" aria-hidden="true"><div class="pt-veio"></div><div class="pt-friso"></div>';
    FEIRA.forEach(function (p) {
      h += '<span class="pt-gravura" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + p[3] + 'rem;transform:rotate(' + p[4] + 'deg)">' + gravura(p[0]) + '</span>';
    });
    /* tipos móveis de chumbo no pé, espelhados como na caixa do tipógrafo */
    h += '<div class="pt-tipos">';
    "CORDEL · RIMA · VERSO".split("").forEach(function (c) { h += c === " " ? '<i class="pt-espaco"></i>' : '<b class="pt-tipo">' + c + '</b>'; });
    return h + '</div><div class="pt-luz"></div></div>';
  }

  /* ---------- revelação: o folheto abre e o valor é carimbado ----------
     A carta vai ao centro e vira um folheto fechado. A capa gira sobre a lombada (em 3D) e mostra os versos;
     o carimbo de madeira desce, bate na página da direita e sobe, deixando o valor impresso. */
  function versos(n) {
    var h = "";
    for (var i = 0; i < n; i++) h += '<i class="cd-verso" style="--w:' + (62 + ((i * 37) % 30)) + '%"></i>';
    return h;
  }
  function camadaFolheto(valor) {
    return '<span class="cordel" aria-hidden="true"><span class="cd-livro">' +
      /* página da direita (o miolo), onde o valor é carimbado */
      '<span class="cd-pagina cd-miolo"><span class="cd-versos">' + versos(5) + '</span>' +
        '<span class="cd-marca"><svg viewBox="0 0 120 70"><defs><filter id="pt-tinta" x="-10%" y="-10%" width="120%" height="120%">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="m"/>' +
          '<feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>' +
          '<g filter="url(#pt-tinta)"><rect x="4" y="4" width="112" height="62" rx="4" class="cd-marca-borda"/><rect x="10" y="10" width="100" height="50" rx="2" class="cd-marca-borda fina"/>' +
          '<text x="60" y="37" text-anchor="middle" dominant-baseline="central" class="cd-marca-valor">' + valor + '</text></g></svg></span>' +
        '<span class="cd-versos baixo">' + versos(3) + '</span></span>' +
      /* a capa: frente com a xilogravura, verso com a primeira página de versos */
      '<span class="cd-capa"><span class="cd-face cd-face-frente"><span class="cd-moldura">' + G.sol() + G.casa + '</span><b class="cd-titulo">Folheto</b></span>' +
        '<span class="cd-face cd-face-verso"><span class="cd-versos">' + versos(10) + '</span></span></span>' +
      '</span>' +
      /* o carimbo de madeira */
      '<span class="cd-carimbo"><i class="cd-cabo"></i><i class="cd-base"></i></span>' +
      '</span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--pt-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--pt-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--pt-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaFolheto(v ? v.textContent : ""));
    carta.classList.add("no-cordel");
  }

  /* ---------- passe: varal de cordéis ----------
     Os folhetos das equipes ficam pendurados num barbante, presos com prendedor, balançando com o vento.
     O destaque pula de folheto em folheto, desacelera e para no sorteado, que balança mais e ganha o carimbo. */
  function varal(equipes, foco, classe, etiqueta) {
    var n = equipes.length, temFoco = foco !== null && foco !== undefined;
    /* o barbante cai em curva; cada folheto fica no ponto certo da curva */
    var CAI = 14, h = '<div class="vr ' + (classe || "") + (temFoco ? " parado" : "") + '" style="--n:' + n + '">' +
      '<svg class="vr-barbante" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q50 ' + (4 + CAI * 2) + ' 100 4"/></svg>' +
      '<i class="vr-estaca esq"></i><i class="vr-estaca dir"></i>' +
      '<span class="vr-legenda" aria-hidden="true">' + String(etiqueta || "Passe").replace(/<br>/g, " · ") + '</span>';
    equipes.forEach(function (e, k) {
      var x = n === 1 ? 0.5 : 0.1 + 0.8 * k / (n - 1);
      var y = 4 + CAI * 4 * x * (1 - x);             /* altura da curva (em % da altura do barbante) */
      var giro = (0.5 - x) * -10;                     /* folheto acompanha a inclinação do barbante */
      h += '<span class="vr-folheto' + (temFoco && k === foco ? " aceso escolhido" : "") + '" style="--x:' + (x * 100).toFixed(2) + '%;--y:' + y.toFixed(2) + ';--giro:' + giro.toFixed(1) + 'deg;--k:' + k + ';--cor-equipe:' + e.cor + '">' +
        '<i class="vr-prendedor"></i>' +
        '<span class="vr-capa"><span class="vr-ficha">' + e.ficha + '</span><span class="vr-nome">' + e.nome + '</span>' +
        '<i class="vr-carimbo">Vez!</i></span></span>';
    });
    return h + '</div>';
  }
  function sortear(raiz, alvo, op) {
    var vr = raiz.querySelector(".vr"), fim = op.aoFim || function () {};
    if (!vr) { fim(); return; }
    var fs = vr.querySelectorAll(".vr-folheto"), n = fs.length;
    function acender(k) {
      for (var i = 0; i < n; i++) {
        var on = i === k;
        fs[i].classList.toggle("aceso", on);
        if (on) { fs[i].classList.remove("sacode"); void fs[i].offsetWidth; fs[i].classList.add("sacode"); }
      }
    }
    function travar() {
      if (!op.vivo()) return;
      vr.classList.remove("sorteando"); vr.classList.add("parado", "travou");
      acender(alvo);
      for (var i = 0; i < n; i++) fs[i].classList.toggle("escolhido", i === alvo);
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1200);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    var inicio = Math.floor(Math.random() * n), passos = 2 * n + ((alvo - inicio + n) % n), k = 0;
    while (passos < 10) passos += n;
    vr.classList.add("sorteando");
    function passo() {
      if (!op.vivo()) return;
      if (k >= passos) { travar(); return; }
      var p = k / passos;
      acender((inicio + k) % n);
      if (op.aoPasso) op.aoPasso();
      k++;
      setTimeout(passo, 110 + Math.pow(p, 2.4) * 560);
    }
    passo();
  }

  /* ---------- sons: página, carimbo e um trio de forró (triângulo, zabumba e sanfona) ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro;
  /* triângulo: metal agudo com parciais que não se alinham */
  function triangulo(t, v) {
    v = v === undefined ? 0.14 : v;
    nota({ t: t, f: 2637, d: 0.5, v: v }); nota({ t: t, f: 3951, d: 0.35, v: v * 0.5 }); nota({ t: t, f: 5274, d: 0.2, v: v * 0.3 });
  }
  /* zabumba: bumbo grave e seco */
  function zabumba(t, v, f) {
    f = f || 92; v = v === undefined ? 0.36 : v;
    nota({ t: t, f: f * 1.6, f2: f, d: 0.28, df: 0.06, v: v, tipo: "sine", a: 0.003 });
    sopro({ t: t, d: 0.05, v: v * 0.3, f: 700, q: 0.8, tipoFiltro: "lowpass" });
  }
  /* sanfona: acorde de palhetas, um pouco desafinadas entre si */
  function sanfona(t, notas, d, v) {
    v = v === undefined ? 0.07 : v;
    notas.forEach(function (f) {
      nota({ t: t, f: f, d: d, v: v, tipo: "sawtooth", filtro: 1800, a: 0.05 });
      nota({ t: t, f: f * 1.006, d: d, v: v * 0.7, tipo: "sawtooth", filtro: 1800, a: 0.05 });
    });
  }
  /* página virando: papel roçando, do grave ao agudo */
  function pagina(t, v) { sopro({ t: t, d: 0.32, v: v || 0.16, f: 900, f2: 3800, q: 0.7, a: 0.05 }); }
  /* carimbo: batida de madeira e o "tac" seco no papel */
  function carimbo(t, v) {
    v = v || 0.36;
    nota({ t: t, f: 170, f2: 70, d: 0.16, v: v, tipo: "triangle", a: 0.002 });
    sopro({ t: t, d: 0.06, v: v * 0.8, f: 1600, q: 1.1 });
  }
  window.SONS.registrar("portugues", {
    /* acompanha o folheto: capa virando, carimbo molhando na almofada, batida e um toque de triângulo */
    revelar: function (op) {
      if (op && op.curto) { carimbo(0, 0.3); triangulo(0.12, 0.12); return; }
      pagina(0.55, 0.18); pagina(0.95, 0.1);
      [1.62, 1.76].forEach(function (t) { sopro({ t: t, d: 0.05, v: 0.12, f: 500, q: 0.9, tipoFiltro: "lowpass" }); });
      carimbo(2.07, 0.4);
      triangulo(2.22, 0.13); triangulo(2.5, 0.09);
    },
    /* acertou: um compasso de forró, com sanfona no final */
    acertar: function () {
      zabumba(0, 0.34); triangulo(0, 0.1); triangulo(0.15, 0.07); zabumba(0.3, 0.26, 110); triangulo(0.3, 0.1); triangulo(0.45, 0.07);
      sanfona(0.12, [392, 494, 587], 0.22); sanfona(0.42, [523, 659, 784], 0.55, 0.08);
    },
    /* errou: dois baques de zabumba e papel amassando */
    errar: function () {
      zabumba(0, 0.36, 80); zabumba(0.26, 0.32, 66);
      [0.05, 0.14, 0.22, 0.33].forEach(function (t, i) { sopro({ t: t, d: 0.07, v: 0.1, f: 2400 - i * 300, q: 1.4 }); });
      sanfona(0.3, [233, 277], 0.5, 0.05);
    },
    /* últimos segundos: o triângulo marca o tempo */
    tique: function () { triangulo(0, 0.12); },
    /* tempo esgotado: zabumba e a sanfona perdendo o fôlego */
    tempo: function () {
      zabumba(0, 0.36, 86);
      nota({ t: 0.1, f: 330, f2: 220, d: 0.9, v: 0.07, tipo: "sawtooth", filtro: 1400, filtro2: 400, a: 0.05 });
      nota({ t: 0.1, f: 392, f2: 262, d: 0.9, v: 0.06, tipo: "sawtooth", filtro: 1400, filtro2: 400, a: 0.05 });
    },
    /* passe: um folheto é tirado do varal e folheado */
    passe: function () { pagina(0, 0.16); pagina(0.22, 0.1); },
    /* destaque pulando de folheto: o "toc" do prendedor de madeira */
    foco: function () { nota({ f: 1250, f2: 900, d: 0.04, v: 0.14, tipo: "triangle", a: 0.002 }); },
    /* o sorteado é carimbado: batida, triângulo e acorde de sanfona */
    escolhida: function () {
      carimbo(0, 0.34); triangulo(0.12, 0.12);
      sanfona(0.14, [523, 659, 784], 0.6, 0.07);
    }
  });

  return {
    id: "portugues", nome: "Língua Portuguesa",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Rye" }, { id: "b", nome: "Holtwood One SC" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: varal,
    sortear: sortear
  };
})();
