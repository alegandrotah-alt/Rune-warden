// ---------- run flow: waves, rewards, relic picks, acts, the end ----------
const STONE_AT={5:1,15:1,25:1};
function endWave(){
  const B=R.b,won=B.leaked===0,w=R.wave,node=R.node||'battle',boss=bossWave(w),herald=boss&&!!R.rift;R.secs=(R.secs||0)+B.t;
  if(R.final){R.b=null;if(R.chest)chestDrop(4);award('devourer');R.trueWin=1;META.trueWins=(META.trueWins||0)+1;saveMeta();runOver(true);return}
  R.lastDmg={wave:w,rows:R.board.map(h=>({k:h.k,star:h.star,d:h.wd||0,uid:h.uid})).sort((a,b)=>b.d-a.d)};
  R.streak=won?(R.streak>=0?R.streak+1:1):(R.streak<=0?R.streak-1:-1);if(won&&B.gs&&new Set(B.gs.map(e=>e.g)).size>=4)award('gates4');if(R.seal>0)R.seal--;
  const inc=income(won);gainXP(2+(has('scholar')?2:0)+rank('xp'));if(R.hp>0)pactPay(won);else{R.pact=[];R.pacts=null;modsDirty()}
  // open rifts pay out after a fight won without a leak
  const rp=won?riftPay():null;
  // Wildwood heroes that stayed put grow a root ring (moving one tears its rings up)
  {const wt=tier('wildwood');for(const h of R.board){if(!heroTr(h,'wildwood'))continue;if(h.rc!==h.c||h.rr!==h.r){h.ring=0;h.rc=h.c;h.rr=h.r}if(wt>=0&&(h.ring||0)<TV.wwMax[3]){h.ring=(h.ring||0)+1;if(h.ring===TV.wwMax[wt])award('roots')}}}
  for(const h of R.board){h.ko=0;h.ghost=0;h.chillT=0;h.tauntT=0}R.ink=0;R.hoard=0;R.calm=R.calm||0;
  if(R.egg>0){R.egg--;if(R.egg===0){R.gold+=35;banner('The golden egg hatches: +35 gold','#ffcf2e');R.egg=-1}}
  if(STONE_AT[w])R.stones.push(2);if(has('flawless'))R.cnt.fl=won?(R.cnt.fl||0)+1:((R.cnt.fl||0)/2)|0;
  if(w>=5)award('w5');if(w>5&&R.board.length===1)award('h_lone');if(R.gold>=60)award('gold60');
  R.b=null;R.freeRoll=rank('reroll')+mods().free;if(SET.dmgOpen===undefined){SET.dmgOpen=W>=900;saveSet()}
  floatText(FW/2,FH*.42,won?`Floor ${w} cleared`:`Floor ${w} survived`,won?'#9dff8a':'#ffb060',1.6);
  floatText(FW/2,FH*.42+T*.7,`+${inc.base+inc.int+inc.st+inc.ex} gold`+(inc.int?`  (${inc.int} interest)`:'')+(inc.st?`  (${inc.st} streak)`:''),'#ffcf2e',1.1);
  if(rp)floatText(FW/2,FH*.42+T*1.35,`Rifts: +${rp.sh} shard${rp.sh>1?'s':''}`+(rp.gold?`  +${rp.gold} gold`:''),UCOL,1.1);else if(riftGates().length&&!won)floatText(FW/2,FH*.42+T*1.35,'A leak: the rifts pay nothing','#ff9a7a',1);
  sfx(won?'taken':'block',.6);
  ghostNote(w);
  // act boss down
  if(boss){R.tp=(R.tp||0)+1+riftStars();endOmen()}
  if(herald){R.leakAct=0;R.calm=0;banner('The Herald falls silent','#d6a8ff')}
  else if(boss){const a=w/10;if(R.leakAct===0)award('perfect');R.leakAct=0;R.calm=0;
    if(a===1){award('act1');if(R.rerolls===0)award('h_miser')}if(a===2)award('act2');
    if(a===3){award('win');META.wins=(META.wins||0)+1;R.won=1;saveMeta();banner(MON[actD(2).boss].n+' falls','#ffd76a')}
    else{R.act=a;const fix=Math.ceil((R.hpMax-R.hp)*.5);R.hp+=fix;if(fix>0)floatText(FW+T*.2,FH/2-T*1.2,'+'+fix,'#7dff9a',1.3);genField();if(guardLv('oracle')>=3)R.stones.push(2);if(!R.daily&&stage()>=2)giftGuard();banner(`Act ${["I","II","III"][a]}, ${actD(a).n}`,'#ffd76a');bgDirty=1}}
  R.wave++;if(R.endless&&R.wave>=40)award('endless40');
  if(!boss)omenFloor();rollShop(true);R.node=null;if(boss)genMap();if(R.won&&!R.endless&&(!R.rift||herald))R.map=null;R.nextQ=waveList(R.wave);autoNode();
  R.queue=[];
  // (endless has no recruits, but with the shop shuttered the draft is the only way to find heroes)
  if(R.endless){if(isO('draft')){R.spoils=makeSpoils(node,won,inc.base+inc.int+inc.st+inc.ex,rp);R.queue.push('spoils')}if((w%5)===0)R.queue.push('endless');if(R.shards>=forgeCost())R.queue.push('forge');if(w%10===0){endOmen();R.queue.push('omen')}}
  else{R.spoils=makeSpoils(node,won,inc.base+inc.int+inc.st+inc.ex,rp);R.queue.push('spoils');{const gl=ghostLine(w);if(gl)R.spoils.lines.push(['ghost',gl])}if(R.shards>=forgeCost())R.queue.push('forge');if(node==='elite')R.queue.push('relic');if(boss)R.queue.push('boss');if(boss&&stage()>=1){chestDrop(herald?3:w/10-1);R.queue.push('chest')}if(boss&&w<30)R.queue.push('omen');if(boss&&w===30&&!R.rift)R.queue.push('gate');if(herald)R.queue.push('devour')}
  advance();uiRefresh();
}
function offerRelics(t,src){
  const pool=relicPool(t).concat(t===2?relicPool(1).filter(()=>rng()<.25):[]);
  const n=(t===4?3:3+rank('choice'))-(asc(10)?1:0),out=[];while(out.length<n&&pool.length){out.push(pool.splice((rng()*pool.length)|0,1)[0].id)}
  if(!out.length){advance();return}R.picks=out;R.pickSrc=src||'';R.phase='pick';saveRun();showPick()}
