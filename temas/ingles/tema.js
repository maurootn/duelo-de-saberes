/* Duelo de Saberes 2.0 · Tema de Língua Inglesa (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/ingles/. O app carrega os dois sozinho
   quando disciplinas.json marca a Língua Inglesa com "tema": true.
   Universo: passaporte e carimbos de viagem. O que este arquivo desenha:
   - a página de passaporte ao fundo: linhas de segurança (guilhoché), carimbos de chegada e partida de
     cidades de língua inglesa, aviõezinhos com rota pontilhada e uma etiqueta de bagagem;
   - a revelação da carta: a carta vira uma página de passaporte e um carimbo de borracha bate nela,
     deixando o valor impresso em vermelho;
   - a tela do passe: um painel de embarque de aeroporto; as letras giram (split-flap) de equipe em equipe
     e param no nome da sorteada, que passa a "BOARDING";
   - os sons do universo (carimbo, folha de passaporte, aviso de aeroporto, plaquinhas do painel), em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais. */

window.TEMAS = window.TEMAS || {};
window.TEMAS.ingles = (function () {
  "use strict";

  /* tempo da revelação (página abre, carimbo desce e bate), antes de a pergunta abrir */
  var REVELACAO_MS = 3000;

  /* ---------- carimbos (desenho em SVG, texto em inglês) ---------- */
  function carimbo(tipo, cidade, data) {
    if (tipo === "redondo") {
      return '<svg viewBox="0 0 120 120" class="ig-carimbo"><circle cx="60" cy="60" r="54" class="cb-forte"/><circle cx="60" cy="60" r="44"/>' +
        '<path id="cb-arco-' + cidade.replace(/\W/g, "") + '" d="M22 60A38 38 0 0 1 98 60" fill="none" stroke="none"/>' +
        '<text class="cb-arco"><textPath href="#cb-arco-' + cidade.replace(/\W/g, "") + '" startOffset="50%" text-anchor="middle">ARRIVAL</textPath></text>' +
        '<text x="60" y="66" text-anchor="middle" class="cb-cidade">' + cidade + '</text><text x="60" y="86" text-anchor="middle" class="cb-data">' + data + '</text>' +
        '<path d="M30 44l4 8 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1Z" class="cb-cheio" transform="translate(30 -6) scale(.5)"/></svg>';
    }
    if (tipo === "oval") {
      return '<svg viewBox="0 0 150 90" class="ig-carimbo"><ellipse cx="75" cy="45" rx="70" ry="40" class="cb-forte"/><ellipse cx="75" cy="45" rx="60" ry="31"/>' +
        '<text x="75" y="34" text-anchor="middle" class="cb-titulo">DEPARTURE</text><text x="75" y="56" text-anchor="middle" class="cb-cidade">' + cidade + '</text>' +
        '<text x="75" y="72" text-anchor="middle" class="cb-data">' + data + '</text></svg>';
    }
    /* retangular, com aviãozinho */
    return '<svg viewBox="0 0 150 90" class="ig-carimbo"><rect x="5" y="5" width="140" height="80" rx="6" class="cb-forte"/><rect x="13" y="13" width="124" height="64" rx="3"/>' +
      '<path d="M22 46l30-6 10-14 6 2-5 12 16-3 5-6 4 1-2 8 2 8-4 1-5-6-16-3 5 12-6 2-10-14-30-6Z" class="cb-cheio" transform="translate(0 2) scale(.9)"/>' +
      '<text x="104" y="38" text-anchor="middle" class="cb-titulo">ENTRY</text><text x="104" y="56" text-anchor="middle" class="cb-cidade pequena">' + cidade + '</text>' +
      '<text x="104" y="70" text-anchor="middle" class="cb-data">' + data + '</text></svg>';
  }

  /* ---------- fundo: página de passaporte ---------- */
  var AVIAO = '<svg viewBox="0 0 60 60" class="ig-aviao"><path d="M30 4c3 0 4 4 4 8v12l20 12v6l-20-6v12l6 5v4l-10-3-10 3v-4l6-5V36L6 42v-6l20-12V12c0-4 1-8 4-8Z"/></svg>';
  /* [peça, x (%), y (%), largura (rem), giro] — longe do centro, onde ficam cartas e pergunta */
  var PAGINA = [
    [carimbo("redondo", "LONDON", "12 MAR 2026"), 2, 10, 6.4, -14],
    [carimbo("oval", "TORONTO", "05 JUL 2026"), 82, 8, 7.6, 10],
    [carimbo("retangulo", "DUBLIN", "21 AUG 2026"), 3, 56, 7.6, 8],
    [carimbo("redondo", "SYDNEY", "30 SEP 2026"), 86, 52, 6, 16],
    [carimbo("oval", "NEW YORK", "18 NOV 2026"), 60, 80, 6.6, -6],
    [carimbo("retangulo", "CAPE TOWN", "02 JAN 2026"), 18, 82, 6.4, -10]
  ];
  function fundo() {
    var h = '<div class="ig-pagina" aria-hidden="true"><div class="ig-guilloche"></div>' +
      /* rotas pontilhadas com aviõezinhos */
      '<svg class="ig-rotas" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-5 30Q30 6 60 22T110 14"/><path d="M-5 78Q40 60 70 76T110 64"/></svg>' +
      '<span class="ig-voo ig-voo-1">' + AVIAO + '</span><span class="ig-voo ig-voo-2">' + AVIAO + '</span>';
    PAGINA.forEach(function (p) {
      h += '<span class="ig-peca" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + p[3] + 'rem;transform:rotate(' + p[4] + 'deg)">' + p[0] + '</span>';
    });
    /* linha de leitura mecânica do passaporte, no pé da tela (texto inventado) */
    h += '<div class="ig-mrz">P&lt;DSB&lt;DUELO&lt;&lt;DE&lt;SABERES&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>2026TNBA0LINGUA&lt;INGLESA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>';
    return h + '<div class="ig-luz"></div></div>';
  }

  /* ---------- revelação: o carimbo bate na carta ----------
     A carta vai ao centro e vira uma página de passaporte. O carimbo de borracha desce, bate (a carta treme)
     e sobe, deixando o carimbo vermelho com o valor no meio. */
  function camadaCarimbo(valor) {
    return '<span class="visto" aria-hidden="true">' +
      '<span class="vs-folha"><i class="vs-linhas"></i><b class="vs-titulo">VISA · ENTRY</b><i class="vs-campo c1"></i><i class="vs-campo c2"></i><i class="vs-campo c3"></i></span>' +
      '<span class="vs-marca"><svg viewBox="0 0 160 160"><defs><filter id="ig-tinta" x="-10%" y="-10%" width="120%" height="120%">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.7" result="m"/>' +
          '<feComposite in="SourceGraphic" in2="m" operator="in"/></filter>' +
          '<path id="ig-arco-a" d="M34 80A46 46 0 0 1 126 80" fill="none"/><path id="ig-arco-b" d="M22 80A58 58 0 0 0 138 80" fill="none"/></defs>' +
        '<g filter="url(#ig-tinta)" class="vs-tinta"><circle cx="80" cy="80" r="72" class="vs-aro forte"/><circle cx="80" cy="80" r="62" class="vs-aro"/><circle cx="80" cy="80" r="40" class="vs-aro"/>' +
          '<text class="vs-arco"><textPath href="#ig-arco-a" startOffset="50%" text-anchor="middle">★ ARRIVED ★</textPath></text>' +
          '<text class="vs-arco"><textPath href="#ig-arco-b" startOffset="50%" text-anchor="middle">DUELO DE SABERES</textPath></text>' +
          '<text x="80" y="82" text-anchor="middle" dominant-baseline="central" class="vs-valor">' + valor + '</text></g></svg></span>' +
      '<span class="vs-carimbo"><i class="vs-cabo"></i><i class="vs-pescoco"></i><i class="vs-base"></i></span>' +
      '</span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--ig-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--ig-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--ig-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaCarimbo(v ? v.textContent : ""));
    carta.classList.add("no-visto");
  }

  /* ---------- passe: painel de embarque ----------
     Cada equipe é um voo do painel. No alto, um letreiro de plaquinhas (split-flap) mostra o nome da vez;
     as letras giram de equipe em equipe, desaceleram e param na sorteada, que muda para "BOARDING". */
  var CELULAS = 14;
  function texto(nome) {
    /* o nome chega escapado para HTML; o letreiro precisa das letras puras */
    return String(nome).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").toUpperCase();
  }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function letreiro(nome) {
    var t = texto(nome).slice(0, CELULAS), ini = Math.floor((CELULAS - t.length) / 2), h = "";
    for (var i = 0; i < CELULAS; i++) {
      var c = t.charAt(i - ini) || " ";
      h += '<span class="sf-cel" style="--i:' + i + '"><b>' + (c === " " ? "&nbsp;" : esc(c)) + '</b></span>';
    }
    return h;
  }
  function painel(equipes, foco, classe, etiqueta) {
    var temFoco = foco !== null && foco !== undefined;
    var h = '<div class="pn ' + (classe || "") + (temFoco ? " parado" : "") + '" data-nomes="' + esc(JSON.stringify(equipes.map(function (e) { return texto(e.nome); }))).replace(/"/g, "&quot;") + '">' +
      '<div class="pn-topo"><span class="pn-icone">' + AVIAO + '</span><b class="pn-titulo">Departures</b><span class="pn-sub">' + String(etiqueta || "Passe").replace(/<br>/g, " · ") + '</span></div>' +
      '<div class="pn-letreiro" aria-hidden="true">' + letreiro(temFoco ? equipes[foco].nome : "Next flight") + '</div>' +
      '<div class="pn-cab"><span>Flight</span><span>Team</span><span>Gate</span><span>Status</span></div>';
    equipes.forEach(function (e, k) {
      var esc2 = temFoco && k === foco;
      h += '<div class="pn-linha' + (esc2 ? " acesa escolhida" : "") + '" style="--cor-equipe:' + e.cor + '">' +
        '<span class="pn-voo">DS ' + (101 + k * 7) + '</span>' +
        '<span class="pn-equipe"><span class="pn-ficha">' + e.ficha + '</span><span class="pn-nome">' + e.nome + '</span></span>' +
        '<span class="pn-portao">' + String.fromCharCode(65 + k) + (k + 1) + '</span>' +
        '<span class="pn-status">' + (esc2 ? "BOARDING" : "ON TIME") + '</span></div>';
    });
    return h + '</div>';
  }
  function sortear(raiz, alvo, op) {
    var pn = raiz.querySelector(".pn"), fim = op.aoFim || function () {};
    if (!pn) { fim(); return; }
    var linhas = pn.querySelectorAll(".pn-linha"), n = linhas.length, letr = pn.querySelector(".pn-letreiro"), nomes = [];
    try { nomes = JSON.parse(pn.getAttribute("data-nomes")); } catch (e) { nomes = []; }
    function mostrar(k) {
      for (var i = 0; i < n; i++) linhas[i].classList.toggle("acesa", i === k);
      if (!letr) return;
      /* troca as plaquinhas que mudaram, com o giro */
      var t = String(nomes[k] || "").slice(0, CELULAS), ini = Math.floor((CELULAS - t.length) / 2), cels = letr.querySelectorAll(".sf-cel");
      for (var c = 0; c < cels.length; c++) {
        var ch = t.charAt(c - ini) || " ", b = cels[c].firstChild;
        if (b.textContent === ch) continue;
        b.textContent = ch;
        cels[c].classList.remove("gira"); void cels[c].offsetWidth; cels[c].classList.add("gira");
      }
    }
    function travar() {
      if (!op.vivo()) return;
      pn.classList.remove("sorteando"); pn.classList.add("parado", "travou");
      mostrar(alvo);
      for (var i = 0; i < n; i++) {
        linhas[i].classList.toggle("escolhida", i === alvo);
        linhas[i].querySelector(".pn-status").textContent = i === alvo ? "BOARDING" : "ON TIME";
      }
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1300);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    var inicio = Math.floor(Math.random() * n), passos = 2 * n + ((alvo - inicio + n) % n), k = 0;
    while (passos < 10) passos += n;
    pn.classList.add("sorteando");
    function passo() {
      if (!op.vivo()) return;
      if (k >= passos) { travar(); return; }
      var p = k / passos;
      mostrar((inicio + k) % n);
      if (op.aoPasso) op.aoPasso();
      k++;
      setTimeout(passo, 130 + Math.pow(p, 2.4) * 560);
    }
    passo();
  }

  /* ---------- sons: carimbo, passaporte, aviso de aeroporto e plaquinhas do painel ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro;
  /* aviso de aeroporto: notas suaves, como um carrilhão eletrônico */
  function aviso(t, notas, v) {
    notas.forEach(function (f, i) {
      nota({ t: t + i * 0.32, f: f, d: 1.1, v: v, tipo: "sine", a: 0.01 });
      nota({ t: t + i * 0.32, f: f * 2, d: 0.6, v: v * 0.25, tipo: "triangle", a: 0.01 });
    });
  }
  /* carimbo de borracha: batida grave e o estalo do papel */
  function carimbar(t, v) {
    v = v || 0.38;
    nota({ t: t, f: 120, f2: 50, d: 0.2, v: v, tipo: "sine", a: 0.002 });
    nota({ t: t, f: 260, f2: 120, d: 0.08, v: v * 0.5, tipo: "triangle", a: 0.002 });
    sopro({ t: t, d: 0.07, v: v * 0.7, f: 1800, q: 1 });
  }
  /* uma plaquinha do painel virando */
  function plaquinha(t, v) { nota({ t: t, f: 2200 + Math.random() * 600, f2: 900, d: 0.025, v: v || 0.1, tipo: "square", filtro: 3000, a: 0.001 }); }
  function chacoalhar(t, n, v) { for (var i = 0; i < n; i++) plaquinha(t + i * 0.022 + Math.random() * 0.01, v); }
  window.SONS.registrar("ingles", {
    /* acompanha a revelação: folha do passaporte, carimbo na almofada, batida forte e aviso de chegada */
    revelar: function (op) {
      if (op && op.curto) { carimbar(0, 0.32); aviso(0.15, [784], 0.1); return; }
      sopro({ t: 0.4, d: 0.3, v: 0.14, f: 1000, f2: 3600, q: 0.7, a: 0.05 });
      [1.2, 1.32].forEach(function (t) { sopro({ t: t, d: 0.05, v: 0.12, f: 600, q: 0.9, tipoFiltro: "lowpass" }); });
      carimbar(1.92, 0.42);
      aviso(2.15, [659, 523], 0.11);
    },
    /* acertou: aviso subindo (como "bem-vindo") e carimbo de aprovado */
    acertar: function () { carimbar(0, 0.3); aviso(0.12, [523, 659, 784], 0.12); },
    /* errou: campainha grave de "não autorizado" e carimbo seco */
    errar: function () {
      nota({ f: 180, d: 0.5, v: 0.14, tipo: "square", filtro: 900 }); nota({ f: 186, d: 0.5, v: 0.1, tipo: "square", filtro: 900 });
      carimbar(0.55, 0.34);
    },
    /* últimos segundos: o estalo de uma plaquinha do painel */
    tique: function () { chacoalhar(0, 3, 0.12); },
    /* tempo esgotado: aviso descendo, como "última chamada" */
    tempo: function () { aviso(0, [784, 659, 523, 392], 0.12); },
    /* passe: o painel inteiro atualiza */
    passe: function () { chacoalhar(0, 18, 0.07); },
    /* a vez passando de equipe: as plaquinhas do letreiro giram */
    foco: function () { chacoalhar(0, 6, 0.08); },
    /* sorteada: plaquinhas param, carimbo e aviso de embarque */
    escolhida: function () { chacoalhar(0, 8, 0.08); carimbar(0.2, 0.3); aviso(0.32, [523, 784], 0.12); }
  });

  return {
    id: "ingles", nome: "Língua Inglesa",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Black Ops One" }, { id: "b", nome: "Courier Prime" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: painel,
    sortear: sortear
  };
})();
