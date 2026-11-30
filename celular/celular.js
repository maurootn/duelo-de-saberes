/* Duelo de Saberes · Modo celular (Fase 12) · página das equipes
   O capitão de cada equipe entra pelo QR code (ou digita o código da sala), escolhe a equipe e fica com
   a cor e o avatar dela. Na vez da equipe o celular vibra e mostra a pergunta com as MESMAS letras da TV;
   a escolha é feita em dois toques (letra + confirmar). A TV julga e mostra a resposta certa; o celular
   nunca recebe a resposta certa.

   Endereço: celular/?sala=1234  (opcional: &equipe=0 entra direto na equipe; &teste=1 é o celular de
   teste aberto pela TV no modo de depuração, com identidade própria em cada aba). */

import { conectar, fb } from "../js/celular-nuvem.js";

var raiz = document.getElementById("cel");
var D = window.DADOS, AV = window.AVATAR, LOGO = window.LOGO;
var LETRAS = ["A", "B", "C", "D"];
var params = new URLSearchParams(location.search);
var TESTE = params.get("teste") === "1";
var ARMAZEM = TESTE ? sessionStorage : localStorage;
var CHAVE = "duelo-celular-v1";
var ESPERA_RESULTADO = 2200;    // o veredito aparece no celular depois da revelação na TV
var ESPERA_RETORNO = 7000;

/* ---------- estado local ---------- */
var N = null;                   // { db, uid }
var tela = "carregando";        // carregando | codigo | equipes | jogo | fim | erro
var codigo = "", minhaEq = null, sala = null, desligarSala = null;
var conectado = true, msg = "", erroCodigo = "";
var selecao = null;             // { tipo, pos } esperando a confirmação
var pendente = null;            // comando enviado esperando o retorno da TV
var marcaRelogio = "", recebidoEm = 0, ultimaChaveDesenho = "", ultimaVezAgir = "", resultadoVisto = "", timerResultado = null;
var audio = null, wake = null, tocou = false;   // tocou: o navegador só deixa vibrar e tocar som depois do primeiro toque

