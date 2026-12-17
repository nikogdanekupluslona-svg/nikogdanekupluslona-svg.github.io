// Run from the repository root with Node.js, sharp 0.35 and the site artwork.
// The static cards are checked in. Visitors never need JavaScript for link previews.
const { readFileSync } = require('node:fs');
const sharp = require('sharp');
const headlines = require('../i18n/share.json');
const locales = require('../i18n/locales.json');

const asset = path => 'data:image/svg+xml;base64,' + readFileSync(path).toString('base64');
const mascot = asset('assets/pik/flight.svg');
const claude = asset('assets/images/claude.svg');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const fonts = { ar:'Geeza Pro', he:'Arial Hebrew', ko:'Apple SD Gothic Neo', ja:'Hiragino Sans', 'zh-hant':'PingFang TC' };

async function render(lang) {
  const lines = headlines[lang];
  const rtl = locales[lang].dir === 'rtl';
  const face = fonts[lang] || 'Avenir Next';
  const tracking = fonts[lang] ? 0 : -0.028;
  const weight = 700;
  const widths = await Promise.all(lines.map(async line => {
    const { width } = await sharp({ text: { text:esc(line), font:face+' Bold 100' } }).metadata();
    return width + Math.max(0, [...line].length - 1) * tracking * 100;
  }));
  const size = Math.min(lines.length===3 ? 73 : 91, Math.floor(49300/Math.max(...widths)));
  const gap = size * (fonts[lang] ? 1.14 : 1.06);
  const title = lines.map((line,i) => {
    const y = 316 + size * .32 + (i - (lines.length-1)/2) * gap;
    return `<text x="${rtl ? 1125 : 74}" y="${y}" font-family="${face},sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${tracking*size}" direction="${rtl ? 'rtl' : 'ltr'}" fill="#162d4d">${esc(line)}</text>`;
  }).join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630" font-family="Avenir Next, sans-serif">
  <defs>
    <linearGradient id="wash" x1="${rtl ? 1 : 0}" x2="${rtl ? 0 : 1}" y1=".3" y2=".6">
      <stop stop-color="#fffefa"/><stop offset=".38" stop-color="#f9fcff"/><stop offset="1" stop-color="#e1efff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#wash)"/>
  <image x="${rtl ? 8 : 593}" y="72" width="599" height="486" xlink:href="${mascot}"/>
  <g transform="translate(${rtl ? 788 : 75} 0)">
    <text y="153" font-size="61" letter-spacing="-3" font-weight="700" fill="#365f91">Pik</text>
    <path d="M115 112V153" stroke="#cfdae9" stroke-width="3" stroke-linecap="round"/>
    <image x="144" y="112" width="42" height="42" xlink:href="${claude}"/>
    <text x="195" y="150" font-size="42" letter-spacing="-1.7" fill="#c86645" font-weight="700">Claude</text>
  </g>
  ${title}
  <g transform="translate(${rtl ? 622 : 77} 0)" font-size="30" font-weight="700" fill="#365f91" letter-spacing="-.8">
    <g fill="#eff6ff" stroke="#365f91" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0 482q0-4 4-4h13l9 9v20q0 4-4 4H4q-4 0-4-4z M17 478v9h9 M6 496h13 M6 502h9"/>
      <path d="M139 486h12l4-5h10q4 0 4 4v20q0 4-4 4h-22q-4 0-4-4z M139 491h30"/>
      <path d="M280 507h18a7.5 7.5 0 0 0 0-15 11 11 0 0 0-21-2 8.6 8.6 0 0 0 3 17z"/>
    </g>
    <text x="38" y="506">PDF</text><text x="180" y="506">ZIP</text><text x="317" y="506">Google Drive</text>
  </g>
</svg>`;
  await sharp(Buffer.from(svg)).png({compressionLevel:9}).toFile(`assets/pik/${lang}/share.png`);
  console.log(lang, size);
}

(async () => {
  const requested = process.argv.slice(2);
  for (const lang of requested.length ? requested : Object.keys(locales)) await render(lang);
})().catch(err => {console.error(err); process.exitCode = 1;});
