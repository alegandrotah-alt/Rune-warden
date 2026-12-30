// ---------- the sealed chest: open it, or let the next boss guard it ----------
// Every act boss leaves one (from the second run on). Open it and the gems are yours. Seal it and the next boss drags it along: that boss is tougher for every seal,
// and when it falls the chest holds twice what it held plus that boss's own share. If the keep falls first, the chest stays in the ruins.
// Gems only buy things between runs, so a chest never makes the run it comes from any easier. R.chest={v:gems inside,n:seals on it}
const CHESTB=[10,15,25,40,60],SEALHP=.15;
// which boss comes next: 0 to 2 the acts' own, 3 the Rift Herald, 4 the Devourer
const chestAt=()=>R.rift?(R.final||R.wave>30+RIFTN?4:3):R.wave>30?3:R.act;
const chestFoe=()=>{const a=chestAt();return MON[a===4?'devourer':a===3?'herald':actD(a).boss].n};
const sealed=()=>R&&R.chest&&R.chest.n||0,sealHp=()=>1+SEALHP*sealed(),guardsChest=m=>sealed()>0&&!!m.boss&&!m.lord&&(!!MON[m.k].final||m.k===actD(R.act).boss);
const chestNow=()=>R.chest?R.chest.v:0,chestNext=()=>R.chest?R.chest.v*2+CHESTB[chestAt()]:0;
// the boss of act a has fallen: a chest it guarded grows, otherwise it leaves its own
function chestDrop(a){if(R.chest)R.chest.v=R.chest.v*2+CHESTB[a];else R.chest={v:CHESTB[a],n:0}}
function chestTake(){const v=chestNow();R.chest=null;R.chestGot=(R.chestGot||0)+v;META.gems+=v;saveMeta();return v}
function chestSeal(){R.chest.n++;R.stats.seals=(R.stats.seals||0)+1;if(R.chest.n>=2)award('seal2')}
// the end of a run: a victory opens it, a fallen keep buries it. Gives back what came of it, for the page
function chestEnd(fell){if(!R.chest)return null;const v=chestNow();if(fell){R.chest=null;return{lost:v}}chestTake();return{got:v}}

// ---------- your own best run, floor by floor ----------
// META.gh[ascension]={f:floors held,h:{floor:keep health after it}}. Only compared with runs of the same ascension, never with daily, challenge or endless ones
const ghostKey=()=>R.daily||R.ch||R.endless?null:String(R.asc||0),ghostOf=()=>{const k=ghostKey();return k&&META.gh&&META.gh[k]||null};
const ghostNote=w=>{R.hs=R.hs||{};R.hs[w]=Math.max(0,Math.round(R.hp))};
// after floor w: a line that says how you stand against it, or nothing
function ghostLine(w){const g=ghostOf(),me=R.hs&&R.hs[w];if(!g||me==null)return'';if(w>g.f)return w===g.f+1?`Floor ${w}: further than you have ever been.`:'';const h=g.h&&g.h[w];return h==null?'':`Your best run had ${h} health here, you have ${me}.`}
// what the keep had left in the best run when it reached the floor you are on (a notch on the health bar)
const ghostHp=()=>{const g=ghostOf(),h=g&&g.h&&g.h[R.wave-1];return h>0&&h<=R.hpMax?h:0};
// keeps this run when it went further, or as far with more left. Gives back how far the best one had come before
function ghostEnd(floors){const k=ghostKey();if(!k)return null;const g=META.gh&&META.gh[k],was=g?g.f:null,sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);META.gh=META.gh||{};if(floors>0&&(!g||floors>g.f||floors===g.f&&sum(R.hs)>sum(g.h)))META.gh[k]={f:floors,h:Object.assign({},R.hs)};return was}
// how near a fallen keep was: the floors it held of all there are, and what the boss at the gate had left. Everything here is what happened, never rounded towards a near miss
function nearOf(was){const all=R.rift?30+RIFTN:30,f=R.wave-1,at=R.final||bossWave(R.wave),m=at&&R.b?R.b.mons.find(m=>m.boss&&!m.lord&&m.hp>0):null;
  return{f:Math.min(all,f),all,was,boss:m?{k:m.k,left:Math.max(1,Math.ceil(m.hp/m.max*100))}:null}}