function ler() { try { return JSON.parse(ARMAZEM.getItem(CHAVE) || "{}") || {}; } catch (e) { return {}; } }
function gravar() { try { ARMAZEM.setItem(CHAVE, JSON.stringify({ sala: codigo, eq: minhaEq })); } catch (e) {} }
function esc(t) { return String(t === null || t === undefined ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function r(caminho) { return fb.ref(N.db, caminho); }
function rSala(sub) { return r("salas/" + codigo + (sub ? "/" + sub : "")); }

/* ---------- início ---------- */
function iniciar() {
  desenhar();
  conectar({ sessao: TESTE }).then(function (c) {
    N = c;
    fb.onValue(r(".info/connected"), function (s) {
      conectado = !!s.val();
      if (conectado && minhaEq !== null && sala) marcarOnline();
      desenhar(true);
    });
    var salvo = ler();
    var c0 = (params.get("sala") || "").replace(/\D/g, "").slice(0, 4);
    if (c0.length === 4) {
      var eq0 = params.has("equipe") ? Number(params.get("equipe")) : (salvo.sala === c0 ? salvo.eq : null);
      entrar(c0, eq0);
    } else if (salvo.sala) entrar(salvo.sala, salvo.eq);
    else { tela = "codigo"; desenhar(); }
  }).catch(function (e) {
    tela = "erro";
    msg = "Não deu para conectar (" + ((e && (e.code || e.message)) || "erro") + "). Confira a internet e toque em Tentar de novo.";
    desenhar();
  });
}

function entrar(c, eqDesejada) {
  if (desligarSala) { desligarSala(); desligarSala = null; }
  codigo = c; sala = null; erroCodigo = "";
  tela = "carregando"; desenhar();
  var primeira = true;
  desligarSala = fb.onValue(rSala(), function (s) {
    var v = s.val();
    if (!v || !v.tv) {
      if (primeira) { tela = "codigo"; erroCodigo = "Sala " + c + " não encontrada. Confira o código na TV."; codigo = ""; gravarSemSala(); }
      else { tela = "fim"; minhaEq = null; gravarSemSala(); }
      if (desligarSala) { desligarSala(); desligarSala = null; }
      sala = null;
      desenhar();
      return;
    }
    sala = v;
    if (primeira) {
      primeira = false;
      gravar();
      if (eqDesejada !== null && eqDesejada !== undefined && !isNaN(eqDesejada)) { escolher(Number(eqDesejada), true); }
      else tela = "equipes";
    }
    /* o professor liberou a equipe (ou outro celular entrou no lugar) */
    if (minhaEq !== null && tela === "jogo") {
      var con = conexao(minhaEq);
      if (!con || con.uid !== N.uid) {
        msg = "O professor liberou a equipe neste celular. Escolham a equipe de novo.";
        fb.onDisconnect(rSala("conexoes/" + minhaEq + "/online")).cancel().catch(function () {});
        minhaEq = null; gravar(); tela = "equipes";
      }
    }
    /* o relógio local recomeça a contar só quando a TV manda um tempo novo (ou pausa/despausa) */
    var e2 = v.estado, marca = e2 && e2.pergunta ? [e2.chave, e2.pergunta.restante, e2.pausado, e2.olheTV].join("|") : "";
    if (marca !== marcaRelogio) { marcaRelogio = marca; recebidoEm = performance.now(); }
    verRetorno();
    desenhar();
  }, function () {
    tela = "codigo"; erroCodigo = "Não deu para abrir a sala " + c + "."; codigo = ""; desenhar();
  });
}
function gravarSemSala() { try { ARMAZEM.removeItem(CHAVE); } catch (e) {} }

function conexao(eq) { var c = sala && sala.conexoes, v = c ? (c[eq] || c[String(eq)] || null) : null; return v && v.uid ? v : null; }

/* um celular por equipe: entra se a equipe estiver livre ou já for deste celular */
function escolher(eq, automatico) {
  var anterior = minhaEq;
  var feito = function () {
    fb.runTransaction(rSala("conexoes/" + eq), function (cur) {
      if (!cur || cur.uid === N.uid) return { uid: N.uid, online: true };
      return;   // ocupada por outro celular
    }).then(function (res) {
      if (res.committed) {
        minhaEq = eq; gravar(); msg = ""; tela = "jogo";
        fb.onDisconnect(rSala("conexoes/" + eq + "/online")).set(false).catch(function () {});
        pedirTelaAcesa();
      } else {
        msg = "Essa equipe já tem um celular. Se ele saiu, peça ao professor para liberar a equipe.";
        tela = "equipes";
      }
      desenhar();
    }, function () {
      msg = automatico ? "" : "Não deu para entrar nessa equipe. Tente de novo.";
      tela = "equipes"; desenhar();
    });
  };
  if (anterior !== null && anterior !== eq) {
    fb.onDisconnect(rSala("conexoes/" + anterior + "/online")).cancel().catch(function () {});
    fb.remove(rSala("conexoes/" + anterior)).then(feito, feito);
  } else feito();
}
/* conectou (ou reconectou): marca a equipe como conectada, só se ela ainda for deste celular */
function marcarOnline() {
  if (minhaEq === null) return;
  var eq = minhaEq;
  fb.runTransaction(rSala("conexoes/" + eq), function (cur) {
    if (!cur || cur.uid !== N.uid) return;
    return { uid: N.uid, online: true };
  }).then(function (res) {
    if (res.committed && minhaEq === eq) fb.onDisconnect(rSala("conexoes/" + eq + "/online")).set(false).catch(function () {});
  }, function () {});
}
function trocarEquipe() {
  if (minhaEq !== null) {
    fb.onDisconnect(rSala("conexoes/" + minhaEq + "/online")).cancel().catch(function () {});
    fb.remove(rSala("conexoes/" + minhaEq)).catch(function () {});
  }
  minhaEq = null; selecao = null; gravar(); tela = "equipes"; desenhar();
}
function sairDaSala() {
  if (minhaEq !== null && sala) {
    fb.onDisconnect(rSala("conexoes/" + minhaEq + "/online")).cancel().catch(function () {});
    fb.remove(rSala("conexoes/" + minhaEq)).catch(function () {});
  }
  if (desligarSala) { desligarSala(); desligarSala = null; }
  minhaEq = null; sala = null; codigo = ""; selecao = null; gravarSemSala();
  tela = "codigo"; desenhar();
}

/* ---------- comandos para a TV ---------- */
function enviar(tipo, pos) {
  var est = sala && sala.estado;
  if (!est || pendente) return;
  var cmd = { uid: N.uid, eq: String(minhaEq), tipo: tipo, chave: est.chave || "", t: fb.serverTimestamp() };
  if (pos !== undefined && pos !== null) cmd.pos = pos;
  var novo = fb.push(rSala("comandos"));
  pendente = { id: novo.key, tipo: tipo, pos: pos, quando: Date.now() };
  selecao = null;
  fb.set(novo, cmd).catch(function () { pendente = null; msg = "Não deu para enviar. Confiram a internet e toquem de novo."; desenhar(); });
  setTimeout(function () {
    if (pendente && pendente.id === novo.key) { pendente = null; msg = "A TV não respondeu. Toquem de novo ou avisem o professor."; desenhar(); }
  }, ESPERA_RETORNO);
  desenhar();
}
function verRetorno() {
  if (!pendente || minhaEq === null || !sala || !sala.retorno) return;
  var ret = sala.retorno[minhaEq] || sala.retorno[String(minhaEq)];
  if (!ret || ret.id !== pendente.id) return;
  if (!ret.ok) msg = ret.r || "A TV recusou o toque.";
  else msg = "";
  pendente = null;
}

/* ---------- sinais: vibração, som e tela acesa ---------- */
function prepararAudio() {
  if (audio) return;
  try { var C = window.AudioContext || window.webkitAudioContext; if (C) audio = new C(); } catch (e) { audio = null; }
}
function bipe() {
  if (!audio) return;
  try {
    if (audio.state === "suspended") audio.resume();
    [0, .18].forEach(function (d) {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
      o.type = "triangle"; o.frequency.setValueAtTime(880, t); o.frequency.linearRampToValueAtTime(1320, t + .12);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .18);
    });
  } catch (e) {}
}
function chamarAtencao() {
  if (navigator.vibrate) { try { navigator.vibrate([250, 120, 250]); } catch (e) {} }
  bipe();
  document.body.classList.remove("piscar");
  void document.body.offsetWidth;
  document.body.classList.add("piscar");
}
function pedirTelaAcesa() {
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible" || wake) return;
  navigator.wakeLock.request("screen").then(function (w) {
    wake = w;
    w.addEventListener("release", function () { wake = null; });
  }).catch(function () {});
}
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") { if (minhaEq !== null) pedirTelaAcesa(); if (N) fb.goOnline(N.db); }
});

