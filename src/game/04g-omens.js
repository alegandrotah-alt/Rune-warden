// ---------- omens: a sign in the sky that changes the rules of a whole act ----------
// Act I's omen is fate (shown on the first screens of a run); after each act boss the player reads the sky and picks one
// of three for the next act. An omen always gives and takes, and it changes how the act is played, not only a number:
// where gold comes from, how the shop works, what the road or the monsters do. R.omen holds the current one (null in the Rift).
// m(M) changes mods(); everything else is an isO('key') check where the rule lives. o:1 marks the ones act I may roll.
// sky/fog/back/body/wx are its look: background colours, what hangs in the sky and the weather (06c-omensky.js).
// mr/lp colour the music: playback rate and a low-pass filter in Hz (musicTick).
const OMENS={
  goldrush:{n:'Gold Rush',mr:1.04,ic:'coin',col:'#ffcf2e',o:1,s:'gold only comes from kills',d:'You earn no pay and no interest. Instead every monster drops gold when it dies, so the more that come, the richer you get.',sky:['#33240e','#c8963a'],fog:'rgba(255,205,90,.10)',back:{a:'#2a1c0a',b:'#5a3f18',glow:'255,205,90'},body:'sun',wx:{c:'255,215,110',n:34,vy:14,vx:3,r:1.8,tw:1,glow:1}},
  nightmarket:{n:'Night Market',ic:'scales',col:'#ff9ad8',o:1,s:'one trait a floor, first hero free',d:'On every floor the whole shop sells heroes of one trait, a new one each floor, with rarer heroes than usual. The first hero you buy on a floor is free.',sky:['#1c1030','#6a3a78'],fog:'rgba(255,150,220,.07)',back:{a:'#1a0e28',b:'#34204a',glow:'255,170,120'},body:'lanterns',wx:{c:'255,180,110',n:26,vy:-8,vx:4,r:2.2,tw:1,glow:1}},
  twins:{n:'Twin Stars',ic:'star',col:'#9ad8ff',o:1,s:'the first hero you buy has a twin',d:'The first hero you buy on every floor brings its twin along for free. Heroes sell for nothing.',sky:['#0e1838','#4a6ab8'],fog:'rgba(140,190,255,.07)',back:{a:'#0c142c',b:'#1c2a52',glow:'150,200,255'},body:'twins',wx:{c:'200,225,255',n:30,vy:-4,vx:2,r:1.6,tw:1,glow:1}},
  locusts:{n:'Year of Locusts',mr:1.06,ic:'wing',col:'#c8d85a',o:1,s:'twice the monsters, half the health',d:'Twice as many monsters come, thick and fast, each with half the health. Long kill streaks pay: a coin for every 8 kills in a row.',sky:['#2a2c10','#8a8a3a'],fog:'rgba(200,210,80,.10)',back:{a:'#1e200c',b:'#3c3e18',glow:'210,215,100'},body:'swarm',wx:{c:'60,60,20',n:70,vy:4,vx:46,r:1.5}},
  giants:{n:'March of Giants',mr:.88,ic:'fist',col:'#e0a070',o:1,s:'half the monsters, all of them giants',d:'Half as many monsters come, but each is a giant: slow, with 45% more health and heavier damage to the keep. Giants drop gold.',sky:['#2c1e1a','#8a6048'],fog:'rgba(230,170,120,.08)',back:{a:'#1e1410',b:'#46302a',glow:'230,170,120'},body:'giant',wx:{c:'220,190,160',n:26,vy:10,vx:-6,r:1.6}},
  starfall:{n:'Falling Stars',mr:.97,ic:'flame',col:'#ffb060',o:1,s:'stars fall on the road in every fight',d:'In every fight stars fall where monsters crowd: they burn everything there for 12% of its health, your heroes too. Monsters have 10% more health.',sky:['#120e2e','#5a3a7a'],fog:'rgba(255,170,90,.06)',back:{a:'#0e0a22',b:'#251a42',glow:'255,170,110'},body:'comets',wx:{c:'255,190,120',n:24,vy:30,vx:-20,r:1.5,glow:1}},
  thief:{n:'Thief\'s Moon',ic:'chest',col:'#ffd76a',o:1,s:'a treasure thief runs in every fight',d:'In every fight a thief runs the road with a sack of treasure. Catch it for an item part and 2 gold; if it gets away it takes 5 of your gold with it.',sky:['#10182a','#4a5a78'],fog:'rgba(255,225,140,.06)',back:{a:'#0c121e',b:'#1e2838',glow:'255,225,150'},body:'crescent',wx:{c:'230,235,255',n:20,vy:-3,vx:5,r:1.5,tw:1}},
  crumble:{n:'Crumbling Isle',mr:.93,ic:'raise',col:'#d8b890',o:1,s:'the rim falls away, but land costs 1 gold',d:'After every floor two hexes of the island\'s rim break off and fall. But raising land costs just 1 gold and brings up four hexes at once.',sky:['#241a1c','#7a5a50'],fog:'rgba(220,190,160,.08)',back:{a:'#1a1214',b:'#3c2a2a',glow:'225,185,150'},body:'shards',wx:{c:'200,175,150',n:40,vy:26,vx:3,r:1.6}},
  bloodmoon:{n:'Blood Moon',mr:.9,ic:'moon',col:'#ff5a5a',s:'the dead rise once more',d:'Every monster you slay gets up once more with a third of its health, faster than before. The ones that fall twice drop gold.',sky:['#26060a','#8a1c1c'],fog:'rgba(255,40,40,.10)',back:{a:'#1a0406',b:'#3c0c10',glow:'255,70,60'},body:'bloodmoon',wx:{c:'255,90,80',n:28,vy:-12,vx:3,r:1.7,glow:1}},
  quiet:{n:'The Quiet',mr:.94,lp:850,ic:'note',col:'#b8c0cc',s:'no spells; attacks hit twice as hard',d:'No hero can cast. Instead every attack lands twice as hard, and heroes attack 40% faster.',sky:['#23262c','#7a808a'],fog:'rgba(210,215,225,.12)',back:{a:'#1c1f24',b:'#363a42',glow:'210,215,225'},body:'halo',wx:{c:'225,230,240',n:16,vy:5,vx:1,r:1.4},m:M=>{M.dmg*=2;M.as*=1.4;M.noCast=1}},
  tide:{n:'Arcane Tide',lp:4200,ic:'drop',col:'#5fc8ff',s:'double mana; attacks do half damage',d:'Mana flows twice as fast and spells hit 20% harder, but attacks do half damage.',sky:['#08182e','#2a7ab0'],fog:'rgba(90,200,255,.10)',back:{a:'#061224',b:'#123454',glow:'100,205,255'},body:'aurora',wx:{c:'120,215,255',n:36,vy:-20,vx:0,r:1.9,tw:1,glow:1},m:M=>{M.mana*=2;M.spell*=1.2;M.atk=.5}},
  moonless:{n:'Moonless Night',mr:.92,lp:1500,ic:'eye',col:'#8a94c8',s:'nobody sees past 3 hexes, but all hit harder',d:'Nobody can see further than 3 hexes, but heroes hit 70% harder in the dark.',sky:['#04050c','#161a30'],fog:'rgba(10,12,30,.26)',back:{a:'#04050a',b:'#0c0e1a',glow:'90,100,160'},body:'none',wx:{c:'140,150,210',n:18,vy:-2,vx:2,r:1.4,tw:1},m:M=>{M.dmg*=1.7}},
  ancestors:{n:'Night of Ancestors',mr:.95,lp:3200,ic:'skull',col:'#a8ffe0',s:'the fallen fight on as ghosts',d:'A hero that falls fights on as a ghost for 8 seconds, untouchable and striking twice as fast. Heroes have 25% less health.',sky:['#081c1c','#2c6a62'],fog:'rgba(130,255,220,.08)',back:{a:'#061414',b:'#123230',glow:'140,255,220'},body:'wisps',wx:{c:'160,255,225',n:28,vy:-14,vx:2,r:2,tw:1,glow:1},m:M=>{M.hp*=.75}},
  runes:{n:'Wandering Runes',ic:'rune',col:'#c9a8ff',s:'runes move and grow every floor',d:'After every floor all runes drift to new hexes and grow by 1, up to ×4. Attacks that cross no rune do 20% less.',sky:['#160e30','#5a3ea0'],fog:'rgba(190,150,255,.09)',back:{a:'#100a24',b:'#241846',glow:'190,150,255'},body:'glyphs',wx:{c:'200,170,255',n:30,vy:-10,vx:8,r:1.9,tw:1,glow:1},m:M=>{M.noRune*=.8}},
  skysplit:{n:'The Sky Splits',mr:.93,ic:'gem',col:'#c07aff',s:'every rift around the island is open',d:'Every rift around the island tears open at once, and land rises to meet it. All of their heat and all of their rewards, from the first floor on.',sky:['#16062e','#6a2aa8'],fog:'rgba(190,110,255,.10)',back:{a:'#100422',b:'#280e4c',glow:'200,120,255'},body:'cracks',wx:{c:'205,140,255',n:34,vy:-6,vx:10,r:1.8,tw:1,glow:1}},
  convergence:{n:'Convergence',ic:'gem',col:'#ffe08a',s:'every trait counts one more, one hero fewer',d:'Every trait you field counts one hero more. One hero fewer fits on the field.',sky:['#1e1a30','#8a7ab0'],fog:'rgba(255,230,170,.06)',back:{a:'#16122a',b:'#2e2848',glow:'255,225,160'},body:'planets',wx:{c:'255,235,180',n:26,vy:-3,vx:3,r:1.7,tw:1,glow:1}},
  debt:{n:'The Moneylender\'s Moon',ic:'dice',col:'#8ae08a',s:'45 gold now, no interest all act',d:'45 gold, right now. Until the act ends you earn no interest.',sky:['#0c1e14','#3a6a4a'],fog:'rgba(140,230,150,.07)',back:{a:'#081610',b:'#183424',glow:'150,235,160'},body:'coinmoon',wx:{c:'170,240,170',n:20,vy:8,vx:2,r:1.6,tw:1}},
  wither:{n:'Withering Wind',mr:.94,lp:2600,ic:'hourglass',col:'#c0b498',s:'everyone withers: 1.5% health a second',d:'The air itself bites: every monster and every hero loses 1.5% of its health each second (bosses 0.4%). Whoever stalls longest wins.',sky:['#26241c','#8a8268'],fog:'rgba(215,205,170,.13)',back:{a:'#1c1a14',b:'#3a3628',glow:'220,210,175'},body:'dustsun',wx:{c:'215,200,165',n:60,vy:3,vx:60,r:1.5}},
  feather:{n:'Weightless',mr:1.05,ic:'arrow',col:'#d8f0ff',s:'knockbacks throw twice as far',d:'The world has grown light: every knockback throws twice as far, and monsters walk 10% faster.',sky:['#1c2c44','#7ab0d8'],fog:'rgba(220,240,255,.08)',back:{a:'#1a2a40',b:'#345070',glow:'220,240,255'},body:'isles',wx:{c:'240,248,255',n:40,vy:-26,vx:4,r:1.7,tw:1},m:M=>{M.monSp*=1.1}},
  draft:{n:'The Shuttered Shop',lp:3400,ic:'flag',col:'#ffb0a0',s:'no shop; draft 3 heroes after every fight',d:'The shop is shut. After every fight you draft three heroes out of five, for free, and the ones you already lead turn up more often.',sky:['#241418','#7a4048'],fog:'rgba(255,170,150,.07)',back:{a:'#1a0e12',b:'#3a2028',glow:'255,175,150'},body:'banners',wx:{c:'255,200,180',n:22,vy:8,vx:10,r:1.7}},
};
const OMKEYS=Object.keys(OMENS);
const isO=k=>!!R&&R.omen===k;
const OM=()=>R&&R.omen&&OMENS[R.omen]||null;
// three signs to choose from: not one the run has already seen, and nothing that cannot work here
function omenOffer(n,first){if(SET.omen==='none')return[];if(OMENS[SET.omen])return[SET.omen];// (SET.omen: a test switch, see tools/sim.js --omen / --noomens)
  const seen=R.omSeen||[],out=[];let pool=OMKEYS.filter(k=>!seen.includes(k)&&(!first||OMENS[k].o)&&!(k==='skysplit'&&!(R.field&&(R.field.sky||[]).some(s=>!s.got)))&&!(k==='quiet'&&isD('vexis')));if(pool.length<n)pool=OMKEYS.slice();
  while(out.length<n&&pool.length)out.push(pool.splice((rng()*pool.length)|0,1)[0]);return out}
