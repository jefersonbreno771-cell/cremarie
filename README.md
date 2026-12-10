# CreMarie Caffè e Gastronomia

Aplicativo de cardápio digital, pedidos e encomendas da CreMarie Caffè e Gastronomia, em Dourado/SP.

**Essência inesquecível. Sabores que falam por nós.**

## Como abrir

- No computador: abra o arquivo `index.html` no navegador.
- No celular: publique a pasta em um endereço com HTTPS e acesse pelo navegador.
- Para testar localmente com servidor: qualquer servidor estático na pasta do projeto (por exemplo, `npx serve` ou a extensão Live Server do VS Code).

## Android e iOS

O app é um site responsivo (PWA) e funciona nos dois sistemas, no navegador:

- **Android (Chrome):** menu do navegador → **Adicionar à tela inicial** / **Instalar aplicativo**.
- **iPhone e iPad (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.

Ele não é um aplicativo nativo de loja. Se um dia fizer sentido publicar na Google Play ou na App Store, o mesmo código pode ser empacotado (por exemplo, com Capacitor).

Depois da primeira visita, o service worker (`sw.js`) guarda o app no aparelho: ele abre mesmo sem internet, e o cardápio se atualiza sozinho quando a conexão volta.

## Estrutura

```
index.html            ponto de entrada
css/styles.css        visual da marca
js/data.js            dados da casa, cardápio e preços
js/arte.js            ilustrações em SVG
js/icones.js          ícones em SVG
js/app.js             telas, carrinho, pedido e encomendas
assets/               logo e ícones do app
assets/fonts/         fontes Archivo e Space Mono (licença SIL OFL), guardadas no app para funcionar offline
assets/fotos/         fotos da home (troque por fotos reais da casa e ajuste fotoHero/fotoSorvete em js/data.js)
manifest.webmanifest  dados de instalação (PWA)
sw.js                 cache para uso offline
```

## Atualizar o cardápio

Tudo fica em `js/data.js`.

- Cada item tem `id`, `cat`, `nome`, `preco`, `desc` e, opcionalmente, `detalhes` e `grupos`.
- **Item sem preço:** omita `preco` e use `nota: "Consultar"` (ou outro texto, como "Consulte o valor").
- **Opções obrigatórias:** use um grupo com `obrigatorio: true` e a lista de `opcoes`. Para acréscimo de preço, coloque `preco` na opção.
- **Adicionais:** marque `adicionais: true` no item (usado nos lanches).
- **Categorias:** edite `CATEGORIAS` para mudar nomes ou ordem.
- **Destaques da home:** edite `DESTAQUES` com os `id` dos itens.

### Estoque

O controle de estoque fica na Área do Proprietário (link no rodapé da home). Com `ESTOQUE_ALERTA` unidades ou menos (padrão: 5, em `js/data.js`), o cliente vê "Últimas X unidades" no item e o painel do dono mostra o alerta de reposição.

### Fotos

O jeito mais fácil: na Área do Proprietário, aba **Cardápio** → **Editar** no item → **Foto**. A foto é reduzida e enviada sozinha.

Pelo código também dá:

O app já vem com ilustrações autorais (nada quebra). Quando a casa tiver fotos, basta acrescentar o caminho:

```js
// em um produto
foto: "assets/fotos/combo.jpg"

// em uma categoria
foto: "assets/fotos/lanches.jpg"

// na capa da home, dentro de CASA
fotoCapa: "assets/fotos/capa.jpg"
```

## Pedidos

- O pedido é montado no próprio aparelho e enviado pelo WhatsApp **(16) 99754-0121**.
- O app não processa pagamentos; o pagamento é combinado no atendimento.
- O carrinho, o nome, o telefone e o endereço ficam salvos no aparelho do cliente para o próximo pedido.

## Contato da casa

- Endereço: Rua Santos Dumont, 397 — Centro, Dourado/SP, na lateral da Prefeitura
- WhatsApp: (16) 99754-0121 · Telefone: (16) 99643-7793
- Instagram: [@cremariecaffeegastronomia](https://www.instagram.com/cremariecaffeegastronomia)
- Facebook: [cremarie.gastronomia](https://www.facebook.com/cremarie.gastronomia)