/* ---------- desenho ---------- */
function corDe(eq) { return eq && eq.cor ? eq.cor : "#F5C451"; }
function ficha(eq) {
  var f = (D.formas.filter(function (x) { return x.id === eq.forma; })[0]) || D.formas[0];
  return '<svg class="ficha av-selo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + f.d + '" fill="' + corDe(eq) + '" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/></svg>';
}
function avatar(eq, i, estado, tam) {
  return '<span class="av-casa ' + (tam || "av-m") + '">' + AV.svg(eq.avatar, { cor: corDe(eq), estado: estado || "parado", indice: i }) + ficha(eq) + '</span>';
}
function pontos(n) { return (n < 0 ? "−" : "") + Math.abs(n); }
function sinal(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n); }

function restanteAgora(p, est) {
  if (!p) return 0;
  if (est.pausado || est.olheTV) return p.restante;
  return Math.max(0, p.restante - (performance.now() - recebidoEm) / 1000);
}

/* força: redesenha mesmo sem mudança (conexão caiu ou voltou) */
function desenhar(forca) {
  var html = "";
  switch (tela) {
    case "carregando": html = '<p class="cel-carregando">Conectando…</p>'; break;
    case "erro": html = telaErro(); break;
    case "codigo": html = telaCodigo(); break;
    case "equipes": html = telaEquipes(); break;
    case "fim": html = telaFim(); break;
    case "jogo": html = telaJogo(); break;
  }
  if (!conectado && tela !== "codigo" && tela !== "erro") html += '<div class="cel-faixa" role="alert">Sem conexão. Reconectando sozinho… a partida continua na TV.</div>';
  if (html === ultimaChaveDesenho && !forca) return;
  var focoAntes = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement.dataset.acao + "|" + (document.activeElement.dataset.pos || "") : null;
  ultimaChaveDesenho = html;
  raiz.innerHTML = html;
  if (focoAntes) {
    var alvo = Array.prototype.filter.call(raiz.querySelectorAll("[data-acao]"), function (b) { return b.dataset.acao + "|" + (b.dataset.pos || "") === focoAntes; })[0];
    if (alvo) alvo.focus({ preventScroll: true });
  }
  var inp = raiz.querySelector("input[data-codigo]"); if (inp && tela === "codigo" && !focoAntes) inp.focus();
  atualizarRelogio();
}