// act I: fate decides
const omenFate=()=>{const k=omenOffer(1,1)[0]||null;if(k)omenKnown(k);return k};
// every sky the player has lived under is remembered for the Collection
function omenKnown(k){if(R.daily||typeof META==='undefined')return;META.om=META.om||{};if(META.om[k])return;META.om[k]=1;const n=Object.keys(META.om).length;if(n>=10)award('omen10');if(n>=OMKEYS.length)award('omenall')}
// an omen begins: its one-time effects, then the coming wave is dealt again under the new rule
function takeOmen(k,quiet){if(!OMENS[k])return;R.omen=k;(R.omSeen=R.omSeen||[]).push(k);modsDirty();omenKnown(k);
  if(k==='debt')R.gold+=45;
  if(k==='draft'){for(const q of R.shop||[])if(q)R.pool[q]++;R.shop=[null,null,null,null,null];R.shopEd=[]}
  if(k==='nightmarket'&&R.shop)rollShop(true);
  if(k==='skysplit'&&R.field)splitSky();
  if(R.board){calcTraits();while(fieldN()>boardMax()){const w=R.board.filter(h=>h.ed!=='hollow').sort((a,b)=>HEROES[a.k].c*COPIES[a.star]-HEROES[b.k].c*COPIES[b.star])[0];if(!w||!toBench(w))break}calcTraits();for(const h of R.board){h.hpMax=heroMaxHp(h);h.hp=h.hpMax}}
  if(typeof bgDirty!=='undefined')bgDirty=1;if(!quiet){omenReveal(k);R.nextQ=nodeQ(waveList(R.wave));sfx('sp_dark',.6,.7);sfx('ready',.4,.7)}}