function takeRelic(id){
  R.picks=[];sfx('level',.6);gainRelic(id,1);
  calcTraits();uiRefresh();advance()}
function applyRelic(id){
  if(id==='armory'){dropItem(rndS(COMPS));dropItem(rndS(COMPS))}if(id==='smith'){dropItem(randomFinished());dropItem(randomFinished())}
  if(id==='stones')R.stones.push(2,2);if(id==='prism')R.stones.push(kindStone(2),kindStone(2));if(id==='heart')R.stones.push(3);if(id==='treasury')R.gold+=30;if(id==='kingmaker')R.gold+=20;if(id==='egg')R.egg=6;
  if(id==='masons'){R.hpMax+=20;R.hp=R.hpMax}
  if(id==='ascend'){for(const s of [2,1]){const c=R.board.filter(h=>h.star===s).sort((a,b)=>HEROES[b.k].c-HEROES[a.k].c)[0];if(c){c.star++;fxStar(c)}}}
  if(id==='belt')gainPotion();
  if(id==='whetstone')for(const h of R.board.filter(h=>(h.vet||0)<2).sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star).slice(0,2))train(h);
  if(id==='astrolabe'){const o=allHeroes().filter(h=>h.star===1);for(let i=0;i<3&&o.length;i++){const h=o.splice((rng()*o.length)|0,1)[0];h.star=2;fxStar(h)}}
  if(id==='pandora')for(const h of allHeroes().filter(h=>h.star===1&&HEROES[h.k].c<5))transmute(h);
  if(id==='calling'){for(let i=0;i<2;i++){const r=randomRelic(1);if(r){R.relics.push(r);applyRelic(r)}}R.hpMax-=15;R.hp=Math.min(R.hp,R.hpMax)}
  if(id==='tinyhouse'){dropItem(rndS(COMPS));gainPotion();R.gold+=15;R.hpMax+=10;R.hp+=10;gainXP(5)}}
function placeStone(i,c,r){const F=R.field;if(c<0||r<0||c>=COLS||r>=ROWS||F.blk[r*COLS+c]||runeAt(c,r)||portalAt(c,r))return false;if(F.runes.length>=24)return false;
  const st=R.stones[i];F.runes.push({c,r,v:stV(st),k:stK(st)||undefined,ph:0,flash:.6,mine:1});R.stones.splice(i,1);sfx('level',.5);if(new Set(F.runes.filter(q=>q.k).map(q=>q.k)).size>=3)award('attune3');return true}
