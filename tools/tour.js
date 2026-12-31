#!/usr/bin/env node
// A guided tour: plays one whole run in the real browser by tapping what a player would tap, from the menu to the Devourer
// (monsters die fast and the keep is held up, so it takes about four minutes), and looks for the things that spoil a screen:
//   - two screens open at once, a panel or a message lying on another one, a message lying on somebody's words
//   - a button whose middle lies under something else, and places where the run gets stuck
//   node tools/build.js && node tools/tour.js [width] [height] [out folder] [seed]        (TIPS=1 in front of it: with the hints a new player gets)
// It photographs every kind of screen it meets (and every clash as HIT-...): look at them after changing anything visual.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');
const WWW = path.resolve(__dirname, '..', 'www');
const [w, h, OUT, seed] = [+process.argv[2] || 390, +process.argv[3] || 844, path.resolve(process.argv[4] || 'check-output/tour'), +process.argv[5] || 1];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css', '.mp3': 'audio/mpeg' };

// everything that asks for attention right now, and what lies on what (runs in the page)
function look() {
  const G = window.__RW, R = G.R, q = (id) => document.getElementById(id);
  const up = (e) => { if (!e || e.hidden) return false; const c = getComputedStyle(e); return c.visibility === 'visible' && +c.opacity > .4 && c.display !== 'none'; };
  const rc = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 6 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 6;
  const L = []; for (const e of document.querySelectorAll('.overlay')) if (up(e)) L.push([e.id, rc(e)]);
  if (up(q('omFx')) && !q('omFx').dataset.shut) L.push(['omFx', rc(q('omFx'))]);
  const scr = L.length; for (const id of ['toast', 'hint', 'coach', 'info', 'traitP', 'dmgP']) if (up(q(id))) L.push([id, rc(q(id))]);
  const hit = []; if (scr > 1) hit.push('SCREENS ' + L.slice(0, scr).map((x) => x[0]).join('+'));
  for (let i = scr; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (over(L[i][1], L[j][1])) hit.push(L[i][0] + ' / ' + L[j][0]);
  // a message over a screen may only lie on empty ground
  if (scr && up(q('toast'))) {
    const t = rc(q('toast')), lines = (e) => { if (!/^(H2|P)$/.test(e.tagName)) return [rc(e)]; const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map((r) => [r.left, r.top, r.right, r.bottom]); };
    const bad = [...q(L[0][0]).querySelectorAll('h2,.btn,.opt,b.n,p,.mn')].filter((e) => up(e) && !e.querySelector('h2,.btn,.opt,b.n,p') && lines(e).some((r) => over(t, r)));
    if (bad.length) hit.push(L[0][0] + ' / message on ' + bad.slice(0, 2).map((e) => e.id || e.className || e.textContent.slice(0, 18)).join());
  }
  // buttons whose middle lies under something else
  if (!up(q('omFx'))) for (const b of (scr ? q(L[0][0]) : document).querySelectorAll('button:not(:disabled)')) {
    if (!up(b) || b.closest('[hidden]')) continue; let skip = false, box = null;
    for (let p = b; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (+c.opacity < .4 || c.visibility !== 'visible' || c.pointerEvents === 'none' && p !== b) { skip = true; break; } if (p !== b && /auto|scroll/.test(c.overflowY + c.overflowX)) box = rc(p); }
    const r = rc(b), x = (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2; if (skip || r[2] - r[0] < 1 || x < 0 || y < 0 || x > innerWidth || y > innerHeight || box && (x < box[0] || x > box[2] - 8 || y < box[1] + 8 || y > box[3] - 8)) continue;
    const t = document.elementFromPoint(x, y); if (t && !b.contains(t) && !t.contains(b) && !t.closest('#info,#traitP,#dmgP,#scrim')) hit.push('COVERED ' + (b.id || b.className || b.textContent.slice(0, 14)) + ' by ' + (t.id || (typeof t.className === 'string' && t.className) || t.tagName));
  }
  return { on: G.STG || '', hit, phase: R.phase, room: R.room ? R.room.t + (R.room.id ? ':' + R.room.id : '') : '', wave: R.wave, act: R.act, rift: !!R.rift, final: !!R.final, toast: up(q('toast')) ? q('toast').textContent : '', bench: R.bench.filter(Boolean).length };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((req, rsp) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(WWW, p);
    if (!f.startsWith(WWW) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rsp); });
  await new Promise((res) => srv.listen(0, '127.0.0.1', res));
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000 })).newPage(), errors = new Set(); page.on('pageerror', (e) => errors.add(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/?debug${process.env.TIPS ? '' : '&notips'}`); await page.waitForTimeout(1000);
  await page.evaluate(() => { const G = window.__RW; Object.assign(G.META, { tut: 1, runs: 6, best: 20, wins: 1, asc: 1, newsSeen: 999, stageSeen: 9 }); G.showStart(); });
  let s = seed * 9973, shots = 0, last = '', stuck = 0; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, seen = new Set(), hits = new Set(), notes = [], t0 = Date.now();
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${String(++shots).padStart(3, '0')}_${n.replace(/[^a-zA-Z0-9]+/g, '-')}.jpg`), type: 'jpeg', quality: 72 });
  const tap = async (sel) => { const P = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.disabled && getComputedStyle(e).visibility === 'visible' && r.top < innerHeight - 4 && r.bottom > 4; }).map((e) => { const r = e.getBoundingClientRect(); return [(r.left + r.right) / 2, Math.min(innerHeight - 6, Math.max(6, (r.top + r.bottom) / 2))]; }), sel);
    if (!P.length) return false; const p = P[(rnd() * P.length) | 0]; await page.mouse.click(p[0], p[1]); return true; };
  while (Date.now() - t0 < (+process.env.SEC || 560) * 1000) {
    const st = await page.evaluate(look), key = [st.on, st.phase, st.room, st.act, st.rift, st.final].join('|');
    if (!seen.has(key)) { seen.add(key); await page.waitForTimeout(700); await shot(`f${st.wave}-${st.on || st.phase}-${st.room}`); }
    for (const k of st.hit) if (!hits.has(k)) { hits.add(k); await shot('HIT-' + k); notes.push(`floor ${st.wave}: ${k}`); }
    const sig = key + st.wave + st.bench; if (sig === last) stuck++; else { stuck = 0; last = sig; } if (stuck > 160) { notes.push('STUCK at ' + sig); await shot('STUCK'); break; }
    if (st.on === 'ovEnd') { await page.waitForTimeout(1200); await shot('END'); notes.push('the run ended on floor ' + st.wave); break; }
    const wait = (ms) => page.waitForTimeout(ms);
    if (st.on === 'omFx') { await wait(700); await tap('#omFx .btn') || await tap('#omFx'); await wait(400); continue; }
    if (st.on === 'ovStart') { await tap('#playB'); await wait(600); continue; }
    if (st.on === 'ovMap') { await tap('#mapGrid .can') || await tap('#mapClose'); await wait(350); continue; }
    if (st.on === 'ovReward') { if (/bench is full/.test(st.toast)) await tap('#ovReward .foot .btn'); else await tap('#rwHeroes .opt') || await tap('#ovReward .btn'); await wait(350); continue; }
    if (st.on === 'ovPick') { await tap('#pickList .opt'); await wait(350); continue; }
    if (st.on === 'ovRoom') { if (st.room === 'gate' || st.room === 'devour') await page.evaluate(() => document.querySelector('#roomList .opt').click()); else (rnd() < .35 && await tap('#roomFoot .btn')) || await tap('#roomList .opt:not(:disabled)') || await tap('#roomFoot .btn'); await wait(300); continue; }
    if (st.on) { await tap('.overlay.on .btn'); await wait(300); continue; }
    if (st.phase === 'reward') { await page.evaluate(() => { const R = window.__RW.R; for (let i = 0; i < 3; i++) { const k = R.bench.findIndex(Boolean); if (k >= 0) R.bench[k] = null; } window.__RW.uiRefresh(); }); await tap('#fightB'); await wait(300); continue; }
    if (st.phase === 'plan') {
      const hint = await page.evaluate(() => { const e = document.getElementById('hint'); return e.hidden ? '' : document.getElementById('hintT').textContent; });
      if (hint && !seen.has('hint ' + hint)) { seen.add('hint ' + hint); await wait(500); await shot(`f${st.wave}-hint-${hint}`); } if (hint && rnd() < .3) await tap('#hintOk');
      await page.evaluate(() => { const G = window.__RW, R = G.R; if (R.gold < 20) R.gold = 20; for (const x of R.bench.slice()) { if (!x) continue; if (x.star > 1 && x.path == null) x.path = 0; for (let n = 0; n < 40; n++) if (G.placeHero(x, 3 + Math.random() * 10 | 0, 1 + Math.random() * 8 | 0)) break; } G.calcTraits(); G.uiRefresh(); });
      for (const [p, sel] of [[.45, '#cards .hc:not(.empty)'], [.3, '#cards .hc:not(.empty)'], [.12, '#traits .tr8'], [.1, '#waveP'], [.08, '#dmgB'], [.55, '#fightB']]) if (rnd() < p) await tap(sel);
      await wait(250); continue;
    }
    if (st.phase === 'wave') {
      await page.evaluate(() => { const G = window.__RW, R = G.R; if (!R.b) return; R.hp = Math.max(R.hp, R.hpMax * .7); G.speed = 4; const t = R.b.t || 0; for (const m of R.b.mons) { if (m.boss) { if (t > (R.final ? 14 : 5)) m.hp = Math.min(m.hp, m.max * .02); } else if (t > 1.5 && Math.random() < .5) m.hp = Math.min(m.hp, 1); } });
      await wait(230); if (rnd() < .03) await shot(`f${st.wave}-fight`); continue;
    }
    await wait(200);
  }
  await browser.close(); srv.close();
  console.log(`${w}x${h}, seed ${seed}: ${((Date.now() - t0) / 1000) | 0}s, ${seen.size} kinds of screens, ${shots} pictures in ${OUT}`);
  for (const e of errors) console.log('  script error: ' + e); for (const n of notes) console.log('  ' + n);
  process.exit(errors.size || notes.some((n) => /SCREENS|STUCK/.test(n)) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