function endOmen(){if(!R.omen)return;R.omen=null;for(const q of R.field?R.field.runes:[])if(q.v0){q.v=q.v0;delete q.v0}modsDirty();if(typeof bgDirty!=='undefined')bgDirty=1;if(!R.shop||!R.shop.some(Boolean))rollShop(true)}
// ---- hooks the rest of the game calls ----
// the wave as the omen changes it (before its monsters are handed to the gates)
function omenQ(q){if(!R.omen||!q)return q;const body=e=>MON[e.k]&&!MON[e.k].boss&&!e.elite&&!e.thief;
  if(isO('locusts')){const o=[];for(const e of q){o.push(e);if(body(e))o.push(Object.assign({},e))}return o}
  if(isO('giants')){let i=0;const o=q.filter(e=>!body(e)||(i++%2===0));return o}
  if(isO('thief')&&!q.some(e=>e.thief)&&q.length>2){q=q.slice();q.splice(2+((rng()*(q.length-2)*.6)|0),0,{k:'tribal',thief:1})}
  return q}
const omHp=(D,elite)=>D.boss||elite?1:isO('locusts')?.5:isO('giants')?1.45:1;
const omGap=()=>isO('locusts')?.55:isO('giants')?1.5:1;
// (gate: it walked in through a gate, so summons and breaches cannot be farmed for gold)
function omenMon(m,gate){if(!R.omen||m.boss)return;if(isO('goldrush')&&gate)m.bounty+=[.6,.45,.35,.35][R.act]||.35;
  if(isO('giants')&&!m.elite){m.sz=(MON[m.k].sz||1)*1.4;m.w=Math.ceil(m.w*1.5);m.sp*=.9;m.giant=1;if(gate)m.bounty+=.6}}
