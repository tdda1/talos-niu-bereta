/* Calendário 2027 da página.
   A página monta a seção "Calendário 2027" a partir desta lista; o painel (admin/) edita a mesma lista.
   Campos de cada evento:
     nome      o nome que aparece no cartão
     tipo      Mentoria, Conferência, Workshop, Encontro ou Outro
     data      "AAAA-MM-DD", ou "" quando a data ainda não está definida
     local     "a definir", "presencial" ou "on-line"
     endereco  cidade ou endereço, quando é presencial (opcional)
     descricao frase curta (opcional)
     botao     o texto do botão
     mensagem  a mensagem que chega no WhatsApp quando a pessoa toca no botão */
window.NIU_DADOS = {
  whatsapp: '5527999860324',
  chaves: { tema: 'niu-tema', rascunho: 'niu-rascunho' },
  eventos: [
    {
      nome: 'Mulher de Propósito 2027',
      tipo: 'Mentoria',
      data: '',
      local: 'a definir',
      endereco: '',
      descricao: 'Encontros ao longo do ano.',
      botao: 'Quero me inscrever',
      mensagem: 'Olá, Niu! Vi o calendário e quero me inscrever na mentoria Mulher de Propósito 2027.'
    },
    {
      nome: 'Conferência',
      tipo: 'Conferência',
      data: '',
      local: 'a definir',
      endereco: '',
      descricao: '',
      botao: 'Quero participar',
      mensagem: 'Olá, Niu! Quero saber da próxima Conferência.'
    },
    {
      nome: 'Workshop',
      tipo: 'Workshop',
      data: '',
      local: 'a definir',
      endereco: '',
      descricao: '',
      botao: 'Quero participar',
      mensagem: 'Olá, Niu! Quero saber do próximo Workshop.'
    }
  ]
};
