# Duelo de Saberes 2.0

Jogo de perguntas por equipes para a sala de aula, do Prof. Mauro Vinícius (Tanque Novo-BA).
Feito em HTML, CSS e JavaScript, sem etapa de compilação, e publicado pelo GitHub Pages.
É um app instalável (PWA): instala no PC, no tablet e no celular e funciona sem internet depois da primeira abertura.

- App: https://maurootn.github.io/duelo-de-saberes/
- Protótipo visual da Fase 3: pasta `prototipo/`

## Onde fica cada coisa

| Caminho | O que é |
| --- | --- |
| `index.html` | O jogo (desde a Fase 9 mora na raiz) |
| `manifest.webmanifest` | Nome, ícones e cores do app instalado |
| `sw.js` | Service worker: guarda o jogo no aparelho e traz as atualizações |
| `css/`, `js/`, `fontes/`, `img/` | Estilos, código, fontes e ícones |
| `temas/<disciplina>/` | Tema visual e sons de cada disciplina (`tema.css` + `tema.js`) |
| `disciplinas.json` | Lista das disciplinas do menu e dos arquivos de questões de cada uma |
| `dados/questoes/` | Bancos de questões, um JSON por disciplina e série |
| `questoes/` | Questões de teste das Fases 5 e 7 |
| `testes.html` | Testes automáticos das regras e lista de conferência na tela |
| `avatares.html` | Galeria de avatares |
| `motor/` | Só redirecionamentos: o endereço antigo `/motor/` leva para a raiz |
| `celular/` | Página que as equipes abrem no celular no modo celular (Fase 12) |
| `js/celular-tv.js`, `js/celular-nuvem.js`, `css/celular-tv.css` | Modo celular: sala no Firebase, QR code e espelhamento do jogo |
| `js/vendor/` | Bibliotecas de terceiros (Firebase e QR code); licenças em `js/vendor/LICENCAS.md` |
| `firebase/database.rules.json` | Regras de segurança do Realtime Database (colar no console do Firebase) |

## Endereço antigo `/motor/` (Fase 9)

Até a Fase 8 o jogo morava em `/motor/` e a raiz redirecionava para lá. Na Fase 9 isso foi invertido:

1. O app passou a morar na raiz, junto com o manifesto e o service worker, para que a instalação e o modo offline valham para o endereço principal.
2. `motor/index.html`, `motor/avatares.html` e `motor/testes.html` agora só redirecionam para a raiz (`../`), mantendo os parâmetros e a âncora. Favoritos e atalhos antigos continuam funcionando.
3. Os dados salvos no aparelho (turmas, partida salva, relatório, preferências) não mudam, porque ficam ligados ao site, não à pasta.

## Funcionamento offline e atualizações

- Na primeira abertura com internet, o `sw.js` guarda no aparelho todos os arquivos da lista `ARQUIVOS`.
- Cada abertura usa o que está guardado (abre na hora, mesmo sem rede) e confere em paralelo se há versão nova.
  Se houver, guarda a nova e a tela inicial mostra **Há uma versão nova do jogo · Atualizar agora** (durante a partida o aviso espera).
- **Ao mudar arquivos do jogo não é preciso mexer no `sw.js`**: a atualização chega sozinha.
- Arquivo novo que não está na lista (por exemplo, o tema e as questões de uma disciplina nova) é guardado na primeira vez que o jogo abre com internet.
  Para que já venha guardado na instalação, acrescente-o em `ARQUIVOS` e mude `VERSAO` no `sw.js`.

## Lançar uma disciplina nova

Só arquivos novos, sem mexer no código do jogo:

1. Criar `temas/<id>/tema.js` e `temas/<id>/tema.css`.
2. Pôr as questões em `dados/questoes/<id>-<série>.json`.
3. Em `disciplinas.json`, marcar a disciplina com `"pronta": true`, `"tema": true` e listar os arquivos em `"questoes"`.
4. (Opcional) Acrescentar os arquivos novos em `ARQUIVOS` no `sw.js` e mudar `VERSAO`.

## Teclas

F tela cheia · V painel Visual · M som · L ler de novo · A–D ou 1–4 respondem · P passa · T Tesoura · espaço pausa · Ctrl+Z desfaz · setas andam pelas cartas.

## Modo celular (Fase 12)

Cada equipe responde pelo celular do capitão; a TV continua mandando no jogo.

- **Ligar:** Nova partida → **Modo celular** → Começar. A TV cria uma sala com código de 4 dígitos e mostra o QR code.
  O botão **Sala ●●●●**, junto do Menu, reabre a janela com o código, as equipes conectadas e o botão **Liberar**.
- **Entrar:** o capitão aponta a câmera para o QR code ou abre `https://maurootn.github.io/duelo-de-saberes/celular/` e digita o código. Escolhe a equipe e fica com a cor e o avatar dela.
- **O que fica no celular:** a pergunta com as mesmas letras da TV (toque + confirmar), Passar, Tesoura e Aceitar/Recusar o passe, só no celular da equipe certa.
  As outras equipes veem "Aguarde a sua vez". O celular nunca recebe a resposta certa.
- **O que fica na TV:** a escolha da carta, o cronômetro, as roletas e o julgamento. O professor pode pausar, desfazer e responder pela equipe no notebook a qualquer momento (vale o que chegar primeiro).
- **Conexão:** se um celular cair, a TV avisa e o professor responde por aquela equipe; o celular volta sozinho para a mesma equipe. Se a TV ficar sem internet, a partida continua pelo notebook.
- **Privacidade:** login anônimo, nenhum nome de aluno. A sala é apagada no fim da partida (90 s depois do pódio final, ou na hora ao encerrar ou sair). Salas esquecidas são apagadas quando o mesmo aparelho cria a próxima, e qualquer sala com mais de 12 h pode ser substituída.
- **Ensaiar sozinho:** com a Depuração ligada, a janela da sala tem **Celular de teste** em cada equipe livre (abre uma aba que faz o papel do celular).

### Firebase

- Projeto `duelo-de-saberes`, plano gratuito Spark, Realtime Database em us-central1, login **Anônimo** ativado.
- A configuração do app fica em `js/celular-nuvem.js`. A chave `apiKey` não é segredo: quem protege o banco são as regras.
- **Regras:** copie o conteúdo de `firebase/database.rules.json` em Realtime Database → Regras → Publicar.
  Elas só deixam a TV dona da sala escrever o estado do jogo e cada celular escrever só a própria equipe e os próprios toques.
