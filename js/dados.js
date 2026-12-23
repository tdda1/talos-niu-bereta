/* Agenda publicada da página.
   Cada encontro: { nome, data: "AAAA-MM-DD", hora, local, frase, mensagem }.
   Só entra na página o encontro com data marcada e que ainda não passou.
   Sem nenhum encontro com data, a seção da agenda não aparece.
   "mensagem" é opcional: com ela, o encontro ganha o botão do WhatsApp (no máximo 2 encontros). */
window.NIU_DADOS = {
  whatsapp: '5527999860324',
  chave: 'niu-rascunho-v14',
  eventos: []
};