// the thief of the Thief's Moon: quick, tough, and it never hurts the keep, only your purse
function omenThief(m){m.thief=1;m.veil=0;m.max*=2.4;m.hp=m.max;m.sp=MON[m.k].sp*1.15;m.w=0;m.bounty=0;floatText(Math.max(T*.8,m.x),m.y-T,'A THIEF!','#ffd76a',1.3);sfx('coin',.6,1.5)}
function omenLeak(m){if(!m.thief)return false;const g=Math.min(5,R.gold);R.gold-=g;m.hp=0;m.dead=1;floatText(FW+T*.2,m.y,g?`The thief got away: -${g} gold`:'The thief got away','#ffb060',1.1);sfx('coin',.5,.6);return true}
// a monster dies: under the Blood Moon it gets up once more; the thief drops its sack. Returns extra gold
function omenKill(m){if(!R.omen)return 0;let g=0;
  if(m.thief){g+=2;dropItem(rndS(COMPS),m.x,m.y);floatText(m.x,m.y-T*1.3,'TREASURE!','#ffd76a',1.4);R.stats.thieves=(R.stats.thieves||0)+1;if(!LQ())for(let i=0;i<4;i++)fx({k:'star',x:m.x+(i-1.5)*T*.3,y:m.y,dur:.5+i*.08})}
  else if(isO('bloodmoon')&&!m.risen&&!m.boss&&!m.elite&&!m.child&&!m.shade&&m.x>-T*.2&&m.x<FW-T*.4){const c=spawnMon(m.k,0,m.x,m.y);c.max=m.max*.34;c.hp=c.max;c.risen=1;c.child=1;c.riseT=1;c.portals=-1;c.bounty=.16;c.c=m.c;c.r=m.r;c.sp=m.sp*1.15;if(m.sz)c.sz=m.sz;if(!LQ())fx({k:'ring',x:m.x,y:m.y,r:T*.6,col:'#ff4a4a',dur:.6})}
  return g}
