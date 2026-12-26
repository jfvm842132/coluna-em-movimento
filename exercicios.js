// Conteúdo da app: exercícios e programa de 12 semanas.
// Para trocar um vídeo, basta substituir o ficheiro em videos/ com o mesmo nome.

const EXERCICIOS = [
  {
    id: "retracao-cervical",
    nome: "Retração cervical",
    regiao: "Cervical",
    video: "videos/ex01.mp4",
    dose: "10 repetições",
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
    dose: "10 repetições",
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
    dose: "10 repetições para cada lado",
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
    dose: "10 repetições para cada lado",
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
    dose: "10 repetições para cada lado",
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
    dose: "10 repetições",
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

// Programa de 12 semanas, 4 sessões por semana, cerca de 20 minutos.
// Os mesmos 8 exercícios, pela mesma ordem e com a mesma dose, da semana 1 à 12
// (programa fixo, igual para todos os participantes do estudo).
const FASES = [
  {
    numero: 1,
    nome: "Mobilidade da coluna",
    semanas: [1, 12],
    descricao: "Os mesmos 8 exercícios em todas as sessões, da semana 1 à 12.",
    series: 2,
    exercicios: ["gato-camelo", "retracao-cervical", "flexao-extensao-cervical", "rotacao-toracica", "livro-aberto", "basculacao-pelvica", "anca-90-90", "extensao-lombar"]
  }
];

const PROGRAMA = { semanas: 12, sessoesPorSemana: 4, pausaSegundos: 20 };

// English version of the exercises (same ids as above).
const EXERCICIOS_EN = {
  "retracao-cervical": {
    nome: "Chin tuck (neck retraction)",
    regiao: "Neck (cervical)",
    dose: "10 repetitions",
    paraQue: "Counteracts the forward head posture that sets in after hours at a screen, and gives movement back to the upper part of the neck.",
    passos: [
      "Sit up straight, feet on the floor, looking straight ahead.",
      "Draw your chin straight back, as if making a “double chin”.",
      "Hold for 2 to 3 seconds without tilting your head down.",
      "Slowly return to the starting position."
    ],
    erros: ["Tilting the head down instead of drawing it back.", "Shrugging the shoulders.", "Forcing it until it hurts."],
    sentir: "A gentle stretch at the base of the skull and a light effort at the front of the neck."
  },
  "flexao-extensao-cervical": {
    nome: "Controlled neck flexion and extension",
    regiao: "Neck (cervical)",
    dose: "10 repetitions",
    paraQue: "Trains the neck to move through its full range with control, instead of staying in the same position all working day.",
    passos: [
      "Sitting, start with a small nod of the chin, as if slowly saying “yes”.",
      "Keep bringing your chin towards your chest.",
      "Return to the centre and look up only as far as is comfortable.",
      "Move slowly, without swinging."
    ],
    erros: ["Throwing the head back.", "Moving quickly.", "Holding your breath."],
    sentir: "A smooth movement along the neck. If you feel dizzy, stop and speak to the professional who is following you."
  },
  "gato-camelo": {
    nome: "Cat and camel",
    regiao: "Whole spine",
    dose: "10 repetitions",
    paraQue: "Moves the whole spine, from neck to low back, in both directions. A good way to start a session after a day of sitting.",
    passos: [
      "Get on all fours: hands under your shoulders, knees under your hips.",
      "Round your back upwards and look towards your navel.",
      "Then let your back sink gently and look ahead.",
      "Alternate slowly, in time with your breathing."
    ],
    erros: ["Bending the elbows.", "Forcing the end of the movement.", "Moving fast and jerkily."],
    sentir: "Your back gradually loosening up over the repetitions."
  },
  "rotacao-toracica": {
    nome: "Thoracic rotation on all fours",
    regiao: "Mid-back (thoracic)",
    dose: "10 repetitions each side",
    paraQue: "Restores rotation in the middle of the back, one of the areas that stiffens most in people who work sitting down.",
    passos: [
      "On all fours, place one hand behind your head.",
      "Rotate your trunk, opening your elbow towards the ceiling, and follow it with your eyes.",
      "Slowly return, bringing the elbow towards your supporting arm.",
      "Do all the repetitions on one side, then switch."
    ],
    erros: ["Letting the pelvis rotate or sitting back.", "Holding your breath.", "Pulling the head with the hand."],
    sentir: "Movement between the shoulder blades and a gentle opening of the chest."
  },
  "livro-aberto": {
    nome: "Open book",
    regiao: "Mid-back (thoracic)",
    dose: "10 repetitions each side",
    paraQue: "Works trunk rotation in a supported position, with more range and no load on the low back.",
    passos: [
      "Lie on your side with your knees bent at 90 degrees and your arms stretched out in front, together.",
      "Open the top arm in an arc to the other side, as if opening a book.",
      "Follow your hand with your eyes and let your trunk rotate.",
      "Return slowly and bring your hands together again."
    ],
    erros: ["Letting the knees come apart.", "Forcing the shoulder towards the floor.", "Swinging the movement."],
    sentir: "An opening of the chest and rotation in the middle of the back."
  },
  "basculacao-pelvica": {
    nome: "Seated pelvic tilt",
    regiao: "Low back (lumbar)",
    dose: "10 repetitions",
    paraQue: "Gives movement back to the low back without leaving your chair. You can do it at work, between tasks.",
    passos: [
      "Sit on the front of the chair with your feet supported.",
      "Roll your pelvis backwards, rounding the low back.",
      "Then roll it forwards, arching slightly.",
      "Alternate slowly, keeping your shoulders still."
    ],
    erros: ["Moving the shoulders instead of the pelvis.", "Making big, abrupt movements."],
    sentir: "Movement in the lower back and relief from the “stuck” feeling."
  },
  "anca-90-90": {
    nome: "Hip 90/90",
    regiao: "Low back and hip",
    dose: "10 repetitions each side",
    paraQue: "Stiff hips force the low back to compensate. Loosening hip rotation helps the spine move better.",
    passos: [
      "Sit on the floor with your knees bent and feet apart, hands supported behind you.",
      "Let both knees fall to one side, like a windscreen wiper.",
      "Return to the centre and let them fall to the other side.",
      "Keep your trunk upright and the movement slow."
    ],
    erros: ["Forcing the knees to the floor.", "Rounding the back too much."],
    sentir: "A gentle stretch in the hips and buttocks."
  },
  "extensao-lombar": {
    nome: "Standing lumbar extension",
    regiao: "Low back (lumbar)",
    dose: "10 repetitions",
    paraQue: "Does the opposite movement to sitting. Ideal for breaks, once an hour.",
    passos: [
      "Standing with feet hip-width apart, place your hands on your low back.",
      "Lean your trunk back gently, looking slightly upwards.",
      "Return to upright.",
      "Breathe calmly throughout the movement."
    ],
    erros: ["Bending the knees to compensate.", "Going too far too soon, in the first repetitions."],
    sentir: "Movement in the low back and relief after sitting for a while."
  }
};
