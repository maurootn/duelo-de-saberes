/* Duelo de Saberes · Modo celular (Fase 12) · ligação com o Firebase
   Módulo compartilhado pela TV (js/celular-tv.js) e pela página dos celulares (celular/celular.js).

   O Firebase Realtime Database guarda só a sala da partida, que é anônima:
     salas/<código de 4 dígitos>/
       tv        quem criou a sala (identificador anônimo do navegador da TV)
       criada    quando a sala foi criada (salas com mais de 12 h podem ser apagadas por qualquer TV)
       ativo     a TV está conectada agora?
       estado    o que os celulares precisam desenhar (nunca inclui a resposta certa)
       conexoes  <equipe>: { uid, online } · um celular por equipe
       comandos  respostas e botões enviados pelos celulares (a TV executa e apaga)
       retorno   <equipe>: a TV avisa se o comando foi aceito ou não
   Ninguém se identifica: o login é anônimo e nenhum nome de aluno é guardado.
   As regras de segurança ficam em firebase/database.rules.json.

   O SDK do Firebase (versão 13.4.0) fica dentro do próprio repositório, em js/vendor/firebase/,
   para não depender de outro site. */

import { initializeApp } from "./vendor/firebase/firebase-app.js";
import {
  initializeAuth, signInAnonymously, onAuthStateChanged,
  indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence
} from "./vendor/firebase/firebase-auth.js";
import {
  getDatabase, ref, child, get, set, update, remove, push, onValue, onChildAdded,
  onDisconnect, runTransaction, serverTimestamp, goOnline, goOffline
} from "./vendor/firebase/firebase-database.js";

export var CONFIG = {
  apiKey: "AIzaSyATJsOMvBsaiZ--yriYmECFt39W9APaZUU",
  authDomain: "duelo-de-saberes.firebaseapp.com",
  databaseURL: "https://duelo-de-saberes-default-rtdb.firebaseio.com",
  projectId: "duelo-de-saberes",
  storageBucket: "duelo-de-saberes.firebasestorage.app",
  messagingSenderId: "857771743874",
  appId: "1:857771743874:web:623ba015434381ac82f29b"
};

export var VALIDADE_SALA = 12 * 60 * 60 * 1000;   // 12 h

/* conecta e entra anonimamente.
   op.sessao = true: cada aba tem a sua identidade (celulares de teste abertos no mesmo PC) */
export function conectar(op) {
  op = op || {};
  var nome = op.sessao ? "duelo-teste" : "duelo";
  var app = initializeApp(CONFIG, nome);
  var auth = initializeAuth(app, {
    persistence: op.sessao ? [browserSessionPersistence] : [indexedDBLocalPersistence, browserLocalPersistence]
  });
  var db = getDatabase(app);
  return new Promise(function (ok, falha) {
    var feito = false;
    onAuthStateChanged(auth, function (user) {
      if (user && !feito) { feito = true; ok({ app: app, auth: auth, db: db, uid: user.uid }); }
    });
    signInAnonymously(auth).catch(function (e) { if (!feito) { feito = true; falha(e); } });
  });
}

export var fb = {
  ref: ref, child: child, get: get, set: set, update: update, remove: remove, push: push,
  onValue: onValue, onChildAdded: onChildAdded, onDisconnect: onDisconnect,
  runTransaction: runTransaction, serverTimestamp: serverTimestamp, goOnline: goOnline, goOffline: goOffline
};
