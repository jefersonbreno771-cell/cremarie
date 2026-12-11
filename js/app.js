/* =========================================================
   CreMarie Caffè e Gastronomia
   Aplicativo de cardápio e pedidos.
   ========================================================= */
(() => {
  "use strict";

  /* ---------------- utilidades ---------------- */
  const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
  const $$ = (seletor, raiz = document) => Array.from(raiz.querySelectorAll(seletor));
  const esc = (valor = "") =>
    String(valor).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmtMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const moeda = (valor) => fmtMoeda.format(Number(valor) || 0).replace(/\u00a0/g, " ");
  const normalizar = (texto) =>
    String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const produtoPorId = (id) => PRODUTOS.find((p) => p.id === id);
  const categoriaPorId = (id) => CATEGORIAS.find((c) => c.id === id);
  function categoriaDoProduto(produto) {
    return categoriaPorId(produto.cat) || { nome: "Cardápio", arte: "cafe" };
  }
  function hashSimples(texto) {
    let h = 0;
    for (let i = 0; i < texto.length; i += 1) h = (h * 31 + texto.charCodeAt(i)) % 9973;
    return h;
  }
  function midia(entidade, tipoArte, semente = 0) {
    if (entidade.foto) {
      return `<img class="midia-foto" src="${esc(entidade.foto)}" alt="" loading="lazy" decoding="async">`;
    }
    return arte(tipoArte, semente);
  }

  let __uidSeq = 0;
  function uid() {
    __uidSeq += 1;
    return `${Date.now().toString(36)}-${__uidSeq}-${Math.random().toString(36).slice(2, 7)}`;
  }

  const CHAVES = {
    carrinho: "cremarie.carrinho.v1",
    cliente: "cremarie.cliente.v1",
    modo: "cremarie.modo.v1"
  };
  function lerStorage(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch (erro) {
      return padrao;
    }
  }
  function salvarStorage(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (erro) {
      /* armazenamento indisponível: o app continua funcionando na sessão */
    }
  }

  function mascaraTelefone(valor) {
    let digitos = String(valor).replace(/\D/g, "");
    if (digitos.length > 11 && digitos.startsWith("55")) digitos = digitos.slice(2);
    const d = digitos.slice(0, 11);
    if (!d) return "";
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  function mascaraValor(valor) {
    const limpo = String(valor).replace(/[^\d,]/g, "");
    const partes = limpo.split(",");
    let inteiro = partes[0].replace(/^0+(?=\d)/, "").slice(0, 7);
    if (partes.length === 1) return inteiro;
    return `${inteiro},${partes.slice(1).join("").slice(0, 2)}`;
  }
  function valorEmReais(texto) {
    const limpo = String(texto).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
    const numero = parseFloat(limpo);
    return Number.isFinite(numero) ? numero : 0;
  }
  function formatarData(iso) {
    if (!iso) return "";
    const [ano, mes, dia] = iso.split("-");
    return dia && mes && ano ? `${dia}/${mes}/${ano}` : iso;
  }
  function primeiroNome(nome) {
    return String(nome || "").trim().split(/\s+/)[0] || "cliente";
  }

  /* ---------------- horário da casa ---------------- */
  function agoraNaCasa() {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: CASA.fuso,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    const mapa = {};
    partes.forEach((p) => { mapa[p.type] = p.value; });
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dia = dias[mapa.weekday] != null ? dias[mapa.weekday] : new Date().getDay();
    let hora = parseInt(mapa.hour, 10);
    if (hora === 24) hora = 0;
    const minuto = parseInt(mapa.minute, 10) || 0;
    return { dia, minutos: hora * 60 + minuto };
  }

  function statusCasa() {
    const { dia, minutos } = agoraNaCasa();
    if (Loja.modo === "fechado") return { aberto: false, manual: true, texto: "Fechado no momento", dia, proximaHora: HORARIOS[dia].abre };
    if (Loja.modo === "aberto") return { aberto: true, texto: "Aberto agora", dia, proximaHora: HORARIOS[dia].fecha };
    const hoje = HORARIOS[dia];
    const abre = hoje.abre * 60;
    const fecha = hoje.fecha * 60;
    if (minutos >= abre && minutos < fecha) {
      return { aberto: true, texto: `Aberto agora · até ${hoje.fecha}h`, dia, proximaHora: hoje.fecha };
    }
    let proximaHora = hoje.abre;
    if (minutos >= fecha) proximaHora = HORARIOS[(dia + 1) % 7].abre;
    return { aberto: false, texto: `Fechado — abre às ${proximaHora}h`, dia, proximaHora };
  }

  function linkWhatsApp(texto) {
    return `https://wa.me/${CASA.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
  }
  function abrirWhatsApp(texto) {
    window.open(linkWhatsApp(texto), "_blank", "noopener");
  }

  /* ---------------- estado ---------------- */
  const clienteSalvo = lerStorage(CHAVES.cliente, {});
  const estado = {
    rota: "inicio",
    carrinho: lerStorage(CHAVES.carrinho, []),
    cliente: Object.assign({ nome: "", telefone: "", endereco: "", bairro: "", referencia: "" }, clienteSalvo || {}),
    modo: lerStorage(CHAVES.modo, "retirada") === "entrega" ? "entrega" : "retirada",
    pagamento: "pix",
    trocoAtivo: false,
    troco: "",
    observacoes: "",
    busca: "",
    filtroCategoria: "todas",
    filtroPreco: "todos",
    ficha: null,
    erros: {},
    confirmacao: null,
    limparConfirmando: false
  };

  function salvarCarrinho() { salvarStorage(CHAVES.carrinho, estado.carrinho); }
  function salvarCliente() { salvarStorage(CHAVES.cliente, estado.cliente); }
  function quantidadeCarrinho() { return estado.carrinho.reduce((soma, item) => soma + item.qtd, 0); }
  function subtotalCarrinho() { return estado.carrinho.reduce((soma, item) => soma + item.unit * item.qtd, 0); }

  function menorPreco(produto) {
    if (produto.preco == null) return null;
    let valor = produto.preco;
    (produto.grupos || []).forEach((grupo) => {
      if (!grupo.obrigatorio) return;
      valor += Math.min(...grupo.opcoes.map((opcao) => Number(opcao.preco) || 0));
    });
    return valor;
  }
  function temVariacaoDePreco(produto) {
    return (produto.grupos || []).some((grupo) =>
      grupo.opcoes.some((opcao) => Number(opcao.preco) > 0)
    );
  }
  function rotuloPreco(produto) {
    if (produto.preco == null) return produto.nota || "Consultar";
    if (temVariacaoDePreco(produto)) return `a partir de ${moeda(menorPreco(produto))}`;
    return moeda(produto.preco);
  }
  /* Mostra ao cliente quantas unidades ainda tem (o esgotado já aparece no preço).
     Itens "sem controle" de estoque não mostram nada. */
  function seloEstoque(produto) {
    const n = produto.estoque;
    if (n == null || n <= 0) return "";
    if (n <= ESTOQUE_ALERTA) return `<span class="selo-estoque">${n === 1 ? "Última unidade" : `Últimas ${n} unidades`}</span>`;
    return `<span class="selo-estoque ok">${n} em estoque</span>`;
  }
  /* ---------------- avisos ---------------- */
  let __toastTimer = null;
  function mostrarToast(mensagem) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = mensagem;
    el.classList.add("visivel");
    clearTimeout(__toastTimer);
    __toastTimer = setTimeout(() => el.classList.remove("visivel"), 2600);
  }

  /* ---------------- navegação ---------------- */
  const ROTAS = ["inicio", "cardapio", "encomendas", "contato", "carrinho", "finalizar", "confirmacao", "dono"];
  function rotaDoHash() {
    const rota = location.hash.replace(/^#\/?/, "");
    return ROTAS.includes(rota) ? rota : "inicio";
  }
  function ir(rota) {
    if (rotaDoHash() === rota) render();
    else location.hash = `#/${rota}`;
  }

  function render() {
    estado.rota = rotaDoHash();
    if (estado.ficha) fecharFicha(false);
    const app = $("#app");
    const vistas = {
      inicio: vistaInicio,
      cardapio: vistaCardapio,
      encomendas: vistaEncomendas,
      contato: vistaContato,
      carrinho: vistaCarrinho,
      finalizar: vistaFinalizar,
      confirmacao: vistaConfirmacao,
      dono: () => (typeof Dono === "undefined" ? "" : Dono.vista())
    };
    app.innerHTML = (vistas[estado.rota] || vistaInicio)();
    app.className = `app app-${estado.rota}`;
    renderTopo();
    renderNav();
    renderBarraCarrinho();
  }

  /* Barra do topo: marca, acesso do dono e faixa de status com o relógio da casa. */
  function horaDaCasa() {
    return new Intl.DateTimeFormat("pt-BR", { timeZone: CASA.fuso, hour: "2-digit", minute: "2-digit" }).format(new Date());
  }
  function renderTopo() {
    const topo = $("#topo");
    if (!topo) return;
    const status = statusCasa();
    topo.innerHTML = `<div class="topbar-linha">
        <a class="marca" href="#/inicio" aria-label="CreMarie Caffè e Gastronomia, início">
          <span class="marca-nome">Cre<span class="marca-azul">Marie</span><span class="marca-ponto">.</span></span>
          <span class="marca-sub">Caffè e Gastronomia</span>
        </a>
        <a class="topbar-dono" href="#/dono" aria-label="Área do Proprietário">${icone("cadeado")}<span>Dono</span></a>
      </div>
      <div class="faixa-status ${status.aberto ? "aberto" : ""}">
        <span class="faixa-ponto" aria-hidden="true"></span>
        <span class="faixa-texto">${esc(status.texto)}</span>
        <span class="faixa-hora mono" aria-label="Horário da loja">${horaDaCasa()}</span>
      </div>`;
  }
  setInterval(() => { if (document.visibilityState === "visible") renderTopo(); }, 30000);

  function renderNav() {
    const rota = estado.rota;
    const estaAtivo = (r) =>
      r === rota || (r === "carrinho" && ["finalizar", "confirmacao"].includes(rota));
    const itens = [
      ["inicio", "Início", "inicio"],
      ["cardapio", "Cardápio", "cardapio"],
      ["encomendas", "Encomendas", "encomendas"],
      ["contato", "Contato", "contato"],
      ["carrinho", "Carrinho", "carrinho"]
    ];
    const quantidade = quantidadeCarrinho();
    $("#bottom-nav").innerHTML = `<div class="bottom-nav-inner">${itens
      .map(([r, rotulo, ic]) => {
        const ativo = estaAtivo(r);
        return `<a class="nav-item ${ativo ? "ativo" : ""}" href="#/${r}" ${ativo ? 'aria-current="page"' : ""}>
          <span class="nav-icone">${icone(ic)}${r === "carrinho" && quantidade ? `<span class="nav-badge">${quantidade}</span>` : ""}</span>
          <span class="nav-rotulo">${rotulo}</span>
        </a>`;
      })
      .join("")}</div>`;
  }

  /* Botão flutuante do WhatsApp com o balão "Fale conosco".
     Sobe quando a barra do carrinho aparece, para não ficar por cima dela. */
  function renderZap() {
    const zap = $("#zap-flutuante");
    if (!zap) return;
    const esconder = ["finalizar", "confirmacao", "dono"].includes(estado.rota);
    zap.hidden = esconder;
    if (esconder) return;
    zap.classList.toggle("acima", !$("#cart-bar").hidden);
    if (zap.dataset.pronto) return;
    zap.dataset.pronto = "1";
    setTimeout(() => zap.classList.add("so-botao"), 7000);
    const link = linkWhatsApp(`Olá! Vim pelo app da ${CASA.nome} e gostaria de falar com vocês.`);
    zap.innerHTML = `<a class="zap-balao" href="${link}" target="_blank" rel="noopener">Fale conosco</a>
      <a class="zap-botao" href="${link}" target="_blank" rel="noopener" aria-label="Fale conosco pelo WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg>
      </a>`;
  }

  function renderBarraCarrinho() {
    const barra = $("#cart-bar");
    const quantidade = quantidadeCarrinho();
    const esconder = !quantidade || ["carrinho", "finalizar", "confirmacao", "dono"].includes(estado.rota);
    if (esconder) {
      barra.hidden = true;
      barra.innerHTML = "";
      renderZap();
      return;
    }
    barra.hidden = false;
    renderZap();
    barra.innerHTML = `<a class="cart-bar-link" href="#/carrinho">
      <span class="cart-bar-esq">${icone("carrinho")}<span class="cart-bar-texto">Ver carrinho <span class="ponto">·</span> <strong>${moeda(subtotalCarrinho())}</strong></span></span>
      <span class="cart-bar-seta">${icone("seta")}</span>
    </a>`;
  }

  /* ---------------- início ---------------- */
  /* Vitrine de doces: os doces mudam todo dia. Os que estiverem com estoque
     maior que zero (o dono marca no painel) aparecem como "Hoje na vitrine". */
  function vitrineDeDoces() {
    const doces = PRODUTOS.filter((p) => p.cat === "doces");
    const hoje = doces.filter((p) => p.estoque != null && p.estoque > 0);
    const fotos = (CASA.fotosVitrine || []).slice(0, 4);
    return `<div class="vitrine" aria-labelledby="h-vitrine">
      ${fotos.length ? `<div class="vitrine-fotos">${fotos.map((f, i) => `<img src="${esc(f)}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`).join("")}<span class="vitrine-selo">Muda todo dia</span></div>` : ""}
      <div class="vitrine-texto">
        <p class="vitrine-olho">Vitrine de doces</p>
        <h2 id="h-vitrine">Conheça nossa vitrine de doces</h2>
        ${hoje.length
          ? `<p class="vitrine-hoje"><strong>Hoje na vitrine:</strong> ${hoje.map((p) => esc(p.nome)).join(" · ")}</p>`
          : `<p class="vitrine-hoje">Todo dia tem doce novo no balcão. Consulte o do dia ou peça já o seu.</p>`}
      </div>
      <div class="hero-acoes">
        <a class="acao-azul" href="${linkWhatsApp(`Olá! Quais doces têm na vitrine da ${CASA.nome} hoje?`)}" target="_blank" rel="noopener">${icone("whatsapp")} Consulte o do dia</a>
        <button class="acao-rosa" data-acao="ver-categoria" data-cat="doces">Peça já o seu</button>
      </div>
    </div>`;
  }

  function vistaInicio() {
    const status = statusCasa();
    const hoje = HORARIOS[status.dia];
    const destaques = DESTAQUES.map((id) => produtoPorId(id)).filter(Boolean);
    const sorvetes = PRODUTOS.filter((p) => p.cat === "sorvetes");
    const n2 = (n) => String(n).padStart(2, "0");
    return `
    <section class="hero">
      <h1 class="hero-titulo">CreMarie<br><span class="vazado">Caffè e</span><br>Gastronomia<span class="ponto-rosa">.</span></h1>
      <div class="hero-sub">
        <p>${esc(CASA.bio)} No centro de Dourado, ${esc(CASA.referencia)}.</p>
        <div class="hero-nota" aria-label="Nota ${CASA.avaliacao} de 5 em ${CASA.avaliacoes} avaliações">
          ${estrelas()}
          <strong>${CASA.avaliacao}</strong>
          <span>${CASA.avaliacoes} avaliações</span>
        </div>
      </div>
      ${vitrineDeDoces()}
    </section>

    <section class="faixa-info" aria-label="Resumo da loja">
      <div><span class="rotulo">Avaliação</span><strong>${CASA.avaliacao}<small> / 5</small></strong></div>
      <div><span class="rotulo">Pedido</span><strong>Entrega<small> ou </small>retirada</strong></div>
      <div><span class="rotulo">Hoje</span><strong class="mono">${hoje.abre}h–${hoje.fecha}h</strong></div>
    </section>

    ${typeof Instalar === "undefined" ? "" : Instalar.cartao()}

    <section class="bloco-sec" aria-labelledby="h-destaques">
      <div class="sec-cab">
        <span class="sec-num mono">01</span>
        <h2 id="h-destaques">Destaques da casa</h2>
        <a class="sec-mais" href="#/cardapio">Ver tudo</a>
      </div>
      <div class="tabela">
        ${destaques.map((produto, i) => `<button class="linha-destaque ${produto.foto ? "com-foto" : ""} ${Loja.esgotado(produto) ? "esgotado" : ""}" data-acao="abrir-item" data-id="${produto.id}">
          ${produto.foto ? `<img class="linha-foto" src="${esc(produto.foto)}" alt="" loading="lazy">` : `<span class="linha-num mono">${n2(i + 1)}</span>`}
          <span class="linha-corpo">
            <span class="linha-nome">${esc(produto.nome)}</span>
            <span class="linha-desc">${esc(produto.desc)}</span>
            ${seloEstoque(produto)}
          </span>
          <span class="linha-preco mono">${Loja.esgotado(produto) ? "Esgotado" : temVariacaoDePreco(produto) ? `<small>a partir de</small>${moeda(menorPreco(produto))}` : rotuloPreco(produto)}</span>
        </button>`).join("")}
      </div>
    </section>

    <section class="bloco-sec" aria-labelledby="h-cardapio">
      <div class="sec-cab">
        <span class="sec-num mono">02</span>
        <h2 id="h-cardapio">Explore o cardápio</h2>
      </div>
      <div class="tabela">
        ${CATEGORIAS.map((categoria, i) => {
          const qtd = PRODUTOS.filter((p) => p.cat === categoria.id).length;
          return `<button class="linha-categoria ${categoria.foto ? "com-foto" : ""}" data-acao="ver-categoria" data-cat="${categoria.id}">
            ${categoria.foto ? `<img class="linha-foto" src="${esc(categoria.foto)}" alt="" loading="lazy">` : `<span class="linha-num mono">${n2(i + 1)}</span>`}
            <span class="linha-nome">${esc(categoria.nome)}</span>
            <span class="linha-qtd">${qtd} ${qtd === 1 ? "item" : "itens"}</span>
            <span class="linha-seta" aria-hidden="true">${icone("seta")}</span>
          </button>`;
        }).join("")}
      </div>
    </section>

    ${sorvetes.length ? `<section class="cartaz" aria-labelledby="h-sorvetes">
      <p class="cartaz-chamada">Sorvete cremoso</p>
      <h2 id="h-sorvetes">Casquinha, cascão ou mega creme?</h2>
      <div class="cartaz-grade">
        <ul class="cartaz-lista">
          ${sorvetes.map((p) => `<li><button data-acao="abrir-item" data-id="${p.id}" ${Loja.esgotado(p) ? 'class="esgotado"' : ""}>
            <span class="cartaz-nome">${esc(p.nome)}</span>
            <span class="cartaz-preco mono">${Loja.esgotado(p) ? "Esgotado" : moeda(menorPreco(p))}</span>
          </button></li>`).join("")}
        </ul>
        ${CASA.fotoSorvete ? `<figure class="cartaz-foto"><img src="${esc(CASA.fotoSorvete)}" alt=""></figure>` : ""}
      </div>
      <button class="cartaz-botao" data-acao="ver-categoria" data-cat="sorvetes">Ver todos os sorvetes ${icone("seta")}</button>
    </section>` : ""}

    <section class="bloco-sec" aria-labelledby="h-encomendas">
      <div class="sec-cab">
        <span class="sec-num mono">03</span>
        <h2 id="h-encomendas">Festas e encomendas</h2>
      </div>
      <div class="encomenda-linha">
        <p>Mini salgados sob encomenda para aniversários e comemorações. Combine a data e a quantidade direto com a casa.</p>
        <a class="acao-contorno" href="#/encomendas">Fazer encomenda</a>
      </div>
    </section>

    <footer class="rodape-grande">
      <p class="rodape-marca" aria-hidden="true">Cre<span class="marca-azul">Marie</span><span class="marca-ponto">.</span></p>
      <dl class="rodape-dados">
        <div><dt>Horário</dt><dd>Seg a sex, 14h às 22h<br>Sáb e dom, 8h às 22h</dd></div>
        <div><dt>Endereço</dt><dd>${esc(CASA.endereco)}<br>${esc(CASA.complemento)}</dd></div>
        <div><dt>WhatsApp</dt><dd><a href="${linkWhatsApp("Olá! Vim pelo cardápio digital da CreMarie.")}" target="_blank" rel="noopener">${CASA.whatsappExibicao}</a></dd></div>
        <div><dt>Telefone</dt><dd><a href="tel:+${CASA.telefone}">${CASA.telefoneExibicao}</a></dd></div>
        <div class="rodape-insta"><dt>Instagram</dt><dd><a href="${CASA.instagram}" target="_blank" rel="noopener">${icone("instagram")} ${esc(CASA.instagramExibicao)}</a></dd></div>
      </dl>
      <p class="rodape-nota">${esc(CASA.nome)} · Dourado/SP · <a class="link-dono" href="#/dono">Área do Proprietário</a>${typeof Instalar === "undefined" || !Instalar.disponivel() ? "" : ` · <button type="button" class="link-dono link-botao" data-instalar="abrir">Instalar o app</button>`}</p>
    </footer>`;
  }

  /* Picolés pequenos caindo atrás do título da home (some com "reduzir movimento"). */
  function chuvaDePicoles() {
    const cores = [["#2bb8c2", "#7fdde3"], ["#3f8fe6", "#9cc5ec"], ["#f7f4ee", "#ffffff"], ["#7a4a2e", "#a0663f"]];
    const picoles = Array.from({ length: 14 }, (_, i) => {
      const [cor, brilho] = cores[i % cores.length];
      const x = (i * 37 + 11) % 100;
      const tam = 12 + ((i * 7) % 3) * 4;
      const dur = 7 + ((i * 5) % 6);
      const atraso = -((i * 1.7) % dur).toFixed(1);
      const giro = ((i % 2 ? 1 : -1) * (10 + (i * 13) % 25));
      return `<span class="picole" style="left:${x}%;width:${tam}px;animation-duration:${dur}s;animation-delay:${atraso}s;--giro:${giro}deg">
        <svg viewBox="0 0 20 40" aria-hidden="true"><rect x="8.5" y="24" width="3" height="15" rx="1.5" fill="#d9b48a"/><path d="M2 9a8 8 0 0 1 16 0v15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="${cor}"/><path d="M5 8a4 4 0 0 1 3-4" stroke="${brilho}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
      </span>`;
    }).join("");
    return `<div class="chuva-picoles" aria-hidden="true">${picoles}</div>`;
  }

  function estrelas() {
    return `<span class="estrelas" aria-hidden="true">${Array.from({ length: 5 }, () => icone("estrela")).join("")}</span>`;
  }

  /* ---------------- cardápio ---------------- */
  function produtosFiltrados() {
    const busca = normalizar(estado.busca.trim());
    return PRODUTOS.filter((produto) => {
      if (estado.filtroCategoria !== "todas" && produto.cat !== estado.filtroCategoria) return false;
      if (estado.filtroPreco !== "todos") {
        if (produto.preco == null) return false;
        const valor = produto.preco;
        if (estado.filtroPreco === "ate10" && !(valor <= 10)) return false;
        if (estado.filtroPreco === "10a20" && !(valor > 10 && valor <= 20)) return false;
        if (estado.filtroPreco === "acima20" && !(valor > 20)) return false;
      }
      if (busca) {
        const alvo = normalizar(
          [
            produto.nome,
            produto.desc,
            produto.detalhes || "",
            categoriaDoProduto(produto).nome,
            ...(produto.grupos || []).flatMap((grupo) => grupo.opcoes.map((opcao) => opcao.nome))
          ].join(" ")
        );
        if (!alvo.includes(busca)) return false;
      }
      return true;
    });
  }

  function textoResultado() {
    const total = produtosFiltrados().length;
    const sufixo = estado.busca.trim() ? ` para “${estado.busca.trim()}”` : "";
    return `${total} ${total === 1 ? "item" : "itens"}${sufixo}`;
  }

  function chipCategoria(id, rotulo) {
    return `<button class="chip ${estado.filtroCategoria === id ? "ativo" : ""}" data-acao="filtrar-categoria" data-valor="${id}">${esc(rotulo)}</button>`;
  }
  function chipPreco(id, rotulo) {
    return `<button class="chip ${estado.filtroPreco === id ? "ativo" : ""}" data-acao="filtrar-preco" data-valor="${id}">${esc(rotulo)}</button>`;
  }

  function cardProduto(produto) {
    const consultar = produto.preco == null;
    const esgotado = Loja.esgotado(produto);
    const preco = esgotado ? "Esgotado" : consultar ? "Consultar"
      : temVariacaoDePreco(produto) ? `<small>a partir de</small>${moeda(menorPreco(produto))}` : moeda(produto.preco);
    return `<article class="item-card com-foto ${esgotado ? "esgotado" : ""}" data-acao="abrir-item" data-id="${produto.id}" tabindex="0" role="button" aria-label="${esc(produto.nome)}">
      ${produto.foto ? `<img class="item-foto" src="${esc(produto.foto)}" alt="" loading="lazy" decoding="async">` : `<span class="item-foto item-marca" aria-hidden="true"><b><i>C</i></b></span>`}
      <div class="item-corpo">
        <h3 class="item-nome">${esc(produto.nome)}</h3>
        <p class="item-desc">${esc(produto.desc)}</p>
        ${seloEstoque(produto)}
      </div>
      <span class="item-preco mono ${consultar ? "consultar" : ""}">${preco}</span>
    </article>`;
  }

  function listaProdutos() {
    const lista = produtosFiltrados();
    if (!lista.length) {
      return `<div class="vazio-lista">
        <div class="vazio-icone">${icone("busca")}</div>
        <h2>Nada por aqui</h2>
        <p>Tente outro termo ou remova os filtros.</p>
        <button class="btn btn-contorno" data-acao="limpar-filtros">Limpar filtros</button>
      </div>`;
    }
    return CATEGORIAS.map((categoria) => ({
      categoria,
      itens: lista.filter((produto) => produto.cat === categoria.id)
    }))
      .filter((grupo) => grupo.itens.length)
      .map(
        ({ categoria, itens }) => `<section class="grupo-menu">
          <h2 class="grupo-titulo">${categoria.foto ? `<img class="grupo-mini" src="${esc(categoria.foto)}" alt="" loading="lazy">` : ""}<span class="sec-num mono">${String(CATEGORIAS.indexOf(categoria) + 1).padStart(2, "0")}</span><span>${esc(categoria.nome)}</span><i class="regua" aria-hidden="true"></i><small class="mono">${itens.length}</small></h2>
          <div class="itens-lista">${itens.map(cardProduto).join("")}</div>
        </section>`
      )
      .join("");
  }

  function vistaCardapio() {
    return `
    <header class="topo-pagina">
      <h1>Cardápio</h1>
      <p class="topo-sub">Cafés, doces, sorvetes, lanches e almoço. Item esgotado aparece marcado e não entra no pedido.</p>
    </header>
    <div class="busca">
      ${icone("busca")}
      <input id="busca-cardapio" type="search" placeholder="Buscar item ou sabor..." value="${esc(estado.busca)}" autocomplete="off" aria-label="Buscar no cardápio">
      <button class="busca-limpar" data-acao="limpar-busca" aria-label="Limpar busca" ${estado.busca ? "" : "hidden"}>${icone("fechar")}</button>
    </div>
    <div class="chips" role="group" aria-label="Filtrar por categoria">
      ${chipCategoria("todas", "Tudo")}
      ${CATEGORIAS.map((categoria) => chipCategoria(categoria.id, categoria.nome)).join("")}
    </div>
    <div class="chips chips-preco" role="group" aria-label="Filtrar por preço">
      ${chipPreco("todos", "Todos os preços")}
      ${chipPreco("ate10", "Até R$ 10")}
      ${chipPreco("10a20", "R$ 10 a R$ 20")}
      ${chipPreco("acima20", "Acima de R$ 20")}
    </div>
    <p class="resultado-info" id="resultado-info">${textoResultado()}</p>
    <div id="lista-produtos">${listaProdutos()}</div>`;
  }

  function atualizarLista() {
    const lista = $("#lista-produtos");
    if (lista) lista.innerHTML = listaProdutos();
    const info = $("#resultado-info");
    if (info) info.textContent = textoResultado();
    const limpar = $(".busca-limpar");
    if (limpar) limpar.hidden = !estado.busca;
    $$(".chip[data-acao='filtrar-categoria']").forEach((chip) =>
      chip.classList.toggle("ativo", chip.dataset.valor === estado.filtroCategoria)
    );
    $$(".chip[data-acao='filtrar-preco']").forEach((chip) =>
      chip.classList.toggle("ativo", chip.dataset.valor === estado.filtroPreco)
    );
  }

  /* ---------------- encomendas ---------------- */
  function vistaEncomendas() {
    return `
    <header class="topo-pagina">
      <p class="olho">Encomendas</p>
      <h1>Mini salgados sob encomenda</h1>
      <p class="topo-sub">Para festas e comemorações. Preencha o que quiser e fale com a gente no WhatsApp.</p>
    </header>
    <div class="encomenda-banner">${arte("encomenda", 1)}</div>
    <form class="bloco formulario" data-form="encomenda">
      <label class="campo">
        <span class="campo-rotulo">Data <small>(opcional)</small></span>
        <input type="date" id="enc-data">
      </label>
      <label class="campo">
        <span class="campo-rotulo">Quantidade <small>(opcional)</small></span>
        <input type="number" id="enc-quantidade" min="1" inputmode="numeric" placeholder="Ex.: 50">
      </label>
      <label class="campo">
        <span class="campo-rotulo">Detalhes <small>(opcional)</small></span>
        <textarea id="enc-detalhes" rows="3" maxlength="300" placeholder="Conte a ocasião, o horário e o que você imagina..."></textarea>
      </label>
      <button type="button" class="btn btn-whats btn-bloco" data-acao="consultar-encomenda">${icone("whatsapp")} Consultar no WhatsApp</button>
    </form>
    <div class="nota-card">${icone("coracao")}<p>As encomendas são combinadas direto com a casa, pelo WhatsApp ${CASA.whatsappExibicao}.</p></div>`;
  }

  function consultarEncomenda() {
    const data = $("#enc-data") ? $("#enc-data").value : "";
    const quantidade = $("#enc-quantidade") ? $("#enc-quantidade").value : "";
    const detalhes = $("#enc-detalhes") ? $("#enc-detalhes").value.trim() : "";
    const linhas = [];
    if (data) linhas.push(`Data: ${formatarData(data)}`);
    if (quantidade) linhas.push(`Quantidade: ${quantidade}`);
    if (detalhes) linhas.push(`Detalhes: ${detalhes}`);
    let mensagem = "Olá! Gostaria de consultar sobre mini salgados sob encomenda na CreMarie Caffè e Gastronomia.";
    if (linhas.length) mensagem += `\n${linhas.join("\n")}`;
    abrirWhatsApp(mensagem);
  }

  /* ---------------- contato ---------------- */
  function vistaContato() {
    const hoje = agoraNaCasa().dia;
    const ordem = [1, 2, 3, 4, 5, 6, 0];
    return `
    <header class="topo-pagina">
      <p class="olho">Contato</p>
      <h1>Venha nos visitar</h1>
      <p class="topo-sub">${esc(CASA.endereco)} · ${esc(CASA.complemento)}</p>
    </header>

    <div class="sobre-card contato-sobre">
      <p class="olho">Sobre a casa</p>
      <h2>CreMarie Caffè e Gastronomia</h2>
      <p>${esc(CASA.bio)} Cafés especiais, sorvetes cremosos, almoços de fim de semana, porções e lanches, em Dourado/SP.</p>
      <div class="avaliacao">
        ${estrelas()}
        <strong>${CASA.avaliacao}</strong>
        <span>(${CASA.avaliacoes} avaliações)</span>
      </div>
    </div>

    <section class="secao-bloco">
      <h2 class="bloco-titulo">${icone("relogio")} Horário</h2>
      <ul class="lista-horarios">
        ${ordem
          .map(
            (d) => `<li class="${d === hoje ? "hoje" : ""}">
              <span>${HORARIOS[d].rotulo}${d === hoje ? "<em>Hoje</em>" : ""}</span>
              <strong>${HORARIOS[d].abre}h às ${HORARIOS[d].fecha}h</strong>
            </li>`
          )
          .join("")}
      </ul>
      <p class="mini">Horário de Brasília.</p>
    </section>

    <section class="secao-bloco">
      <h2 class="bloco-titulo">${icone("mapa")} Endereço</h2>
      <p class="endereco-completo">${esc(CASA.endereco)}<br>${esc(CASA.complemento)}<br>${esc(CASA.referencia)}</p>
      <div class="duas-acoes">
        <a class="btn btn-contorno" href="${CASA.mapa}" target="_blank" rel="noopener">${icone("mapa")} Abrir no mapa</a>
        <a class="btn btn-contorno" href="tel:+${CASA.telefone}">${icone("telefone")} Ligar</a>
      </div>
    </section>

    <section class="secao-bloco">
      <h2 class="bloco-titulo">Fale com a gente</h2>
      <a class="contato-link" href="${linkWhatsApp("Olá! Vim pelo cardápio digital da CreMarie.")}" target="_blank" rel="noopener">
        ${icone("whatsapp")}<span class="contato-link-rotulo">WhatsApp</span><span class="contato-link-valor">${CASA.whatsappExibicao}</span>
      </a>
      <a class="contato-link" href="tel:+${CASA.telefone}">
        ${icone("telefone")}<span class="contato-link-rotulo">Telefone</span><span class="contato-link-valor">${CASA.telefoneExibicao}</span>
      </a>
      <a class="contato-link" href="${CASA.instagram}" target="_blank" rel="noopener">
        ${icone("instagram")}<span class="contato-link-rotulo">Instagram</span><span class="contato-link-valor">${CASA.instagramExibicao}</span>
      </a>
      <a class="contato-link" href="${CASA.facebook}" target="_blank" rel="noopener">
        ${icone("facebook")}<span class="contato-link-rotulo">Facebook</span><span class="contato-link-valor">cremarie.gastronomia</span>
      </a>
    </section>

    <footer class="rodape">
      <p>CreMarie Caffè e Gastronomia</p>
      <p>Dourado/SP · ${esc(CASA.assinatura)}</p>
    </footer>`;
  }

  /* ---------------- carrinho ---------------- */
  function itemCarrinhoHTML(item) {
    const opcoes = item.opcoes.map((opcao) => `${opcao.rotulo}: ${opcao.escolha}`).join(" · ");
    const adicionais = item.adicionais.length
      ? `<p class="cart-extra">Adicionais: ${item.adicionais.map((a) => esc(a.nome)).join(", ")}</p>`
      : "";
    return `<li class="cart-item">
      <div class="cart-item-topo">
        <div class="cart-item-arte">${item.foto ? `<img class="midia-foto" src="${esc(item.foto)}" alt="" loading="lazy">` : arte(item.arte, hashSimples(item.uid))}</div>
        <div class="cart-item-info">
          <h3>${item.qtd}x ${esc(item.nome)}</h3>
          ${opcoes ? `<p class="cart-opcoes">${esc(opcoes)}</p>` : ""}
          ${adicionais}
          <label class="cart-obs">
            <span class="sr-only">Observação do item</span>
            <textarea data-cart-note="${item.uid}" maxlength="140" rows="1" placeholder="Observação do item">${esc(item.obs)}</textarea>
          </label>
        </div>
        <button class="cart-remover" data-acao="cart-remover" data-uid="${item.uid}" aria-label="Remover ${esc(item.nome)}">${icone("lixeira")}</button>
      </div>
      <div class="cart-item-rodape">
        <div class="stepper stepper-pequeno">
          <button data-acao="cart-menos" data-uid="${item.uid}" aria-label="Diminuir quantidade" ${item.qtd <= 1 ? "disabled" : ""}>${icone("menos")}</button>
          <span>${item.qtd}</span>
          <button data-acao="cart-mais" data-uid="${item.uid}" aria-label="Aumentar quantidade">${icone("mais")}</button>
        </div>
        <strong>${moeda(item.unit * item.qtd)}</strong>
      </div>
    </li>`;
  }

  function vistaCarrinho() {
    if (!estado.carrinho.length) {
      return `<header class="topo-pagina">
        <p class="olho">Carrinho</p>
        <h1>Seu pedido</h1>
      </header>
      <div class="carrinho-vazio">
        <div class="vazio-icone">${icone("sacola")}</div>
        <h2>Seu carrinho está vazio</h2>
        <p>Que tal um café ou um milk shake para começar?</p>
        <a class="btn btn-primario" href="#/cardapio">Ver cardápio</a>
      </div>`;
    }
    const quantidade = quantidadeCarrinho();
    return `
    <header class="topo-pagina">
      <p class="olho">Carrinho</p>
      <h1>Seu pedido</h1>
      <p class="topo-sub">${quantidade} ${quantidade === 1 ? "item" : "itens"} · confira antes de continuar.</p>
    </header>
    <ul class="carrinho-lista">${estado.carrinho.map(itemCarrinhoHTML).join("")}</ul>
    <div class="carrinho-acoes">
      ${
        estado.limparConfirmando
          ? `<div class="limpar-confirma">
              <span>Esvaziar o carrinho?</span>
              <button class="btn-mini" data-acao="limpar-confirmar">Sim, esvaziar</button>
              <button class="btn-mini ghost" data-acao="limpar-cancelar">Cancelar</button>
            </div>`
          : `<button class="link-perigo" data-acao="limpar-carrinho">${icone("lixeira")} Esvaziar carrinho</button>`
      }
    </div>
    <div class="resumo-caixa">
      <div class="resumo-linha"><span>Subtotal</span><strong>${moeda(subtotalCarrinho())}</strong></div>
      <p class="resumo-mini">Taxa de entrega, se houver, é combinada no atendimento.</p>
      <button class="btn btn-primario btn-bloco" data-acao="continuar">Continuar ${icone("seta")}</button>
    </div>`;
  }

  function cabeNoEstoque(produto, extra) {
    if (produto.estoque == null) return true;
    const noCarrinho = estado.carrinho.reduce((s, i) => s + (i.produtoId === produto.id ? i.qtd : 0), 0);
    if (noCarrinho + extra <= produto.estoque) return true;
    mostrarToast(produto.estoque > 0 ? `Só temos ${produto.estoque} de ${produto.nome}.` : `${produto.nome} esgotou.`);
    return false;
  }

  /* acerta o carrinho com o cardápio e os preços atuais */
  function conferirCarrinho() {
    if (!Loja.online) return;
    const antes = JSON.stringify(estado.carrinho);
    estado.carrinho = estado.carrinho.filter((item) => {
      const produto = produtoPorId(item.produtoId);
      if (!produto || produto.preco == null) return false;
      let unit = produto.preco;
      for (const grupo of produto.grupos || []) {
        const escolha = item.opcoes.find((o) => o.rotulo === grupo.rotulo);
        const opcao = escolha && grupo.opcoes.find((o) => o.nome === escolha.escolha);
        if (!opcao && (escolha || grupo.obrigatorio)) return false;
        unit += opcao ? Number(opcao.preco) || 0 : 0;
      }
      item.adicionais.forEach((a) => { unit += a.preco; });
      item.unit = unit;
      item.nome = produto.nome;
      return true;
    });
    if (JSON.stringify(estado.carrinho) !== antes) {
      salvarCarrinho();
      mostrarToast("O cardápio mudou: confira seu carrinho.");
    }
  }

  async function atualizarLoja() {
    try { await Loja.carregar(); } catch (erro) { return; }
    conferirCarrinho();
    const foco = document.activeElement;
    if (estado.ficha || estado.rota === "dono" || (foco && foco.matches("input, textarea"))) return;
    render();
  }

  function alterarQtdCarrinho(uidItem, delta) {
    const item = estado.carrinho.find((i) => i.uid === uidItem);
    if (!item) return;
    const nova = item.qtd + delta;
    if (nova < 1 || nova > 50) return;
    const produtoItem = produtoPorId(item.produtoId);
    if (delta > 0 && produtoItem && !cabeNoEstoque(produtoItem, delta)) return;
    item.qtd = nova;
    salvarCarrinho();
    render();
  }

  function removerDoCarrinho(uidItem) {
    estado.carrinho = estado.carrinho.filter((i) => i.uid !== uidItem);
    salvarCarrinho();
    render();
  }

  /* ---------------- finalizar pedido ---------------- */
  function mensagemErro(campo) {
    return estado.erros[campo] ? `<span class="msg-erro">${esc(estado.erros[campo])}</span>` : "";
  }
  function classeErro(campo) {
    return estado.erros[campo] ? "invalido" : "";
  }

  function vistaFinalizar() {
    if (!estado.carrinho.length) {
      return `<header class="topo-pagina"><p class="olho">Finalizar</p><h1>Seu pedido</h1></header>
      <div class="carrinho-vazio">
        <div class="vazio-arte">${arte("vazio", 2)}</div>
        <h2>Seu carrinho está vazio</h2>
        <p>Escolha algo no cardápio para continuar.</p>
        <a class="btn btn-primario" href="#/cardapio">Ver cardápio</a>
      </div>`;
    }

    const status = statusCasa();
    const modo = estado.modo;
    const cliente = estado.cliente;
    const subtotal = subtotalCarrinho();
    const opcaoPagamento = (id, rotulo, ic) =>
      `<button type="button" class="pagamento ${estado.pagamento === id ? "ativo" : ""}" data-acao="pagamento" data-pag="${id}" aria-pressed="${estado.pagamento === id}">
        ${icone(ic)}<span>${rotulo}</span>
      </button>`;

    return `
    <header class="topo-pagina topo-voltar">
      <button class="btn-voltar" data-acao="voltar-carrinho" aria-label="Voltar ao carrinho">${icone("voltar")}</button>
      <div>
        <p class="olho">Finalizar</p>
        <h1>Seu pedido</h1>
      </div>
    </header>

    ${
      !status.aberto
        ? `<div class="aviso-fechado">${icone("relogio")}<p><strong>A casa está fechada agora.</strong> Seu pedido será respondido quando abrirmos (${status.proximaHora}h).</p></div>`
        : ""
    }

    <form class="checkout" id="form-checkout" novalidate>
      <section class="bloco">
        <h2 class="bloco-titulo">1. Como você quer receber?</h2>
        <div class="segmento" role="group" aria-label="Forma de recebimento">
          <button type="button" class="segmento-item ${modo === "retirada" ? "ativo" : ""}" data-acao="modo" data-modo="retirada">${icone("balcao")} Retirada no balcão</button>
          <button type="button" class="segmento-item ${modo === "entrega" ? "ativo" : ""}" data-acao="modo" data-modo="entrega">${icone("entrega")} Entrega</button>
        </div>
        ${
          modo === "entrega"
            ? `<div class="campos">
                <label class="campo">
                  <span class="campo-rotulo">Endereço</span>
                  <input class="${classeErro("endereco")}" data-campo="endereco" value="${esc(cliente.endereco)}" placeholder="Rua, número" autocomplete="street-address">
                  ${mensagemErro("endereco")}
                </label>
                <label class="campo">
                  <span class="campo-rotulo">Bairro</span>
                  <input class="${classeErro("bairro")}" data-campo="bairro" value="${esc(cliente.bairro)}" placeholder="Bairro">
                  ${mensagemErro("bairro")}
                </label>
                <label class="campo">
                  <span class="campo-rotulo">Referência <small>(opcional)</small></span>
                  <input data-campo="referencia" value="${esc(cliente.referencia)}" placeholder="Ex.: próximo à Prefeitura">
                </label>
                <p class="aviso-mini">${icone("entrega")} Taxa de entrega a combinar.</p>
              </div>`
            : `<p class="aviso-mini">${icone("mapa")} ${esc(CASA.endereco)} — ${esc(CASA.complemento)}, ${esc(CASA.referencia)}.</p>`
        }
      </section>

      <section class="bloco">
        <h2 class="bloco-titulo">2. Seus dados</h2>
        <label class="campo">
          <span class="campo-rotulo">Nome</span>
          <input class="${classeErro("nome")}" data-campo="nome" value="${esc(cliente.nome)}" placeholder="Seu nome" autocomplete="name">
          ${mensagemErro("nome")}
        </label>
        <label class="campo">
          <span class="campo-rotulo">Telefone</span>
          <input class="${classeErro("telefone")}" data-campo="telefone" value="${esc(cliente.telefone)}" placeholder="(16) 99999-9999" inputmode="tel" autocomplete="tel">
          ${mensagemErro("telefone")}
        </label>
      </section>

      <section class="bloco">
        <h2 class="bloco-titulo">3. Pagamento</h2>
        <div class="pagamentos">
          ${opcaoPagamento("pix", "Pix", "pix")}
          ${opcaoPagamento("cartao", "Cartão na entrega", "cartao")}
          ${opcaoPagamento("dinheiro", "Dinheiro", "dinheiro")}
        </div>
        ${
          estado.pagamento === "dinheiro"
            ? `<label class="check-linha">
                <input type="checkbox" data-troco-toggle ${estado.trocoAtivo ? "checked" : ""}>
                <span>Preciso de troco</span>
              </label>
              ${
                estado.trocoAtivo
                  ? `<label class="campo campo-troco">
                      <span class="campo-rotulo">Troco para</span>
                      <span class="moeda-wrap"><span>R$</span><input id="troco" class="${classeErro("troco")}" inputmode="decimal" value="${esc(estado.troco)}" placeholder="100,00"></span>
                      ${mensagemErro("troco")}
                    </label>`
                  : ""
              }`
            : ""
        }
      </section>

      <section class="bloco">
        <h2 class="bloco-titulo">4. Observações <small>(opcional)</small></h2>
        <textarea class="textarea-bloco" id="checkout-obs" maxlength="300" rows="3" placeholder="Alguma observação sobre o pedido...">${esc(estado.observacoes)}</textarea>
      </section>

      <section class="bloco resumo-pedido">
        <h2 class="bloco-titulo">Resumo</h2>
        <ul class="resumo-itens">
          ${estado.carrinho.map((item) => `<li><span>${item.qtd}x ${esc(item.nome)}</span><strong>${moeda(item.unit * item.qtd)}</strong></li>`).join("")}
        </ul>
        <div class="resumo-linha"><span>Subtotal</span><strong>${moeda(subtotal)}</strong></div>
        <div class="resumo-linha suave">
          <span>${modo === "entrega" ? "Taxa de entrega" : "Retirada no balcão"}</span>
          <span>${modo === "entrega" ? "a combinar" : "sem taxa"}</span>
        </div>
        <div class="resumo-linha total"><span>Total</span><strong>${moeda(subtotal)}</strong></div>
      </section>

      ${estado.erros.geral ? `<p class="erro-geral">${esc(estado.erros.geral)}</p>` : ""}

      <button type="button" class="btn btn-whats btn-bloco btn-enviar" data-acao="enviar-pedido">${icone("whatsapp")} Enviar pedido pelo WhatsApp</button>
      <p class="mini centro">O pedido será enviado para ${CASA.whatsappExibicao}.</p>
    </form>`;
  }

  function montarMensagemPedido() {
    const linhas = [];
    linhas.push("*Novo pedido — CreMarie Caffè e Gastronomia*");
    linhas.push(`*Cliente:* ${estado.cliente.nome.trim()} / *Telefone:* ${estado.cliente.telefone.trim()}`);
    linhas.push("*Itens do pedido*");
    estado.carrinho.forEach((item, indice) => {
      linhas.push(`${indice + 1}. ${item.qtd}x ${item.nome} — ${moeda(item.unit * item.qtd)}`);
      item.opcoes.forEach((opcao) => linhas.push(`   • ${opcao.rotulo}: ${opcao.escolha}`));
      if (item.adicionais.length) {
        linhas.push(`   • Adicionais: ${item.adicionais.map((a) => `${a.nome} (+${moeda(a.preco)})`).join(", ")}`);
      }
      linhas.push(`   • Valor unitário: ${moeda(item.unit)}`);
      if (item.obs) linhas.push(`   • Obs.: ${item.obs}`);
    });
    const subtotal = subtotalCarrinho();
    linhas.push(`*Subtotal:* ${moeda(subtotal)}`);
    if (estado.modo === "entrega") linhas.push("*Taxa de entrega:* a combinar");
    linhas.push(`*Total:* ${moeda(subtotal)}`);
    if (estado.modo === "entrega") {
      linhas.push("*Entrega*");
      linhas.push(`Endereço: ${estado.cliente.endereco.trim()}`);
      linhas.push(`Bairro: ${estado.cliente.bairro.trim()}`);
      if (estado.cliente.referencia.trim()) linhas.push(`Referência: ${estado.cliente.referencia.trim()}`);
    } else {
      linhas.push("*Retirada no balcão*");
    }
    let pagamento = { pix: "Pix", cartao: "Cartão na entrega", dinheiro: "Dinheiro" }[estado.pagamento] || "Pix";
    if (estado.pagamento === "dinheiro" && estado.trocoAtivo) {
      pagamento += ` — troco para ${moeda(valorEmReais(estado.troco))}`;
    }
    linhas.push(`*Pagamento:* ${pagamento}`);
    if (estado.observacoes.trim()) linhas.push(`*Observações:* ${estado.observacoes.trim()}`);
    return linhas.join("\n");
  }

  let enviando = false;
  async function enviarPedido() {
    if (enviando) return;
    const erros = {};
    const nome = estado.cliente.nome.trim();
    const telefoneDigitos = estado.cliente.telefone.replace(/\D/g, "");
    const subtotal = subtotalCarrinho();

    if (Loja.modo === "fechado") erros.geral = "A loja está fechada no momento. Tente mais tarde.";
    if (!estado.carrinho.length) erros.geral = "Seu carrinho está vazio.";
    if (nome.length < 2) erros.nome = "Informe seu nome.";
    if (telefoneDigitos.length < 10) erros.telefone = "Informe um telefone válido com DDD.";
    if (estado.modo === "entrega") {
      if (!estado.cliente.endereco.trim()) erros.endereco = "Informe o endereço da entrega.";
      if (!estado.cliente.bairro.trim()) erros.bairro = "Informe o bairro.";
    }
    if (estado.pagamento === "dinheiro" && estado.trocoAtivo) {
      const troco = valorEmReais(estado.troco);
      if (!troco) erros.troco = "Informe o valor do troco.";
      else if (troco <= subtotal) erros.troco = `O troco precisa ser maior que o total (${moeda(subtotal)}).`;
    }

    estado.erros = erros;
    if (Object.keys(erros).length) {
      render();
      const alvo = $(".msg-erro, .erro-geral");
      if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "center" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    let mensagem = montarMensagemPedido();
    let janela = null;
    if (Loja.online) {
      enviando = true;
      janela = window.open("", "_blank"); // aberta no toque para o celular não bloquear
      const botao = $("[data-acao='enviar-pedido']");
      if (botao) { botao.disabled = true; botao.textContent = "Enviando..."; }
      let problema = "";
      try {
        const c = estado.cliente;
        const feito = await Loja.criarPedido({
          cliente: nome,
          telefone: telefoneDigitos,
          modo: estado.modo,
          endereco: estado.modo === "entrega" ? [c.endereco, c.bairro, c.referencia].map((x) => x.trim()).filter(Boolean).join(" — ") : "",
          pagamento: { pix: "Pix", cartao: "Cartão na entrega", dinheiro: "Dinheiro" }[estado.pagamento] + (estado.pagamento === "dinheiro" && estado.trocoAtivo ? ` (troco para ${moeda(valorEmReais(estado.troco))})` : ""),
          observacoes: estado.observacoes.trim(),
          total: subtotal,
          itens: estado.carrinho.map(({ produtoId, qtd, opcoes, adicionais, obs }) => ({ produtoId, qtd, opcoes, adicionais, obs }))
        });
        mensagem = mensagem.replace("*Novo pedido", `*Novo pedido #${feito.numero}`);
      } catch (erro) {
        const m = erro.message || "";
        if (m.startsWith("ESGOTADO:")) problema = `${m.slice(9)} não tem essa quantidade em estoque.`;
        else if (m === "PRECO" || m === "INDISPONIVEL") problema = "O cardápio mudou. Confira seu carrinho e envie de novo.";
        else if (m === "LOJA_FECHADA") problema = "A loja está fechada no momento. Tente mais tarde.";
        else if (m === "MUITOS") problema = "Muitos pedidos seguidos. Espere alguns minutos.";
        /* banco fora do ar: o pedido segue só pelo WhatsApp */
      }
      enviando = false;
      if (problema) {
        if (janela) janela.close();
        await Loja.carregar().catch(() => {});
        conferirCarrinho();
        estado.erros = { geral: problema };
        render();
        const alvo = $(".erro-geral");
        if (alvo) alvo.scrollIntoView({ block: "center" });
        else mostrarToast(problema);
        return;
      }
    }
    const url = linkWhatsApp(mensagem);
    estado.confirmacao = { total: subtotal, nome, modo: estado.modo, url };
    estado.carrinho = [];
    salvarCarrinho();
    estado.observacoes = "";
    estado.troco = "";
    estado.trocoAtivo = false;
    estado.erros = {};
    if (janela) { janela.opener = null; janela.location.href = url; }
    else window.open(url, "_blank", "noopener");
    ir("confirmacao");
    Loja.carregar().catch(() => {});
  }

  function vistaConfirmacao() {
    const confirmacao = estado.confirmacao;
    if (!confirmacao) {
      return `<header class="topo-pagina"><p class="olho">Pedido</p><h1>Nenhum pedido recente</h1></header>
      <div class="carrinho-vazio">
        <div class="vazio-arte">${arte("vazio", 2)}</div>
        <h2>Nada por aqui ainda</h2>
        <p>Quando você enviar um pedido, o resumo aparece nesta tela.</p>
        <a class="btn btn-primario" href="#/cardapio">Ver cardápio</a>
      </div>`;
    }
    return `<div class="confirmacao">
      <div class="confirmacao-icone">${icone("check")}</div>
      <p class="olho">Pedido enviado</p>
      <h1>Obrigado, ${esc(primeiroNome(confirmacao.nome))}!</h1>
      <p>Seu pedido de <strong>${moeda(confirmacao.total)}</strong> foi aberto no WhatsApp da CreMarie. ${confirmacao.modo === "entrega" ? "A taxa de entrega será combinada no atendimento." : "A retirada é no balcão."}</p>
      <div class="confirmacao-acoes">
        <a class="btn btn-primario" href="#/cardapio">Voltar ao cardápio</a>
        <a class="btn btn-contorno" href="${confirmacao.url}" target="_blank" rel="noopener">${icone("whatsapp")} Abrir o WhatsApp</a>
      </div>
      <p class="mini">Se a janela do WhatsApp não abriu, use o botão acima.</p>
    </div>`;
  }

  /* ---------------- ficha do item ---------------- */
  function calcularUnitario(produto, ficha) {
    let valor = produto.preco || 0;
    (produto.grupos || []).forEach((grupo) => {
      const indice = ficha.selecoes[grupo.id];
      if (indice == null) return;
      const opcao = grupo.opcoes[indice];
      if (opcao) valor += Number(opcao.preco) || 0;
    });
    ficha.adicionais.forEach((id) => {
      const adicional = ADICIONAIS.find((a) => a.id === id);
      if (adicional) valor += adicional.preco;
    });
    return valor;
  }

  function abrirFicha(id) {
    const produto = produtoPorId(id);
    if (!produto) return;
    estado.ficha = { produtoId: id, qtd: 1, selecoes: {}, adicionais: [], obs: "" };
    renderFicha(true);
    document.body.classList.add("sem-rolagem");
    try {
      history.pushState({ ficha: true }, "");
    } catch (erro) {
      /* sem histórico disponível: o botão fechar continua funcionando */
    }
    setTimeout(() => {
      const fechar = $(".ficha-fechar");
      if (fechar) fechar.focus({ preventScroll: true });
    }, 90);
  }

  function fecharFicha(usarHistorico = true) {
    if (!estado.ficha) return;
    estado.ficha = null;
    const raiz = $("#sheet-root");
    if (raiz) raiz.innerHTML = "";
    document.body.classList.remove("sem-rolagem");
    if (usarHistorico && history.state && history.state.ficha) history.back();
  }

  function renderFicha(animar = false) {
    const raiz = $("#sheet-root");
    const ficha = estado.ficha;
    if (!raiz) return;
    if (!ficha) {
      raiz.innerHTML = "";
      return;
    }
    const produto = produtoPorId(ficha.produtoId);
    if (!produto) {
      raiz.innerHTML = "";
      return;
    }
    const consultar = produto.preco == null;
    const categoria = categoriaDoProduto(produto);
    const grupos = (produto.grupos || [])
      .map(
        (grupo) => `<div class="ficha-grupo" data-grupo="${grupo.id}">
          <div class="ficha-grupo-topo">
            <h3>${esc(grupo.titulo)}</h3>
            <span class="ficha-obrig">${grupo.obrigatorio ? "Escolha 1" : "Opcional"}</span>
          </div>
          <div class="ficha-opcoes">
            ${grupo.opcoes
              .map(
                (opcao, indice) => `<label class="opcao ${ficha.selecoes[grupo.id] === indice ? "marcada" : ""}">
                  <input type="radio" name="grupo-${grupo.id}" value="${indice}" data-grupo-opt="${grupo.id}" ${ficha.selecoes[grupo.id] === indice ? "checked" : ""}>
                  <span class="opcao-marca" aria-hidden="true"></span>
                  <span class="opcao-nome">${esc(opcao.nome)}</span>
                  ${opcao.preco ? `<span class="opcao-preco">+ ${moeda(opcao.preco)}</span>` : ""}
                </label>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("");

    const adicionais = produto.adicionais
      ? `<div class="ficha-grupo">
          <div class="ficha-grupo-topo">
            <h3>Adicionais</h3>
            <span class="ficha-obrig">Opcional</span>
          </div>
          <div class="ficha-opcoes">
            ${ADICIONAIS.map(
              (adicional) => `<label class="opcao ${ficha.adicionais.includes(adicional.id) ? "marcada" : ""}">
                <input type="checkbox" value="${adicional.id}" data-adicional ${ficha.adicionais.includes(adicional.id) ? "checked" : ""}>
                <span class="opcao-marca quadrada" aria-hidden="true"></span>
                <span class="opcao-nome">${esc(adicional.nome)}</span>
                <span class="opcao-preco">+ ${moeda(adicional.preco)}</span>
              </label>`
            ).join("")}
          </div>
        </div>`
      : "";

    const unitario = calcularUnitario(produto, ficha);

    raiz.innerHTML = `<div class="ficha-backdrop" data-acao="fechar-item"></div>
    <section class="ficha ${animar ? "animar" : ""}" role="dialog" aria-modal="true" aria-labelledby="ficha-titulo">
      <div class="ficha-arte ${produto.foto ? "com-foto" : ""}">
        ${produto.foto ? `<img class="ficha-fundo" src="${esc(produto.foto)}" alt="" aria-hidden="true">` : ""}
        ${midia(produto, produto.arte || categoria.arte, hashSimples(produto.id))}
        <button class="ficha-fechar" data-acao="fechar-item" aria-label="Fechar">${icone("fechar")}</button>
        <span class="ficha-cat">${esc(categoria.nome)}</span>
      </div>
      <div class="ficha-corpo">
        <h2 class="ficha-titulo" id="ficha-titulo">${esc(produto.nome)}</h2>
        <p class="ficha-desc">${esc(produto.detalhes || produto.desc)}</p>
        <p class="ficha-preco ${consultar ? "consultar" : ""}" id="ficha-preco">${consultar ? esc(produto.nota || "Consultar") : moeda(unitario)}</p>
        ${seloEstoque(produto)}
        ${grupos}
        ${adicionais}
        <label class="campo ficha-obs">
          <span class="campo-rotulo">Observação <small>(opcional)</small></span>
          <textarea maxlength="140" data-ficha-obs placeholder="Ex.: sem canudo, sem açúcar...">${esc(ficha.obs)}</textarea>
          <span class="contador" id="contador-obs">${ficha.obs.length}/140</span>
        </label>
      </div>
      <footer class="ficha-rodape">
        ${
          Loja.esgotado(produto)
            ? `<button class="btn btn-contorno btn-bloco" disabled>Esgotado</button>`
            : consultar
            ? `<button class="btn btn-whats btn-bloco" data-acao="consultar-ficha">${icone("whatsapp")} Consultar no WhatsApp</button>`
            : `<div class="stepper">
                <button data-acao="ficha-menos" aria-label="Diminuir quantidade" ${ficha.qtd <= 1 ? "disabled" : ""}>${icone("menos")}</button>
                <span id="ficha-qtd">${ficha.qtd}</span>
                <button data-acao="ficha-mais" aria-label="Aumentar quantidade">${icone("mais")}</button>
              </div>
              <button class="btn btn-primario ficha-add" data-acao="adicionar-carrinho">Adicionar · <span id="ficha-total">${moeda(unitario * ficha.qtd)}</span></button>`
        }
      </footer>
    </section>`;
  }

  function atualizarTotalFicha() {
    const ficha = estado.ficha;
    if (!ficha) return;
    const produto = produtoPorId(ficha.produtoId);
    if (!produto) return;
    const unitario = calcularUnitario(produto, ficha);
    const total = $("#ficha-total");
    if (total) total.textContent = moeda(unitario * ficha.qtd);
    const preco = $("#ficha-preco");
    if (preco && produto.preco != null) preco.textContent = moeda(unitario);
  }

  function atualizarQtdFicha() {
    const ficha = estado.ficha;
    if (!ficha) return;
    const qtd = $("#ficha-qtd");
    if (qtd) qtd.textContent = ficha.qtd;
    const menos = $("[data-acao='ficha-menos']");
    if (menos) menos.disabled = ficha.qtd <= 1;
    atualizarTotalFicha();
  }

  function adicionarFichaAoCarrinho() {
    const ficha = estado.ficha;
    if (!ficha) return;
    const produto = produtoPorId(ficha.produtoId);
    if (!produto) return;
    if (produto.preco == null) {
      consultarFicha();
      return;
    }
    if (!cabeNoEstoque(produto, ficha.qtd)) return;
    const faltando = (produto.grupos || []).filter(
      (grupo) => grupo.obrigatorio && ficha.selecoes[grupo.id] == null
    );
    if (faltando.length) {
      faltando.forEach((grupo) => {
        const el = $(`[data-grupo="${grupo.id}"]`);
        if (el) el.classList.add("grupo-erro");
      });
      mostrarToast("Escolha as opções obrigatórias.");
      const primeiro = $(`[data-grupo="${faltando[0].id}"]`);
      if (primeiro) primeiro.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const opcoes = [];
    (produto.grupos || []).forEach((grupo) => {
      const indice = ficha.selecoes[grupo.id];
      if (indice == null) return;
      opcoes.push({ rotulo: grupo.rotulo, escolha: grupo.opcoes[indice].nome });
    });
    const adicionais = ficha.adicionais.map((id) => {
      const adicional = ADICIONAIS.find((a) => a.id === id);
      return { nome: adicional.nome, preco: adicional.preco };
    });

    estado.carrinho.push({
      uid: uid(),
      produtoId: produto.id,
      nome: produto.nome,
      cat: produto.cat,
      arte: produto.arte || categoriaDoProduto(produto).arte,
      foto: produto.foto || null,
      qtd: ficha.qtd,
      unit: calcularUnitario(produto, ficha),
      opcoes,
      adicionais,
      obs: ficha.obs.trim()
    });
    salvarCarrinho();
    fecharFicha(true);
    renderNav();
    renderBarraCarrinho();
    mostrarToast("Adicionado ao carrinho.");
  }

  function consultarFicha() {
    const ficha = estado.ficha;
    if (!ficha) return;
    const produto = produtoPorId(ficha.produtoId);
    if (!produto) return;
    const escolhas = (produto.grupos || [])
      .map((grupo) => {
        const indice = ficha.selecoes[grupo.id];
        return indice != null ? `${grupo.rotulo}: ${grupo.opcoes[indice].nome}` : null;
      })
      .filter(Boolean);
    const detalhe = escolhas.length ? ` (${escolhas.join(" · ")})` : "";
    const mensagem =
      produto.preco == null
        ? `Olá! Gostaria de consultar o valor de ${produto.nome}${detalhe} na CreMarie Caffè e Gastronomia.`
        : `Olá! Gostaria de fazer um pedido de ${produto.nome}${detalhe} na CreMarie Caffè e Gastronomia.`;
    abrirWhatsApp(mensagem);
  }

  /* ---------------- eventos ---------------- */
  document.addEventListener("click", (evento) => {
    const alvo = evento.target.closest("[data-acao]");
    if (!alvo) return;
    const acao = alvo.dataset.acao;
    switch (acao) {
      case "abrir-item":
        abrirFicha(alvo.dataset.id);
        break;
      case "fechar-item":
        fecharFicha(true);
        break;
      case "ficha-menos":
        if (estado.ficha && estado.ficha.qtd > 1) {
          estado.ficha.qtd -= 1;
          atualizarQtdFicha();
        }
        break;
      case "ficha-mais":
        if (estado.ficha) {
          estado.ficha.qtd += 1;
          atualizarQtdFicha();
        }
        break;
      case "adicionar-carrinho":
        adicionarFichaAoCarrinho();
        break;
      case "consultar-ficha":
        consultarFicha();
        break;
      case "filtrar-categoria":
        estado.filtroCategoria = alvo.dataset.valor;
        atualizarLista();
        break;
      case "filtrar-preco":
        estado.filtroPreco = alvo.dataset.valor;
        atualizarLista();
        break;
      case "limpar-busca": {
        estado.busca = "";
        const campo = $("#busca-cardapio");
        if (campo) campo.value = "";
        atualizarLista();
        break;
      }
      case "limpar-filtros":
        estado.busca = "";
        estado.filtroCategoria = "todas";
        estado.filtroPreco = "todos";
        render();
        break;
      case "ver-categoria":
        estado.filtroCategoria = alvo.dataset.cat;
        estado.filtroPreco = "todos";
        estado.busca = "";
        ir("cardapio");
        break;
      case "cart-mais":
        alterarQtdCarrinho(alvo.dataset.uid, 1);
        break;
      case "cart-menos":
        alterarQtdCarrinho(alvo.dataset.uid, -1);
        break;
      case "cart-remover":
        removerDoCarrinho(alvo.dataset.uid);
        break;
      case "limpar-carrinho":
        estado.limparConfirmando = true;
        render();
        break;
      case "limpar-confirmar":
        estado.carrinho = [];
        estado.limparConfirmando = false;
        salvarCarrinho();
        render();
        mostrarToast("Carrinho esvaziado.");
        break;
      case "limpar-cancelar":
        estado.limparConfirmando = false;
        render();
        break;
      case "continuar":
        if (estado.carrinho.length) ir("finalizar");
        break;
      case "voltar-carrinho":
        ir("carrinho");
        break;
      case "modo":
        estado.modo = alvo.dataset.modo === "entrega" ? "entrega" : "retirada";
        salvarStorage(CHAVES.modo, estado.modo);
        render();
        break;
      case "pagamento":
        estado.pagamento = alvo.dataset.pag;
        render();
        break;
      case "enviar-pedido":
        enviarPedido();
        break;
      case "consultar-encomenda":
        consultarEncomenda();
        break;
      default:
        break;
    }
  });

  document.addEventListener("input", (evento) => {
    const el = evento.target;
    if (el.id === "busca-cardapio") {
      estado.busca = el.value;
      atualizarLista();
      return;
    }
    if (el.dataset.cartNote) {
      const item = estado.carrinho.find((i) => i.uid === el.dataset.cartNote);
      if (item) {
        item.obs = el.value.slice(0, 140);
        salvarCarrinho();
      }
      return;
    }
    if (el.dataset.campo) {
      const campo = el.dataset.campo;
      if (campo === "telefone") {
        el.value = mascaraTelefone(el.value);
        estado.cliente.telefone = el.value;
      } else {
        estado.cliente[campo] = el.value;
      }
      salvarCliente();
      if (estado.erros[campo]) {
        delete estado.erros[campo];
        el.classList.remove("invalido");
        const aviso = el.closest(".campo") ? el.closest(".campo").querySelector(".msg-erro") : null;
        if (aviso) aviso.remove();
      }
      return;
    }
    if (el.id === "troco") {
      el.value = mascaraValor(el.value);
      estado.troco = el.value;
      if (estado.erros.troco) {
        delete estado.erros.troco;
        el.classList.remove("invalido");
        const aviso = el.closest(".campo") ? el.closest(".campo").querySelector(".msg-erro") : null;
        if (aviso) aviso.remove();
      }
      return;
    }
    if (el.id === "checkout-obs") {
      estado.observacoes = el.value.slice(0, 300);
      return;
    }
    if (el.matches("[data-ficha-obs]") && estado.ficha) {
      estado.ficha.obs = el.value.slice(0, 140);
      const contador = $("#contador-obs");
      if (contador) contador.textContent = `${estado.ficha.obs.length}/140`;
    }
  });

  document.addEventListener("change", (evento) => {
    const el = evento.target;
    if (el.matches("[data-grupo-opt]") && estado.ficha) {
      estado.ficha.selecoes[el.dataset.grupoOpt] = Number(el.value);
      $$(`input[name="${el.name}"]`).forEach((input) => {
        const rotulo = input.closest(".opcao");
        if (rotulo) rotulo.classList.toggle("marcada", input.checked);
      });
      const grupo = el.closest(".ficha-grupo");
      if (grupo) grupo.classList.remove("grupo-erro");
      atualizarTotalFicha();
      return;
    }
    if (el.matches("[data-adicional]") && estado.ficha) {
      const id = el.value;
      const lista = estado.ficha.adicionais;
      const posicao = lista.indexOf(id);
      if (el.checked && posicao < 0) lista.push(id);
      if (!el.checked && posicao >= 0) lista.splice(posicao, 1);
      const rotulo = el.closest(".opcao");
      if (rotulo) rotulo.classList.toggle("marcada", el.checked);
      atualizarTotalFicha();
      return;
    }
    if (el.matches("[data-troco-toggle]")) {
      estado.trocoAtivo = el.checked;
      if (!el.checked) estado.troco = "";
      render();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && estado.ficha) {
      fecharFicha(true);
      return;
    }
    if (
      (evento.key === "Enter" || evento.key === " ") &&
      evento.target.matches(".item-card[data-id]")
    ) {
      evento.preventDefault();
      abrirFicha(evento.target.dataset.id);
    }
  });

  window.addEventListener("popstate", () => {
    if (estado.ficha) fecharFicha(false);
  });

  window.addEventListener("hashchange", () => {
    fecharFicha(false);
    render();
    window.scrollTo(0, 0);
  });

  window.CreMarie = {
    esc, moeda, normalizar, valorEmReais, icone, render,
    toast: mostrarToast,
    rota: rotaDoHash,
    linkTel: (t) => { const n = String(t).replace(/\D/g, ""); return `<a href="https://wa.me/${n.length > 11 ? n : "55" + n}" target="_blank" rel="noopener">${esc(mascaraTelefone(n))}</a>`; }
  };

  /* ---------------- início ---------------- */
  render();
  atualizarLoja();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) atualizarLoja(); });

  if ("serviceWorker" in navigator) {
    const local = ["localhost", "127.0.0.1"].includes(location.hostname);
    if (location.protocol === "https:" || local) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {
          /* sem service worker o app continua funcionando normalmente */
        });
      });
    }
  }
})();
