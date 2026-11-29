/* Duelo de Saberes 2.0 · Tema de História (Fase 5)
   Pacote do tema: este arquivo + tema.css, na pasta temas/historia/. O app carrega os dois sozinho
   quando disciplinas.json marca a História com "tema": true.
   Universo: arquivo histórico, lacres e pergaminhos. O que este arquivo desenha:
   - o arquivo ao fundo: documentos antigos espalhados (pergaminho enrolado, carta lacrada, mapa antigo,
     pena e tinteiro, ampulheta), friso grego no alto e uma linha do tempo no pé;
   - a revelação da carta: o lacre de cera se quebra, o pergaminho se desenrola e o valor é escrito a pena;
   - a tela do passe: uma linha do tempo que corre, desacelera e para com a equipe sorteada sob o marcador;
   - os sons do universo (lacre, papel, pena, sino, fanfarra), registrados em SONS.
   As cores e as animações ficam em tema.css. Todos os desenhos são originais. */

window.TEMAS = window.TEMAS || {};
window.TEMAS.historia = (function () {
  "use strict";

  /* tempo que o lacre leva para quebrar e o pergaminho para abrir, antes de a pergunta abrir */
  var REVELACAO_MS = 3200;

  /* números romanos (as cartas e os séculos da linha do tempo) */
  function romano(n) {
    var r = "", tab = [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
    tab.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
    return r;
  }
  /* emblema do lacre: uma ampulheta dentro de uma coroa de louros (desenho original) */
  function emblema() {
    return '<g class="lc-emblema"><path d="M-6 -9H6M-6 9H6M-5 -9C-5 -2 5 2 5 9M5 -9C5 -2 -5 2 -5 9"/>' +
      '<path d="M-13 6C-16 0 -15 -7 -10 -12M13 6C16 0 15 -7 10 -12"/>' +
      '<path d="M-14 1l-4 -1M-14 -4l-4 -2M-12 -9l-3 -3M14 1l4 -1M14 -4l4 -2M12 -9l3 -3"/></g>';
  }

  /* ---------- fundo: arquivo histórico ---------- */
  var T = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var PECAS = {
    /* pergaminho enrolado, amarrado com fita */
    rolo: '<svg viewBox="0 0 140 50"><rect x="14" y="12" width="112" height="26" rx="4" class="hs-papel"/><ellipse cx="14" cy="25" rx="7" ry="13" class="hs-papel"/><ellipse cx="126" cy="25" rx="7" ry="13" class="hs-papel"/>' +
      '<ellipse cx="126" cy="25" rx="3" ry="6" ' + T + '/><path d="M66 12V38M74 12V38" class="hs-fita"/><path d="M70 38l-6 10M70 38l6 10" class="hs-fita"/></svg>',
    /* carta dobrada com lacre */
    carta: '<svg viewBox="0 0 110 76"><rect x="4" y="4" width="102" height="68" rx="2" class="hs-papel"/><path d="M4 4L55 44L106 4" ' + T + '/>' +
      '<circle cx="55" cy="44" r="11" class="hs-cera"/><g transform="translate(55 44) scale(.5)" class="hs-cera-marca">' + emblema() + '</g></svg>',
    /* mapa antigo com rumo e navio */
    mapa: '<svg viewBox="0 0 150 100"><path d="M6 8Q40 2 75 8T144 8V92Q110 98 75 92T6 92Z" class="hs-papel"/>' +
      '<path d="M20 70C30 50 50 60 56 40S80 20 98 30" ' + T + ' stroke-dasharray="3 4"/><path d="M28 30q8-10 18-4t10 12q-6 10-18 8t-10-16Z" ' + T + '/>' +
      '<path d="M104 60q14-6 26 2q-4 12-16 12t-10-14Z" ' + T + '/><g transform="translate(108 30)"><path d="M-10 6H10L6 12H-6Z" ' + T + '/><path d="M0 6V-10L9 4Z" ' + T + '/></g>' +
      '<g transform="translate(40 72)" ' + T + '><circle r="9"/><path d="M0 -13V13M-13 0H13"/></g></svg>',
    /* pena no tinteiro */
    pena: '<svg viewBox="0 0 80 110"><path d="M18 108h44l-6-26H24Z" class="hs-tinta"/><ellipse cx="40" cy="82" rx="16" ry="4" class="hs-tinta"/>' +
      '<path d="M44 80L66 6Q74 18 64 40Q58 56 46 74Z" class="hs-pena"/><path d="M44 80L66 6" ' + T + '/></svg>',
    /* ampulheta */
    ampulheta: '<svg viewBox="0 0 60 100"><path d="M8 6H52M8 94H52" ' + T + ' stroke-width="4"/><path d="M14 6C14 34 46 40 46 50C46 60 14 66 14 94M46 6C46 34 14 40 14 50C14 60 46 66 46 94" ' + T + '/>' +
      '<path d="M22 24H38L30 44Z" class="hs-areia"/><path d="M30 60V88" class="hs-areia-fio"/><path d="M18 90Q30 72 42 90Z" class="hs-areia"/></svg>',
    /* coluna grega */
    coluna: '<svg viewBox="0 0 50 120"><path d="M4 8H46M8 14H42M10 108H40M4 114H46" ' + T + ' stroke-width="3"/><path d="M12 16V106M20 16V106M30 16V106M38 16V106" ' + T + '/>' +
      '<path d="M6 8q-4-6 4-6M44 8q4-6-4-6" ' + T + '/></svg>'
  };
  /* [peça, x (%), y (%), largura (rem), giro] — longe do centro, onde ficam cartas e pergunta */
  var MESA = [["rolo", 3, 12, 8, -8], ["carta", 82, 14, 6.5, 6], ["mapa", 4, 52, 8.5, 4], ["pena", 90, 46, 3.6, 0],
    ["ampulheta", 30, 80, 2.6, -4], ["coluna", 94, 72, 2.6, 0], ["carta", 60, 82, 5, -10], ["rolo", 70, 4, 6.5, 3]];
  function fundo() {
    var h = '<div class="hs-arquivo" aria-hidden="true"><div class="hs-textura"></div><div class="hs-friso"></div>';
    MESA.forEach(function (p) {
      h += '<span class="hs-peca" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + p[3] + 'rem;transform:rotate(' + p[4] + 'deg)">' + PECAS[p[0]] + '</span>';
    });
    /* linha do tempo no pé da tela */
    var marcos = [["3500 a.C.", "escrita"], ["753 a.C.", "Roma"], ["476", "Idade Média"], ["1453", "Constantinopla"], ["1500", "Bahia"]];
    h += '<div class="hs-linha"><i class="hs-linha-fio"></i>';
    marcos.forEach(function (m, i) { h += '<span class="hs-marco" style="left:' + (8 + i * 21) + '%"><b>' + m[0] + '</b><small>' + m[1] + '</small></span>'; });
    return h + '</div><div class="hs-luz"></div></div>';
  }

  /* ---------- revelação: o lacre quebra e o pergaminho abre ----------
     O pergaminho chega enrolado e lacrado; o lacre racha e as metades caem, os rolos correm para as pontas
     e o valor é escrito a pena no meio do pergaminho aberto. */
  function camadaPergaminho(valor) {
    var linhas = "";
    [46, 56, 98, 108].forEach(function (y) { linhas += '<path class="pg-linha" d="M44 ' + y + 'H156"/>'; });
    return '<span class="pergaminho" aria-hidden="true"><svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet">' +
      '<defs><linearGradient id="hs-rolo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C7A3E"/><stop offset=".45" stop-color="#F3E2B4"/><stop offset="1" stop-color="#8A6A30"/></linearGradient>' +
      '<clipPath id="hs-esq"><rect x="-40" y="-40" width="40" height="80"/></clipPath><clipPath id="hs-dir"><rect x="0" y="-40" width="40" height="80"/></clipPath></defs>' +
      /* folha que se abre do centro para as pontas */
      '<g class="pg-folha"><rect x="30" y="24" width="140" height="102" class="pg-papel"/>' + linhas +
        '<path class="pg-borda" d="M36 30H164V120H36Z"/></g>' +
      '<text class="pg-valor" x="100" y="78" text-anchor="middle" dominant-baseline="central">' + valor + '</text>' +
      '<path class="pg-floreio" pathLength="100" d="M62 96q20 8 38 0t38 0"/>' +
      /* os dois rolos */
      '<g class="pg-rolo pg-rolo-esq"><rect x="-7" y="18" width="14" height="114" rx="5" fill="url(#hs-rolo)"/><ellipse cx="0" cy="18" rx="9" ry="4" class="pg-ponta"/><ellipse cx="0" cy="132" rx="9" ry="4" class="pg-ponta"/></g>' +
      '<g class="pg-rolo pg-rolo-dir"><rect x="-7" y="18" width="14" height="114" rx="5" fill="url(#hs-rolo)"/><ellipse cx="0" cy="18" rx="9" ry="4" class="pg-ponta"/><ellipse cx="0" cy="132" rx="9" ry="4" class="pg-ponta"/></g>' +
      /* o lacre: duas metades (que racham e caem) e lascas */
      '<g transform="translate(100 75)"><g class="lc-metade lc-esq" clip-path="url(#hs-esq)"><circle r="17" class="lc-cera"/>' + emblema() + '</g>' +
        '<g class="lc-metade lc-dir" clip-path="url(#hs-dir)"><circle r="17" class="lc-cera"/>' + emblema() + '</g>' +
        '<path class="lc-racha" d="M0 -17L-3 -6L2 2L-2 9L0 17"/>' +
        '<g class="lc-lascas"><circle cx="-14" cy="-10" r="2"/><circle cx="12" cy="-12" r="1.6"/><circle cx="15" cy="8" r="2.2"/><circle cx="-12" cy="12" r="1.5"/></g></g>' +
      '</svg></span>';
  }
  function revelar(carta, tabuleiro, reduzir) {
    if (!carta || reduzir) return;
    var a = carta.getBoundingClientRect(), b = tabuleiro.getBoundingClientRect();
    var escala = Math.max(1.15, Math.min(2.6, (b.height * 0.62) / a.height, (b.width * 0.8) / a.width));
    carta.style.setProperty("--hs-x", ((b.left + b.width / 2) - (a.left + a.width / 2)).toFixed(1) + "px");
    carta.style.setProperty("--hs-y", ((b.top + b.height / 2) - (a.top + a.height / 2)).toFixed(1) + "px");
    carta.style.setProperty("--hs-e", escala.toFixed(3));
    var v = carta.querySelector(".carta-valor");
    carta.insertAdjacentHTML("beforeend", camadaPergaminho(v ? v.textContent : ""));
    carta.classList.add("no-pergaminho");
  }

  /* ---------- passe: linha do tempo ----------
     Os séculos (I, II, III…) se sucedem numa faixa; cada um traz uma equipe, na ordem, repetindo.
     A faixa corre para a esquerda, desacelera e para com a equipe sorteada sob o marcador dourado. */
  var REPETE = 9, ESPACO = 0.24;   // voltas da sequência de equipes; distância entre marcos (fração da largura)
  function posicaoInicial(n) { return n + 0.5; }
  /* equipes: [{ nome, cor, ficha }] · foco: índice da equipe sorteada (ou null) · classe: "pequeno" depois do sorteio */
  function linha(equipes, foco, classe, etiqueta) {
    var n = equipes.length, temFoco = foco !== null && foco !== undefined;
    var pos = temFoco ? n + foco : posicaoInicial(n);
    var h = '<div class="lt ' + (classe || "") + (temFoco ? " parado" : "") + '" data-n="' + n + '" style="--pos:' + pos.toFixed(3) + '">' +
      '<div class="lt-janela"><div class="lt-trilho">' +
        '<i class="lt-fio"></i>';
    for (var i = 0; i < n * REPETE; i++) {
      var k = i % n, e = equipes[k];
      h += '<span class="lt-marco' + (temFoco && i === n + foco ? " escolhido" : "") + '" data-i="' + i + '" data-k="' + k + '" style="left:calc(var(--d) * ' + (ESPACO * i).toFixed(3) + ');--cor-equipe:' + e.cor + '">' +
        '<span class="lt-evento"><span class="lt-alvo">' + e.ficha + '</span><span class="lt-nome">' + e.nome + '</span></span>' +
        '<i class="lt-tique"></i><b class="lt-seculo">Séc. ' + romano(i + 1) + '</b></span>';
    }
    h += '</div></div>' +
      '<span class="lt-marcador" aria-hidden="true"></span>' +
      '</div>';
    return h;
  }
  function sortear(raiz, alvo, op) {
    var lt = raiz.querySelector(".lt"), fim = op.aoFim || function () {};
    if (!lt) { fim(); return; }
    var n = Number(lt.dataset.n), marcos = lt.querySelectorAll(".lt-marco");
    var inicio = posicaoInicial(n);
    /* para na sorteada depois de passar por pelo menos 3 voltas de equipes */
    var destino = alvo + n * 4;
    while (destino - inicio < 2.5 * n) destino += n;
    if (destino > n * REPETE - 2) destino -= n;
    var atual = -1;
    function por(p) {
      lt.style.setProperty("--pos", p.toFixed(3));
      var perto = Math.round(p);
      if (perto !== atual) {
        if (marcos[atual]) marcos[atual].classList.remove("passando");
        if (marcos[perto]) marcos[perto].classList.add("passando");
        if (atual !== -1 && op.aoPasso) op.aoPasso();
        atual = perto;
      }
    }
    function travar() {
      if (!op.vivo()) return;
      por(destino);
      lt.classList.remove("correndo"); lt.classList.add("parado", "travou");
      for (var i = 0; i < marcos.length; i++) marcos[i].classList.toggle("escolhido", i === destino);
      if (op.aoTravar) op.aoTravar();
      setTimeout(function () { if (op.vivo()) fim(); }, op.reduzir ? 200 : 1200);
    }
    if (op.reduzir || n < 2) { travar(); return; }
    var DUR = 4500, t0 = null;
    lt.classList.add("correndo");
    function quadro(agora) {
      if (!op.vivo()) return;
      if (t0 === null) t0 = agora;
      var p = Math.min(1, (agora - t0) / DUR);
      if (p >= 1) { travar(); return; }
      por(inicio + (destino - inicio) * (1 - Math.pow(1 - p, 3.4)));
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  /* ---------- sons: lacre, papel, pena, relógio, sino e fanfarra ---------- */
  var P = window.SONS.pecas, nota = P.nota, sopro = P.sopro, sino = P.sino;
  /* fanfarra curta, como trombetas */
  function fanfarra(t, notas, v) {
    notas.forEach(function (f, i) {
      var d = i === notas.length - 1 ? 0.5 : 0.14;
      nota({ t: t + i * 0.13, f: f, d: d, v: v, tipo: "sawtooth", filtro: 2200, a: 0.02 });
      nota({ t: t + i * 0.13, f: f * 2, d: d, v: v * 0.25, tipo: "square", filtro: 3000, a: 0.02 });
    });
  }
  /* sino grave de igreja */
  function sinoGrave(t, f, v) { nota({ t: t, f: f, d: 2.2, v: v }); nota({ t: t, f: f * 2.4, d: 1.4, v: v * 0.35 }); nota({ t: t, f: f * 3.9, d: 0.8, v: v * 0.15 }); }
  window.SONS.registrar("historia", {
    /* acompanha o pergaminho: o lacre racha, as lascas caem, o papel desenrola e a pena escreve o valor */
    revelar: function (op) {
      if (op && op.curto) { sopro({ d: 0.06, v: 0.3, f: 1800, q: 1 }); sino(0.1, 784, 0.2, 0.6); return; }
      nota({ t: 0.6, f: 160, f2: 70, d: 0.18, v: 0.3, tipo: "triangle" });
      sopro({ t: 0.6, d: 0.08, v: 0.4, f: 2200, q: 0.9 });
      [0.7, 0.78, 0.88].forEach(function (t, i) { nota({ t: t, f: 1400 - i * 200, d: 0.04, v: 0.12, tipo: "triangle" }); });
      sopro({ t: 1.0, d: 0.9, v: 0.16, f: 900, f2: 2600, q: 0.6, a: 0.1 });
      [1.95, 2.08, 2.2, 2.34].forEach(function (t) { sopro({ t: t, d: 0.1, v: 0.12, f: 3800, f2: 4600, q: 1.6 }); });
      sinoGrave(2.6, 392, 0.2); sino(2.62, 1175, 0.14, 0.8);
    },
    acertar: function () { fanfarra(0, [523, 659, 784, 1047], 0.14); },
    /* errou: dois tons graves e papel rasgando */
    errar: function () {
      nota({ f: 196, d: 0.3, v: 0.2, tipo: "sawtooth", filtro: 900 }); nota({ t: 0.32, f: 147, d: 0.5, v: 0.2, tipo: "sawtooth", filtro: 800 });
      sopro({ t: 0.05, d: 0.35, v: 0.16, f: 2500, f2: 1200, q: 0.8 });
    },
    /* últimos segundos: o tique-taque de um relógio antigo */
    tique: function () { nota({ f: 1100, f2: 700, d: 0.05, v: 0.24, tipo: "triangle" }); nota({ t: 0.22, f: 850, f2: 560, d: 0.05, v: 0.18, tipo: "triangle" }); },
    /* tempo esgotado: o sino toca */
    tempo: function () { sinoGrave(0, 220, 0.26); sinoGrave(0.9, 196, 0.2); },
    /* passe: um documento é aberto e carimbado */
    passe: function () { sopro({ d: 0.3, v: 0.16, f: 1200, f2: 3400, q: 0.7 }); nota({ t: 0.32, f: 140, f2: 80, d: 0.12, v: 0.28, tipo: "triangle" }); },
    /* um século passando pelo marcador */
    foco: function () { nota({ f: 880, f2: 700, d: 0.05, v: 0.13, tipo: "triangle" }); },
    /* a linha do tempo para: carimbo e fanfarra curta */
    escolhida: function () {
      nota({ f: 150, f2: 70, d: 0.14, v: 0.32, tipo: "triangle" }); sopro({ d: 0.05, v: 0.3, f: 1500, q: 1 });
      fanfarra(0.18, [659, 784, 1047], 0.12);
    }
  });

  return {
    id: "historia", nome: "História",
    /* duas opções de fonte para os títulos; os textos continuam em Atkinson */
    fontes: [{ id: "a", nome: "Grenze Gotisch" }, { id: "b", nome: "IM Fell English" }],
    revelacaoMs: REVELACAO_MS,
    fundo: fundo,
    revelar: revelar,
    passe: linha,
    sortear: sortear
  };
})();
