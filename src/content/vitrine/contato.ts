// Dados de contato da vitrine. Mude aqui e o site inteiro acompanha.
export const contato = {
  nome: 'Felipe Barbosa',
  cidade: 'Jundiaí, SP',
  // Só números, com 55 e DDD. Ex.: '5511900000000'. Vazio = o botão não aparece.
  whatsapp: '5511930683838',
  email: 'felipessantosbsa@gmail.com',
  instagram: 'felipe__bsa',
};

export const linkWhats = contato.whatsapp
  ? `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent('Oi, Felipe! Vi sua vitrine e queria conversar sobre um projeto.')}`
  : '';
export const linkEmail = `mailto:${contato.email}?subject=${encodeURIComponent('Projeto de site ou sistema')}`;
