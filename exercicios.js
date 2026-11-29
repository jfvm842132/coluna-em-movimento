// Conteúdo da app: exercícios e programa de 12 semanas.
// Para trocar um vídeo, basta substituir o ficheiro em videos/ com o mesmo nome.

const EXERCICIOS = [
  {
    id: "retracao-cervical",
    nome: "Retração cervical",
    regiao: "Cervical",
    video: "videos/ex01.mp4",
    dose: "10 repetições, 2 a 3 segundos em cada",
    paraQue: "Contraria a posição de cabeça projetada para a frente que se instala depois de horas ao ecrã, e devolve movimento à parte de cima do pescoço.",
    passos: [
      "Sente-se direito, com os pés no chão e o olhar em frente.",
      "Leve o queixo para trás, na horizontal, como se fizesse um “duplo queixo”.",
      "Mantenha 2 a 3 segundos sem inclinar a cabeça para baixo.",
      "Volte devagar à posição inicial."
    ],
    erros: ["Inclinar a cabeça para baixo em vez de a levar para trás.", "Encolher os ombros.", "Forçar até sentir dor."],
    sentir: "Um alongamento suave na base do crânio e um ligeiro esforço à frente do pescoço."
  },
  {
    id: "flexao-extensao-cervical",
    nome: "Flexão e extensão cervical controlada",
    regiao: "Cervical",
    video: "videos/ex02.mp4",
    dose: "8 repetições lentas",
    paraQue: "Treina o pescoço a mover-se em toda a amplitude com controlo, em vez de ficar parado na mesma posição durante o dia de trabalho.",
    passos: [
      "Sentado, comece com um pequeno aceno de queixo, como quem diz “sim” devagar.",
      "Continue a levar o queixo em direção ao peito.",
      "Regresse ao centro e olhe para cima só até onde for confortável.",
      "Faça o movimento devagar, sem balanço."
    ],
    erros: ["Atirar a cabeça para trás.", "Fazer o movimento depressa.", "Prender a respiração."],
    sentir: "Movimento suave ao longo do pescoço. Se sentir tonturas, pare e fale com o profissional que o acompanha."
  },
  {
    id: "gato-camelo",
    nome: "Gato e camelo",
    regiao: "Coluna inteira",
    video: "videos/ex03.mp4",
    dose: "10 repetições",
    paraQue: "Mexe a coluna toda, da cervical à lombar, nos dois sentidos. É um bom começo de sessão para quem passou o dia sentado.",
    passos: [
      "Coloque-se em quatro apoios: mãos por baixo dos ombros, joelhos por baixo das ancas.",
      "Arredonde as costas para cima e leve o olhar em direção ao umbigo.",
      "Depois deixe as costas descer suavemente e olhe em frente.",
      "Alterne devagar, ao ritmo da respiração."
    ],
    erros: ["Dobrar os cotovelos.", "Forçar o fim do movimento.", "Fazer depressa, aos solavancos."],
    sentir: "As costas a soltarem-se aos poucos ao longo das repetições."
  },
  {
    id: "rotacao-toracica",
    nome: "Rotação torácica em quatro apoios",
    regiao: "Torácica",
    video: "videos/ex04.mp4",
    dose: "8 repetições para cada lado",
    paraQue: "Recupera a rotação do meio das costas, que é das zonas que mais rigidez acumula em quem trabalha sentado.",
    passos: [
      "Em quatro apoios, coloque uma mão atrás da cabeça.",
      "Rode o tronco, abrindo o cotovelo em direção ao teto, e acompanhe com o olhar.",
      "Volte devagar, levando o cotovelo em direção ao braço de apoio.",
      "Faça todas as repetições de um lado e depois troque."
    ],
    erros: ["Deixar a bacia rodar ou sentar-se para trás.", "Prender a respiração.", "Puxar a cabeça com a mão."],
    sentir: "Movimento entre as omoplatas e uma abertura suave do peito."
  },
  {
    id: "livro-aberto",
    nome: "Livro aberto",
    regiao: "Torácica",
    video: "videos/ex05.mp4",
    dose: "8 repetições para cada lado",
    paraQue: "Trabalha a rotação do tronco numa posição apoiada, com mais amplitude e sem carga na lombar.",
    passos: [
      "Deite-se de lado, com os joelhos dobrados a 90 graus e os braços esticados à frente, juntos.",
      "Abra o braço de cima em arco para o outro lado, como se abrisse um livro.",
      "Acompanhe a mão com o olhar e deixe o tronco rodar.",
      "Volte devagar e junte as mãos outra vez."
    ],
    erros: ["Deixar os joelhos separarem-se.", "Forçar o ombro para chegar ao chão.", "Fazer o movimento com balanço."],
    sentir: "Abertura do peito e rotação no meio das costas."
  },
  {
    id: "basculacao-pelvica",
    nome: "Basculação pélvica sentado",
    regiao: "Lombar",
    video: "videos/ex06.mp4",
    dose: "10 repetições",
    paraQue: "Devolve movimento à zona lombar sem sair da cadeira. Pode fazê-lo no trabalho, entre tarefas.",
    passos: [
      "Sente-se na parte da frente da cadeira, com os pés apoiados.",
      "Role a bacia para trás, arredondando a zona lombar.",
      "Depois role-a para a frente, arqueando ligeiramente.",
      "Alterne devagar, mantendo os ombros quietos."
    ],
    erros: ["Mexer os ombros em vez da bacia.", "Fazer movimentos grandes e bruscos."],
    sentir: "Movimento na parte de baixo das costas e alívio da sensação de “preso”."
  },
  {
    id: "anca-90-90",
    nome: "Anca em 90/90",
    regiao: "Lombar e anca",
    video: "videos/ex07.mp4",
    dose: "8 repetições para cada lado",
    paraQue: "Ancas rígidas obrigam a lombar a compensar. Soltar a rotação das ancas ajuda a coluna a mover-se melhor.",
    passos: [
      "Sente-se no chão com os joelhos dobrados e os pés afastados, mãos apoiadas atrás.",
      "Deixe os dois joelhos cair para um lado, como um limpa-para-brisas.",
      "Volte ao centro e deixe-os cair para o outro lado.",
      "Mantenha o tronco direito e o movimento lento."
    ],
    erros: ["Forçar os joelhos até ao chão.", "Arredondar muito as costas."],
    sentir: "Alongamento suave nas ancas e na zona das nádegas."
  },
  {
    id: "extensao-lombar",
    nome: "Extensão lombar em pé",
    regiao: "Lombar",
    video: "videos/ex08.mp4",
    dose: "8 repetições",
    paraQue: "Faz o movimento contrário a estar sentado. É ideal para as pausas, uma vez por hora.",
    passos: [
      "Em pé, com os pés à largura das ancas, coloque as mãos na zona lombar.",
      "Incline o tronco para trás suavemente, olhando ligeiramente para cima.",
      "Volte à posição direita.",
      "Respire de forma tranquila durante o movimento."
    ],
    erros: ["Dobrar os joelhos para compensar.", "Ir longe demais logo nas primeiras repetições."],
    sentir: "Movimento na lombar e alívio depois de tempo sentado."
  }
];