// every battle tick: falling stars, the withering wind
function omenTick(dt){const B=R.b;if(!R.omen||!B)return;
  if(isO('starfall')){B.starT=(B.starT??3)-dt;if(B.starT<=0){B.starT=4;const L=B.mons.filter(m=>m.hp>0&&!(m.charmT>0)&&m.x>T*.4&&m.x<FW);if(L.length){let best=L[0],bn=0;for(const m of L){let n=0;for(const o of L)if(Math.abs(o.x-m.x)<T*1.3&&Math.hypot(o.x-m.x,o.y-m.y)<T*1.3)n++;if(n>bn){bn=n;best=m}}const x=best.x,y=best.y;fx({k:'meteor',x,y,dur:.8});
      setTimeoutSafe(()=>{if(!R||!R.b)return;for(const m of R.b.mons)if(m.hp>0&&!(m.charmT>0)&&Math.hypot(m.x-x,m.y-y)<T*1.3){dealRaw(m,m.max*(MON[m.k].final?.002:m.boss?.025:.12),null,0,{big:1});if(!immov(m)&&!m.boss)m.stunT=Math.max(m.stunT,.4)}for(const h of pals({x,y},T*1.3)){const a=h.hpMax*.12;if(h.hp>a)h.hp-=a;else h.hp=Math.max(1,h.hp*.5);h.hurtT=.18}fx({k:'ring',x,y,r:T*1.3,col:'#ffb060',dur:.4});fx({k:'fire',x,y,r:T*1.1,dur:.5,col:'#ff9a4a'});shake(4);sfx('boom',.35,.9)},480)}}}
  if(isO('wither')){for(const m of B.mons)if(m.hp>0&&!m.shade&&m.x>0&&!MON[m.k].final)dealRaw(m,m.max*(m.boss?.004:.015)*dt,null,1);for(const h of R.board)if(heroUp(h)&&h.hp>1)h.hp=Math.max(1,h.hp-h.hpMax*.015*dt)}}
// a hero falls under the Night of Ancestors: eight more seconds as a ghost. True while it stays in the fight
function omenFall(h){if(!isO('ancestors')||h.ghost)return false;h.ghost=8;h.hp=1;h.shd=0;const p=heroPos(h);floatText(p.x,p.y-T*.5,'Fights on!','#a8ffe0',1);fx({k:'pillar',x:p.x,y:p.y,dur:.6,col:'#a8ffe0'});sfx('sp_hex',.35,1.2);return true}
// ghosts burn out; true when this one just did
function omenGhost(h,dt){if(!(h.ghost>0))return false;h.ghost-=dt;h.hideT=Math.max(h.hideT||0,.2);if(h.ghost>0)return false;h.hp=0;h.ko=1;h.mana=0;R.b.ko++;const p=heroPos(h);fx({k:'die',x:p.x,y:p.y,dur:.6,col:'#a8ffe0',r:T*.5});return true}
// between floors: runes drift and grow, the rim crumbles
function omenFloor(){if(!R.omen||!R.field)return;const F=R.field;
  if(isO('runes')){const old=F.runes.slice();F.runes=[];for(const q of old){let spot=null;for(let t=0;t<60&&!spot;t++){const c=2+((rng()*(COLS-5))|0),r=(rng()*ROWS)|0,i=r*COLS+c;if(!F.blk[i]&&!(F.ter&&F.ter[i])&&!runeAt(c,r)&&!portalAt(c,r)&&!isGate(c,r)&&!heroAt(c,r)&&!old.some(o=>o.c===c&&o.r===r))spot=[c,r]}F.runes.push(Object.assign(q,spot?{c:spot[0],r:spot[1]}:{},{v0:q.v0||q.v,v:Math.min(4,q.v+1),flash:1}))}}
  if(isO('crumble'))crumble(2)}