function award(id){if(!META.ach||META.ach[id])return;META.ach[id]=1;const a=ACHN[id];if(!a)return;META.gems+=a.g;saveMeta();toast(`${a.hidden?'Secret achievement':'Achievement'}: ${a.n}  +${a.g} gems`)}
function runOver(win){
  if(R.phase==='over')return;const fell=!win,wasBest=META.best;if(R.won)win=true;R.phase='over';R.newGr=win?null:grudgeBorn();const waves=R.wave-1,renown=Math.round((R.stats.heat||0)*.5),gems=Math.round((waves*1.5+Math.floor(Math.min(30,waves)/10)*10+(win?40:0)+(R.trueWin?150:0)+renown)*(1+.15*(R.asc||0))*(1+.1*rank('gems')));R.renown=renown;
  R.chestEnd=chestEnd(fell);{const was=ghostEnd(waves);R.near=fell?nearOf(was):null;R.bestWas=wasBest}
  META.gems+=gems;META.runs++;META.best=Math.max(META.best,waves);if(R.endless)META.bestEndless=Math.max(META.bestEndless||0,waves);
  if(win&&R.ch&&!R.endless){META.chw=META.chw||{};META.chw[R.ch]=1;award('ch_'+R.ch)}
  if(win&&!R.endless&&!R.daily){META.dw=META.dw||{};if(R.deity)META.dw[R.deity]=1;if(Object.keys(META.dw).length>=3)award('wardens')}
  if(win&&!R.endless&&!R.daily){const a=R.asc||0;if(a>=1)award('asc1');if(a>=5)award('asc5');if(a>=10)award('asc10');META.asc=Math.max(META.asc||0,Math.min(10,a+1));R.ascUp=META.asc>a}
  if(R.daily){award('daily');const D=META.daily&&META.daily.d===R.daily?META.daily:{d:R.daily,best:0,tries:0};D.tries++;R.dailyNew=waves>D.best;D.best=Math.max(D.best,waves);META.daily=D}
  // a short history of runs, newest first, for the Records tab
  const top=(R.lastDmg?R.lastDmg.rows:[]).slice(0,3).map(r=>r.k+r.star);if(R.b)R.secs=(R.secs||0)+R.b.t;
  // the team and traits on the field when the run ended, for the run summary
  const team=R.board.slice().sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star).slice(0,12).map(h=>h.k+h.star),trs=TRAIT_ORDER.filter(t=>SYN[t]&&SYN[t].tier>=0).map(t=>t+':'+SYN[t].n);
  META.hist=[{t:Date.now(),f:waves,win:!!win,tw:!!R.trueWin,asc:R.asc||0,day:!!R.daily,by:win&&!R.rift?'':R.lastLeak||'',top,rel:R.relics.length,kills:R.stats.kills,lvl:R.lvl,dy:R.deity||'',ch:R.ch||'',stars:R.tree||[],keys:(R.tree||[]).filter(id=>STARN[id].t===2).map(id=>STARN[id].n),pacts:R.stats.pacts||0,combo:R.stats.combo||0,secs:Math.round(R.secs||0),team,trs,rift:R.rift?1:0,fin:R.final?1:0,relics:R.relics.slice(0,24),leaks:R.stats.leaks,hp:Math.max(0,Math.round(R.hp)),heat:R.stats.heat||0,uniq:(R.uniq||[]).slice(),om:(R.omSeen||[]).slice(),lords:R.stats.lords||0,joint:R.stats.bonds||0}].concat(META.hist||[]).slice(0,30);
  saveMeta();keepB();clearRun();
  R.endGems=gems;R.win=win;showEnd(win)}
