/* Ilustrações autorais em SVG, nas cores da casa.
   Nenhuma imagem externa: nada quebra, mesmo sem internet. */

let __arteSeq = 0;
function __uidArte(prefixo) {
  __arteSeq += 1;
  return `${prefixo}${__arteSeq}`;
}

const ART = {
  creme: "#fbf8f4",
  areia: "#efe2d3",
  turquesa: "#1c807f",
  turquesaClaro: "#d6f4f2",
  turquesaMedio: "#7cc8c3",
  cafe: "#4a3028",
  cafeClaro: "#8a6253",
  dourado: "#d9a441",
  terracota: "#c9704e",
  verde: "#7c9a6d",
  branco: "#ffffff",
  rosa: "#f0c4bb"
};

const __sombra = `<ellipse cx="200" cy="250" rx="104" ry="15" fill="${ART.cafe}" opacity=".08"/>`;

function __fundoArte(semente = 0) {
  const combos = [
    ["#d6f4f2", "#fbf8f4"],
    ["#fbf8f4", "#eee1d2"],
    ["#dff5f3", "#f8eee3"]
  ];
  const [a, b] = combos[semente % combos.length];
  const id = __uidArte("grad");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#${id})"/>
    <circle cx="${318 - (semente % 3) * 14}" cy="58" r="52" fill="${ART.turquesa}" opacity=".08"/>
    <circle cx="54" cy="252" r="66" fill="${ART.dourado}" opacity=".1"/>`;
}

function __arteCafe() {
  return `
    ${__sombra}
    <ellipse cx="193" cy="238" rx="108" ry="16" fill="${ART.branco}"/>
    <ellipse cx="193" cy="235" rx="88" ry="11" fill="${ART.areia}" opacity=".8"/>
    <path d="M124 156h138l-13 63a25 25 0 0 1-24.5 20h-63A25 25 0 0 1 137 219z" fill="${ART.branco}"/>
    <path d="M124 156h138l-3.4 17H127.4z" fill="#f2e8dc"/>
    <path d="M260 170h12a27 27 0 0 1 0 54h-16" fill="none" stroke="${ART.branco}" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="193" cy="156" rx="69" ry="12.5" fill="${ART.cafe}"/>
    <ellipse cx="193" cy="154" rx="55" ry="8.5" fill="#7d4a36"/>
    <path d="M164 124c-8-12 8-16 0-28M193 120c-8-12 8-16 0-28M222 124c-8-12 8-16 0-28" stroke="${ART.turquesa}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".5"/>
    <g transform="translate(303 228) rotate(-22)">
      <ellipse rx="14" ry="9.5" fill="${ART.cafe}"/>
      <path d="M-10 0c4-4 9-4 13 0" stroke="${ART.creme}" stroke-width="1.7" fill="none"/>
    </g>
    <g transform="translate(292 251) rotate(18)">
      <ellipse rx="12" ry="8" fill="${ART.cafe}" opacity=".85"/>
      <path d="M-8 0c3-3 7-3 10 0" stroke="${ART.creme}" stroke-width="1.5" fill="none"/>
    </g>`;
}

function __arteAlmoco() {
  return `
    ${__sombra}
    <circle cx="200" cy="162" r="106" fill="${ART.branco}"/>
    <circle cx="200" cy="162" r="106" fill="none" stroke="#eee1d2" stroke-width="2"/>
    <circle cx="200" cy="162" r="83" fill="#f6ecdf"/>
    <path d="M148 182c-2-38 22-64 52-64s54 26 52 64" fill="${ART.dourado}" opacity=".9"/>
    <path d="M142 184c11-9 22-9 33 0s22 9 33 0 22-9 33 0 22 9 33 0" fill="none" stroke="#c98f2f" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 200c11-8 22-8 33 0s22 8 33 0 22-8 33 0" fill="none" stroke="#c98f2f" stroke-width="7" stroke-linecap="round" opacity=".8"/>
    <circle cx="167" cy="168" r="11" fill="${ART.terracota}"/>
    <circle cx="232" cy="174" r="10" fill="${ART.terracota}" opacity=".9"/>
    <path d="M206 154c8-9 17-7 19 0-9 4-16 3-19 0z" fill="${ART.verde}"/>
    <path d="M180 188c-8-7-7-15 0-18 4 8 4 14 0 18z" fill="${ART.verde}"/>
    <path d="M96 118v88M88 118v24a8 8 0 0 0 16 0v-24M96 142v64" stroke="${ART.cafeClaro}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M304 118v88M304 118c0 0 12 6 12 20s-12 22-12 22" stroke="${ART.cafeClaro}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}

function __arteCappuccino() {
  return `
    ${__sombra}
    <ellipse cx="198" cy="240" rx="112" ry="16" fill="${ART.branco}"/>
    <path d="M118 158h164l-15 62a26 26 0 0 1-25.5 20h-83A26 26 0 0 1 133 220z" fill="${ART.branco}"/>
    <path d="M118 158h164l-3.6 16H121.6z" fill="#f2e8dc"/>
    <path d="M276 172h10a28 28 0 0 1 0 56h-16" fill="none" stroke="${ART.branco}" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="200" cy="158" rx="82" ry="14" fill="#e6d2bd"/>
    <ellipse cx="200" cy="156" rx="72" ry="11" fill="#f4e6d4"/>
    <path d="M200 175c-9-8-22-3-22 8 0 10 22 21 22 21s22-11 22-21c0-11-13-16-22-8z" fill="${ART.cafe}" opacity=".8"/>
    <path d="M168 124c-7-11 7-15 0-26M200 120c-7-11 7-15 0-26M232 124c-7-11 7-15 0-26" stroke="${ART.turquesa}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".5"/>`;
}

function __arteChocolate() {
  return `
    ${__sombra}
    <path d="M132 148h136v70a30 30 0 0 1-30 30h-76a30 30 0 0 1-30-30z" fill="${ART.cafe}"/>
    <path d="M268 166h12a26 26 0 0 1 0 52h-16" fill="none" stroke="${ART.cafe}" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="200" cy="148" rx="68" ry="14" fill="#5e3c31"/>
    <ellipse cx="200" cy="146" rx="56" ry="10" fill="#3a241e"/>
    <path d="M154 136c0-16 14-24 26-20 4-14 26-16 34-4 14-6 30 2 30 16 0 8-6 12-12 12h-66c-7 0-12-4-12-4z" fill="${ART.creme}"/>
    <path d="M158 128c-10-4-12-14-4-18 8-4 14 2 14 2" fill="${ART.creme}"/>
    <path d="M162 120c18 6 44 8 72 2" stroke="${ART.cafe}" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>
    <rect x="174" y="126" width="16" height="12" rx="4" fill="#f7d9c8"/>
    <rect x="196" y="122" width="16" height="12" rx="4" fill="#f7d9c8"/>
    <path d="M188 206c-6-8 4-12 0-20M212 206c-6-8 4-12 0-20" stroke="${ART.creme}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".3"/>`;
}

function __arteSuco() {
  return `
    ${__sombra}
    <path d="M152 116h96l-11 124h-74z" fill="#eaf7f6" opacity=".85"/>
    <path d="M158 146h84l-8 94h-68z" fill="${ART.dourado}" opacity=".85"/>
    <path d="M158 146h84l-1.6 18h-80.8z" fill="#e8b45e"/>
    <rect x="215" y="82" width="10" height="128" rx="5" fill="${ART.turquesa}" transform="rotate(9 220 146)"/>
    <path d="M152 116h96" stroke="${ART.turquesa}" stroke-width="5" stroke-linecap="round"/>
    <path d="M166 160h8v42h-8zM190 170h8v50h-8z" fill="${ART.branco}" opacity=".3"/>
    <circle cx="276" cy="154" r="36" fill="#f0a53c"/>
    <circle cx="276" cy="154" r="27" fill="#f8c766"/>
    <path d="M276 154V127M276 154l16-9M276 154l16 9M276 154v27M276 154l-16 9M276 154l-16-9" stroke="#f0a53c" stroke-width="3" stroke-linecap="round"/>
    <path d="M300 120c10-8 22-4 24 6-10 6-21 4-24-6z" fill="${ART.verde}"/>
    <rect x="172" y="178" width="26" height="26" rx="6" fill="${ART.branco}" opacity=".28" transform="rotate(-12 185 191)"/>
    <rect x="196" y="196" width="22" height="22" rx="5" fill="${ART.branco}" opacity=".22" transform="rotate(14 207 207)"/>`;
}

function __arteMilkshake() {
  return `
    ${__sombra}
    <path d="M146 112h108l-13 130h-82z" fill="${ART.branco}" opacity=".9"/>
    <path d="M151 142h98l-9 96h-80z" fill="${ART.rosa}"/>
    <path d="M151 142h98l-1.5 14h-95z" fill="#f8d7d0"/>
    <path d="M162 122c2-22 18-30 38-30s36 8 38 30c-10 14-66 14-76 0z" fill="${ART.creme}"/>
    <circle cx="176" cy="104" r="18" fill="${ART.creme}"/>
    <circle cx="202" cy="94" r="22" fill="${ART.creme}"/>
    <circle cx="228" cy="108" r="16" fill="${ART.creme}"/>
    <circle cx="202" cy="78" r="10" fill="${ART.terracota}"/>
    <path d="M205 70c0-8 6-12 12-10" stroke="${ART.verde}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <rect x="218" y="52" width="9" height="98" rx="4.5" fill="${ART.turquesa}" transform="rotate(8 222 100)"/>
    <path d="M166 168h8v38h-8z" fill="${ART.branco}" opacity=".35"/>
    <circle cx="184" cy="180" r="3" fill="${ART.turquesa}" opacity=".55"/>
    <circle cx="208" cy="200" r="3" fill="${ART.dourado}" opacity=".7"/>
    <circle cx="196" cy="160" r="2.6" fill="${ART.turquesa}" opacity=".5"/>
    <circle cx="220" cy="172" r="2.6" fill="${ART.terracota}" opacity=".6"/>`;
}

function __arteFrappuccino() {
  return `
    ${__sombra}
    <path d="M156 130h88l-11 110h-66z" fill="#f3e6d7"/>
    <path d="M160 160h80l-8 74h-64z" fill="#c98f6a"/>
    <path d="M160 160h80l-1.4 14h-77.2z" fill="#e2b391"/>
    <path d="M150 130h100c0-18-22-30-50-30s-50 12-50 30z" fill="${ART.branco}"/>
    <path d="M168 104c2-16 14-24 32-24s30 8 32 24c-8 10-56 10-64 0z" fill="${ART.creme}"/>
    <circle cx="186" cy="84" r="14" fill="${ART.creme}"/>
    <circle cx="208" cy="78" r="16" fill="${ART.creme}"/>
    <circle cx="226" cy="88" r="12" fill="${ART.creme}"/>
    <rect x="210" y="44" width="9" height="76" rx="4.5" fill="${ART.turquesa}" transform="rotate(-9 214 82)"/>
    <path d="M170 122c16 8 42 8 62 0" stroke="${ART.cafe}" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M172 170h7v34h-7z" fill="${ART.branco}" opacity=".35"/>
    <circle cx="196" cy="184" r="2.8" fill="${ART.cafe}" opacity=".4"/>
    <circle cx="216" cy="200" r="2.8" fill="${ART.cafe}" opacity=".4"/>`;
}

function __arteBebida() {
  return `
    ${__sombra}
    <path d="M160 96h30v18c10 6 16 16 16 28v94h-62v-94c0-12 6-22 16-28z" fill="${ART.cafe}"/>
    <path d="M160 96h30v18c-6 4-24 4-30 0z" fill="#5e3c31"/>
    <rect x="152" y="160" width="46" height="42" rx="8" fill="${ART.turquesaClaro}"/>
    <path d="M166 176h18M166 186h12" stroke="${ART.turquesa}" stroke-width="3" stroke-linecap="round"/>
    <path d="M240 128h50v102a14 14 0 0 1-14 14h-22a14 14 0 0 1-14-14z" fill="${ART.branco}" opacity=".8"/>
    <path d="M243 162h44v60a12 12 0 0 1-12 12h-20a12 12 0 0 1-12-12z" fill="${ART.dourado}" opacity=".7"/>
    <path d="M243 162h44" stroke="${ART.branco}" stroke-width="4"/>
    <circle cx="256" cy="184" r="3" fill="${ART.branco}" opacity=".7"/>
    <circle cx="272" cy="198" r="2.5" fill="${ART.branco}" opacity=".7"/>
    <circle cx="262" cy="212" r="2" fill="${ART.branco}" opacity=".7"/>
    <path d="M276 116c10-6 20-2 22 6-9 6-19 4-22-6z" fill="${ART.verde}"/>
    <path d="M200 260h160" stroke="${ART.cafe}" opacity=".08" stroke-width="10" stroke-linecap="round"/>`;
}

function __arteSorvete() {
  return `
    ${__sombra}
    <path d="M178 160h44l-22 88z" fill="${ART.dourado}"/>
    <path d="M178 160h44l-22 88z" fill="none" stroke="#c98f2f" stroke-width="2"/>
    <path d="M184 172l30 14M188 190l22 10M192 208l14 6M178 178l30-12M174 196l24-10" stroke="#c98f2f" stroke-width="2.5" opacity=".65"/>
    <circle cx="180" cy="140" r="40" fill="${ART.rosa}"/>
    <circle cx="222" cy="140" r="40" fill="${ART.creme}"/>
    <circle cx="201" cy="106" r="38" fill="${ART.turquesaMedio}"/>
    <circle cx="201" cy="70" r="10" fill="${ART.terracota}"/>
    <path d="M204 62c0-8 6-12 12-10" stroke="${ART.verde}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="186" cy="96" r="3" fill="${ART.branco}" opacity=".7"/>
    <circle cx="214" cy="112" r="3" fill="${ART.branco}" opacity=".7"/>
    <circle cx="166" cy="132" r="3" fill="${ART.branco}" opacity=".7"/>`;
}

function __arteBolos() {
  return `
    ${__sombra}
    <ellipse cx="200" cy="238" rx="112" ry="18" fill="${ART.branco}"/>
    <path d="M128 198h144l-12 34h-120z" fill="${ART.areia}"/>
    <path d="M148 108h84v94h-84z" fill="#f2d9b8"/>
    <path d="M148 132h84v16h-84zM148 166h84v16h-84z" fill="${ART.cafe}" opacity=".75"/>
    <path d="M148 108h84v94h-84z" fill="none" stroke="#e0c39c" stroke-width="2"/>
    <path d="M152 108c0-12 8-18 18-16 2-12 18-14 24-4 10-6 24 0 24 12 8-2 14 2 14 8z" fill="${ART.creme}"/>
    <circle cx="190" cy="86" r="11" fill="${ART.terracota}"/>
    <path d="M193 77c1-8 7-10 12-8" stroke="${ART.verde}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M120 210h160" stroke="${ART.cafe}" opacity=".12" stroke-width="2"/>
    <path d="M96 150v74M90 150v18a6 6 0 0 0 12 0v-18" stroke="${ART.cafeClaro}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <circle cx="282" cy="196" r="6" fill="${ART.dourado}" opacity=".5"/>
    <circle cx="300" cy="178" r="4" fill="${ART.turquesa}" opacity=".4"/>`;
}

function __arteLanche() {
  return `
    ${__sombra}
    <ellipse cx="200" cy="236" rx="102" ry="18" fill="${ART.dourado}" opacity=".9"/>
    <path d="M112 214c0-18 24-24 44-24h88c20 0 44 6 44 24z" fill="#e2b263"/>
    <path d="M108 200c14-10 28-8 42 0s28 8 42 0 28-8 42 0 28 8 42 0" fill="none" stroke="${ART.verde}" stroke-width="13" stroke-linecap="round"/>
    <path d="M112 186h176l-10 20-38-12-32 14-32-14-38 12z" fill="${ART.dourado}"/>
    <rect x="116" y="164" width="168" height="22" rx="11" fill="${ART.cafe}"/>
    <path d="M112 162c0-22 34-30 88-30s88 8 88 30z" fill="#e2b263"/>
    <path d="M112 162c0-22 34-30 88-30s88 8 88 30z" fill="none" stroke="#c98f2f" stroke-width="2"/>
    <g fill="${ART.creme}">
      <ellipse cx="162" cy="146" rx="5" ry="3" transform="rotate(-14 162 146)"/>
      <ellipse cx="190" cy="138" rx="5" ry="3" transform="rotate(8 190 138)"/>
      <ellipse cx="218" cy="142" rx="5" ry="3" transform="rotate(-8 218 142)"/>
      <ellipse cx="244" cy="150" rx="5" ry="3" transform="rotate(12 244 150)"/>
      <ellipse cx="176" cy="154" rx="4" ry="2.6" transform="rotate(18 176 154)"/>
      <ellipse cx="230" cy="156" rx="4" ry="2.6" transform="rotate(-16 230 156)"/>
    </g>
    <path d="M150 196c18-8 36-8 52 0" stroke="#c98f2f" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
}

function __arteEncomenda() {
  return `
    ${__sombra}
    <ellipse cx="200" cy="240" rx="124" ry="16" fill="${ART.cafe}" opacity=".08"/>
    <path d="M82 206h236l-20 34H102z" fill="${ART.cafe}" opacity=".14"/>
    <ellipse cx="200" cy="206" rx="118" ry="19" fill="${ART.areia}"/>
    <ellipse cx="200" cy="202" rx="104" ry="13" fill="#e8d7c4"/>
    <g>
      ${[96, 140, 184, 228, 272]
        .map(
          (x) => `<path d="M${x} 190c-11 16-7 27 12 27s23-11 12-27c-7-10-17-10-24 0z" fill="${ART.dourado}"/>
        <path d="M${x} 190c-11 16-7 27 12 27" fill="none" stroke="#c98f2f" stroke-width="2"/>`
        )
        .join("")}
    </g>
    <path d="M176 152c-7-10 6-13 0-23M208 148c-7-10 6-13 0-23" stroke="${ART.turquesa}" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".45"/>
    <path d="M104 128c14-10 30-6 34 8-14 8-29 5-34-8z" fill="${ART.verde}" opacity=".7"/>
    <circle cx="300" cy="136" r="7" fill="${ART.dourado}" opacity=".45"/>
    <circle cx="316" cy="114" r="4" fill="${ART.turquesa}" opacity=".35"/>`;
}

function __arteVazio() {
  return `
    <ellipse cx="200" cy="238" rx="90" ry="14" fill="${ART.cafe}" opacity=".07"/>
    <ellipse cx="200" cy="232" rx="86" ry="14" fill="${ART.branco}"/>
    <path d="M142 130h116l-12 82a24 24 0 0 1-24 20h-44a24 24 0 0 1-24-20z" fill="${ART.branco}" opacity=".9"/>
    <ellipse cx="200" cy="130" rx="58" ry="11" fill="${ART.turquesaClaro}"/>
    <ellipse cx="200" cy="130" rx="46" ry="8" fill="${ART.turquesaMedio}" opacity=".45"/>
    <path d="M182 109c-6-10 6-13 0-23M210 105c-6-10 6-13 0-23" stroke="${ART.turquesa}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>
    <path d="M258 150h10a22 22 0 0 1 0 44h-13" fill="none" stroke="${ART.branco}" stroke-width="11" stroke-linecap="round" opacity=".9"/>
    <path d="M200 186c-6-6-16-3-16 5 0 7 16 15 16 15s16-8 16-15c0-8-10-11-16-5z" fill="${ART.turquesa}" opacity=".35"/>`;
}

/* ---------------- CAPA ---------------- */

function arteHero() {
  const id = __uidArte("hero");
  return `<svg class="hero-svg" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e8f8f6"/>
        <stop offset=".55" stop-color="#d6f4f2"/>
        <stop offset="1" stop-color="#fbf8f4"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#${id})"/>
    <circle cx="655" cy="110" r="150" fill="#fbf8f4" opacity=".55"/>
    <circle cx="90" cy="70" r="70" fill="${ART.dourado}" opacity=".12"/>
    <circle cx="735" cy="330" r="80" fill="${ART.turquesa}" opacity=".08"/>

    <path d="M545 410V235a115 115 0 0 1 230 0v175z" fill="#bfe9e5" opacity=".6"/>
    <path d="M545 410V235a115 115 0 0 1 230 0v175z" fill="none" stroke="${ART.turquesa}" stroke-width="4" opacity=".22"/>
    <path d="M660 144v266M545 300h230" stroke="${ART.turquesa}" stroke-width="3" opacity=".18"/>
    <circle cx="612" cy="215" r="34" fill="${ART.dourado}" opacity=".35"/>

    <rect x="0" y="410" width="800" height="110" fill="#e8d5c1"/>
    <path d="M0 410h800" stroke="${ART.cafe}" stroke-width="3" opacity=".14"/>

    <path d="M118 274h74v40c0 14-16 22-37 22s-37-8-37-22z" fill="${ART.cafe}"/>
    <path d="M192 282h12a20 20 0 0 1 0 40h-16" fill="none" stroke="${ART.cafe}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="155" cy="274" rx="37" ry="7" fill="#5e3c31"/>
    <path d="M128 250c-8-14 10-18 2-34M158 248c-8-14 10-18 2-34M188 252c-8-14 10-18 2-34" stroke="${ART.turquesa}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/>
    <path d="M130 330c20-8 32-6 50 0" stroke="${ART.verde}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/>

    <g transform="translate(272 352)">
      <ellipse cx="40" cy="58" rx="80" ry="12" fill="${ART.cafe}" opacity=".08"/>
      <path d="M-12 40c0-18 22-30 52-30s52 12 52 30z" fill="#e2b263"/>
      <path d="M-12 40c0 16 20 22 52 22s52-6 52-22z" fill="#d9a441"/>
      <path d="M-6 36c10-8 22-6 30 0s20 6 30 0 20-6 28 0" stroke="#f3dfc0" stroke-width="4" fill="none" opacity=".7"/>
    </g>

    <g transform="translate(430 300)">
      <path d="M0 108V52c0-28 20-46 44-46s44 18 44 46v56z" fill="${ART.branco}"/>
      <path d="M0 108h88l-9 52a20 20 0 0 1-20 16H29a20 20 0 0 1-20-16z" fill="${ART.branco}"/>
      <path d="M0 52h88l-3 14H3z" fill="#f2e8dc"/>
      <path d="M88 70h10a22 22 0 0 1 0 44H85" fill="none" stroke="${ART.branco}" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="44" cy="52" rx="44" ry="9" fill="${ART.cafe}"/>
      <ellipse cx="44" cy="50" rx="34" ry="6" fill="#7d4a36"/>
      <path d="M22 30c-8-14 8-18 0-32M44 26c-8-14 8-18 0-32M66 30c-8-14 8-18 0-32" stroke="${ART.turquesa}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>
    </g>

    <g transform="translate(618 330)">
      <path d="M50 80c-30 0-48-24-48-50S20-18 50-18s48 22 48 48-18 50-48 50z" fill="${ART.terracota}" opacity=".18"/>
      <path d="M50 64V20" stroke="${ART.verde}" stroke-width="5" stroke-linecap="round"/>
      <path d="M50 40c-18 2-26-8-24-24 16-2 26 8 24 24zM50 30c16 2 24-8 22-22-16-2-24 8-22 22z" fill="${ART.verde}"/>
      <path d="M26 66h48l-6 18H32z" fill="${ART.areia}"/>
    </g>

    <g fill="${ART.cafe}" opacity=".55">
      <ellipse cx="250" cy="455" rx="12" ry="8" transform="rotate(-20 250 455)"/>
      <ellipse cx="288" cy="478" rx="10" ry="7" transform="rotate(16 288 478)"/>
      <ellipse cx="540" cy="462" rx="11" ry="7" transform="rotate(24 540 462)"/>
    </g>
    <g fill="${ART.creme}" opacity=".7">
      <path d="M246 452c4-4 9-4 12 0" stroke="${ART.creme}" stroke-width="1.6" fill="none"/>
      <path d="M285 476c3-3 7-3 10 0" stroke="${ART.creme}" stroke-width="1.5" fill="none"/>
      <path d="M537 460c3-3 7-3 10 0" stroke="${ART.creme}" stroke-width="1.5" fill="none"/>
    </g>
  </svg>`;
}

/* ---------------- FÁBRICA ---------------- */

function arte(tipo, semente = 0) {
  const desenhos = {
    cafe: __arteCafe,
    almoco: __arteAlmoco,
    cappuccino: __arteCappuccino,
    chocolate: __arteChocolate,
    suco: __arteSuco,
    milkshake: __arteMilkshake,
    frappuccino: __arteFrappuccino,
    bebida: __arteBebida,
    sorvete: __arteSorvete,
    bolos: __arteBolos,
    lanche: __arteLanche,
    encomenda: __arteEncomenda,
    vazio: __arteVazio
  };
  const desenho = desenhos[tipo] || __arteCafe;
  return `<svg class="arte-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${__fundoArte(semente)}${desenho()}</svg>`;
}
