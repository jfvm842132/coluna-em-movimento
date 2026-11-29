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

## Estudo: participação e recolha de dados

Qualquer pessoa pode usar os exercícios. Só quem introduz um **código de participante** (formato `PZ001`), dado na consulta, e aceita o consentimento na app partilha dados com o estudo.

O que é partilhado (sempre ligado ao código, nunca ao nome):
- `inicio`: região principal e dor de 0 a 10 no dia da adesão (marca o início das 12 semanas);
- `sessao`: data, fase e se a dor ficou melhor, igual ou pior depois da sessão;
- `final`: dor de 0 a 10 e PGIC (1 a 7), disponível a partir do dia 80;
- `retirada`: quando a pessoa deixa de partilhar.

Se não houver internet, os registos ficam em fila no telemóvel e são enviados mais tarde.

### Recolha de dados: ligar a app à tua folha Google (5 minutos, uma vez)

1. Em sheets.google.com, cria uma folha nova, por exemplo "Coluna em Movimento · dados do estudo".
2. Menu **Extensões → Apps Script**. Apaga o que lá estiver e cola o conteúdo de `recolha-dados/apps-script.gs`. Guarda.
3. **Implementar → Nova implementação → tipo "App da Web"**. Executar como: **Eu**. Quem tem acesso: **Qualquer pessoa**. Implementar e autorizar.
4. Copia o URL que termina em `/exec`.
5. Cola esse URL em `config.js`, no campo `endpoint`, e pede para publicar.

A partir daí, cada registo aparece como uma linha na folha "Registos".

Antes de usar dados de participantes reais: parecer favorável da Comissão de Ética da FMH e confirmação, com o encarregado de proteção de dados da ULisboa, do uso de ferramentas Google.

## Página de gestão

`…/coluna-em-movimento/#gestao` não aparece nos menus. Tem "Guardar vídeos sem internet" e "Apagar registo" (apaga também a adesão ao estudo neste telemóvel).

## Depois de mudar alguma coisa

Sempre que alterar `app.js`, `app.css`, `index.html` ou `exercicios.js`, mude também a linha `const VERSAO = "v1";` em `sw.js` (para `"v2"`, `"v3"`, …). Assim os telemóveis que já instalaram a app recebem a versão nova.
