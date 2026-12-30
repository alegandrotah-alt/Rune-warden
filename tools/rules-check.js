#!/usr/bin/env node
// Rules check: plays small set-ups with no browser and checks that every omen does what its card says, that every bond's
// joint attack fires without errors, that a grudge lives from defeat to revenge, and that Rift Lords come and pay.
//   node tools/rules-check.js        prints one line per rule, exits 1 if one is broken
const fs = require('fs');
const vm = require('vm');
const { buildFragment } = require('./build.js');
const frag = buildFragment();
// the game keeps everything inside one function: expose an eval in there so the checks can read and call anything
const src = frag.slice(frag.indexOf('<script>') + 8, frag.lastIndexOf('</script>')).replace(/\}\)\(\);\s*$/, 'globalThis.EV=c=>eval(c)})();');
const script = new vm.Script(src, { filename: 'game.js' });
function game(seed) {
  let s = seed; const math = Object.create(Math); math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const store = { 'runewarden-settings': JSON.stringify({ allSys: true, omen: 'none' }), 'runewarden-meta': JSON.stringify({ runs: 6, best: 22, gems: 300, ach: {}, seen: {}, hist: [] }) };
  const ctx = { Math: math, console, JSON, Object, Array, Number, String, Date, Map, Set, Promise, Uint8Array, Int16Array, Float32Array, isFinite, parseInt, parseFloat, Error,
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout: () => 0, clearTimeout: () => 0, performance: { now: () => 0 } };
  ctx.globalThis = ctx; vm.createContext(ctx); script.runInContext(ctx);
  // setUp(omen, options): act II, floor 14, eight ★3 heroes on the field, 50 gold; fightOn(seconds, each tick)
  ctx.EV(`globalThis.setUp=(om,o)=>{o=o||{};newRun({});R.room=null;R.phase='plan';R.wave=o.w||14;R.act=o.act==null?1:o.act;R.lvl=o.lvl||9;R.gold=o.gold==null?50:o.gold;R.guards=[];genField();R.map=null;R.node='battle';for(const k of HKEYS)if(!R.pool[k])R.pool[k]=10;R.bench.fill(null);R.board=[];rebuildBlk();
      for(const k of o.team||['paladin','frostmage','archer','berserker','storm','hexwitch','druid','bull']){const h=mkHero(k,o.star||3);h.path=0;R.bench[0]=h;let ok=0;for(let c=5;c<13&&!ok;c++)for(let r=1;r<9&&!ok;r++)if((c+r)%2===0&&placeHero(h,c,r))ok=1;if(!ok)R.bench[0]=null}calcTraits();if(om)takeOmen(om);else R.nextQ=waveList(R.wave)};
    globalThis.fightOn=(t,each)=>{startWave();for(let i=0;i<30*t&&R.b;i++){battleTick(1/30);if(each&&R.b)each()}}`);
  return ctx.EV;
}
// each rule ends in [passed, what was seen]
const RULES = {
  goldrush: `setUp('goldrush');const i=income(true);setUp('goldrush');const g=R.gold;fightOn(120);return[i.base===0&&i.int===0&&R.gold>g,'no pay, no interest, a fight gave '+(R.gold-g)+' gold']`,
  nightmarket: `setUp('nightmarket');const t=R.mkt,ok=R.shop.filter(Boolean).every(k=>HEROES[k].tr.includes(t)),g=R.gold,i=R.shop.findIndex(Boolean);buy(i);const free=R.gold===g,c1=heroCost(R.shop.find(Boolean));R.wave++;rollShop(true);return[ok&&free&&c1>0&&R.mkt!==t,t+' tonight, '+R.mkt+' tomorrow, the first hero free']`,
  twins: `setUp('twins',{team:['paladin']});const n=k=>allHeroes().filter(h=>h.k===k).length,i=R.shop.findIndex(Boolean),k=R.shop[i];buy(i);const n1=n(k),j=R.shop.findIndex(q=>q&&q!==k),k2=R.shop[j];if(j>=0)buy(j);return[n1===2&&(j<0||n(k2)===1)&&sellValue(allHeroes()[0])===0,'the first hero came with a twin, the second alone']`,
  locusts: `setUp(null);const a=R.nextQ.length;takeOmen('locusts');return[R.nextQ.length>a*1.5&&omHp(MON.orc,0)===.5,a+' monsters became '+R.nextQ.length+', half health each']`,
  giants: `setUp(null);const a=R.nextQ.length;takeOmen('giants');const b=R.nextQ.length;let g=null;fightOn(6,()=>{g=g||R.b.mons.find(m=>m.giant)});return[b<a*.75&&!!g,a+' monsters became '+b+' giants']`,
  starfall: `setUp('starfall');let n=0;fightOn(30,()=>{if(R.b.starT>3.95)n++});return[n>=2,n+' stars fell']`,
  thief: `setUp('thief');const q=R.nextQ.filter(e=>e.thief).length;fightOn(120);const got=R.stats.thieves||0;setUp('thief',{team:['archer'],star:1,gold:30});startWave();const m=spawnMon('tribal',0,null,null,null,0);omenThief(m);const g0=R.gold,hp0=R.hp;leak(m);return[q===1&&R.gold===g0-5&&R.hp===hp0,'one thief a fight, caught '+got+', escaping costs 5 gold and no health']`,
  crumble: `setUp('crumble');const n=()=>R.field.land.reduce((a,v)=>a+v,0),a=n();omenFloor();const b=n(),road=!!R.field.dist;R.gold=9;let ok=0;for(let c=1;c<14&&!ok;c++)for(let r=0;r<10&&!ok;r++)if(isleEdge(c,r)&&!skyAt(c,r))ok=expandAt(c,r)?1:0;return[a-b>=2&&road&&R.gold===8&&n()-b===4,'land '+a+', '+b+' after a floor, '+n()+' after raising some for 1 gold']`,
  bloodmoon: `setUp('bloodmoon');const d=new Set();fightOn(120,()=>{for(const m of R.b.mons)if(m.risen)d.add(m.id)});return[d.size>4,d.size+' of '+R.stats.kills+' kills got up again']`,
  quiet: `setUp('quiet');let c=0;fightOn(40,()=>{for(const h of R.board)if(h.castA>0)c++});return[c===0&&mods().dmg===2,'nobody cast']`,
  tide: `setUp('tide');return[mods().mana===2&&mods().atk===.5,'mana ×2, attacks ×0.5']`,
  moonless: `setUp('moonless');const m=Math.max(...R.board.map(h=>heroStats(h).rng));return[m<=3,'longest reach '+m]`,
  ancestors: `setUp('ancestors');startWave();const h=R.board[0];h.hp=1;hurtHero(h,1e9,null);const g=h.ghost>7&&!h.ko;hurtHero(h,1e9,null);const still=!h.ko;for(let i=0;i<30*9&&R.b;i++)battleTick(1/30);return[g&&still&&(h.ko||!R.b),'a fallen hero fought on as a ghost and then left']`,
  runes: `setUp('runes');const at=()=>R.field.runes.map(q=>q.c+','+q.r).join(' '),val=()=>R.field.runes.map(q=>q.v).join(),p=at(),v=val();omenFloor();const p1=at();omenFloor();omenFloor();const top=Math.max(...R.field.runes.map(q=>q.v));endOmen();return[p!==p1&&top===4&&val()===v,'runes moved, grew to ×4 and shrank back when the act ended']`,
  skysplit: `setUp('skysplit');const g=riftGates().length;return[g>0&&g===R.field.sky.length&&!!R.field.dist,g+' rifts open, heat '+riftHeat()]`,
  convergence: `setUp(null);const a=boardMax(),n=SYN.sorcerer.n;takeOmen('convergence');calcTraits();return[boardMax()===a-1&&SYN.sorcerer.n>=n,'slots '+a+' to '+boardMax()]`,
  debt: `setUp(null);const g=R.gold;takeOmen('debt');return[R.gold-g===45&&income(true).int===0,'45 gold now, no interest']`,
  wither: `setUp('wither');startWave();for(let i=0;i<180&&R.b;i++)battleTick(1/30);return[R.board.some(h=>h.hp<h.hpMax),'heroes wither']`,
  feather: `setUp('feather');startWave();const kb=()=>{const m=spawnMon('orc',0,hx(6,4),hy(4));m.c=6;m.r=4;knock(m,1);return m.kb/T},a=kb();R.omen=null;return[Math.abs(a-2)<.01&&Math.abs(kb()-1)<.01,'a push of one hex became '+a]`,
  draft: `setUp('draft');const shut=R.shop.every(k=>!k)&&!reroll();R.spoils=makeSpoils('battle',true,4,null);const n=R.spoils.heroes.length;R.phase='reward';R.queue=[];R.bench.fill(null);const b=allHeroes().length;takeRecruit(0);takeRecruit(0);const mid=R.phase;takeRecruit(0);return[shut&&n===5&&mid==='reward'&&R.phase==='plan'&&allHeroes().length===b+3,'shop shut, three of '+n+' joined']`,
  // a boss's chest: opened, sealed, dragged along by the next boss, buried with the keep
  chest: `setUp(null,{act:0});R.wave=10;const hp=()=>monHp(actD(R.act).boss),orc=monHp('orc');chestDrop(0);const own=chestNow()===CHESTB[0],a=hp();chestSeal();R.act=1;R.wave=20;const a2=monHp(actD(1).boss)/sealHp(),n=chestNext(),b=monHp(actD(1).boss);chestDrop(1);const grew=chestNow()===n&&n===2*CHESTB[0]+CHESTB[1],g=META.gems,v=chestTake();R.act=0;R.wave=10;return[own&&grew&&Math.abs(b/a2-(1+SEALHP))<1e-9&&META.gems===g+v&&!R.chest&&hp()===a&&monHp('orc')===orc,CHESTB[0]+' gems, sealed once '+n+', its guard has '+Math.round(SEALHP*100)+'% more health']`,
  chestroom: `setUp(null,{act:0});R.wave=10;R.node='boss';R.map=null;R.nextQ=[{k:actD(0).boss}];const h=mkHero('templar',4);R.bench[0]=h;for(let c=6;c<13;c++)if(placeHero(h,c,3))break;fightOn(120,()=>{for(const m of R.b.mons)m.hp=Math.min(m.hp,1)});let i=0;while(R.room?.t!=='chest'&&i++<9){if(R.phase==='reward')takeRecruit(-1);else if(R.phase==='pick')takeRelic(R.picks[0]);else if(R.phase==='room')roomAct(roomView().opts.length-1);else break}if(!R.room||R.room.t!=='chest')return[false,'no chest after the boss (phase '+R.phase+')'];const V=roomView(),seal=V.opts.findIndex(q=>q.seal);roomAct(seal);return[seal===1&&R.chest&&R.chest.n===1&&(!R.room||R.room.t!=='chest'),'the act boss left one, sealed, and the road goes on']`,
  buried: `newRun({});R.live=1;R.wave=17;R.act=1;R.chest={v:35,n:1};R.phase='wave';R.b=null;runOver(false);const lost=R.chestEnd&&R.chestEnd.lost===35&&!R.chest;newRun({});R.live=1;R.wave=31;R.act=2;R.won=1;R.chest={v:95,n:2};R.phase='room';const g=META.gems;runOver(true);return[lost&&R.chestEnd.got===95&&META.gems>=g+95,'a fallen keep buries it, a victory opens it']`,
  best: `META.gh={};newRun({});R.live=1;R.hs={1:90,2:80};R.wave=3;R.phase='wave';runOver(false);const a=META.gh[0]&&META.gh[0].f===2&&META.gh[0].h[2]===80;newRun({});R.live=1;R.hs={1:50};R.wave=2;R.phase='wave';runOver(false);const kept=META.gh[0].f===2;newRun({});R.wave=3;R.hs={2:60};const l=ghostLine(2),hp=ghostHp();R.hs[3]=55;const far=ghostLine(3);newRun({daily:'2026-12-30'});R.live=1;R.hs={1:99,2:99,3:99};R.wave=4;R.phase='wave';const no=ghostLine(2)==='';runOver(false);return[a&&kept&&/80/.test(l)&&/60/.test(l)&&hp===80&&/further/.test(far)&&no&&META.gh[0].f===2,'the furthest run is kept, daily runs are not compared']`,
  near: `setUp(null,{act:0});R.live=1;R.wave=10;R.nextQ=[{k:actD(0).boss}];startWave();const m=spawnMon(actD(0).boss);m.hp=m.max*.396;R.b.mons=[m];runOver(false);const n=R.near;return[n&&n.f===9&&n.all===30&&n.boss.left===40,'9 of 30 floors, the boss had 40% left']`,
  // danger the player chooses
  heat: `setUp(null);startWave();const a=spawnMon('orc',0,300,250).max;R.field.gates.push({k:'rift',kind:'gilded',tier:3,c:3,r:3,id:9});const b=spawnMon('orc',0,300,250).max;return[Math.abs(b/a-(1+3*HEATHP))<1e-6,'3 heat: '+Math.round((b/a-1)*100)+'% more health']`,
  lord: `setUp('skysplit',{act:1});const L=R.lord&&Object.assign({},R.lord);if(!L)return[false,'nobody stirred at heat '+riftHeat()];R.wave=L.w;R.nextQ=waveList(R.wave);const q=R.nextQ.filter(e=>e.lord).length;const s=R.shards||0,tp=R.tp||0;let seen=0;fightOn(160,()=>{for(const m of R.b.mons)if(m.lord){seen=1;m.hp=Math.min(m.hp,1)}});return[q===1&&seen===1&&(R.stats.lords||0)===1&&(R.shards||0)>=s+6&&(R.tp||0)>tp,MON[L.k].n+' came on floor '+L.w+' and paid']`,
  grudge: `newRun({});R.live=1;R.lastLeak='orc';R.act=1;R.phase='wave';runOver(false);const g=META.grudge;if(!g)return[false,'no grudge after a loss'];const born=g.kills===1&&g.act===1;newRun({});R.act=1;R.lastLeak='orc';R.lastGr=1;R.phase='wave';runOver(false);const grew=META.grudge.kills===2&&META.grudge.aff.length===2;
    newRun({});R.phase='plan';R.wave=11;R.act=1;genField();genMap();let at=null;R.map.nodes.forEach((row,f)=>row.forEach((n,l)=>{if(n&&n.gr)at=[f,l]}));if(!at)return[false,'no room on the map'];R.wave=11+at[0];R.map.pos=null;R.map.next=null;chooseNode(at[0],at[1]);const h=mkHero('templar',4);R.bench[0]=h;for(let c=6;c<13;c++)if(placeHero(h,c,3))break;const gems=META.gems;let seen=0;fightOn(90,()=>{for(const m of R.b.mons)if(m.gr){seen=1;m.hp=Math.min(m.hp,1)}});return[born&&grew&&seen===1&&META.grudge===null&&META.gems>gems,'born, grew, met on the map and settled']`,
};
let bad = 0; const lines = [];
const note = (ok, k, t) => { if (!ok) bad++; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${k.padEnd(12)} ${t}`); };
for (const [k, code] of Object.entries(RULES)) { try { const [ok, t] = JSON.parse(game(7)(`JSON.stringify((()=>{${code}})())`)); note(ok, k, t); } catch (e) { note(false, k, `crashed: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); } }
{ const known = JSON.parse(game(1)('JSON.stringify(OMKEYS)')), missing = known.filter((k) => !RULES[k]); if (missing.length) note(false, 'omens', 'no check for ' + missing.join(', ')); }
// every bond: both partners on touching hexes in a real fight, the joint attack fires and leaves sane numbers behind
{ const ids = JSON.parse(game(1)('JSON.stringify(BONDS.map(b=>b.id))')), broken = [];
  for (const id of ids) { try { const r = game(77)(`(()=>{setUp(null,{team:[]});const b=BONDN['${id}'];let put=0;for(let c=5;c<13&&!put;c++)for(let r=1;r<9&&!put;r++){if(!canPlace(c,r))continue;const h=mkHero(b.a,2);R.bench[0]=h;if(!placeHero(h,c,r)){R.bench[0]=null;continue}for(const [x,y] of nbrs(c,r)){const z=mkHero(b.b,2);R.bench[1]=z;if(canPlace(x,y)&&placeHero(z,x,y)){put=1;break}R.bench[1]=null}if(!put){R.board=[];R.bench.fill(null);rebuildBlk()}}
      if(!put)return'no room';calcTraits();startWave();for(let i=0;i<240&&R.b;i++)battleTick(1/30);if(!R.b)return'the fight ended early';const h=R.board.find(x=>x.k===b.a),z=R.board.find(x=>x.k===b.b);h.ko=z.ko=0;h.hp=h.hpMax;z.hp=z.hpMax;const n=R.stats.bonds||0;bondFire(b,h,z);for(let i=0;i<90&&R.b;i++)battleTick(1/30);
      return(R.stats.bonds||0)>n&&Number.isFinite(R.stats.dmg)&&R.board.every(h=>Number.isFinite(h.hp))?'':'did not fire'})()`); if (r) broken.push(id + ': ' + r); } catch (e) { broken.push(id + ' crashed: ' + e.message); } }
  note(!broken.length, 'bonds', broken.length ? broken.join('; ') : `all ${ids.length} joint attacks fire`); }
const md = `### Rules check\n\`\`\`\n${lines.join('\n')}\n\`\`\`\n${bad ? `**${bad} rule(s) broken**` : 'Every rule holds.'}\n`;
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
process.exit(bad ? 1 : 0);
