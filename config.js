// Configuração da partilha de dados com o estudo.
// Enquanto "endpoint" estiver vazio, a app guarda os registos no telemóvel e envia-os
// quando o endereço for configurado (ver README, secção "Recolha de dados").
const ESTUDO = {
  endpoint: "https://script.google.com/macros/s/AKfycbxstySmMXw19FHmbhgR21Qxa-gJIj6T7C-APBimwSaQ5l6j8LnaxT2Lrih_r6wxutE/exec",                    // URL da app web do Google Apps Script
  padraoCodigo: /^PZ\d{3}$/,       // formato do código de participante (PZ001, PZ002, ...)
  consentimentoVersao: "v1",
  diasAvaliacaoFinal: 80           // a avaliação final fica disponível a partir deste dia
};