function telaErro() {
  return '<section class="cel-caixa">' + (LOGO ? LOGO.completo("cel-logo") : "") +
    '<p class="cel-msg">' + esc(msg) + '</p>' +
    '<button class="botao botao-principal botao-enorme" data-acao="recarregar">Tentar de novo</button></section>';
}

function telaCodigo() {
  return '<section class="cel-caixa">' + (LOGO ? LOGO.completo("cel-logo") : "") +
    '<h1 class="cel-titulo">Celular da equipe</h1>' +
    '<form class="cel-form" data-form="codigo" autocomplete="off">' +
      '<label for="cel-codigo" class="cel-rotulo">Código da sala (está na TV)</label>' +
      '<input id="cel-codigo" class="cel-input" data-codigo inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="0000" value="" aria-describedby="cel-erro">' +
      '<button class="botao botao-principal botao-enorme" type="submit">Entrar</button>' +
      '<p id="cel-erro" class="cel-erro" role="alert">' + esc(erroCodigo) + '</p>' +
    '</form>' +
    '<p class="cel-nota">Um celular por equipe. Ninguém precisa se identificar.</p></section>';
}

function telaEquipes() {
  var est = sala && sala.estado;
  if (!est || !est.equipes) return '<section class="cel-caixa"><p class="cel-msg">Sala ' + esc(codigo) + ': esperando a TV começar a partida…</p>' + botaoSair() + '</section>';
  return '<section class="cel-caixa cel-larga">' +
    '<p class="cel-sala">Sala ' + esc(codigo) + '</p>' +
    '<h1 class="cel-titulo">Qual é a sua equipe?</h1>' +
    (msg ? '<p class="cel-aviso" role="alert">' + esc(msg) + '</p>' : '') +
    '<div class="cel-lista-equipes">' + est.equipes.map(function (q, i) {
      var c = conexao(i), minha = c && c.uid === N.uid, ocupada = c && !minha;
      return '<button class="cel-equipe' + (ocupada ? " ocupada" : "") + '" data-acao="equipe" data-pos="' + i + '" style="--cor-equipe:' + corDe(q) + '"' + (ocupada ? ' disabled' : '') + '>' +
        avatar(q, i, "parado", "av-m") + '<span><b>' + esc(q.nome) + '</b><small>' + (ocupada ? (c.online ? "já tem celular" : "celular desconectado · peça ao professor para liberar") : minha ? "este celular" : "livre") + '</small></span></button>';
    }).join("") + '</div>' + botaoSair() + '</section>';
}
function botaoSair() { return '<button class="botao botao-contorno botao-pequeno cel-sair" data-acao="sair">Entrar em outra sala</button>'; }

