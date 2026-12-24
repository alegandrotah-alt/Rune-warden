// ---------- rifts: portals hanging in the sky off the island ----------
// Nothing else floats in the sky. Each island has a few rifts one to three hexes off its rim; raising land (Expand)
// onto one opens it. From then until the act ends it is a gate that sends its own pack every fight, and every fight
// won without a leak pays its reward plus rift shards (the only way to forge unique artifacts). Further out means a
// higher tier: a bigger pack, a bigger reward. How much danger to open is the player's call.
const RIFTK={
  gilded:{n:'Gilded Rift',ic:'coin',col:'#ffcf6a',d:t=>`pays ${[0,3,5,8][t]} gold after every won fight`},
  shard:{n:'Shard Rift',ic:'gem',col:UCOL,d:t=>`gives ${t} more rift shard${t>1?'s':''} after every won fight`},
  champion:{n:'Champion Rift',ic:'skull',col:'#ff7a5a',d:t=>`sends ${t>=3?'two elites':'an elite'} every fight, and each one drops an item part`},
  star:{n:'Star Rift',ic:'star',col:'#9cc4ff',d:t=>`gives ${t} star point${t>1?'s':''} for the Constellation when the act boss falls`},
};
const RIFTKEYS=Object.keys(RIFTK);
const RIFTPACK=[0,.15,.25,.35];// share of a wave's monsters each open rift adds, by tier
const ROMAN=['','I','II','III'];
const riftGates=()=>R&&R.field&&R.field.gates?R.field.gates.filter(g=>g.k==='rift'):[];
// heat: the tiers of every rift open this act added together
const riftHeat=()=>riftGates().reduce((a,g)=>a+(g.tier||1),0);
function riftText(s){const K=RIFTK[s.kind],t=s.tier;return `${K.n}, tier ${ROMAN[t]}: raise land onto it to open it. It becomes a gate for the rest of the act and sends about ${Math.round(RIFTPACK[t]*100)}% more monsters every fight. Every fight won without a leak gives ${t} rift shard${t>1?'s':''} (shards forge unique artifacts) and ${K.d(t)}.`}
function genSky(F){F.sky=[];F.ley=[];if(!F.land)return;
  // how far each sky hex is from the island, walking through open sky
  const d=new Int8Array(COLS*ROWS).fill(-1),q=[];for(let i=0;i<COLS*ROWS;i++)if(F.land[i]){d[i]=0;q.push(i)}
  for(let h=0;h<q.length;h++){const i=q[h];for(const [c,r] of nbrs(i%COLS,(i/COLS)|0)){const j=r*COLS+c;if(d[j]<0){d[j]=d[i]+1;q.push(j)}}}
  // a rift is a gate, so it keeps to the far half of the field like every other gate (columns 1-7)
  const pick=(kind,dmin,dmax)=>{const o=[];for(let i=0;i<COLS*ROWS;i++){const c=i%COLS,r=(i/COLS)|0;if(d[i]>=dmin&&d[i]<=dmax&&c>=1&&c<=7&&!F.sky.some(s=>Math.abs(s.c-c)+Math.abs(s.r-r)<3))o.push([c,r,d[i]])}
    if(!o.length)return;const [c,r,dd]=o[(rng()*o.length)|0];F.sky.push({k:'rift',kind,c,r,d:dd,tier:Math.min(3,Math.max(1,dd))})};
  const n=R.endless?4:R.act>=3?3:[2,3,4][Math.min(2,R.act)],kinds=R.act===0&&!R.endless?['gilded','shard']:RIFTKEYS.slice();
  for(let i=0;i<n;i++){const kind=kinds.length?kinds.splice((rng()*kinds.length)|0,1)[0]:rndS(RIFTKEYS);pick(kind,1,i===0?1:3)}}
const skyAt=(c,r)=>(R.field.sky||[]).find(s=>!s.got&&s.c===c&&s.r===r);
const isLey=(c,r)=>!!(R.field&&R.field.ley&&R.field.ley.some(q=>q.c===c&&q.r===r));
// land reaches a rift: it opens as a gate
function skyClaim(s){const F=R.field;s.got=1;R.stats.rifts=(R.stats.rifts||0)+1;if(R.stats.rifts>=6)award('finds');
  F.gates.push({k:'rift',kind:s.kind,tier:s.tier,c:s.c,r:s.r,id:F.gates.length});rebuildBlk();fixRoads();R.nextQ=riftQ(R.nextQ);
  if(typeof banner==='function')banner(`${RIFTK[s.kind].n.toUpperCase()} OPENS`,RIFTK[s.kind].col);if(typeof floatText==='function')floatText(hx(s.c,s.r),hy(s.r)-T*.6,`Tier ${ROMAN[s.tier]}: +${Math.round(RIFTPACK[s.tier]*100)}% monsters`,'#e0c8ff',1.4);
  if(typeof sfx==='function')sfx('elite',.6);if(riftHeat()>=6)award('heat6')}
// every open rift sends its own pack on top of the wave (a champion rift adds elites); rift monsters carry a quarter gold each
function riftQ(q){const G=riftGates();if(!q||!G.length)return q;const base=q.filter(e=>!e.rg&&!(MON[e.k]&&MON[e.k].boss)).length,ro=actD(R.final?3:R.act).roster;
  for(const g of G){if(q.some(e=>e.rg===g.id+1))continue;const n=Math.ceil(base*RIFTPACK[g.tier||1]);
    for(let i=0;i<n;i++)q.splice(1+((rng()*q.length)|0),0,{k:rndS(ro),g:g.id,rg:g.id+1,bty:.25});
    if(g.kind==='champion')for(let i=0;i<(g.tier>=3?2:1);i++)q.splice(1+((rng()*q.length)|0),0,{k:rndS(ro),g:g.id,rg:g.id+1,elite:1})}
  return q}
// a won fight: every open rift pays (shards for all, plus its own reward)
function riftPay(){const G=riftGates();if(!G.length)return null;let sh=0,gold=0;for(const g of G){sh+=g.tier||1;if(g.kind==='shard')sh+=g.tier||1;if(g.kind==='gilded')gold+=[0,3,5,8][g.tier||1]}
  R.shards=(R.shards||0)+sh;R.gold+=gold;R.stats.heat=(R.stats.heat||0)+riftHeat();return{sh,gold}}
const riftStars=()=>riftGates().filter(g=>g.kind==='star').reduce((a,g)=>a+(g.tier||1),0);
