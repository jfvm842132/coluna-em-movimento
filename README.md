# Coluna em Movimento

Guia de exercícios de mobilidade da coluna (cervical, torácica e lombar) para quem trabalha sentado.
É uma app web instalável (PWA): abre-se num link e instala-se no ecrã do iPhone ou do Android, sem lojas de aplicações.

## O que está na pasta

| Ficheiro | Para que serve |
|---|---|
| `index.html` | Página da app |
| `app.css` | Aspeto (tema claro e escuro) |
| `app.js` | Funcionamento: sessão guiada, registo, instalação, vídeos sem internet |
| `exercicios.js` | **Conteúdo**: os 8 exercícios e o programa de 12 semanas. Os textos mudam-se aqui. |
| `manifest.webmanifest` | O que torna a app instalável (nome, ícone, cores) |
| `sw.js` | Faz a app funcionar sem internet e serve os vídeos guardados |
| `icons/` | Ícones da app |
| `videos/` | **Aqui entram os vídeos** |

## Pôr os vídeos

Grave os 8 vídeos e guarde-os na pasta `videos/` com estes nomes exatos:

| Ficheiro | Exercício |
|---|---|
| `ex01.mp4` | Retração cervical |
| `ex02.mp4` | Flexão e extensão cervical controlada |
| `ex03.mp4` | Gato e camelo |
| `ex04.mp4` | Rotação torácica em quatro apoios |
| `ex05.mp4` | Livro aberto |
| `ex06.mp4` | Basculação pélvica sentado |
| `ex07.mp4` | Anca em 90/90 |
| `ex08.mp4` | Extensão lombar em pé |

Recomendações para os vídeos:
- Formato **MP4 (H.264)**, na **horizontal (16:9)**, 720p chega.
- **Até 20 MB por vídeo.** O GitHub aceita até 25 MB por ficheiro pelo browser, e os telemóveis guardam melhor ficheiros leves.
- Até haver vídeo, a app mostra "Vídeo em preparação" nesse exercício.

## Publicar no GitHub Pages

1. Crie uma conta em github.com (se ainda não tiver).
2. Crie um repositório novo chamado `coluna-em-movimento`, **público**.
3. Carregue para lá todo o conteúdo desta pasta (não a pasta em si, o que está dentro dela).
4. Em **Settings → Pages**, escolha *Deploy from a branch*, ramo `main`, pasta `/ (root)`, e guarde.
5. Ao fim de 1 a 2 minutos, a app fica em `https://<o-seu-utilizador>.github.io/coluna-em-movimento/`.

Atenção: um site no GitHub Pages é público. Quem tiver o link vê a app e os vídeos.

## Depois de mudar alguma coisa

Sempre que alterar `app.js`, `app.css`, `index.html` ou `exercicios.js`, mude também a linha `const VERSAO = "v1";` em `sw.js` (para `"v2"`, `"v3"`, …). Assim os telemóveis que já instalaram a app recebem a versão nova.
