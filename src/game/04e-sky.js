// ---------- rifts: portals hanging in the sky off the island ----------
// Nothing else floats in the sky. Each island has a few rifts one to three hexes off its rim; raising land (Expand)
// onto one opens it. From then until the act ends it is a gate that sends its own pack every fight, and every fight
// won without a leak pays its reward plus rift shards (the only way to forge unique artifacts). Further out means a
// higher tier: a bigger pack, a bigger reward. How much danger to open is the player's call.
const RIFTK={
  gilded:{n:'Gilded Rift',ic:'coin',col:'#ffcf6a',d:t=>`pays ${[0,4,7,10][t]} gold after every won fight`},
  shard:{n:'Shard Rift',ic:'gem',col:UCOL,d:t=>`gives ${t} more rift shard${t>1?'s':''} after every won fight`},
  champion:{n:'Champion Rift',ic:'skull',col:'#ff7a5a',d:t=>`sends ${t>=3?'two elites':'an elite'} every fight, and each one drops an item part`},
  star:{n:'Star Rift',ic:'star',col:'#9cc4ff',d:t=>`gives ${t} star point${t>1?'s':''} for the Constellation when the act boss falls`},
};
const RIFTKEYS=Object.keys(RIFTK);
const RIFTPACK=[0,.12,.18,.25];// share of a wave's monsters each open rift adds, by tier
const ROMAN=['','I','II','III'];
const riftGates=()=>R&&R.field&&R.field.gates?R.field.gates.filter(g=>g.k==='rift'):[];
// heat: the tiers of every rift open this act added together
const riftHeat=()=>riftGates().reduce((a,g)=>a+(g.tier||1),0);
// heat is danger as well as pay: every point makes every monster tougher and its blows harder
const HEATHP=.02,HEATDMG=.01;
// ---- rift lords: open enough of the sky and something on the other side answers ----
// The first time an act's heat reaches LORDHEAT, a boss from another realm is on its way: it walks in with the fight two
// floors later. It is optional (heat is the player's choice) and pays like nothing else on the island.
// what one round of tempering at the forge gives every hero, in percent damage and health
const TEMPER=6;
const LORDHEAT=5,LORDKEYS=['necro','mushking','dragon','sporemother','colossus','skyking','herald'],LORDAFF=['vamp','swift','thorns','regen','ward','hex','jugg'];
function lordStir(){if(R.lordAct===R.act||R.final||R.rift||riftHeat()<LORDHEAT)return;R.lordAct=R.act;R.lord={k:rndS(LORDKEYS.filter(k=>k!==actD(R.act).boss&&(k!=='herald'||R.act>=2))),w:R.wave+2};
  if(typeof banner==='function')banner('A RIFT LORD STIRS','#c07aff');if(DOM)toast(`${MON[R.lord.k].n} has felt the open rifts and arrives in two floors.`);sfx('sp_dark',.7,.6)}
