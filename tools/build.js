#!/usr/bin/env node
// Assembles the game from src/ into a single self-contained page.
//   www/index.html      the installable web app / Android app page (app head + game)
//   dist/rune-warden.html the bare game page (used for the Claude preview)
//   dist/index.html       with --page: the same page for a private page on claude.ai (gfx/ and music/ go up beside it as they lie in www/)
// Game scripts in src/game/ are joined in file-name order into one script, so they share one scope.
// Images and sounds in src/assets/ are embedded as data URIs so the page works offline.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

function assetsJs() {
  const atlas = JSON.parse(read('src/assets/atlas.json'));
  const sfx = fs.readdirSync(path.join(ROOT, 'src/assets/sfx')).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
  return 'const ATLAS=' + JSON.stringify(atlas) + ';\n' +
    // where every piece of the land lies in its sheet (tools/land/pack.py)
    'const LANDF=' + read('src/assets/land.json').trim() + ';\n' +
    `const ATLIMG={fx:'data:image/png;base64,${b64('src/assets/fx.png')}'};\n` +
    'const SFXDATA={' + sfx.map((k) => `${k}:'${b64('src/assets/sfx/' + k + '.mp3')}'`).join(',') + '};\n';
}

function gameScript() {
  const files = fs.readdirSync(path.join(ROOT, 'src/game')).filter((f) => f.endsWith('.js')).sort();
  let js = '';
  for (const f of files) {
    let t = read('src/game/' + f);
    if (t.includes('/*@@ASSETS@@*/\n')) t = t.replace('/*@@ASSETS@@*/\n', assetsJs());
    // the release number (CI's run number, the same as the APK's) shows in Settings; local builds have none
    if (t.includes('/*@@BUILD@@*/\n')) t = t.replace('/*@@BUILD@@*/\n', `const BUILD_NO=${JSON.stringify(process.env.BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || '')};\n`);
    js += t;
  }
  return js;
}

// the stylesheets in name order; the typeface is embedded so every phone, and a phone without a connection, shows the same letters
function styles() {
  return fs.readdirSync(path.join(ROOT, 'src/styles')).filter((f) => f.endsWith('.css')).sort().map((f) => read('src/styles/' + f)).join('\n')
    .replace('/*@@FONT@@*/', `@font-face{font-family:Brico;src:url(data:font/woff2;base64,${b64('src/assets/fonts/bricolage.woff2')}) format('woff2');font-weight:400 800;font-stretch:75% 100%;font-display:block}`);
}

function buildFragment() {
  return read('src/page/meta.html') + '<style>' + styles() + '</style>' +
    read('src/page/body.html') + '<script>' + gameScript() + '</script>\n';
}

function buildPage(fragment) {
  return read('src/page/app-head.html') + fragment + '\n</body></html>\n';
}

module.exports = { buildFragment, buildPage, gameScript, ROOT };

if (require.main === module) {
  const frag = buildFragment();
  const page = buildPage(frag);
  fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'www/index.html'), page);
  fs.writeFileSync(path.join(ROOT, 'dist/rune-warden.html'), frag);
  if (process.argv.includes('--page')) {
    const cut = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('not there once: ' + String(a).slice(0, 60)); return t.replace(a, () => b); };
    let own = cut(page, '<link rel="manifest" href="manifest.webmanifest">\n', '');
    own = cut(own, own.match(/^if\('serviceWorker' in navigator.*\n/m)[0], '');
    own = cut(own, '<title>Rune Warden</title>\n', '');
    own = cut(own, '<meta name="theme-color"', `<title>Rune Warden</title>\n<meta name="claude:search" content="Rune Warden, a fantasy tower defense game for phones that plays like an auto-battler with a run that is new every time. You buy heroes from a shop, merge three of a kind, and place them on a floating island of hexagons to hold the road to your keep. A map with fights, campfires, merchants and bosses leads through three acts into a rift.">\n<meta name="theme-color"`);
    fs.writeFileSync(path.join(ROOT, 'dist/index.html'), own);
  }
  console.log(`built www/index.html (${(page.length / 1024).toFixed(0)} KB) and dist/rune-warden.html`);
}