function goEndless(){R.endless=true;R.final=0;R.rift=0;R.won=0;R.phase='plan';R.act=2;R.map=null;R.node='battle';R.room=null;endOmen();genField();rollShop(true);R.nextQ=waveList(R.wave);hideEnd();R.queue=['omen'];advance();uiRefresh()}
// ---------- saving a run in progress (between waves) ----------
// only a run the player actually started is saved: the placeholder run behind the menu must never overwrite it
function saveRun(){if(!R||!R.live||R.phase==='over')return;try{const o=Object.assign({},R,{b:null,field:{obs:R.field.obs,runes:R.field.runes,portals:R.field.portals,gates:R.field.gates,ter:Array.from(R.field.ter||[]),blk:Array.from(R.field.blk).map(v=>v===2?2:0),land:R.field.land?Array.from(R.field.land):null,grown:R.field.grown||0,sky:R.field.sky||[],ley:R.field.ley||[]}});const s=JSON.stringify(o);localStorage.setItem('runewarden-run',s);toVault('run',s)}catch(e){}}
function loadRun(){try{const o=JSON.parse(localStorage.getItem('runewarden-run')||'null');if(!o||!o.field)return false;R=o;
  // runs saved on the smaller board get a fresh field; heroes keep their hexes where they still fit
  if(o.field.blk.length!==COLS*ROWS){R.field={runes:[]};R.board=R.board.filter(h=>{if(h.c<COLS&&h.r<ROWS)return true;const j=R.bench.indexOf(null);if(j>=0){h.c=h.r=-1;R.bench[j]=h}return false});R.board.forEach(h=>{});const keep=R.board.slice();R.board=[];genField();for(const h of keep){if(!placeHero(h,h.c,h.r)){const j=R.bench.indexOf(null);if(j>=0){h.c=h.r=-1;R.bench[j]=h}}}o.field=R.field;o.field.blk=Array.from(R.field.blk);o.field.ter=Array.from(R.field.ter)}
  R.field.blk=Uint8Array.from(o.field.blk);R.field.ter=o.field.ter&&o.field.ter.length?Uint8Array.from(o.field.ter):new Uint8Array(COLS*ROWS);R.field.gates=o.field.gates||[{k:'west',c:0,r:4,id:0}];R.field.land=o.field.land&&o.field.land.length===COLS*ROWS?Uint8Array.from(o.field.land):new Uint8Array(COLS*ROWS).fill(1);R.field.grown=o.field.grown||0;R.field.sky=(o.field.sky||[]).filter(q=>q.k==='rift'&&RIFTK[q.kind]);R.field.ley=o.field.ley||[];
  // runs saved before rifts: an open rift anchor becomes a tier II gilded rift
  for(const g of R.field.gates)if(g.k==='anchor'){g.k='rift';g.kind='gilded';g.tier=2}R.uniq=(R.uniq||[]).filter(u=>UNIQUES[u]);R.uniqN=R.uniqN||0;R.shards=R.shards||0;for(let i=0;i<COLS*ROWS;i++)if(!R.field.land[i])R.field.blk[i]=3;R.isle=R.isle||0;R.b=null;if(R.phase==='wave')R.phase='plan';
  UID=1+Math.max(0,...allHeroes().map(h=>h.uid||0));R.items=R.items||[];for(const h of allHeroes()){h.it=h.it||[];h.ko=0}for(const k of HKEYS)if(R.pool[k]==null)R.pool[k]=unlocked(k)?POOL[HEROES[k].c]:0;
  R.asc=R.asc||0;R.cnt=R.cnt||{};R.tree=(R.tree||[]).filter(id=>STARN[id]);R.tp=R.tp||0;R.pact=(R.pact||[]).filter(id=>PACT[id]);R.ch=CHALL[R.ch]?R.ch:null;R.omen=OMENS[R.omen]?R.omen:null;R.omSeen=(R.omSeen||[]).filter(k=>OMENS[k]);R.lord=R.lord&&MON[R.lord.k]?R.lord:null;R.lordAct=R.lordAct??-1;modsDirty();R.deity=DEITIES[R.deity]?R.deity:null;delete R.warden;R.stats.elites=R.stats.elites||0;R.potions=R.potions||[];
  // runs saved before the branching map get a fresh map for the current act
  if(!R.map||!R.map.nodes){if((R.wave<=30||R.rift&&!R.final)&&!R.endless){const w=R.wave;genMap();R.wave=w}else{R.map=null;R.node='battle'}}
  if(R.phase==='reward'&&!R.spoils){R.phase='plan';R.queue=null}if(R.phase==='pick'&&!(R.picks&&R.picks.length))R.phase='plan';if(R.phase==='room'&&!R.room)R.phase='plan';
  rebuildBlk();calcTraits();if(!R.nextQ)R.nextQ=waveList(R.wave);return true}catch(e){return false}}
function clearRun(){try{localStorage.removeItem('runewarden-run');toVault('run','')}catch(e){}}
const hasSavedRun=()=>{try{return !!localStorage.getItem('runewarden-run')}catch(e){return false}};