// Programa de 12 semanas, 4 sessões por semana, 15 a 20 minutos.
const FASES = [
  {
    numero: 1,
    nome: "Movimento suave",
    semanas: [1, 4],
    descricao: "Recuperar movimento sem dor, em amplitudes confortáveis.",
    series: 2,
    exercicios: ["gato-camelo", "retracao-cervical", "rotacao-toracica", "basculacao-pelvica", "extensao-lombar"]
  },
  {
    numero: 2,
    nome: "Mais amplitude e controlo",
    semanas: [5, 8],
    descricao: "Mover em maior amplitude, com mais controlo do movimento.",
    series: 2,
    exercicios: ["gato-camelo", "retracao-cervical", "flexao-extensao-cervical", "livro-aberto", "anca-90-90", "basculacao-pelvica"]
  },
  {
    numero: 3,
    nome: "Mobilidade para o dia a dia",
    semanas: [9, 12],
    descricao: "Integrar tudo, para aguentar melhor as horas sentado.",
    series: 2,
    exercicios: ["gato-camelo", "flexao-extensao-cervical", "rotacao-toracica", "livro-aberto", "anca-90-90", "basculacao-pelvica", "extensao-lombar"]
  }
];

const PROGRAMA = { semanas: 12, sessoesPorSemana: 4, pausaSegundos: 20 };