// put it in the coming wave once its floor has come (it does not share the field with an act boss)
function lordQ(q,w){const L=R.lord;if(!L||!q||w<L.w||R.final||bossWave(w)||q.some(e=>e.lord))return q;const G=riftGates().sort((a,b)=>b.tier-a.tier)[0];q=q.slice();q.splice(Math.ceil(q.length*.55),0,{k:L.k,lord:1,g:G?G.id:0});return q}
function lordMon(m){R.lord=null;m.lord=1;m.max*=.5;m.hp=m.max;m.rifted=1;m.w=Math.round(m.w*.6);m.bounty=0;m.aff=rndS(LORDAFF);if(m.aff==='swift')m.sp*=1.3;const I=R.b.intro;if(I&&I.k===m.k)I.lord=1}
function lordDown(m){R.shards=(R.shards||0)+6;R.tp=(R.tp||0)+1;R.gold+=6;R.stats.lords=(R.stats.lords||0)+1;META.lords=(META.lords||0)+1;dropItem(rndS(COMPS),m.x,m.y);banner('THE RIFT LORD IS SLAIN','#e0b8ff');floatText(m.x,m.y-T*1.5,'+6 shards  +1 star point  +6 gold',UCOL,1.3);shake(16);sfx('boomBig',.8);award('lord1');if(META.lords>=5)award('lord5')}
function riftText(s){const K=RIFTK[s.kind],t=s.tier;return `${K.n}, tier ${ROMAN[t]}: raise land onto it to open it. It becomes a gate for the rest of the act and sends about ${Math.round(RIFTPACK[t]*100)}% more monsters every fight. Every fight won without a leak gives ${t} rift shard${t>1?'s':''} (shards forge unique artifacts) and ${K.d(t)}. Heat +${t}: every monster gets ${Math.round(HEATHP*t*100)}% more health and hits ${Math.round(HEATDMG*t*100)}% harder.`}
function genSky(F){F.sky=[];F.ley=[];if(!F.land)return;
  // how far each sky hex is from the island, walking through open sky
  const d=new Int8Array(COLS*ROWS).fill(-1),q=[];for(let i=0;i<COLS*ROWS;i++)if(F.land[i]){d[i]=0;q.push(i)}
  for(let h=0;h<q.length;h++){const i=q[h];for(const [c,r] of nbrs(i%COLS,(i/COLS)|0)){const j=r*COLS+c;if(d[j]<0){d[j]=d[i]+1;q.push(j)}}}
  // a rift is a gate, so it keeps to the far half of the field like every other gate (columns 1-7). Every act offers its
  // full ladder of tiers (3 heat to open in act I, 6 in act II, 9 in act III), the higher ones as far out as the sky goes
  const pick=(kind,t)=>{const o=[];for(let i=0;i<COLS*ROWS;i++){const c=i%COLS,r=(i/COLS)|0;if(d[i]>=1&&d[i]<=3&&c>=1&&c<=7&&!F.sky.some(s=>Math.abs(s.c-c)+Math.abs(s.r-r)<3))o.push([c,r,d[i]])}
    if(!o.length)return;let best=9;for(const q of o)best=Math.min(best,Math.abs(q[2]-t));const L=o.filter(q=>Math.abs(q[2]-t)===best),[c,r,dd]=L[(rng()*L.length)|0];F.sky.push({k:'rift',kind,c,r,d:dd,tier:t})};
  const T0=R.endless?[1,2,3,3]:R.act>=3?[1,2,3]:[[1,2],[1,2,3],[1,2,3,3]][Math.min(2,R.act)],kinds=R.act===0&&!R.endless?['gilded','shard']:RIFTKEYS.slice();
  // the farthest ones first, while there is room out there
  for(const t of T0.slice().reverse()){const kind=kinds.length?kinds.splice((rng()*kinds.length)|0,1)[0]:rndS(RIFTKEYS);pick(kind,t)}}
const skyAt=(c,r)=>(R.field.sky||[]).find(s=>!s.got&&s.c===c&&s.r===r);
const isLey=(c,r)=>!!(R.field&&R.field.ley&&R.field.ley.some(q=>q.c===c&&q.r===r));
// land reaches a rift: it opens as a gate
function skyClaim(s){const F=R.field;s.got=1;R.stats.rifts=(R.stats.rifts||0)+1;if(R.stats.rifts>=6)award('finds');
  F.gates.push({k:'rift',kind:s.kind,tier:s.tier,c:s.c,r:s.r,id:F.gates.length});rebuildBlk();fixRoads();R.nextQ=riftQ(R.nextQ);
  if(typeof banner==='function')banner(`${RIFTK[s.kind].n.toUpperCase()} OPENS`,RIFTK[s.kind].col);if(typeof floatText==='function')floatText(hx(s.c,s.r),hy(s.r)-T*.6,`Tier ${ROMAN[s.tier]}: +${Math.round(RIFTPACK[s.tier]*100)}% monsters`,'#e0c8ff',1.4);
  if(typeof sfx==='function')sfx('elite',.6);if(riftHeat()>=6)award('heat6');lordStir()}
// every open rift sends its own pack on top of the wave (a champion rift adds elites); rift monsters carry about a third of a gold each
function riftQ(q){const G=riftGates();if(!q||!G.length)return q;const base=q.filter(e=>!e.rg&&!(MON[e.k]&&MON[e.k].boss)).length,ro=actD(R.final?3:R.act).roster;
  for(const g of G){if(q.some(e=>e.rg===g.id+1))continue;const n=Math.ceil(base*RIFTPACK[g.tier||1]);
    for(let i=0;i<n;i++)q.splice(1+((rng()*q.length)|0),0,{k:rndS(ro),g:g.id,rg:g.id+1,bty:.35});
    if(g.kind==='champion')for(let i=0;i<(g.tier>=3?2:1);i++)q.splice(1+((rng()*q.length)|0),0,{k:rndS(ro),g:g.id,rg:g.id+1,elite:1})}
  return q}
// a won fight: every open rift pays (shards for all, plus its own reward)
function riftPay(){const G=riftGates();if(!G.length)return null;let sh=0,gold=0;for(const g of G){sh+=g.tier||1;if(g.kind==='shard')sh+=g.tier||1;if(g.kind==='gilded')gold+=[0,4,7,10][g.tier||1]}
  R.shards=(R.shards||0)+sh;R.gold+=gold;R.stats.heat=(R.stats.heat||0)+riftHeat();return{sh,gold}}
const riftStars=()=>riftGates().filter(g=>g.kind==='star').reduce((a,g)=>a+(g.tier||1),0);