// break n hexes off the rim: never one that carries a hero, a rune or a gate, and never one a road needs
function crumble(n){const F=R.field,L=F.land;if(!L)return 0;const ok=(c,r)=>L[r*COLS+c]===1&&c>=2&&c<=COLS-3&&!heroAt(c,r)&&!runeAt(c,r)&&!portalAt(c,r)&&!isGate(c,r)&&F.blk[r*COLS+c]!==2;let done=0;
  for(let t=0;t<80&&done<n;t++){const rim=[];for(let r=0;r<ROWS;r++)for(let c=2;c<=COLS-3;c++)if(ok(c,r)){const nb=nbrs(c,r);if(nb.length<6||nb.some(([a,b])=>!L[b*COLS+a]))rim.push([c,r])}if(!rim.length)break;const [c,r]=rim[(rng()*rim.length)|0],i=r*COLS+c;L[i]=0;F.blk[i]=3;if(!flow(F.blk)){L[i]=1;F.blk[i]=0;continue}
    done++;if(F.ter)F.ter[i]=0;if(DOM){F.fall=F.fall||[];F.fall.push({c,r,t0:TIME+done*.12})}}
  if(done){
    // land cut off from the keep by the fall goes with it
    const seen=new Uint8Array(COLS*ROWS),q=[KEEP_ROWS[0]*COLS+COLS-1];seen[q[0]]=1;for(let h=0;h<q.length;h++){const i=q[h];for(const [a,b] of nbrs(i%COLS,(i/COLS)|0)){const j=b*COLS+a;if(L[j]&&!seen[j]){seen[j]=1;q.push(j)}}}
    for(let i=0;i<L.length;i++)if(L[i]&&!seen[i]){const c=i%COLS,r=(i/COLS)|0;if(heroAt(c,r)||isGate(c,r)||runeAt(c,r))continue;L[i]=0;F.blk[i]=3;if(F.ter)F.ter[i]=0;F.obs=F.obs.filter(o=>o.c!==c||o.r!==r)}
    rebuildBlk();fixRoads();if(typeof bgDirty!=='undefined')bgDirty=1;if(DOM){shake(3);sfx('m_slam',.3,.7)}}return done}
// the sky splits: land rises in a line out to every rift, and each one opens
function splitSky(){const F=R.field;if(!F.land)return;for(const s of (F.sky||[]).slice()){if(s.got)continue;const from=new Int16Array(COLS*ROWS).fill(-1),t=s.r*COLS+s.c,q=[t];from[t]=t;let end=-1;
    for(let h=0;h<q.length&&end<0;h++){const i=q[h];for(const [a,b] of nbrs(i%COLS,(i/COLS)|0)){const j=b*COLS+a;if(from[j]>=0)continue;from[j]=i;if(F.land[j]){end=j;break}q.push(j)}}
    if(end<0)continue;for(let i=from[end];;i=from[i]){F.land[i]=1;F.blk[i]=0;if(DOM){F.rise=F.rise||[];F.rise.push({c:i%COLS,r:(i/COLS)|0,t0:TIME+F.rise.length*.05})}if(i===t)break}
    rebuildBlk();skyClaim(s)}}
// the Night Market: one trait a floor. Rerolls stay in the same trait
function marketTrait(){if(R.mktW!==R.wave||!R.mkt){R.mktW=R.wave;const ts=TRAIT_ORDER.filter(t=>!TRAITS[t].auto&&t!==R.mkt&&HKEYS.filter(k=>R.pool[k]>0&&HEROES[k].tr.includes(t)).length>=4);R.mkt=ts.length?rndS(ts):null}return R.mkt}
// what a hero costs right now (the Night Market gives the first one of every floor away)
const heroCost=k=>isO('nightmarket')&&R.mktF!==R.wave?0:HEROES[k].c;
// the draft: five heroes, and the ones you already lead come up more often
function draftHeroes(n){const out=[],own=[...new Set(allHeroes().filter(h=>h.star<4).map(h=>h.k))].filter(k=>R.pool[k]>0);
  for(let i=0;i<n;i++){const o=own.filter(k=>!out.includes(k));if(o.length&&rng()<.5)out.push(rndS(o));else{const k=rollRecruits(4,1).find(q=>!out.includes(q));if(k)out.push(k)}}return out}
// ---- the moment an omen shows itself: a banner across the dimmed sky ----
let OMFX=null;
function omenReveal(k){if(!DOM)return;OMFX={k,t:0,dur:2.8};flash(.35);shake(5)}
