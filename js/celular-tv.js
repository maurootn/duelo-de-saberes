/* Duelo de Saberes · Modo celular (Fase 12) · lado da TV
   A TV (o notebook ligado ao projetor) cria a sala, mostra o código e o QR code, espelha o estado do jogo
   para os celulares e executa o que as equipes tocam. Quem manda continua sendo a TV: o cronômetro,
   o julgamento e as roletas acontecem só aqui. O professor pode sempre responder pelo notebook.

   Ligação com o jogo (js/app.js):
     window.DUELO_TV.estado()                  → o que os celulares precisam ver (sem a resposta certa)
     window.DUELO_TV.acao(eq, tipo, pos, chave) → executa o toque de uma equipe; devolve "ok" ou o motivo da recusa
     window.DUELO_TV.depuracao()               → modo de depuração ligado?
   O app chama CELTV.garantir() quando a partida começa com o modo celular, CELTV.publicar() a cada
   mudança na tela e CELTV.sair() quando a partida acaba ou o professor sai dela. */

window.CELTV = (function () {
  "use strict";

  var BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  var CHAVE_SALAS = "duelo-celular-salas";      // salas criadas neste aparelho (para apagar as que ficaram para trás)
  var APAGAR_NO_FIM = 90 * 1000;                // no pódio final, a sala fica 90 s para os celulares verem o resultado
  var TOLERANCIA_QUEDA = 3000;                  // só avisa a queda depois de 3 s sem conexão

  var nuvemP = null, N = null;                  // Firebase carregado: { fb, db, uid }
  var desejado = false, iniciando = false, sala = null, erro = "", tentativa = null;
  var conectado = false, caiuEm = null, offset = 0;
  var conexoes = {}, ultimoEstado = "", ultimoObj = null, timerFim = null, timerQueda = null;
  var aberto = false;

  /* ---------- Firebase ---------- */
  function carregarNuvem() {
    if (!nuvemP) {
      nuvemP = import(new URL("celular-nuvem.js", BASE).href).then(function (m) {
        return m.conectar().then(function (c) {
          N = { fb: m.fb, db: c.db, uid: c.uid, validade: m.VALIDADE_SALA };
          ouvirConexao();
          return N;
        });
      });
      nuvemP.catch(function () { nuvemP = null; });
    }
    return nuvemP;
  }
  function r(caminho) { return N.fb.ref(N.db, caminho); }
  function rSala(sub) { return r("salas/" + sala.codigo + (sub ? "/" + sub : "")); }

  function ouvirConexao() {
    N.fb.onValue(r(".info/serverTimeOffset"), function (s) { offset = Number(s.val()) || 0; });
    N.fb.onValue(r(".info/connected"), function (s) {
      conectado = !!s.val();
      clearTimeout(timerQueda);
      if (conectado) {
        caiuEm = null;
        if (sala) {
          N.fb.onDisconnect(rSala("ativo")).set(false);
          N.fb.set(rSala("ativo"), true).catch(function () {});
          ultimoEstado = "";
          publicar();
        }
      } else {
        caiuEm = Date.now();
        timerQueda = setTimeout(desenharUI, TOLERANCIA_QUEDA + 100);
      }
      desenharUI();
    });
  }

  /* ---------- sala ---------- */
  function garantir() {
    desejado = true;
    clearTimeout(timerFim); timerFim = null;
    if (sala || iniciando) { desenharUI(); return; }
    iniciando = true; erro = "";
    desenharUI();
    carregarNuvem().then(criarSala).then(function () {
      iniciando = false;
      if (!desejado) { sair(); return; }
      aberto = true;
      publicar();
      desenharUI();
    }).catch(function (e) {
      iniciando = false;
      erro = navigator.onLine === false ?
        "Sem internet: o modo celular volta assim que a conexão voltar. A partida segue pelo notebook." :
        "Não deu para criar a sala no Firebase (" + ((e && (e.code || e.message)) || "erro desconhecido") + "). A partida segue pelo notebook; tentando de novo…";
      desenharUI();
      clearTimeout(tentativa);
      tentativa = setTimeout(function () { if (desejado && !sala) garantir(); }, 10000);
    });
  }

  function lerSalas() { try { var l = JSON.parse(localStorage.getItem(CHAVE_SALAS) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function gravarSalas(l) { try { localStorage.setItem(CHAVE_SALAS, JSON.stringify(l.slice(-20))); } catch (e) {} }

  /* apaga as salas que este aparelho criou e não conseguiu apagar (navegador fechado no meio da partida) */
  function limparAntigas() {
    lerSalas().forEach(function (c) { N.fb.remove(r("salas/" + c)).catch(function () {}); });
    gravarSalas([]);
  }

  function criarSala() {
    limparAntigas();
    var tentativas = 0;
    function tentar() {
      tentativas++;
      var codigo = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
      /* as regras só deixam criar se o código estiver livre ou se a sala antiga tiver mais de 12 h */
      return N.fb.set(r("salas/" + codigo), { tv: N.uid, criada: N.fb.serverTimestamp(), ativo: true }).then(function () {
        return codigo;
      }, function (e) {
        if (tentativas < 15) return tentar();
        throw e;
      });
    }
    return tentar().then(function (codigo) {
      var l = lerSalas(); l.push(codigo); gravarSalas(l);
      sala = { codigo: codigo, desligar: [] };
      conexoes = {};
      N.fb.onDisconnect(rSala("ativo")).set(false);
      sala.desligar.push(N.fb.onValue(rSala("conexoes"), function (s) {
        conexoes = s.val() || {};
        desenharUI();
        publicar(true);
      }));
      sala.desligar.push(N.fb.onChildAdded(rSala("comandos"), processarComando));
    });
  }

  /* toque de um celular: confere a equipe, executa no jogo e avisa o celular */
  function processarComando(snap) {
    var cmd = snap.val(), id = snap.key, s = sala;
    N.fb.remove(snap.ref).catch(function () {});
    if (!cmd || !s) return;
    var eq = Number(cmd.eq), con = conexoes[eq] || conexoes[String(eq)];
    var res;
    if (!con || con.uid !== cmd.uid) res = "Este celular não está ligado a esta equipe.";
    else if (cmd.t && Date.now() + offset - cmd.t > 20000) res = "O toque chegou atrasado e foi descartado.";
    else res = window.DUELO_TV ? window.DUELO_TV.acao(eq, cmd.tipo, cmd.pos, cmd.chave) : "O jogo não está pronto.";
    if (sala === s) N.fb.set(rSala("retorno/" + eq), { id: id, ok: res === "ok", r: res === "ok" ? "" : res }).catch(function () {});
  }

  /* espelha o estado do jogo para os celulares (só grava quando algo muda) */
  function publicar(soUI) {
    if (!desejado) return;
    var est = window.DUELO_TV ? window.DUELO_TV.estado() : null;
    if (est) ultimoObj = est;
    if (!soUI && sala && conectado && N && est) {
      var txt = JSON.stringify(est);
      if (txt !== ultimoEstado) {
        ultimoEstado = txt;
        N.fb.set(rSala("estado"), JSON.parse(txt)).catch(function () { ultimoEstado = ""; });
      }
      if (est.fase === "fim" && !timerFim) timerFim = setTimeout(sair, APAGAR_NO_FIM);
      if (est.fase !== "fim" && timerFim) { clearTimeout(timerFim); timerFim = null; }
    }
    atualizarAlerta();
  }

  /* fim da partida ou o professor saiu dela: a sala é apagada */
  function sair() {
    var estava = desejado || sala;
    desejado = false; aberto = false;
    clearTimeout(timerFim); timerFim = null;
    clearTimeout(tentativa);
    if (sala) {
      var s = sala; sala = null;
      s.desligar.forEach(function (f) { try { f(); } catch (e) {} });
      N.fb.onDisconnect(r("salas/" + s.codigo + "/ativo")).cancel().catch(function () {});
      N.fb.remove(r("salas/" + s.codigo)).then(function () {
        gravarSalas(lerSalas().filter(function (c) { return c !== s.codigo; }));
      }, function () {});
    }
    conexoes = {}; ultimoEstado = ""; erro = "";
    if (estava) desenharUI();
  }

  function liberar(eq) {
    if (!sala) return;
    N.fb.remove(rSala("conexoes/" + eq)).catch(function () {});
  }

  /* ---------- tela: botão no canto, janela com QR code e avisos ---------- */
  var caixa = null;
  function raiz() {
    if (!caixa) {
      caixa = document.createElement("div");
      caixa.id = "celular-tv";
      document.body.appendChild(caixa);
      caixa.addEventListener("click", aoClicar);
      caixa.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && aberto) { ev.preventDefault(); ev.stopPropagation(); fechar(); }
      });
    }
    return caixa;
  }
  function esc(t) { return String(t === null || t === undefined ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function endereco(extra) { return new URL("celular/?sala=" + (sala ? sala.codigo : "") + (extra || ""), location.href).href; }

  function qrSvg(texto) {
    if (!window.qrcode) return "";
    var q = window.qrcode(0, "M");
    q.addData(texto); q.make();
    var n = q.getModuleCount(), m = 2, d = "";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + (x + m) + " " + (y + m) + "h1v1h-1z";
    return '<svg class="cel-qr" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" role="img" aria-label="QR code da sala" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="#FFFFFF"/><path d="' + d + '" fill="#000000"/></svg>';
  }

  function quedaTV() { return !conectado && caiuEm !== null && Date.now() - caiuEm >= TOLERANCIA_QUEDA; }
  function situacao(i) {
    var c = conexoes[i] || conexoes[String(i)];
    if (!c || !c.uid) return "livre";
    return c.online ? "conectada" : "caiu";
  }
  function equipes() { return ultimoObj && ultimoObj.equipes ? ultimoObj.equipes : []; }

  function textoAlerta() {
    if (!desejado) return "";
    if (erro && !sala) return erro;
    if (sala && quedaTV()) return "A TV ficou sem internet: os celulares estão parados. Respondam pelo notebook; a partida continua e volta sozinha quando a conexão voltar.";
    var est = ultimoObj;
    /* a equipe que precisa agir agora (ou a da vez, no tabuleiro) está sem celular */
    var alvo = est ? (est.responde !== null && est.responde !== undefined ? est.responde : est.fase === "tabuleiro" ? est.vez : null) : null;
    if (sala && alvo !== null && situacao(alvo) !== "conectada") {
      var q = equipes()[alvo];
      if (q) return (situacao(alvo) === "caiu" ? "O celular de " + q.nome + " caiu" : q.nome + " está sem celular") + ": " + (est.fase === "tabuleiro" ? "a pergunta vai aparecer só na TV." : "responda pela equipe no notebook.");
    }
    return "";
  }
  function atualizarAlerta() {
    var el = raiz().querySelector(".cel-alerta"), t = textoAlerta();
    if (!el) { if (t) desenharUI(); return; }
    if (el.textContent !== t) { el.textContent = t; el.hidden = !t; }
  }

  function desenharUI() {
    var c = raiz();
    if (!desejado) { c.innerHTML = ""; document.body.classList.remove("cel-aberto"); atualizarBotaoPainel(); return; }
    var eqs = equipes();
    atualizarBotaoPainel();
    var focoAntes = document.activeElement && c.contains(document.activeElement) ? document.activeElement.dataset.celAcao + "|" + (document.activeElement.dataset.equipe || "") : null;
    var h = '' +
      '<p class="cel-alerta" role="alert"' + (textoAlerta() ? '' : ' hidden') + '>' + esc(textoAlerta()) + '</p>';

    if (aberto) {
      var url = sala ? endereco() : "";
      var dep = window.DUELO_TV && window.DUELO_TV.depuracao && window.DUELO_TV.depuracao();
      h += '<div class="cel-fundo" data-cel-acao="fechar-fundo"><div class="cel-janela" role="dialog" aria-modal="true" aria-labelledby="cel-titulo">' +
        '<h2 id="cel-titulo" class="cel-titulo">Modo celular</h2>' +
        (sala ?
          '<div class="cel-entrada">' +
            '<div class="cel-qr-casa">' + qrSvg(url) + '</div>' +
            '<div class="cel-codigo-casa">' +
              '<p class="cel-passo">Um celular por equipe: o capitão aponta a câmera para o QR code ou abre o endereço e digita o código.</p>' +
              '<p class="cel-codigo" aria-label="Código da sala ' + sala.codigo.split("").join(" ") + '">' + sala.codigo.split("").map(function (d) { return '<span>' + d + '</span>'; }).join("") + '</p>' +
              '<p class="cel-url">' + esc(new URL("celular/", location.href).href.replace(/^https?:\/\//, "")) + '</p>' +
            '</div>' +
          '</div>' :
          '<p class="cel-passo">' + esc(erro || "Criando a sala no Firebase…") + '</p>') +
        (sala ? '<ul class="cel-equipes">' + eqs.map(function (q, i) {
          var s = situacao(i);
          var txt = { livre: "esperando o celular", conectada: "conectada", caiu: "celular desconectado" }[s];
          return '<li class="cel-eq ' + s + '" style="--cor-equipe:' + esc(q.cor) + '">' +
            '<span class="cel-eq-cor" aria-hidden="true"></span><b>' + esc(q.nome) + '</b><span class="cel-eq-sit">' + txt + '</span>' +
            (s !== "livre" ? '<button class="cel-mini" data-cel-acao="liberar" data-equipe="' + i + '" title="Libera a equipe para outro celular entrar">Liberar</button>' : '') +
            (dep && s === "livre" ? '<button class="cel-mini" data-cel-acao="teste" data-equipe="' + i + '" title="Abre uma aba que faz o papel do celular desta equipe">Celular de teste</button>' : '') +
          '</li>';
        }).join("") + '</ul>' : '') +
        '<p class="cel-nota">A escolha da carta, as roletas e o cronômetro ficam na TV. O professor pode responder pela equipe no notebook a qualquer momento: vale o que chegar primeiro. A sala é anônima e é apagada no fim da partida.</p>' +
        '<div class="cel-acoes">' +
          '<button class="cel-botao" data-cel-acao="fechar" data-cel-foco>Fechar e jogar</button>' +
        '</div>' +
      '</div></div>';
    }
    c.innerHTML = h;
    document.body.classList.toggle("cel-aberto", aberto);
    var alvo = null;
    if (focoAntes) alvo = Array.prototype.filter.call(c.querySelectorAll("[data-cel-acao]"), function (b) { return b.dataset.celAcao + "|" + (b.dataset.equipe || "") === focoAntes; })[0];
    if (!alvo && aberto && focoAntes === null && !c.dataset.focado) { alvo = c.querySelector("[data-cel-foco]"); c.dataset.focado = "1"; }
    if (alvo) alvo.focus({ preventScroll: true });
    if (!aberto) delete c.dataset.focado;
  }

  function fechar() {
    aberto = false;
    desenharUI();
    var b = document.querySelector("#painel-visual .pv-celular"); if (b) b.focus({ preventScroll: true });
  }

  /* botão da sala, junto dos botões Menu, Visual e Tela cheia (o app chama botaoPainel() ao desenhar o painel) */
  function botaoPainel() {
    if (!desejado) return "";
    var n = equipes().length, ligadas = 0;
    for (var i = 0; i < n; i++) if (situacao(i) === "conectada") ligadas++;
    var classe = !sala ? "esperando" : quedaTV() ? "sem-rede" : ligadas < n ? "parcial" : "ok";
    var rotulo = sala ? "Sala " + sala.codigo : iniciando ? "Criando a sala…" : "Celular";
    return '<button class="pv-botao pv-celular ' + classe + '" data-cel-acao="abrir" aria-haspopup="dialog" aria-expanded="' + aberto + '" title="Modo celular: código, QR code e equipes conectadas">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<span>' + esc(rotulo) + '</span>' + (sala ? '<b>' + ligadas + '/' + n + '</b>' : '') + '</button>';
  }
  function atualizarBotaoPainel() {
    var el = document.querySelector("#painel-visual .pv-celular"), html = botaoPainel();
    if (el) { if (!html) el.remove(); else if (el.outerHTML !== html) { var tinha = el === document.activeElement; el.outerHTML = html; if (tinha) { var n = document.querySelector("#painel-visual .pv-celular"); if (n) n.focus({ preventScroll: true }); } } }
    else if (html && window.DUELO_TV && window.DUELO_TV.painel) window.DUELO_TV.painel();
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("#painel-visual [data-cel-acao]");
    if (!b) return;
    aberto = !aberto; desenharUI();
  });

  function aoClicar(ev) {
    var b = ev.target.closest("[data-cel-acao]");
    if (!b) return;
    var a = b.dataset.celAcao;
    if (a === "fechar-fundo" && ev.target !== b) return;
    ev.stopPropagation();
    switch (a) {
      case "fechar": case "fechar-fundo": fechar(); break;
      case "liberar": liberar(b.dataset.equipe); break;
      case "teste": window.open(endereco("&equipe=" + b.dataset.equipe + "&teste=1"), "_blank"); break;
    }
  }

  window.addEventListener("online", function () { if (desejado && !sala && !iniciando) garantir(); });

  return {
    garantir: garantir, publicar: publicar, sair: sair, liberar: liberar, botaoPainel: botaoPainel,
    get ativo() { return desejado; },
    get codigo() { return sala ? sala.codigo : null; }
  };
})();
