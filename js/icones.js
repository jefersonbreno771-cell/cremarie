/* Ícones em SVG desenhados para o app. */

const ICONES = {
  inicio: '<path d="M3.5 10.7 12 3.5l8.5 7.2"/><path d="M5.6 9.7v10.8h12.8V9.7"/><path d="M9.8 20.5v-5.7h4.4v5.7"/>',

  cardapio: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2.5H20v19H6.5A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.5z"/><path d="M8 7h8M8 11h5"/>',

  encomendas: '<path d="M20 12v8.5H4V12"/><path d="M2.5 8h19v4h-19z"/><path d="M12 8v12.5"/><path d="M12 8C10 8 7 8 7 5.5S11 3 12 8z"/><path d="M12 8c2 0 5 0 5-2.5S13 3 12 8z"/>',

  contato: '<path d="M21.5 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.6 4.2 2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7.6 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',

  carrinho: '<path d="M2.5 3h2.8l2.5 12.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21.8 7H6"/><circle cx="9.5" cy="20.3" r="1.4"/><circle cx="18" cy="20.3" r="1.4"/>',

  busca: '<circle cx="11" cy="11" r="7.2"/><path d="m20.5 20.5-4.1-4.1"/>',

  mais: '<path d="M12 5v14M5 12h14"/>',
  cadeado: '<rect x="4.5" y="10.5" width="15" height="10" rx="1"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  sino: '<path d="M6 9.5a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15.5 6 9.5z"/><path d="M10.2 20.5a2 2 0 0 0 3.6 0"/>',
  menos: '<path d="M5 12h14"/>',
  fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
  seta: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  voltar: '<path d="M19.5 12h-15M10.5 18l-6-6 6-6"/>',
  check: '<path d="M20 6.5 9.2 17.3 4 12.1"/>',

  estrela: '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z" fill="currentColor" stroke="none"/>',

  whatsapp: '<path d="M20.5 11.6a8.4 8.4 0 0 1-8.4 8.4 8.5 8.5 0 0 1-4-.9l-4.6 1.2 1.2-4.5a8.4 8.4 0 0 1-1-4 8.4 8.4 0 0 1 8.4-8.4 8.4 8.4 0 0 1 8.4 8.2z"/><path d="M9.1 8.2c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .6.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4 0 .7.4.6 1.3 1.6 2.4 2.1.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.6-.2l1.6.8c.2.1.3.2.3.4 0 .2-.1 1.1-.6 1.5-.4.4-1.1.7-1.8.6-.8-.1-2.4-.6-4-2.1-1.6-1.6-2.1-3.1-2.2-3.9 0-.7.3-1.4.6-1.8z"/>',

  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',

  facebook: '<path d="M14.8 21v-7.2h2.5l.4-3h-2.9V8.9c0-.9.3-1.5 1.6-1.5h1.5V4.7c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H9.3v3h2.7V21"/>',

  mapa: '<path d="M20 10.2c0 4.8-8 11.3-8 11.3s-8-6.5-8-11.3a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',

  telefone: '<path d="M21.5 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.6 4.2 2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7.6 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',

  relogio: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7.4v5l3.2 1.9"/>',

  lixeira: '<path d="M3.5 6h17"/><path d="M8.5 6V3.8h7V6"/><path d="M18.8 6l-1 14.2H6.2L5.2 6"/><path d="M10 10.5v5.5M14 10.5v5.5"/>',

  cartao: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/><path d="M6 14.5h4"/>',

  dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.7"/><path d="M6 9.5v5M18 9.5v5"/>',

  pix: '<path d="M12 3.2l8.8 8.8-8.8 8.8L3.2 12z"/><path d="M8.6 12l3.4-3.4 3.4 3.4-3.4 3.4z"/>',

  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',

  entrega: '<path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 10h4l3 3v3.5h-7"/><circle cx="7" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',

  balcao: '<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',

  sacola: '<path d="M5.5 7.5h13l-1 13h-11z"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/>',

  coracao: '<path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z"/>',

  wifi: '<path d="M2.5 8.5a15 15 0 0 1 19 0M5.5 12a10.5 10.5 0 0 1 13 0M8.5 15.5a6 6 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>'
};

function icone(nome, classe = "") {
  const conteudo = ICONES[nome] || "";
  return `<svg class="icone ${classe}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${conteudo}</svg>`;
}