function telaFim() {
  return '<section class="cel-caixa">' + (LOGO ? LOGO.completo("cel-logo") : "") +
    '<h1 class="cel-titulo">A partida terminou</h1><p class="cel-msg">A sala foi apagada. Obrigado por jogar!</p>' +
    '<button class="botao botao-principal" data-acao="sair">Entrar em outra sala</button></section>';
}

function cabecalho(est) {
  var q = est.equipes[minhaEq];
  return '<header class="cel-topo" style="--cor-equipe:' + corDe(q) + '">' +
    avatar(q, minhaEq, est.responde === minhaEq && (est.acoes || []).length ? "navez" : (est.semTurno && est.semTurno[minhaEq]) ? "congelado" : "parado", "av-p") +
    '<span class="cel-topo-nome"><b>' + esc(q.nome) + '</b><small>Sala ' + esc(codigo) + ' · rodada ' + est.rodada + ' de ' + est.rodadas + '</small></span>' +
    '<span class="cel-topo-pontos">' + pontos(est.pontos[minhaEq]) + '</span>' +
  '</header>';
}

function telaJogo() {
  var est = sala && sala.estado;
  if (!sala || !est || !est.equipes || !est.equipes[minhaEq]) return '<section class="cel-caixa"><p class="cel-msg">Esperando a TV…</p></section>';
  var acoes = est.acoes || [], q = est.equipes[minhaEq];
  var minhaVez = est.responde === minhaEq && acoes.length > 0;
  var chaveAgir = minhaVez ? (est.chave + "|" + est.fase) : "";
  if (chaveAgir && chaveAgir !== ultimaVezAgir) { chamarAtencao(); selecao = null; }
  ultimaVezAgir = chaveAgir;
  if (!minhaVez) selecao = null;

  var corpo;
  if (sala.ativo === false) corpo = espera("A TV está sem conexão", "Aguardem: o professor continua pelo notebook e o celular volta sozinho.");
  else if (est.pausado && est.responde === minhaEq) corpo = espera("Jogo pausado", "Esperem o professor continuar.");
  else if (est.olheTV) corpo = olheTV();
  else if (minhaVez && est.fase === "pergunta") corpo = telaPergunta(est);
  else if (minhaVez && est.fase === "passe") corpo = telaPasse(est);
  else corpo = telaEspera(est, q);

  return cabecalho(est) +
    (tocou ? '' : '<button class="cel-ativar" data-acao="ativar">Toque aqui para ligar o aviso de vibração e som</button>') +
    '<section class="cel-corpo">' + corpo + '</section>' +
    (msg ? '<p class="cel-aviso cel-aviso-baixo" role="alert">' + esc(msg) + '<button class="cel-x" data-acao="fechar-msg" aria-label="Fechar aviso">×</button></p>' : '') +
    '<footer class="cel-rodape"><button class="cel-link" data-acao="trocar">Trocar de equipe</button></footer>';
}

function espera(titulo, texto) {
  return '<div class="cel-espera"><h2>' + esc(titulo) + '</h2>' + (texto ? '<p>' + esc(texto) + '</p>' : '') + '</div>';
}
function olheTV() {
  return '<div class="cel-espera cel-olhe"><svg viewBox="0 0 64 48" aria-hidden="true"><rect x="3" y="3" width="58" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 46h20" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg><h2>Olhem para a TV!</h2></div>';
}

