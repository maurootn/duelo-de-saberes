/* Duelo de Saberes 2.0 · Tema de Geografia (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/geografia/. O app carrega os dois sozinho
   quando disciplinas.json marca a Geografia com "tema": true.
   Universo: cartografia, curvas de nível e bússola. O que este arquivo desenha:
   - a carta topográfica ao fundo, com curvas de nível, coordenadas, rosa dos ventos, escala e rota;
   - a revelação da carta: o mapa se desdobra e a agulha da bússola gira até apontar o valor;
   - a tela do passe: um globo que gira com as equipes no equador e para com a sorteada de frente;
   - os sons do universo (papel, bússola, apito de navio), registrados em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais (nenhum continente real). */

window.TEMAS = window.TEMAS || {};
window.TEMAS.geografia = (function () {
  "use strict";

  /* tempo que o mapa leva para desdobrar e a bússola para apontar o valor, antes de a pergunta abrir */
  var REVELACAO_MS = 3200;

  /* ---------- curvas de nível ----------
     Gerador fixo (sempre o mesmo desenho): cada morro é um conjunto de anéis irregulares, um dentro do outro. */
  function aleatorio(semente) {
    var s = semente >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  /* contorno fechado e suave em volta de (cx, cy): raio médio r, "irregularidade" ondas */
  function anel(cx, cy, r, ondas, sx, sy) {
    var n = ondas.length, pts = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, rr = r * ondas[i];
      pts.push([cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy]);
    }
    /* Catmull-Rom fechado → curvas de Bézier */
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var k = 0; k < n; k++) {
      var p0 = pts[(k - 1 + n) % n], p1 = pts[k], p2 = pts[(k + 1) % n], p3 = pts[(k + 2) % n];
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d + "Z";
  }
  /* um morro: anéis do mais baixo (grande) ao mais alto (pequeno), com a cota escrita em alguns */
  function morro(cx, cy, r, aneis, semente, sx, sy, cotaBase) {
    var rnd = aleatorio(semente), ondas = [];
    for (var i = 0; i < 9; i++) ondas.push(0.78 + rnd() * 0.44);
    var h = "";
    for (var k = 0; k < aneis; k++) {
      var f = 1 - k / aneis * 0.86, ond = ondas.map(function (o, j) { return 1 + (o - 1) * (0.6 + 0.4 * f) + Math.sin(j * 2.1 + k) * 0.03; });
      h += '<path class="gg-curva gg-nivel-' + Math.min(k, 5) + (k % 2 ? "" : " gg-mestra") + '" d="' + anel(cx, cy, r * f, ond, sx || 1, sy || 0.8) + '"/>';
      if (cotaBase && k % 2 === 0 && k < aneis - 1) h += '<text class="gg-cota" x="' + (cx + r * f * (sx || 1) * 0.95).toFixed(1) + '" y="' + (cy + 3).toFixed(1) + '">' + (cotaBase + k * 100) + '</text>';
    }
    return h + '<path class="gg-pico" d="M' + (cx - 4) + ' ' + (cy + 3) + 'L' + cx + ' ' + (cy - 4) + 'L' + (cx + 4) + ' ' + (cy + 3) + 'Z"/>';
  }

  /* rosa dos ventos original: 8 pontas, cardeais maiores */
  function rosa(tam) {
    var h = '<svg class="gg-rosa" viewBox="-60 -60 120 120" width="' + tam + '"><circle r="44" class="gg-rosa-aro"/><circle r="38" class="gg-rosa-aro fina"/>';
    for (var i = 0; i < 8; i++) {
      var a = i * 45, longa = i % 2 === 0, c = longa ? 40 : 26, l = longa ? 8 : 6;
      h += '<g transform="rotate(' + a + ')"><path class="gg-ponta-a" d="M0 ' + (-c) + 'L' + l + ' 0L0 0Z"/><path class="gg-ponta-b" d="M0 ' + (-c) + 'L' + (-l) + ' 0L0 0Z"/></g>';
    }
    return h + '<text class="gg-rosa-letra" y="-48" text-anchor="middle">N</text><text class="gg-rosa-letra" y="56" text-anchor="middle">S</text>' +
      '<text class="gg-rosa-letra" x="52" y="4" text-anchor="middle">L</text><text class="gg-rosa-letra" x="-52" y="4" text-anchor="middle">O</text></svg>';
  }

  /* ---------- fundo: carta topográfica ---------- */
  function fundo() {
    var h = '<div class="gg-carta" aria-hidden="true"><svg class="gg-relevo" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">';
    /* meridianos e paralelos */
    for (var x = 100; x < 1600; x += 200) h += '<path class="gg-grade" d="M' + x + ' 0V900"/>';
    for (var y = 100; y < 900; y += 200) h += '<path class="gg-grade" d="M0 ' + y + 'H1600"/>';
    h += morro(170, 190, 170, 7, 11, 1.1, 0.75, 200) + morro(1420, 210, 150, 6, 29, 1, 0.8, 100) +
      morro(1330, 720, 190, 8, 47, 1.15, 0.7, 300) + morro(240, 760, 130, 5, 83, 1, 0.85, 100) + morro(800, 860, 120, 4, 5, 1.6, 0.5, 0);
    /* um rio descendo entre os morros e uma rota tracejada */
    h += '<path class="gg-rio" d="M560 0C540 120 620 180 590 300S470 470 520 600S640 760 610 900"/>' +
      '<path class="gg-rota" d="M300 420Q520 300 760 380T1180 330"/><circle class="gg-local" cx="300" cy="420" r="6"/><circle class="gg-local" cx="1180" cy="330" r="6"/>';
    h += '</svg>';
    /* coordenadas nas bordas, como numa carta */
    ["40°O", "35°O", "30°O", "25°O"].forEach(function (t, i) { h += '<span class="gg-coord gg-coord-x" style="left:' + (12.5 + i * 25) + '%">' + t + '</span>'; });
    ["5°S", "10°S", "15°S", "20°S"].forEach(function (t, i) { h += '<span class="gg-coord gg-coord-y" style="top:' + (11 + i * 22.2) + '%">' + t + '</span>'; });
    h += '<span class="gg-rosa-fundo">' + rosa(150) + '</span>' +
      '<div class="gg-escala"><i></i><i></i><i></i><i></i><span>0</span><span>50</span><span>100 km</span></div>' +
      '<div class="gg-luz"></div></div>';
    return h;
  }

  /* ---------- revelação: o mapa se desdobra e a bússola aponta o valor ----------
     O mapa vem dobrado em três (folheto): as abas da esquerda e da direita abrem, depois a bússola aparece,
     a agulha gira, vacila e para apontando para o norte, onde o valor está marcado. */
  var MAPA_W = 200, MAPA_H = 150;
  function desenhoMapa() {
    var h = '<svg viewBox="0 0 ' + MAPA_W + ' ' + MAPA_H + '" preserveAspectRatio="none">' +
      '<rect class="mp-oceano" width="200" height="150"/>';
    for (var x = 25; x < 200; x += 25) h += '<path class="mp-grade" d="M' + x + ' 0V150"/>';
    for (var y = 25; y < 150; y += 25) h += '<path class="mp-grade" d="M0 ' + y + 'H200"/>';
    /* uma ilha inventada com curvas de nível e um rio */
    var rnd = aleatorio(7), ondas = [];
    for (var i = 0; i < 11; i++) ondas.push(0.75 + rnd() * 0.5);
    h += '<path class="mp-terra" d="' + anel(100, 78, 70, ondas, 1.15, 0.78) + '"/>';
    [0.72, 0.5, 0.3].forEach(function (f, k) { h += '<path class="mp-curva mp-curva-' + k + '" d="' + anel(96, 74, 70 * f, ondas.map(function (o) { return 1 + (o - 1) * f; }), 1.1, 0.75) + '"/>'; });
    h += '<path class="mp-rio" d="M98 70C110 86 92 100 108 118S120 132 128 138"/>' +
      '<path class="mp-ondas" d="M10 20q4-3 8 0t8 0M168 128q4-3 8 0t8 0M14 132q4-3 8 0t8 0M170 18q4-3 8 0t8 0"/></svg>';
    return h;
  }
  function camadaMapa(valor) {
    var mapa = desenhoMapa();
    /* três painéis: cada um mostra o seu pedaço do mesmo desenho */
    function painel(cls, esq, larg) {
      return '<span class="mp-painel ' + cls + '" style="left:' + esq + '%;width:' + larg + '%">' +
        '<span class="mp-frente"><span class="mp-recorte" style="width:' + (100 / larg * 100).toFixed(3) + '%;left:' + (-esq / larg * 100).toFixed(3) + '%">' + mapa + '</span></span>' +
        '<span class="mp-verso"></span></span>';
    }
    return '<span class="mapa" aria-hidden="true">' +
      '<span class="mp-folha">' + painel("mp-centro", 30, 40) + painel("mp-esq", 0, 30) + painel("mp-dir", 70, 30) + '</span>' +
      '<span class="mp-bussola"><svg viewBox="-50 -50 100 100">' +
        '<circle r="40" class="bs-caixa"/><circle r="33" class="bs-mostrador"/>' +
        '<g class="bs-marcas">' + (function () { var m = ""; for (var g = 0; g < 360; g += 30) m += '<path transform="rotate(' + g + ')" d="M0 -33V' + (g % 90 ? -29 : -26) + '"/>'; return m; })() + '</g>' +
        '<text class="bs-letra" y="-18" text-anchor="middle">N</text>' +
        '<g class="bs-agulha"><path class="bs-norte" d="M0 -27L5 0H-5Z"/><path class="bs-sul" d="M0 27L5 0H-5Z"/><circle r="3.4" class="bs-eixo"/></g>' +
      '</svg></span>' +
      '<span class="mp-marcador"><b>' + valor + '</b></span>' +
      '</span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--gg-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--gg-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--gg-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaMapa(v ? v.textContent : ""));
    carta.classList.add("no-mapa");
  }

  /* ---------- passe: o globo ----------
     As equipes ficam no equador, igualmente espaçadas em longitude. O globo gira (para a esquerda) e,
     quando para, a equipe sorteada fica de frente, embaixo do alfinete. */
  /* deslocamento da faixa de terras: uma volta (360°) anda metade da faixa, que tem o mapa duas vezes */
  function desloc(giro) { var g = ((giro % 360) + 360) % 360; return (-g / 360 * 50).toFixed(3) + "%"; }
  function longitudes(n) { var r = []; for (var k = 0; k < n; k++) r.push(k * 360 / n); return r; }
  function posicao(lon, giro) {
    var d = (lon - giro) * Math.PI / 180, c = Math.cos(d);
    return { x: 50 + Math.sin(d) * 41, frente: c, escala: 0.62 + 0.38 * Math.max(0, c) };
  }
  function estiloEquipe(p) {
    return "left:" + p.x.toFixed(2) + "%;--esc:" + p.escala.toFixed(3) + ";opacity:" + (p.frente > 0.05 ? Math.min(1, p.frente * 1.6).toFixed(2) : 0) + ";z-index:" + Math.round(10 + p.frente * 10);
  }
  /* terras inventadas do globo, num mapa de 360 × 180 que se repete na horizontal */
  function terrasGlobo() {
    var h = "";
    [[40, 70, 34, 3], [120, 110, 28, 17], [205, 60, 40, 31], [280, 120, 26, 53], [330, 80, 18, 71]].forEach(function (t) {
      var rnd = aleatorio(t[3]), o = [];
      for (var i = 0; i < 10; i++) o.push(0.7 + rnd() * 0.6);
      h += '<path class="gl-terra" d="' + anel(t[0], t[1], t[2], o, 1.2, 0.9) + '"/>';
    });
    return h;
  }
  /* equipes: [{ nome, cor, ficha }] · foco: índice da equipe sorteada (ou null) · classe: "pequeno" depois do sorteio */
  function globo(equipes, foco, classe, etiqueta) {
    var n = equipes.length, lons = longitudes(n), temFoco = foco !== null && foco !== undefined;
    var giro = temFoco ? lons[foco] : (n > 1 ? lons[0] + 180 / n : 30);
    var mapa = '<svg viewBox="0 0 360 180" preserveAspectRatio="none">' + terrasGlobo() + '</svg>';
    var h = '<div class="gl ' + (classe || "") + (temFoco ? " parado" : "") + '" data-giro="' + giro.toFixed(2) + '" style="--desloc:' + desloc(giro) + '">' +
      '<div class="gl-cena">' +
        '<span class="gl-alfinete" aria-hidden="true"></span>' +
        '<div class="gl-esfera" aria-hidden="true">' +
          '<div class="gl-faixa">' + mapa + mapa + '</div>' +
          '<svg class="gl-grade" viewBox="-50 -50 100 100"><ellipse rx="49" ry="49"/><ellipse rx="34" ry="49"/><ellipse rx="17" ry="49"/><path d="M0 -49V49"/>' +
            '<path d="M-49 0H49"/><path d="M-44 -22H44M-44 22H44"/></svg>' +
          '<div class="gl-sombra"></div>' +
        '</div>' +
        '<span class="gl-equador" aria-hidden="true"></span>';
    equipes.forEach(function (e, k) {
      h += '<span class="gl-equipe' + (k === foco ? " escolhida" : "") + '" data-lon="' + lons[k].toFixed(2) + '" style="' + estiloEquipe(posicao(lons[k], giro)) + ';--cor-equipe:' + e.cor + '">' +
        '<span class="gl-alvo">' + e.ficha + '</span><span class="gl-nome">' + e.nome + '</span></span>';
    });
    h += '<span class="gl-base" aria-hidden="true"></span></div></div>';
    return h;
  }
  function sortear(raiz, alvo, op) {
    var gl = raiz.querySelector(".gl"), fim = op.aoFim || function () {};
    if (!gl) { fim(); return; }
    var eqs = gl.querySelectorAll(".gl-equipe"), n = eqs.length;
    var lons = [].map.call(eqs, function (e) { return Number(e.dataset.lon); });
    var inicio = Number(gl.dataset.giro) || 0;
    /* o destino fica de 2 a 3 voltas à frente, com a sorteada exatamente de frente */
    var destino = lons[alvo];
    while (destino < inicio + 720) destino += 360;
    function por(g) {
      gl.style.setProperty("--desloc", desloc(g));
      for (var i = 0; i < n; i++) eqs[i].setAttribute("style", estiloEquipe(posicao(lons[i], g)) + ";--cor-equipe:" + eqs[i].style.getPropertyValue("--cor-equipe"));
    }
    function travar() {
      if (!op.vivo()) return;
      por(destino);
      gl.classList.remove("girando"); gl.classList.add("parado", "travou");
      for (var i = 0; i < n; i++) eqs[i].classList.toggle("escolhida", i === alvo);
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1200);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    var DUR = 4600, t0 = null, anterior = inicio;
    gl.classList.add("girando");
    function quadro(agora) {
      if (!op.vivo()) return;
      if (t0 === null) t0 = agora;
      var p = Math.min(1, (agora - t0) / DUR);
      if (p >= 1) { travar(); return; }
      var g = inicio + (destino - inicio) * (1 - Math.pow(1 - p, 3.2));
      por(g);
      /* uma equipe passou pela frente do globo: tique */
      lons.forEach(function (l) {
        var a = Math.floor((anterior - l) / 360), b = Math.floor((g - l) / 360);
        if (b > a && op.aoPasso) op.aoPasso();
      });
      anterior = g;
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  /* ---------- sons: papel, bússola e mar ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro, sino = P.sino;
  /* papel sendo desdobrado */
  function papel(t, v) { sopro({ t: t, d: 0.22, v: v, f: 1800, f2: 4200, q: 0.8 }); sopro({ t: t + 0.05, d: 0.12, v: v * 0.6, f: 5000, q: 2 }); }
  /* tique metálico da bússola */
  function tiqueMetal(t, f, v) { nota({ t: t, f: f, d: 0.05, v: v, tipo: "triangle" }); nota({ t: t, f: f * 2.4, d: 0.03, v: v * 0.4 }); }
  window.SONS.registrar("geografia", {
    /* acompanha o mapa: duas abas abrindo, a agulha girando, vacilando e parando no valor */
    revelar: function (op) {
      if (op && op.curto) { papel(0, 0.14); sino(0.12, 988, 0.2, 0.6); return; }
      papel(0.45, 0.16); papel(0.85, 0.16);
      nota({ t: 1.3, f: 500, f2: 1400, d: 0.7, v: 0.07, tipo: "sine" });
      [1.35, 1.46, 1.57, 1.68, 1.8, 1.93, 2.06, 2.2].forEach(function (t, i) { tiqueMetal(t, 2600 - i * 120, 0.12); });
      sino(2.4, 784, 0.22, 0.7); sino(2.52, 1175, 0.2, 0.9);
    },
    acertar: function () {
      [587, 740, 880, 1175].forEach(function (f, i) { nota({ t: i * 0.08, f: f, d: 0.4, v: 0.18, tipo: "triangle" }); });
      sopro({ t: 0.05, d: 0.6, v: 0.06, f: 600, f2: 1800, q: 0.6 });
      sino(0.38, 1760, 0.14, 0.9);
    },
    /* errou: mapa amassado e um tom grave */
    errar: function () {
      for (var i = 0; i < 5; i++) sopro({ t: i * 0.06, d: 0.07, v: 0.2, f: 2500 + Math.random() * 2000, q: 1.5 });
      nota({ t: 0.08, f: 180, f2: 110, d: 0.5, v: 0.22, tipo: "sawtooth", filtro: 800 });
    },
    /* últimos segundos: tique da bússola */
    tique: function () { tiqueMetal(0, 2000, 0.24); },
    /* tempo esgotado: apito de navio */
    tempo: function () {
      nota({ f: 110, d: 0.9, v: 0.2, tipo: "sawtooth", filtro: 600, a: 0.05 });
      nota({ f: 165, d: 0.9, v: 0.12, tipo: "sawtooth", filtro: 700, a: 0.05 });
    },
    /* passe: mapa sendo aberto */
    passe: function () { papel(0, 0.18); tiqueMetal(0.22, 1600, 0.14); },
    /* uma equipe passando pela frente do globo */
    foco: function () { nota({ f: 900, f2: 700, d: 0.05, v: 0.13, tipo: "triangle" }); },
    /* o alfinete crava na equipe sorteada */
    escolhida: function () {
      nota({ f: 300, f2: 120, d: 0.12, v: 0.3, tipo: "triangle" }); sopro({ d: 0.04, v: 0.25, f: 2000, q: 1.5 });
      sino(0.16, 784, 0.22, 0.6); sino(0.28, 1175, 0.22, 0.9);
    }
  });

  return {
    id: "geografia", nome: "Geografia",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Alfa Slab One" }, { id: "b", nome: "Cinzel" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: globo,
    sortear: sortear
  };
})();
