// Escalas do estudo, preenchidas na app pelo próprio participante.
// A dor (NPRS) e a impressão de melhoria (PGIC) já estão na app. As restantes escalas do projeto
// só devem entrar aqui com o texto OFICIAL da versão validada e com a licença do autor ou do Mapi Research Trust.
// Cada escala usa este formato:
//
//   {
//     id: "ndi",                              // identificador curto, sem espaços
//     nome: { pt: "Índice de Incapacidade Cervical", en: "Neck Disability Index" },
//     momentos: ["inicio", "6s", "12s"],      // quando aparece: início, 6 semanas, 12 semanas
//     regiao: "cervical",                     // "cervical", "lombar" ou null (todos)
//     instrucao: { pt: "…", en: "…" },
//     itens: [ { pt: "Intensidade da dor", en: "Pain intensity" }, … ],
//     opcoes: [ { v: 0, pt: "…", en: "…" }, … ]   // as mesmas opções em todos os itens
//   }
//
// As respostas seguem para a folha, no campo "respostas", com o código do participante.
const ESCALAS = [];