var NOME_ESPECIAL = { congelou: "Congelou!", tudo: "Tudo ou Nada", dobro: "Em Dobro", tesoura: "Tesoura" };
function telaPergunta(est) {
  var p = est.pergunta, acoes = est.acoes || [];
  if (!p) return olheTV();
  var selos = [];
  if (p.etapa === "passe") selos.push("Passe");
  if (p.etapa === "morte") selos.push("Morte súbita");
  if (p.especial) selos.push(NOME_ESPECIAL[p.especial] || p.especial);
  if (p.cegas && p.etapa === "principal") selos.push("Às cegas");
  if (p.relogio && p.etapa === "principal") selos.push("Contra o relógio");
  var bloqueado = !!pendente;
  var h = '<div class="cel-pergunta">' +
    '<div class="cel-linha-topo">' +
      '<span class="cel-valor">' + (p.valor === null || p.valor === undefined ? "morte súbita" : "vale <b>" + p.valor + "</b>") + '</span>' +
      selos.map(function (s) { return '<span class="cel-selo">' + esc(s) + '</span>'; }).join("") +
      '<span class="cel-relogio" data-relogio aria-label="Tempo restante"></span>' +
    '</div>' +
    '<p class="cel-enunciado">' + esc(p.enunciado).replace(/ ([=−+×÷≤≥<>≠≈]) /g, "\u00a0$1\u00a0").replace(/R\$ /g, "R$\u00a0") + '</p>' +
    (p.somem ? '<p class="cel-somem">As alternativas somem em <b data-somem></b> s</p>' : '') +
    (p.aberta ? '<p class="cel-somem">Alternativas ocultas: escolham a letra. O conteúdo aparece na TV.</p>' : '') +
    '<div class="cel-alternativas' + (p.aberta ? ' ocultas' : '') + '">' + (p.letras || []).map(function (l, pos) {
      var sel = selecao && selecao.tipo === "responder" && selecao.pos === pos;
      var env = pendente && pendente.tipo === "responder" && pendente.pos === pos;
      return '<button class="cel-alt' + (l.x ? " cortada" : "") + (sel ? " selecionada" : "") + (env ? " enviada" : "") + '" data-acao="letra" data-pos="' + pos + '"' + (l.x || bloqueado ? " disabled" : "") + ' aria-pressed="' + !!sel + '">' +
        '<span class="cel-letra">' + LETRAS[pos] + '</span>' + (p.aberta ? '' : '<span class="cel-alt-texto">' + esc(l.t) + '</span>') + (l.x ? '<span class="cel-corte" aria-label="cortada pela Tesoura">✕</span>' : '') + '</button>';
    }).join("") + '</div>';
  h += barraConfirmar(est);
  if (!selecao) {
    h += '<div class="cel-botoes">';
    if (p.etapa === "principal") h += '<button class="botao botao-contorno" data-acao="pedir" data-tipo="passar"' + (acoes.indexOf("passar") < 0 || bloqueado ? " disabled" : "") + '>' + (p.passarBloqueado ? "Passar bloqueado" : "Passar") + '</button>';
    if (acoes.indexOf("tesoura") >= 0) h += '<button class="botao botao-tesoura" data-acao="pedir" data-tipo="tesoura"' + (bloqueado ? " disabled" : "") + '>Usar a Tesoura</button>';
    h += '</div>';
  }
  if (pendente) h += '<p class="cel-enviando">Enviando para a TV…</p>';
  return h + '</div>';
}

function telaPasse(est) {
  var p = est.passe || {};
  return '<div class="cel-passe">' +
    '<h2 class="cel-grande">Vocês receberam o passe!</h2>' +
    '<p class="cel-msg">Vale <b>' + (p.valor || "") + '</b>. A pergunta volta sem alternativas, só com as letras, e com 10 s. Acertou: ganha. Errou: roleta de punição. Recusou: ninguém pontua.</p>' +
    (selecao ? barraConfirmar(est) :
      '<div class="cel-botoes cel-botoes-grandes">' +
        '<button class="botao botao-principal botao-enorme" data-acao="pedir" data-tipo="aceitar"' + (pendente ? " disabled" : "") + '>Aceitar</button>' +
        '<button class="botao botao-contorno botao-enorme" data-acao="pedir" data-tipo="recusar"' + (pendente ? " disabled" : "") + '>Recusar</button>' +
      '</div>') +
    (pendente ? '<p class="cel-enviando">Enviando para a TV…</p>' : '') +
  '</div>';
}

