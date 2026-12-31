#!/usr/bin/env node
// Browser check: loads the built game in headless Chromium on a landscape phone screen, plays a little,
// fails on any script error, and measures frame times with the CPU slowed down like a budget phone.
//   node tools/build.js && node tools/browser-check.js
// CI machines have no GPU, so absolute frame rates are far lower than on a real phone: watch the trend between builds.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');
const WWW = path.resolve(__dirname, '..', 'www');
const OUT = path.resolve(__dirname, '..', 'check-output');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(WWW, p);
      if (!f.startsWith(WWW) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/?debug`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('page error: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(url); await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '1-menu.png') });
  // 1. a real first wave: buy from the shop, drag the starter onto the field, fight
  await page.click('#playB'); await page.waitForTimeout(800);
  const tut = await page.evaluate(() => !document.getElementById('coach').hidden);
  // first tap shows the hero (with a Buy button), the second tap buys it
  await page.click('#cards .hc:not(.empty)'); await page.waitForTimeout(150); const shopInfo = await page.evaluate(() => !document.getElementById('info').hidden && !!document.querySelector('#info .buy button')), guideAway = await page.evaluate(() => document.getElementById('coach').hidden); await page.click('#cards .hc.sel');
  const drag = await page.evaluate(() => { const R = window.__RW.R, h = R.bench.find(Boolean); return h ? true : false; });
  const placed = await page.evaluate(() => { const G = window.__RW, R = G.R; for (const h of R.bench.filter(Boolean)) { for (let c = 3; c < 12; c++) { if (G.placeHero(h, c, 2)) break; } } G.uiRefresh(); return R.board.length; });
  await page.screenshot({ path: path.join(OUT, '2-plan.png') });
  await page.click('#fightB'); await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(OUT, '3-wave1.png') });
  // 2. a busy late wave, CPU slowed 4x, frame times measured
  await page.evaluate(() => { const G = window.__RW, R = G.R; R.phase = 'plan'; R.b = null; R.wave = 24; R.nextQ = null; R.act = 2; G.genField(); R.lvl = 9; R.gold = 999;
    const ks = ['templar', 'wyrm', 'tiefling', 'druid', 'archer', 'ninja', 'blackknight', 'vampire', 'scout']; for (const k of ks) { G.addHero(k, 2, true); }
    let i = 0; for (const h of R.bench.filter(Boolean)) { const spots = [[2, 1], [4, 7], [6, 1], [8, 7], [10, 1], [3, 3], [7, 5], [12, 6], [5, 2]]; G.placeHero(h, ...spots[i++ % spots.length]); }
    G.startWave(); G.speed = 2; G.uiRefresh(); });
  await page.waitForTimeout(3000);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate(() => { window.__ft = []; const f = (t) => { window.__ft.push(t); if (window.__ft.length < 20000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.waitForTimeout(8000);
  const ft = await page.evaluate(() => window.__ft);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.screenshot({ path: path.join(OUT, '4-busy-wave.png') });
  const busy = await page.evaluate(() => { const B = window.__RW.R.b; return B ? { mons: B.mons.length, projs: B.projs.length, ko: B.ko } : { mons: 0, projs: 0, ko: 0 }; });
  // 3. items combine on a hero, the act map and a mystery event open
  // tapping a hero's head (not its hex) opens its panel, which lists what its equipped items do
  const head = await page.evaluate(() => { const G = window.__RW, R = G.R; G.tutEnd(); R.b = null; R.phase = 'plan'; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); document.getElementById('info').hidden = true;
    const h = R.board[0]; h.it = []; R.items.length = 0; G.dropItem('sword'); G.dropItem('bow'); G.equipFrom(0, h); G.equipFrom(0, h); G.uiRefresh(); const p = G.tileXY(h.c, h.r); return { x: p.x, y: p.y - 0.75 * G.tileSize() }; });
  await page.waitForTimeout(200); await page.mouse.click(head.x, head.y); await page.waitForTimeout(250);
  const heroItems = await page.evaluate(() => !document.getElementById('info').hidden && /Rune Arrows/.test(document.getElementById('info').textContent));
  const extra = await page.evaluate(() => { const G = window.__RW, R = G.R; R.b = null; R.phase = 'plan'; R.room = null; R.queue = null; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; });
    R.items.length = 0; const h = R.board[0]; h.it = []; G.dropItem('sword'); G.dropItem('bow'); G.equipFrom(0, h); G.equipFrom(0, h); const item = h.it.join();
    R.wave = 12; R.act = 1; G.genMap(); const opts = G.mapOptions().length; G.showMap(); const mapOk = opts > 0 && !document.getElementById('ovMap').hidden && document.querySelectorAll('#mapGrid .mn.can').length === opts;
    document.getElementById('ovMap').hidden = true; R.gold = 60; G.enterRoom('merchant'); const shown = !document.getElementById('ovRoom').hidden && document.querySelectorAll('#roomList button').length > 3;
    const g0 = R.gold; const buy = G.roomView().opts.findIndex((q) => q.cost && !q.sold && q.item); G.roomAct(buy); const bought = R.gold < g0;
    G.roomAct(G.roomView().opts.findIndex((q) => q.leave));
    // after a room the map must not linger with old rooms still clickable, and an old room can't be chosen again
    const noStale = document.getElementById('ovMap').hidden || G.needMap(); const w0 = R.wave; const replay = G.chooseNode(0, 2); const noReplay = replay === false && R.wave === w0 && !R.room;
    return { item, mapOk, chosen: opts + ' rooms reachable', evOk: shown && bought && !R.room && noStale && noReplay }; });
  await page.screenshot({ path: path.join(OUT, '5-items-map.png') });
  // 4. save mid-run, reload, continue: the same run (and screen) must come back
  const resume = await page.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.b = null; R.room = null; R.phase = 'plan'; R.wave = 7; R.gold = 77; G.enterRoom('treasure'); return R.seed; });
  await page.reload(); await page.waitForTimeout(1200);
  const resumed = await page.evaluate(() => { const b = document.getElementById('contB'); if (!b || b.hidden) return null; b.click(); const R = window.__RW.R; return { seed: R.seed, wave: R.wave, gold: R.gold, room: R.room && R.room.t, shown: !document.getElementById('ovRoom').hidden }; });
  const resumeOk = !!resumed && resumed.seed === resume && resumed.wave === 7 && resumed.gold === 77 && resumed.room === 'treasure' && resumed.shown;
  // 5. the smallest landscape phone: nothing spills off screen
  const small = await browser.newContext({ viewport: { width: 568, height: 320 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const sp = await small.newPage(); sp.on('pageerror', (e) => errors.push('small phone: ' + e.message));
  await sp.goto(url); await sp.waitForTimeout(1200); await sp.click('#playB'); await sp.waitForTimeout(600);
  const fit = await sp.evaluate(() => { const W = innerWidth, H = innerHeight; return document.documentElement.scrollWidth <= W + 1 && ![...document.querySelectorAll('#top button,#top .st,#shop button')].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.bottom > H + 1); }); });
  await sp.screenshot({ path: path.join(OUT, '6-small-phone.png') });
  // the top bar at its fullest (win streak, two potions, a god's power, Expand, shards, three-digit gold) keeps every button on screen, and the strip above the field opens the next wave
  const bar = [];
  for (const [w, h] of [[568, 320], [667, 375], [844, 390], [915, 412], [1024, 768], [360, 640], [390, 844]]) {
    await sp.setViewportSize({ width: w, height: h }); await sp.waitForTimeout(350);
    const r = await sp.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.room = null; R.phase = 'plan'; R.deity = 'grakka'; R.gold = 146; R.shards = 12; R.lvl = 9; R.potions = ['fire', 'heal']; R.streak = 12; G.uiRefresh(); document.getElementById('mapB').hidden = false; G.fitTop(true);
      const W = innerWidth, x = (e) => { const a = e.getBoundingClientRect(); return { l: a.left, r: a.right, t: a.top, b: a.bottom, w: a.width }; }, els = [...document.querySelectorAll('#top button,#top .st')].filter((e) => x(e).w); const off = els.filter((e) => x(e).r > W + 1 || x(e).l < -1).map((e) => e.id || e.className);
      const over = els.some((a, i) => els.some((b, j) => { if (j <= i) return false; const p = x(a), q = x(b); return Math.min(p.r, q.r) - Math.max(p.l, q.l) > 3 && Math.min(p.b, q.b) - Math.max(p.t, q.t) > 3; })); const need = ['hpT', 'pauseB', 'goldT', 'lvlT', 'riftT'].filter((id) => !x(document.getElementById(id)).w);
      return off.length || over || need.length ? { off, over, need } : null; });
    if (r) bar.push(`${w}x${h} ${JSON.stringify(r)}`);
  }
  const nextW = await sp.evaluate(() => { const G = window.__RW, el = document.getElementById('info'), rows = () => el.hidden ? 0 : el.querySelectorAll('.wvl>div').length; el.hidden = true; document.getElementById('waveP').click(); const n = rows(); document.getElementById('coach').hidden = true; G.backPress(); return n > 0 && el.hidden; });
  await small.close();
  // 6. a phone held upright: portrait layout, a fight, then turned sideways and back mid-wave
  const port = await browser.newContext({ viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const pp = await port.newPage(); pp.on('pageerror', (e) => errors.push('portrait: ' + e.message));
  // (this page also stands in for the web view of an older phone, where every button comes with align-items:flex-start: until build 52 the names on the cards stood in a corner there)
  await pp.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':where(button){align-items:flex-start}'; document.head.prepend(s); }));
  await pp.goto(url); await pp.waitForTimeout(1200); await pp.click('#playB'); await pp.waitForTimeout(600);
  await pp.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); if (G.needMap()) { const o = G.mapOptions()[0]; G.chooseNode(o.f, o.l); } for (const k of ['archer', 'squire']) G.addHero(k, 1, true); for (const h of R.bench.filter(Boolean)) { for (let c = 4; c < 12; c++) { if (G.placeHero(h, c, 3)) break; } } G.uiRefresh(); G.startWave(); });
  await pp.waitForTimeout(2500);
  const portrait = await pp.evaluate(() => { const v = window.__RW.dbgView(), W = innerWidth, H = innerHeight, sh = document.getElementById('shop').getBoundingClientRect(), b = window.__RW.benchSlot(0);
    return { rot: v.ROT, caps: [...document.querySelectorAll('.hc .cap')].every((c) => c.offsetWidth >= c.parentElement.clientWidth - 3), fits: document.documentElement.scrollWidth <= W + 1 && ![...document.querySelectorAll('#top button,#top .st,#shop button')].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.bottom > H + 1); }), benchClear: b.y + b.w * .3 < sh.top }; });
  await pp.screenshot({ path: path.join(OUT, '7-portrait.png') });
  await pp.setViewportSize({ width: 667, height: 375 }); await pp.waitForTimeout(500); const turned = await pp.evaluate(() => window.__RW.dbgView().ROT);
  await pp.setViewportSize({ width: 375, height: 667 }); await pp.waitForTimeout(500); const back = await pp.evaluate(() => window.__RW.dbgView().ROT);
  // the Constellation and pacts: spend a point through the screen, sign a pact
  await pp.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.b = null; R.room = null; R.phase = 'plan'; R.tp = 2; R.tree = []; R.pactW = -1; G.uiRefresh(); });
  await pp.click('#cnB'); await pp.waitForTimeout(200); await pp.click('#cnT1'); await pp.click('.sn[data-id="might1"]', { force: true }); await pp.waitForTimeout(150); await pp.click('#cnTake'); await pp.waitForTimeout(150);
  await pp.screenshot({ path: path.join(OUT, '7-constellation.png') }); await pp.click('#cnT2'); await pp.waitForTimeout(150); const nPact = await pp.locator('.pact').count(); if (nPact) await pp.click('.pact >> nth=0');
  const council = await pp.evaluate(() => { const G = window.__RW, R = G.R; return { star: R.tree.includes('might1'), tp: R.tp, dmg: G.mods().dmg, pacts: G.pactOffer().length, signed: R.pact.length }; });
  await pp.click('#cnX'); await pp.evaluate(() => { const R = window.__RW.R; R.pact = []; R.pacts = null; R.pactW = -1; });
  const councilOk = council.star && council.tp === 1 && council.dmg > 1.03 && (council.pacts === 0 || council.signed === 1);
  // act IV, room pictures and the deity's power
  const rift = await pp.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.b = null; R.room = null; R.phase = 'plan'; G.tutEnd(); R.wave = 31; R.won = 1; R.deity = 'sylvara'; G.startRift();
    const q = G.waveListOf(31), ok = ['voidling', 'riftimp', 'shade', 'gazer', 'maw']; return { floors: R.map && R.map.nodes.length, act: R.act, mons: q.length, rift: q.every((e) => ok.includes(e.k)), elite: q.some((e) => e.elite) }; });
  await pp.evaluate(() => { document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); window.__RW.setRoom({ t: 'event', id: 'tower', fl: 0, gold: 0, comp: 0, rel: 0 }); }); await pp.waitForTimeout(1500);
  const art = await pp.evaluate(() => { const c = document.getElementById('roomArt'); if (!c || c.hidden || !c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4 * 37) seen.add(d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3); return seen.size; });
  await pp.screenshot({ path: path.join(OUT, '8-room-picture.png') });
  await pp.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.room = null; R.phase = 'plan'; R.map.next = { f: 0, l: R.map.nodes[0].findIndex(Boolean) }; R.node = 'battle'; G.startWave(); G.uiRefresh(); });
  await pp.waitForTimeout(6000); await pp.screenshot({ path: path.join(OUT, '9-rift.png') }); await pp.click('#pwB'); await pp.waitForTimeout(300);
  const power = await pp.evaluate(() => ({ used: !!(window.__RW.R.b && window.__RW.R.b.pw), cls: document.getElementById('pwB').className }));
  const riftOk = rift.floors === 5 && rift.act === 3 && rift.rift && rift.elite && art > 40 && power.used && /used/.test(power.cls); await port.close();
  const portOk = portrait.rot === 1 && portrait.fits && portrait.caps && portrait.benchClear && turned === 0 && back === 1;
  // 7. the Android back button, through a stand-in for Capacitor's App plugin: panels close first, a run pauses, only the menu leaves
  const andr = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await andr.addInitScript(() => { window.__cb = {}; window.Capacitor = { Plugins: { App: { addListener: (ev, cb) => { window.__cb[ev] = cb; return { remove() {} }; }, exitApp: () => { window.__exited = (window.__exited || 0) + 1; } } } }; });
  const ap = await andr.newPage(); ap.on('pageerror', (e) => errors.push('back button: ' + e.message));
  await ap.goto(url + '&notips'); await ap.waitForTimeout(1200);
  const press = () => ap.evaluate(() => { window.__cb.backButton({ canGoBack: false }); const v = (id) => !document.getElementById(id).hidden; return { pause: v('ovPause'), trait: v('traitP'), start: v('ovStart'), exited: window.__exited || 0, phase: window.__RW.R.phase }; });
  const backSteps = [];
  backSteps.push((await press()).exited === 0); backSteps.push((await press()).exited === 1);
  await ap.click('#playB'); await ap.waitForTimeout(600);
  await ap.evaluate(() => { const G = window.__RW; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); G.tutEnd(); const R = G.R; R.room = null; R.phase = 'plan'; G.uiRefresh(); G.openTrait('guardian'); });
  let bs = await press(); backSteps.push(!bs.trait && !bs.pause);
  bs = await press(); backSteps.push(bs.pause); bs = await press(); backSteps.push(!bs.pause && bs.exited === 1);
  const backOk = backSteps.every(Boolean);
  // 8. omens and bonds: choose an omen on its screen, close the reveal with the back button, fight a moment under every omen, fire a joint attack
  await ap.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); G.endOmen(); R.lvl = 9; R.map = null; R.node = 'battle'; G.setRoom({ t: 'omen', opts: ['tide', 'giants', 'feather'] }); });
  await ap.waitForTimeout(500); await ap.screenshot({ path: path.join(OUT, '10-omen-choice.png') }); const cards = await ap.locator('#roomList .omcard canvas').count(); await ap.click('#roomList .omcard >> nth=1'); await ap.waitForTimeout(700);
  const om = await ap.evaluate(() => ({ omen: window.__RW.R.omen, reveal: !document.getElementById('omFx').hidden, phase: window.__RW.R.phase })); await press(); await ap.waitForTimeout(600); om.closed = await ap.evaluate(() => document.getElementById('omFx').hidden);
  const omFail = [];
  for (const k of await ap.evaluate(() => Object.keys(window.__RW.OMENS))) {
    await ap.evaluate((k) => { const G = window.__RW; G.newRun({}); const R = G.R; R.live = 0; R.room = null; R.phase = 'plan'; R.map = null; R.node = 'battle'; R.wave = 12; R.act = 1; R.lvl = 8; R.omen = null; G.genField(); G.takeOmen(k); document.getElementById('omFx').hidden = true;
      R.bench.fill(null); R.board.length = 0; for (const h of ['paladin', 'squire', 'frostmage', 'archer', 'berserker']) { const x = G.mkHero(h, 2); x.path = 0; R.bench[0] = x; let ok = 0; for (let c = 5; c < 13 && !ok; c++) for (let q = 1; q < 9 && !ok; q++) if (G.placeHero(x, c, q)) ok = 1; } G.uiRefresh(); G.startWave(); G.speed = 3; }, k);
    await ap.waitForTimeout(450); if (!(await ap.evaluate((k) => window.__RW.R.omen === k && (window.__RW.R.phase === 'wave' || window.__RW.R.phase === 'reward'), k))) omFail.push(k); }
  const bond = await ap.evaluate(() => { const G = window.__RW, R = G.R; const b = G.BONDS[0], a = R.board.find((h) => h.k === b.a), z = R.board.find((h) => h.k === b.b); if (!R.b || !a || !z) return 'not on the field'; for (let i = 0; i < 90 && !R.b.mons.some((m) => m.x > 0); i++) G.battleTick(1 / 30); const n = R.stats.bonds || 0; G.bondFire(b, a, z); return (R.stats.bonds || 0) === n + 1 && !!G.META.bonds[b.id] ? '' : 'did not fire'; });
  await ap.waitForTimeout(300); await ap.screenshot({ path: path.join(OUT, '11-joint-attack.png') });
  const omOk = cards === 3 && om.omen === 'giants' && om.reveal && om.closed && !omFail.length && !bond; await andr.close();
  // 9. one thing at a time: screens take turns, the omen's reveal closes once however often it is tapped, ways out stay in sight,
  // every lit room on the map can be tapped, and messages lie on nobody's words
  const one = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const op = await one.newPage(); op.on('pageerror', (e) => errors.push('screens: ' + e.message));
  await op.goto(url + '&notips'); await op.waitForTimeout(1200); const turns = [];
  const seenNow = () => op.evaluate(() => { window.__RW.turn(); return [...document.querySelectorAll('.overlay,#omFx')].filter((e) => !e.hidden && !e.dataset.shut && getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .3).map((e) => e.id); });
  await op.evaluate(() => { const G = window.__RW; G.META.tut = 1; G.META.runs = 6; G.newRun({}); const R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.live = 1; R.room = null; R.omen = 'tide'; R.phase = 'reward'; R.queue = []; R.spoils = { node: 'elite', won: 1, lines: [['gold', '+6 gold']], heroes: ['squire', 'archer', 'tinker'] }; G.showSpoils(); R.picks = ['eagle', 'kingmaker', 'egg']; G.showPick(); G.omenReveal('giants', 'fate'); });
  await op.waitForTimeout(700); let vis = await seenNow(); if (vis.join() !== 'omFx') turns.push('at once: ' + vis.join('+'));
  for (let i = 0; i < 5; i++) { await op.mouse.click(180, 590); await op.waitForTimeout(40); } await op.waitForTimeout(700); vis = await seenNow(); if (vis.includes('omFx') || vis.length > 1) turns.push('after five taps: ' + vis.join('+'));
  await op.evaluate(() => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.phase = 'plan'; R.gold = 60; G.enterRoom('merchant'); });
  for (const [w, h] of [[667, 375], [568, 320], [360, 640]]) { await op.setViewportSize({ width: w, height: h }); await op.waitForTimeout(600);
    if (!(await op.evaluate(() => { const b = document.querySelector('#roomFoot button'), r = b && b.getBoundingClientRect(); return !!r && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && b.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)); }))) turns.push(`no way out of the merchant at ${w}x${h}`); }
  for (const [w, h] of [[360, 640], [568, 320], [844, 390]]) { await op.setViewportSize({ width: w, height: h }); await op.waitForTimeout(400);
    const bad = await op.evaluate(async () => { const G = window.__RW, R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.room = null; const out = []; for (let s = 0; s < 4; s++) { R.phase = 'plan'; R.act = s % 3; R.wave = 1 + R.act * 10; G.genMap(); const M = R.map; M.pos = null; M.next = null;
      for (let f = 0; f < 9; f++) { R.wave = 1 + R.act * 10 + f; const o = G.mapOptions(); if (!o.length) break; G.showMap(); if (!s && !f) await new Promise((r) => setTimeout(r, 700)); for (const e of document.querySelectorAll('.mn.can')) { const r = e.getBoundingClientRect(), t = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (!t || !e.contains(t)) out.push(e.getAttribute('aria-label') + ' on floor ' + (f + 1));
          const n = e.querySelector('small'); if (n && !n.hidden) { const a = n.getBoundingClientRect(); for (const x of document.querySelectorAll('#mapGrid .mn .hx')) { if (e.contains(x)) continue; const q = x.getBoundingClientRect(), W = q.width / 2, H = q.height / 2; let on = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const X = Math.abs(a.left + 2 + (a.width - 4) * i / 8 - q.left - W), Y = Math.abs(a.top + 2 + (a.height - 4) * j / 2 - q.top - H); if (X < W && Y < H * (1 - X / W / 2)) on++; } if (on > 2) out.push('the name ' + n.textContent + ' lies on a room, floor ' + (f + 1)); } } }
        const c = o[(f * 7 + s) % o.length]; M.next = { f: c.f, l: c.l }; R.node = M.nodes[c.f][c.l].t; G.showMap(); for (const e of document.querySelectorAll('#ovMap .hx')) { const v = e.querySelector(':scope>svg'), a = e.getBoundingClientRect(), b = v && v.getBoundingClientRect(); if (b && a.width && (Math.abs(b.left + b.right - a.left - a.right) > 3 || Math.abs(b.top + b.bottom - a.top - a.bottom) > 4)) out.push('a drawing off the middle of its hexagon in ' + e.parentElement.className); }
        M.next = null; R.node = null; M.pos = { f: c.f, l: c.l }; M.tr = M.tr || []; M.tr[c.f] = c.l; } } return out; });
    if (bad.length) turns.push(`rooms on the map at ${w}x${h}: ${bad.slice(0, 3).join(', ')}`); }
  await op.setViewportSize({ width: 390, height: 844 }); await op.waitForTimeout(400); await op.evaluate(() => window.__RW.toast('Achievement: Crypt Breaker  +40 gems')); await op.waitForTimeout(500);
  if (await op.evaluate(() => { const t = document.getElementById('toast'), a = t.getBoundingClientRect(); if (t.hidden) return true; return [...document.querySelectorAll('.overlay.on h2,.overlay.on p')].some((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].some((r) => r.width && Math.min(a.right, r.right) - Math.max(a.left, r.left) > 4 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 3); }); })) turns.push('a message lies on the words of the map');
  await op.screenshot({ path: path.join(OUT, '12-map-message.png') });
  // the guide of the first run and the hints make room for a panel the player opens, and hints come back afterwards
  if (!guideAway) turns.push('the guide stands on the hero panel');
  { const hc = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), hp = await hc.newPage(); hp.on('pageerror', (e) => errors.push('hints: ' + e.message)); await hp.goto(url); await hp.waitForTimeout(1200);
    await hp.evaluate(() => { const G = window.__RW, R = G.R; G.META.tut = 1; G.META.runs = 6; G.META.newsSeen = 999; G.newRun({}); document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); const N = G.R; N.live = 1; N.room = null; N.queue = []; N.phase = 'plan'; G.uiRefresh(); G.turn(); G.ev("META.tips={};TIPQ=[];tip('terrain')"); });
    const up = await hp.waitForFunction(() => !document.getElementById('hint').hidden, null, { timeout: 9000 }).then(() => 1, () => 0); if (!up) turns.push('no hint ever comes'); else { await hp.click('#cards .hc:not(.empty)'); if (!(await hp.evaluate(() => document.getElementById('hint').hidden && !document.getElementById('info').hidden))) turns.push('a hint stands on the hero panel'); await hp.evaluate(() => document.querySelector('#info .x').click()); await hp.waitForTimeout(700); if (await hp.evaluate(() => document.getElementById('hint').hidden)) turns.push('the hint is gone for good after a panel was closed'); }
    await hc.close(); }
  await op.evaluate(() => { const G = window.__RW; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); G.turn(); G.toast('A message on the field'); G.cutIn({ a: 'wyrm', t1: 'Wyrmling', t2: 'A legend takes the field', col: '#ffcf2e' }); }); await op.waitForTimeout(350);
  if (!(await op.evaluate(() => document.getElementById('toast').hidden))) turns.push('a message lies on a cut-in');
  await one.close();
  // the land: every picture the game names is there, holds all its pieces and can be read; board, map and rooms are made of them; the game finds its own sharpness
  const land = []; const lc = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const lp = await lc.newPage(); lp.on('pageerror', (e) => errors.push('land: ' + e.message));
  await lp.goto(url + '&notips'); await lp.waitForTimeout(900);
  land.push(...await lp.evaluate(async () => { const ev = window.__RW.ev, F = ev('LANDF'), bad = [], need = (k, L) => { if (!F[k]) { bad.push('no sheet ' + k); return; } for (const q of L) if (!F[k][q]) bad.push(k + ' lacks ' + q); };
    for (const b of ev('LANDB')) { for (const o of ['p', 'l']) need('land_' + b + '_' + o, 'g0 g1 g2 g3 g4 g5 h0 h1 m0 m1 t0 t1 w0 k0 k1 u0 u1 u2 u3'.split(' ')); need('obs_' + b, '0 1 2 3 4 5 s0 s1 s2 s3 s4 s5'.split(' ')); need('isles', [0, 1, 2].map((i) => ev(`ISLL('${b}')`) + i)); }
    need('works', 'gate_P gate_L gate_P_s gate_L_s well plinth_Pn plinth_Pg plinth_Ln plinth_Lg disc_rune disc_port'.split(' ')); need('marks', Object.values(ev('MARKK'))); for (const c of ['blue', 'red', 'green', 'yellow']) need('keep_' + c, ['k']); need('keep_blue', ['s']);
    const room = new Set(); for (const S of Object.values(ev('SCENES'))) for (const [k] of S) if (!/:/.test(k) && !['TEAM', 'KEEP', 'GATE'].includes(k)) room.add(k); need('rooms', [...room, 'coffer']); for (const k of ev('OMKEYS')) if (k !== 'crumble' && k !== 'feather') need('om_' + k, ['k']);
    for (const k of [...Object.keys(F), ...ev('LANDB').map((b) => 'sky_' + b)]) { const im = new Image(); im.src = 'gfx/' + k + '.webp'; try { await im.decode(); } catch (e) { bad.push('cannot read ' + k); continue; } for (const [q, f] of Object.entries(F[k] || {})) if (f[0] + f[2] > im.naturalWidth || f[1] + f[3] > im.naturalHeight) bad.push(k + '.' + q + ' lies outside its sheet'); }
    return bad; }));
  await lp.evaluate(() => { const G = window.__RW; G.META.tut = 1; G.META.runs = 5; G.startGame({ asc: 0 }); }); await lp.waitForTimeout(300);
  for (const [act, bio] of [[0, 'none'], [0, 'bog'], [1, 'none'], [1, 'frost'], [2, 'none'], [2, 'dunes'], [3, 'none']]) for (const side of [0, 1]) {
    await lp.setViewportSize(side ? { width: 844, height: 390 } : { width: 390, height: 844 }); await lp.waitForTimeout(250);
    const ok = await lp.evaluate(async ([act, bio]) => { const ev = window.__RW.ev; ev(`R.omen=null;R.rift=${act === 3 ? 1 : 0};R.act=${act};R.wave=[4,14,24,32][${act}];R.bio=['${bio}','${bio}','${bio}','${bio}'];genField();R.room=null;R.queue=[];R.phase='plan';for(const o of document.querySelectorAll('.overlay'))o.hidden=true;uiRefresh();turn();bgDirty=1`);
      for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 150)); if (ev('!!(LANDOK()&&ISL&&ISL.all&&SKYB&&SKYB.ok)')) break; } if (!ev('!!(LANDOK()&&ISL&&ISL.all&&SKYB&&SKYB.ok)')) return 'the island is not made of its pictures';
      const c = ev('ISL.c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); let n = 0; for (let i = 0; i < d.length; i += 404) if (d[i + 3] > 200) { n++; seen.add((d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3); } if (n < 2000 || seen.size < 90) return 'the island is empty or flat (' + n + ', ' + seen.size + ')';
      ev('R.map=null;genMap();showMap()'); await new Promise((r) => setTimeout(r, 250)); if (!document.getElementById('mapArt') || !document.getElementById('scrim').classList.contains('air')) return 'the act map has no isles or no sky'; const up = document.getElementById('mapGrid').classList.contains('vert'), at = [...document.querySelectorAll('#mapGrid .mn:not(.boss)')].map((e) => parseFloat(e.style[up ? 'left' : 'top'])); if (Math.max(...at) - Math.min(...at) < 38) return 'the rooms of the act map huddle in one part of it'; document.getElementById('ovMap').hidden = true; return ''; }, [act, bio]); if (ok) land.push(`act ${act + 1} ${bio} ${side ? 'sideways' : 'upright'}: ${ok}`); }
  await lp.setViewportSize({ width: 390, height: 844 }); await lp.waitForTimeout(300);
  // four phones: one held at 30 pictures a second, one whose chip is slow, one whose processor is slow, a fast one that began too low
  land.push(...await lp.evaluate(() => { const ev = window.__RW.ev, bad = [], run = (n, lv, ms, want) => { ev(`SET.quality='auto';Object.assign(PERF,{lv:${lv},low:false,b:[],s:0,t0:-1e9,good:0,max:0,try:null,flat:0,fx:0});SPR.t=-1e9;resize()`); let t = performance.now() + 1e7, least = 9; const f = ev('(dt,now)=>{SPR.t=-1e9;pace(dt,now);return[PERF.lv,PERF.low,DPR]}'); let r = [0, false, 3]; for (let i = 0; i < 90 * 26; i++) { const m = ms(r[0], r[1]) * (i % 37 ? 1 : 2.4); t += m; r = f(m / 1000, t); least = Math.min(least, r[2]); } if (r[0] !== want[0] || r[1] !== want[1] || least < 1.5) bad.push(`sharpness on ${n}: step ${r[0]}${r[1] ? ' without effects' : ''}, least ${least}`); };
    run('a phone held at 30', 0, () => 33.3, [0, false]); run('a slow chip', 0, (l) => [46, 36, 27, 17][l], [3, false]); run('a slow processor', 0, (l, low) => low ? 30 : 48, [0, true]); run('a fast phone', 2, () => 16.7, [0, false]); ev(`SET.quality='auto';Object.assign(PERF,{lv:0,low:false,b:[],try:null});resize()`); return bad; }));
  await lp.screenshot({ path: path.join(OUT, '12-land.png') });
  // and without any of the new pictures the game still runs, on a plain board
  { const nc = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), np = await nc.newPage(); np.on('pageerror', (e) => errors.push('without pictures: ' + e.message)); let hit = 0; await np.route(/\.webp$/, (r) => { hit++; r.abort(); }); await np.goto(url + '&notips'); await np.waitForTimeout(700); await np.evaluate(() => { const G = window.__RW; G.META.tut = 1; G.startGame({ asc: 0 }); const R = G.R; document.querySelectorAll('.overlay').forEach((o) => { o.hidden = true; }); R.room = null; R.phase = 'plan'; G.showMap(); }); await np.waitForTimeout(500); if (!hit) land.push('the pictures were not asked for'); if (await np.evaluate(() => { document.getElementById('ovMap').hidden = true; window.__RW.ev('render(1/60)'); const c = document.getElementById('cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 400) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size < 40; })) land.push('nothing is drawn without the new pictures'); await nc.close(); }
  // pictures that come late: first an empty sky, then the island, never a flash of the plain board; when they take too long the plain board steps in
  { const nc = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), np = await nc.newPage(); np.on('pageerror', (e) => errors.push('late pictures: ' + e.message)); let gate = 0; await np.route(/land_\w+\.webp$/, async (r) => { while (!gate) await new Promise((w) => setTimeout(w, 40)); r.continue(); }); await np.goto(url + '&notips', { waitUntil: 'commit' }); await np.waitForFunction(() => window.__RW && window.__RW.R); await np.evaluate(() => { const G = window.__RW, ev = G.ev; G.META.tut = 1; G.startGame({ asc: 0 }); ev(`document.querySelectorAll('.overlay').forEach((o)=>{o.hidden=true});R.room=null;R.phase='plan';turn();LWAIT=0;bgDirty=1`); });
    const st = await np.evaluate(() => { const ev = window.__RW.ev; ev('upr()'); const a = ev('drawGround()'); ev('LWAIT-=5000;upr()'); const b = ev('drawGround()'); return [a === false, b !== false, !ev('ISL')]; }); if (st.some((q) => !q)) land.push('waiting for the island goes wrong (' + st + ')'); gate = 1; const came = await np.waitForFunction(() => window.__RW.ev('!!ISL'), null, { timeout: 15000 }).then(() => 1, () => 0); if (!came) land.push('late pictures never reach the board'); await nc.close(); }
  await browser.close(); srv.close();
  const d = ft.slice(1).map((t, i) => t - ft[i]).sort((a, b) => a - b);
  const avg = d.reduce((a, b) => a + b, 0) / Math.max(1, d.length), p95 = d[Math.floor(d.length * .95)] || 0;
  let md = `### Browser check\n- Script errors: ${errors.length ? '**' + errors.length + '**' : 'none'}\n- Tutorial shown on the first run: ${tut ? 'yes' : '**no**'}\n- First wave: tapping a shop card showed the hero with a Buy button: ${shopInfo ? 'yes' : '**no**'}; bought from the shop: ${drag ? 'yes' : '**no**'}, heroes on the field: ${placed}\n` +
    `- Busy late wave (${busy.mons} monsters, ${busy.projs} projectiles, ${busy.ko} heroes knocked out), CPU slowed 4×, landscape phone at 2× density: **${(1000 / avg).toFixed(0)} FPS** average, ${p95.toFixed(0)} ms 95th-percentile frame\n` +
    `- Save, reload and continue restored the same run on the same screen: ${resumeOk ? 'yes' : '**no** ' + JSON.stringify(resumed)}\n- Smallest phone (568×320) fits without spilling off screen: ${fit ? 'yes' : '**no**'}\n- Top bar at its fullest shows every button at seven sizes: ${bar.length ? '**no** ' + bar.join('; ') : 'yes'}; tapping the wave strip lists the next wave: ${nextW ? 'yes' : '**no**'}\n- Portrait phone (375×667): spawn on top and keep below, fits, bench clear of the shop, turning sideways and back switches layouts: ${portOk ? 'yes' : '**no** ' + JSON.stringify({ portrait, turned, back })}\n` +
    `- Tapping a hero's head shows its items and what they do: ${heroItems ? 'yes' : '**no**'}\n- Constellation: a star bought through the screen changes hero damage, and a pact can be signed: ${councilOk ? 'yes' : '**no** ' + JSON.stringify(council)}\n- Act IV: the Rift has its own 5-floor map and monsters, a room shows its picture, and the deity's power fires once: ${riftOk ? 'yes' : '**no** ' + JSON.stringify({ rift, art, power })}\n- Sword + bow on one hero made: ${extra.item === 'runearrow' ? 'Rune Arrows' : '**' + (extra.item || 'nothing') + '**'}; act map opened: ${extra.mapOk ? 'yes' : '**no**'} (${extra.chosen}); merchant room bought an item, closed, and left no stale map behind: ${extra.evOk ? 'yes' : '**no**'}\n` +
    `- Android back button: closes a panel first, pauses a run, and only leaves from the menu on a second press: ${backOk ? 'yes' : '**no** ' + JSON.stringify(backSteps)}\n` +
    `- Omens: the choice shows three skies, one can be picked, its reveal closes with the back button, and a fight runs under all of them; a joint attack fires: ${omOk ? 'yes' : '**no** ' + JSON.stringify({ cards, om, omFail, bond })}\n` +
    `- One thing at a time (screens take turns, the omen closes once, ways out in sight, every lit room can be tapped, messages cover no words): ${turns.length ? '**no** ' + turns.join('; ') : 'yes'}\n` +
    `- The land: every picture holds its pieces, seven lands upright and sideways and their maps are made of them, sharpness settles where it should, and a plain board without them: ${land.length ? '**no** ' + land.slice(0, 12).join('; ') : 'yes'}\n` +
    `  (CI has no GPU, so real phones run far faster; compare this number between builds)\n- Screenshots are attached to the run as **browser-check-screens**.\n`;
  if (errors.length) md += '\n```\n' + errors.slice(0, 10).join('\n') + '\n```\n';
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
  process.exit(errors.length || !drag || !placed || !tut || extra.item !== 'runearrow' || !extra.mapOk || !extra.evOk || !resumeOk || !fit || bar.length || !nextW || !portOk || !shopInfo || !heroItems || !riftOk || !councilOk || !backOk || !omOk || turns.length || land.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