var TEXTO_CONFIRMA = {
  passar: "Passar a vez?", tesoura: "Usar a Tesoura agora?", aceitar: "Aceitar o passe?", recusar: "Recusar o passe?"
};
function barraConfirmar(est) {
  if (!selecao) return "";
  var t = selecao.tipo === "responder" ? "Confirmar a letra " + LETRAS[selecao.pos] + "?" : TEXTO_CONFIRMA[selecao.tipo];
  return '<div class="cel-confirmar" role="group" aria-label="Confirmar">' +
    '<p>' + esc(t) + '</p>' +
    '<button class="botao botao-principal botao-enorme" data-acao="confirmar" data-foco>Confirmar</button>' +
    '<button class="botao botao-contorno" data-acao="cancelar">Trocar</button>' +
  '</div>';
}

function telaEspera(est, q) {
  var vez = est.equipes[est.vez], h;
  var r = est.resultado;
  /* resultado da própria equipe: aparece depois da revelação na TV, sem dizer qual era a resposta certa */
  if (r && r.equipe === minhaEq && !r.passe) {
    var chaveR = est.chave + "|" + r.titulo + "|" + est.fase;
    if (resultadoVisto !== chaveR) {
      if (!timerResultado) timerResultado = setTimeout(function () { timerResultado = null; resultadoVisto = chaveR; desenhar(); }, ESPERA_RESULTADO);
      return olheTV();
    }
    return '<div class="cel-veredito ' + esc(r.tipo) + '">' + avatar(q, minhaEq, r.tipo === "acerto" ? "comemorando" : "lamentando", "av-g") +
      '<h2>' + esc(r.titulo) + '</h2>' + (r.delta ? '<p class="cel-delta">' + sinal(r.delta) + '</p>' : '') +
      (r.texto ? '<p>' + esc(r.texto) + '</p>' : '') + '<p class="cel-nota">A resposta aparece na TV.</p></div>';
  }
  if (r && r.equipe === minhaEq && r.passe) {
    return '<div class="cel-veredito ' + esc(r.tipo) + '"><h2>' + esc(r.titulo) + '</h2>' + (r.delta ? '<p class="cel-delta">' + sinal(r.delta) + '</p>' : '') + '<p>A questão vai para o passe.</p></div>';
  }
  if (est.fase === "fim" || est.fase === "fim-rodada") return telaRanking(est);
  if (est.fase === "morte-intro" || est.fase === "morte-leva") {
    var dentro = (est.morte || []).indexOf(minhaEq) >= 0;
    return espera("Morte súbita", dentro ? "Vocês estão no desempate! Cada equipe responde uma pergunta de 500 na sua vez." : "Desempate entre as primeiras colocadas. Acompanhem na TV.");
  }
  if (est.fase === "tabuleiro" && est.vez === minhaEq) {
    return '<div class="cel-espera cel-sua-vez"><h2>É a vez de vocês!</h2><p>Escolham uma carta na TV. A pergunta aparece aqui.</p></div>';
  }
  if (est.fase === "passe" && est.passe && est.passe.sorteando) return olheTV();
  h = '<div class="cel-espera"><h2>Aguarde a sua vez</h2>' +
    (vez ? '<p class="cel-vez" style="--cor-equipe:' + corDe(vez) + '">' + avatar(vez, est.vez, "navez", "av-p") + '<span>Vez de <b>' + esc(vez.nome) + '</b></span></p>' : '') +
    (est.semTurno && est.semTurno[minhaEq] ? '<p class="cel-nota">Vocês estão sem turno: pulam a próxima vez.</p>' : '') +
    (est.tesoura && est.tesoura[minhaEq] ? '<p class="cel-nota">Vocês têm uma Tesoura guardada para usar numa pergunta.</p>' : '') +
  '</div>';
  return h;
}

function telaRanking(est) {
  var lista = est.ranking || [];
  var fim = est.fase === "fim";
  return '<div class="cel-ranking"><h2 class="cel-grande">' + (fim ? (est.vencedor === minhaEq ? "Vocês venceram!" : "Fim da partida") : "Fim da rodada " + est.rodada) + '</h2>' +
    '<ol>' + lista.map(function (x) {
      var q = est.equipes[x.equipe];
      return '<li class="' + (x.equipe === minhaEq ? "minha" : "") + '" style="--cor-equipe:' + corDe(q) + '"><span class="cel-pos">' + x.posicao + 'º</span>' + avatar(q, x.equipe, fim && x.posicao === 1 ? "trofeu" : "parado", "av-p") + '<b>' + esc(q.nome) + '</b><span>' + pontos(x.pontos) + '</span></li>';
    }).join("") + '</ol>' + (fim ? '' : '<p class="cel-nota">A próxima rodada começa na TV.</p>') + '</div>';
}

/* o relógio anda sozinho entre uma atualização da TV e outra */
function atualizarRelogio() {
  var el = raiz.querySelector("[data-relogio]"), est = sala && sala.estado;
  if (!el || !est || !est.pergunta) return;
  var s = Math.ceil(restanteAgora(est.pergunta, est));
  el.textContent = s;
  el.classList.toggle("alerta", s <= 5);
  var sm = raiz.querySelector("[data-somem]");
  if (sm && est.pergunta.somem) sm.textContent = Math.max(0, Math.ceil(est.pergunta.somem - (est.pausado ? 0 : (performance.now() - recebidoEm) / 1000)));
}
setInterval(atualizarRelogio, 250);

/* ---------- toques ---------- */
raiz.addEventListener("click", function (ev) {
  prepararAudio();
  if (!tocou) { tocou = true; pedirTelaAcesa(); if (tela === "jogo") desenhar(); }
  var b = ev.target.closest("[data-acao]");
  if (!b || b.disabled) return;
  var a = b.dataset.acao;
  switch (a) {
    case "recarregar": location.reload(); break;
    case "ativar": bipe(); break;
    case "equipe": msg = ""; escolher(Number(b.dataset.pos)); break;
    case "letra": selecao = { tipo: "responder", pos: Number(b.dataset.pos) }; msg = ""; desenhar(); focoConfirmar(); break;
    case "pedir": selecao = { tipo: b.dataset.tipo }; msg = ""; desenhar(); focoConfirmar(); break;
    case "cancelar": selecao = null; desenhar(); break;
    case "confirmar":
      if (selecao) enviar(selecao.tipo, selecao.tipo === "responder" ? selecao.pos : null);
      break;
    case "fechar-msg": msg = ""; desenhar(); break;
    case "trocar": if (window.confirm("Trocar de equipe neste celular?")) trocarEquipe(); break;
    case "sair": sairDaSala(); break;
  }
});
function focoConfirmar() { var c = raiz.querySelector('[data-acao="confirmar"]'); if (c) c.focus({ preventScroll: false }); }

raiz.addEventListener("submit", function (ev) {
  ev.preventDefault();
  prepararAudio();
  var inp = raiz.querySelector("input[data-codigo]");
  var c = (inp ? inp.value : "").replace(/\D/g, "");
  if (c.length !== 4) { erroCodigo = "O código tem 4 números."; desenhar(true); return; }
  entrar(c, null);
});
raiz.addEventListener("input", function (ev) {
  if (ev.target.matches("input[data-codigo]")) {
    var v = ev.target.value.replace(/\D/g, "").slice(0, 4);
    if (v !== ev.target.value) ev.target.value = v;
  }
});

iniciar();
