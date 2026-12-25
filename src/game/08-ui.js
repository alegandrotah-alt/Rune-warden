// ---------- DOM interface: top bar, traits, shop, overlays, menus ----------
const DOM=typeof document!=='undefined'&&!!document.body&&!!$('app');
let toastT=0;
function toast(t){if(!DOM)return;const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},2200)}
// portraits are drawn at four times their CSS size so they stay sharp on dense phone screens
// portraits breathe: every one made here joins PORTS and portTick() plays its hero's idle loop (about 10 frames a
// second, only while it is on the page and visible), so shop cards, recruits and panels are never still pictures
const PORTS=new Set();let portT=0,portAcc=0;
function portDraw(c,k,size,i){const g=c.getContext('2d');if(!g||!g.drawImage)return;const f=frame('h_'+k,160,i,size*4);if(!f)return;g.clearRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(f,-size*.3,-size*.2,size*4.6,size*4.6);c._f=i}
// a top-bar number that changes gives a little jump: up in gold, down in red
function bumpT(id,txt,v){const e=$(id);if(!e)return;if(e.textContent!==String(txt)){const o=e._v;e.textContent=txt;e._v=v;if(o!==undefined&&o!==v){const el=e.classList.contains('pill')?e:e.parentElement||e;el.classList.remove('bumpU','bumpD');void el.offsetWidth;el.classList.add(v>o?'bumpU':'bumpD')}}}
function portrait(k,size){const c=mk(size*4,size*4);if(!c)return c;c._k=k;c._s=size;c._ph=Math.random()*12;portDraw(c,k,size,0);PORTS.add(c);return c}
function portTick(dt){if(!DOM||!PORTS.size)return;portT+=dt;portAcc+=dt;if(portAcc<.1)return;portAcc=0;
  // a new frame has to be scaled once before it is cached: spend at most ~3ms a tick, so a fresh shop never hitches
  const t0=performance.now();for(const c of PORTS){if(!c.isConnected){PORTS.delete(c);continue}if(!c.offsetParent)continue;const n=heroCells(c._k)[0]||1,i=Math.floor(portT*9+c._ph)%n;if(i!==c._f)portDraw(c,c._k,c._s,i);if(performance.now()-t0>3)break}}
function onSheet(name){if(DOM&&name.startsWith('h_')){renderShop();if(!$('ovStart').hidden){clearTimeout(onSheet.t);onSheet.t=setTimeout(()=>{if(!$('tCol').hidden)renderCol();renderWardens()},200)}}if(/^props|^keep/.test(name))bgDirty=1;if(DOM&&name.startsWith('m_')&&R&&R.phase==='plan')uiWave();if(DOM&&grudge()&&name==='m_'+grudge().k&&!$('ovMap').hidden)showMap()}
// Expand: raise land at the island's edge between fights
function uiExpand(){const b=$('exB');if(!b||!R.field||!R.field.land)return;const can=R.phase==='plan'&&!R.final,cost=expandCost();b.hidden=!can;if(!can){UI.expand=false;return}
  b.innerHTML=`${icon('raise')}<span>${UI.expand?'Pick a hex':'Expand'}</span><small>${cost}g</small>`;b.classList.toggle('on',!!UI.expand);b.classList.toggle('poor',R.gold<cost)}
function uiRefresh(){if(!DOM||!R)return;calcTraits();
  $('waveT').innerHTML=R.final?'The Rune Devourer':R.rift?`Rift ${R.wave-30} / ${RIFTN}`:R.endless?`<i>Wave </i>${R.wave}<i> · Endless</i>`:`<i>Floor </i>${R.wave} / 30`;uiPots();uiPower();uiCouncil();{const o=OM(),t=`Act ${['I','II','III','IV'][R.act]} · ${o?o.n:actD(R.act).n}`,a=$('actT');if(a.dataset.t!==t){a.dataset.t=t;a.innerHTML=o?`${['I','II','III','IV'][R.act]} · <u style="--c:${o.col}">${icon(o.ic)}${o.n}</u>`:t;a.title=o?o.n+': '+o.d:''}}
  bumpT('goldT',R.gold,R.gold);bumpT('lvlT','Lv '+R.lvl,R.lvl);const need=XPNEED[R.lvl]||0;$('xpF').style.width=(R.lvl>=10?100:100*R.xp/need)+'%';$('xpT').textContent=R.lvl>=10?'max':`${R.xp}/${need}`;
  uiExpand();
  $('fieldT').innerHTML=`${fieldN()}/${boardMax()}<i>heroes</i>`;$('fieldT').style.color=fieldN()<boardMax()&&R.bench.some(Boolean)?'#ffd76a':'';
  bumpT('hpN',Math.ceil(R.hp),Math.ceil(R.hp));
  {const st=$('streakT'),n=Math.abs(R.streak),w=R.streak>0;st.hidden=n<2;if(n>=2){st.innerHTML=`${icon(w?'flame':'frost')}<b>${n}</b><i> ${w?'win':'loss'} streak</i>`;st.classList.toggle('cold',!w);st.title=`${n} ${w?'wins':'losses'} in a row`}}
  $('xpB').disabled=R.gold<4||R.lvl>=10;$('rollB').disabled=R.gold<rerollCost()||isO('draft');$('rollC').textContent=isO('draft')?'shop shut':rerollCost()?rerollCost()+' gold':'free';
  const fb=$('fightB');if(R.phase==='wave'){fb.classList.add('speed');fb.innerHTML=`<b>×${R.speed}</b><small>speed</small>`}else{fb.classList.remove('speed');fb.innerHTML=R.phase==='reward'?`<b>RECRUITS</b><small>choose</small>`:needMap()?`<b>MAP</b><small>choose a room</small>`:`<b>FIGHT!</b><small>${R.final?'The Devourer':bossWave(R.wave)?'Boss':R.node&&NODES[R.node]&&R.node!=='battle'?NODES[R.node].n:KEYB?'Space':''}</small>`}
  {const rt=$('riftT');if(rt){const heat=riftHeat(),show=(R.shards||0)>0||heat>0||(R.uniq||[]).length>0||(R.field.sky||[]).some(q=>!q.got);rt.hidden=!show;if(show){rt.innerHTML=`${icon('gem')}<b>${R.shards||0}</b><small>/${forgeCost()}</small>${heat?`<i class="heat">${icon('flame')}${heat}</i>`:''}`;rt.title=`Rift shards: ${R.shards||0} of ${forgeCost()} for the next unique artifact.${heat?` Heat ${heat}: ${heatText()}`:' Raise land onto a rift in the sky to open it.'}`}}}
  $('relN').textContent=R.relics.length;if($('relN2'))$('relN2').textContent=R.relics.length||'';const mb=$('mapB');mb.hidden=!R.map;mb.classList.toggle('on',needMap());
  renderShop();renderTraits();uiDmg();uiWave();uiZoom();fitTop()}
// ---- the top bar fits itself: steps drop the least important things first until every button is on screen ----
// (a streak, a god's power, potions and the Expand button together used to push the keep's health and pause off sideways phones)
// Sideways everything shares one line; upright the numbers have a line of their own under the buttons, so each line has its own steps.
// Steps only pile up within a floor, so buttons do not jump about when Expand comes and goes. Widths come from offset*, which running
// bump animations do not change. The styles are #top.t-<step> in game.css.
const TOPSTEP={land:[['words','bar','goal','label','zoom','tight','noact','tiny','nostreak']],port:[['words','bar','goal','tight','tiny','nostreak'],['label','noact','zoom']]};
let TOPLV=[0,0],TOPKEY='',TOPSIG='';
function topFits(t,row){const kids=q=>[...t.querySelector(q).children].filter(e=>!e.hidden&&e.offsetWidth>0),cs=getComputedStyle(t),lo=(parseFloat(cs.paddingLeft)||0)-1,hi=t.clientWidth-(parseFloat(cs.paddingRight)||0)+1,l=e=>e.offsetLeft,r=e=>e.offsetLeft+e.offsetWidth,tl=r(t.querySelector('.tl')),c=kids('.tc'),d=kids('.tr'),cl=Math.min(...c.map(l)),cr=Math.max(...c.map(r)),btn=!d.length||r(d[d.length-1])<=hi&&l(d[0])>=tl-1;
  if(!ROT)return btn&&(!c.length||cl>=tl-1&&cr<=(d.length?l(d[0]):hi)+1);
  if(row)return btn;const y=c.map(e=>e.offsetTop+e.offsetHeight/2);return !c.length||cl>=lo&&cr<=hi&&Math.max(...y)-Math.min(...y)<10}
function fitTop(force){const t=$('top');if(!DOM||!R||!t||!t.querySelector||!t.clientWidth)return;const key=t.clientWidth+'|'+ROT+'|'+R.wave,sig=key+'|'+[...t.querySelectorAll('.pill,.tbtn,.pwb,.pot,#actT')].map(e=>e.hidden?0:e.textContent.length+1).join();
  if(sig===TOPSIG&&!force)return;TOPSIG=sig;if(key!==TOPKEY||force){TOPKEY=key;TOPLV=[0,0]}
  const L=TOPSTEP[ROT?'port':'land'],put=()=>{t.className=L.flatMap((q,i)=>q.slice(0,TOPLV[i])).map(q=>'t-'+q).join(' ')};put();
  L.forEach((q,i)=>{while(TOPLV[i]<q.length&&!topFits(t,i)){TOPLV[i]++;put()}})}
let SHOPSIG='';
function renderShop(force){if(!DOM||!R)return;const owned={};for(const h of allHeroes())if(h.star===1)owned[h.k]=(owned[h.k]||0)+1;
  const sig=R.shop.join()+'|'+R.shop.map(k=>k?R.pool[k]:0).join()+'|'+(R.shopEd||[]).join()+'|'+R.gold+'|'+(R.omen||'')+(R.mktF===R.wave)+(R.twF===R.wave)+'|'+JSON.stringify(owned)+'|'+Object.keys(SPR.img).filter(k=>SPR.st[k]===1).length;if(sig===SHOPSIG&&!force)return;SHOPSIG=sig;const box=$('cards');box.innerHTML='';
  // what the omen does to the shop: a line on top of the cards, or shutters
  {const mk=isO('nightmarket')&&R.mkt?`Tonight: ${TRAITS[R.mkt].n}`+(R.mktF===R.wave?'':' · 1 free'):isO('twins')&&R.twF!==R.wave?'Next hero comes twice':'';box.classList.toggle('mkt',!!mk);if(mk)box.dataset.mk=mk;else delete box.dataset.mk;box.classList.toggle('shut',isO('draft'));if(isO('draft')){box.innerHTML='<div class="shutters"><b>The shop is shut</b><small>Draft three heroes after every fight</small></div>';renderShop.key='';return}}
  R.shop.forEach((k,i)=>{const b=document.createElement('button');b.type='button';if(!k){b.className='hc empty';b.disabled=true;box.appendChild(b);return}
    const D=HEROES[k];const E=R.shopEd&&MARKS[R.shopEd[i]];const hc=heroCost(k);b.className='hc'+(R.gold<hc?' poor':'')+(owned[k]===2?' pair':'')+(E?' marked':'');b.style.setProperty('--c',TIERCOL[D.c]);if(E)b.style.setProperty('--m',E.col);
    b.innerHTML=`<span class="cost">${hc?hc+'g':'free'}</span>${owned[k]?`<span class="own" title="You own ${owned[k]}">${icon('star')}${owned[k]}</span>`:''}<span class="nm"><b${D.n.length>11?' class="lng"':''}>${D.n}</b><small>${D.tr.map(t=>TRAITS[t].ic+' '+TRAITS[t].n).join(' · ')}${bondChip(k)}</small></span><span class="role ${isFront(k)?'f':'b'}">${icon(isFront(k)?'sword':'bow')}</span>${D.c===5?'<span class="leg" title="Legend">'+icon('crown')+'</span>':''}<span class="pl" title="Copies left in the shared pool">${R.pool[k]} left</span>${E?`<span class="mk">${E.n}</span>`:''}`;
    const p=portrait(k,38);if(p)b.prepend(p);b.addEventListener('click',()=>shopTap(i));
    b.addEventListener('contextmenu',e=>{e.preventDefault();shopTap(i)});box.appendChild(b)});
  // the shop changed under a selected card: drop the selection
  const key=R.shop.join();if(SHOPSEL>=0&&(!R.shop[SHOPSEL]||key!==renderShop.key)){SHOPSEL=-1;if(!$('info').hidden)$('info').hidden=true}box.classList.toggle('fresh',key!==renderShop.key&&!R.shop.some(k=>!k));renderShop.key=key;markShopSel()}
let TRSIG='';
// a live readout on the chips of traits that build a resource: the treasury bonus, trophies, the deepest roots
function traitLive(t){if(tier(t)<0)return'';if(t==='kingdom')return '+'+Math.round(TV.kingAs[tier(t)]*treasury()*100)+'%';if(t==='assassin')return (R.cnt.troph||0)+' '+icon('skull');if(t==='wildwood'){const n=Math.max(0,...R.board.map(rings));return n?n+' '+icon('leaf'):''}return''}
function renderTraits(){if(!DOM)return;const sig=JSON.stringify(SYN)+'|'+['kingdom','assassin','wildwood'].map(traitLive).join();if(sig===TRSIG)return;TRSIG=sig;const box=$('traits');box.innerHTML='';
  const list=TRAIT_ORDER.filter(t=>SYN[t]&&SYN[t].n>0).sort((a,b)=>(SYN[b].tier-SYN[a].tier)||(SYN[b].n-SYN[a].n));
  for(const t of list){const T_=TRAITS[t],s=SYN[t],d=document.createElement('div');d.className='tr8 '+(s.tier>=0?'on':'off');const next=T_.bp.find(b=>b>s.n);
    d.innerHTML=`<span class="ic" style="${s.tier>=0?`background:${T_.col}`:''}">${T_.ic}</span><span class="nm">${T_.n}${traitLive(t)?` <em class="live">${traitLive(t)}</em>`:''}</span><span class="bp">${T_.bp.map((b,i)=>i<=s.tier?`<b>${b}</b>`:b).join(' › ')} <i>(${s.n})</i></span><span class="cnt">${s.n}</span>`;
    d.title=T_.d(Math.max(0,s.tier));d.addEventListener('click',()=>openTrait(t));box.appendChild(d)}}
function uiItem(id){if(!DOM||!id)return;const el=$('info'),I=ITEMS[id];let rec='';
  if(isComp(id))rec='<p class="sub" style="text-align:left;margin:6px 0 2px">Combines with:</p><div class="recipes">'+COMPS.map(c=>{const f=RECIPE[[id,c].sort().join('+')],F=ITEMS[f];return`<div><b style="color:${ITEMS[c].col}">${ITEMS[c].ic}</b> → <b>${F.n}</b><small>${F.d}</small></div>`}).join('')+'</div>';
  else rec=`<p class="sub" style="text-align:left;margin:6px 0 0">Made from ${ITEMS[I.c[0]].n} + ${ITEMS[I.c[1]].n}.</p>`;
  el.innerHTML=`<button class="x" type="button" aria-label="Close">×</button><h3><span style="color:${I.col}">${I.ic}</span> ${I.n}</h3><div class="ab">${I.d}</div>${rec}<p class="sub" style="text-align:left;margin:6px 0 0">Drag it onto a hero. Two components on one hero combine. Three items per hero.</p>`;
  el.querySelector('.x').addEventListener('click',()=>{el.hidden=true});el.hidden=false}
// what a hero does: stats, ability, role, items (with what each does), traits it feeds. A shop card shows the same, plus a Buy button.
// a hero that just reached ★2 opens its panel so a path can be picked
function pathPrompt(h){if(!DOM)return;setTimeout(()=>{if(h.path!=null||!allHeroes().includes(h))return;SEL=h;uiInfo(h);toast(`${HEROES[h.k].n} reached ★2: pick a path for its ${STYLE[styleOf(h.k)].n.toLowerCase()}.`)},60)}
function styleHTML(h){const st=styleOf(h.k),S=STYLE[st],rc=reachOf(h.k),RC=rc?TRAITS[rc]:null,P=h.path;
  const head=`<b>${icon(S.ic)} ${S.n}</b>${RC?` <span class="rch" style="color:${RC.col}">${RC.ic} ${RC.n}</span>`:''}: ${S.d}`;
  if(h.preview||h.star<2)return`<div class="ab sty">${head}<small>At ★2 it takes a path: <b>${S.p[0].n}</b> (${S.p[0].d}) or <b>${S.p[1].n}</b> (${S.p[1].d})</small></div>`;
  if(P!=null)return`<div class="ab sty">${head}<small>Path: <b>${S.p[P].n}</b>: ${S.p[P].d}</small></div>`;
  return`<div class="ab sty pick">${head}<small>Pick a path:</small><div class="paths">${S.p.map((q,i)=>`<button type="button" data-path="${i}"><b>${q.n}</b><small>${q.d}</small></button>`).join('')}</div></div>`}
function uiInfo(h){if(!DOM)return;const el=$('info');if(!h){el.hidden=true;if(SHOPSEL>=0){SHOPSEL=-1;markShopSel()}return}const D=HEROES[h.k],s=h.preview?{dmg:D.dmg,as:D.as,rng:D.rng,crit:0}:heroStats(h);
  if(h.shop==null&&SHOPSEL>=0){SHOPSEL=-1;markShopSel()}
  const items=h.preview?'':`<div class="its">${(h.it||[]).map(id=>{const I=ITEMS[id];return`<div class="it" style="--c:${I.col}"><span class="ii">${I.ic}</span><div><b style="color:${I.col}">${I.n}</b><small>${I.d}</small></div></div>`}).join('')||'<small>No items yet. Drag items from the ITEMS rack onto a hero; it holds up to three.</small>'}</div>`;
  const owned=allHeroes().filter(x=>x.k===h.k&&x.star===1).length,fielded=new Set(R.board.map(x=>x.k));
  const trn=`<div class="trn">${D.tr.map(t=>{const T_=TRAITS[t],n=(SYN[t]?SYN[t].n:0)+(h.preview&&!fielded.has(h.k)?1:0),nx=T_.bp.find(b=>b>n);return`<div><b style="color:${T_.col}">${T_.ic} ${T_.n}</b> <span>${h.preview&&!fielded.has(h.k)?'would make '+n:n+' fielded'}${nx?`, next bonus at ${nx}`:', full bonus'}</span></div>`}).join('')}</div>`;
  const buy=h.shop!=null?`<div class="buy"><button type="button" class="primary" ${R.gold<heroCost(h.k)?'disabled':''}>${heroCost(h.k)?`Buy ${heroCost(h.k)}g`:'Take it, free'}</button><small>${R.gold<heroCost(h.k)?'Not enough gold.':owned===2?'You have two: buying makes a ★2!':owned?`You have ${owned}. Three make a ★2.`:'Or tap the card again to buy.'} ${R.pool[h.k]} more in the pool.</small></div>`:'';
  el.innerHTML=`<button class="x" type="button" aria-label="Close">×</button><h3>${D.n} ${'★'.repeat(h.star)}${h.vet?` <span class="vet">${'❯'.repeat(h.vet)} veteran</span>`:''}</h3><div class="tags"><span style="color:${TIERCOL[D.c]}">${D.c} gold</span>${D.tr.map(t=>`<span style="color:${TRAITS[t].col}">${TRAITS[t].ic} ${TRAITS[t].n}</span>`).join('')}</div>
   <div class="st"><div><small>Damage</small>${fmt(s.dmg)}</div><div><small>Speed</small>${s.as.toFixed(2)}</div><div><small>Range</small>${s.rng.toFixed(1)}</div><div><small>${D.dt==='m'?'Magic':'Physical'}</small>${s.crit?Math.round(s.crit*100)+'% crit':'—'}</div></div>${buy}${h.ed&&MARKS[h.ed]?`<div class="ab mkd" style="--m:${MARKS[h.ed].col}"><b>${MARKS[h.ed].n}</b>: this hero ${MARKS[h.ed].d}</div>`:''}${items}
   ${styleHTML(h)}<div class="ab"><b>${D.ab.n}</b> (${D.mana} mana): ${D.d}</div>${bondHTML(h)}
   <div class="ab rl2"><b style="color:${isFront(h.k)?'#ffc08a':'#a8d4ff'}">${icon(isFront(h.k)?'sword':'bow')} ${isFront(h.k)?'Frontline':'Backline'}</b>: ${isFront(h.k)?'tough (+35% health), slows monsters near it by 15%.':'deals the damage from behind the line.'}${D.fl?` <b>${D.fl.n}</b>: ${D.fl.d}`:''}</div>${D.lg?`<div class="ab lg"><b>Legend · ${D.lg.n}</b>: ${D.lg.d}${h.hoard?` (${h.hoard} stacks)`:''}</div>`:''}${trn}
   ${h.preview?'':`<p class="sub" style="text-align:left;margin:6px 0 0">Health ${h.hpMax&&R.phase==='wave'?fmt(h.hp)+' / ':''}${fmt(heroMaxHp(h))}. Sells for ${sellValue(h)} gold: drag onto the shop. ${h.star<4?'Three of a kind merge into the next star':'Ascended: attacks 50% faster, spells hit 60% harder, starts every fight with full mana'}; ${R.pool[h.k]} copies left in the pool.</p>`}`;
  el.scrollTop=0;el.querySelector('.x').addEventListener('click',()=>{SEL=null;el.hidden=true;if(SHOPSEL>=0){SHOPSEL=-1;markShopSel()}});
  const bb=el.querySelector('.buy button');if(bb)bb.addEventListener('click',()=>shopBuy(h.shop));
  for(const b of el.querySelectorAll('[data-path]'))b.addEventListener('click',()=>{if(pathPick(h,+b.dataset.path)){sfx('level',.4);saveRun();uiInfo(h);uiRefresh()}});el.hidden=false}
// shop cards: the first tap shows the hero, a second tap (or Buy) buys it
let SHOPSEL=-1;
function markShopSel(){const box=$('cards');if(!box)return;[...box.children].forEach((b,i)=>{b.classList.toggle('sel',i===SHOPSEL);const t=b.querySelector('.tapb');if(i===SHOPSEL&&!t){const s=document.createElement('span');s.className='tapb';s.textContent='Tap to buy';b.appendChild(s)}else if(i!==SHOPSEL&&t)t.remove()})}
function shopBuy(i){const k=R.shop[i];if(!k)return;const D=HEROES[k];if(buy(i)){SHOPSEL=-1;$('info').hidden=true;uiRefresh()}else if(R.gold<heroCost(k))toast('Not enough gold');else toast('Your bench is full')}
function shopTap(i){if(SHOPSEL===i){shopBuy(i);return}SHOPSEL=i;markShopSel();uiInfo({k:R.shop[i],star:1,preview:1,shop:i,ed:R.shopEd&&R.shopEd[i]});sfx('click',.3)}
function uiMon(m){if(!DOM)return;const D=MON[m.k],el=$('info'),A=D.atk,tags=MTAGS(m.k).map(t=>t[0]);
  const atk=!A?'Does not attack heroes.':A.k==='melee'?'Swings at heroes next to the road.':A.k==='bolt'?`Throws bolts at heroes up to ${A.r} hexes away${A.chill?' and chills them (slower attacks)':''}.`:A.k==='slam'?'Slams the ground, hitting every hero close by.':'Breathes fire in a cone.';
  el.innerHTML=`<button class="x" type="button" aria-label="Close">×</button><h3>${m.elite?'Elite ':''}${D.n}</h3><div class="tags">${[m.aff,m.aff2].filter(Boolean).map(a=>`<span style="color:${AFFIX[a].col}">${AFFIX[a].n}: ${AFFIX[a].d}</span>`).join('')}${tags.map(t=>`<span>${t}</span>`).join('')}</div>
   <div class="st"><div><small>Health</small>${fmt(m.hp)}</div><div><small>Armour</small>${Math.round(m.ar*100)}%</div><div><small>Magic res.</small>${Math.round(m.mr*100)}%</div><div><small>Keep dmg</small>${m.w}</div></div><div class="ab">${atk}${m.psn?` Poisoned: ${m.psn.n} stacks.`:''}</div>`;
  el.querySelector('.x').addEventListener('click',()=>{el.hidden=true});el.hidden=false}
function uiSellHint(v){if(!DOM)return;const el=$('sellHint');el.hidden=!v;if(v)el.textContent=`Sell for ${v} gold`}
// the keyboard hint on the fight button is only for people with a keyboard
const KEYB=(()=>{try{return typeof window!=='undefined'&&!!window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}})();
function fight(){if(!R)return;if(R.phase==='room'){showRoom();return}if(R.phase==='reward'){showSpoils();return}if(R.phase==='pick'){showPick();return}if(R.phase!=='plan')return;$('traitP').hidden=true;if($('info').querySelector('.nx'))$('info').hidden=true;if(needMap()){showMap();return}if(!R.board.length){toast('Drag a hero from your bench onto the field first');return}if(startWave()){uiRefresh()}}
function cycleSpeed(){R.speed=R.speed>=3?1:R.speed+1;SET.speedPref=R.speed;saveSet();uiRefresh()}
const RIC={};{const RICN={quagmire:'drop',bramble:'leaf',surveyor:'eye',ram:'fist',warhorn:'flag',wardstone:'shield',sealstone:'rune',stones:'rune',tithe:'coin',scholar:'eye',haste:'arrow',masons:'shield',mire:'drop',eagle:'eye',arcana:'star',runesmith:'hammer',baron:'coin',richer:'scales',recruit:'flag',cheap:'dice',crit:'sword',collector:'gem',egg:'drop',reaper:'scythe',heart:'heart',kingmaker:'crown',treasury:'chest',ascend:'star',riftlord:'eye',echo:'note',
  belt:'flask',shovel:'hammer',whetstone:'sword',membership:'scales',toolbox:'hammer',bloodvial:'heart',prayer:'star',crown:'crown',philo:'gem',dome:'rune',ecto:'moon',sozu:'flask',coffee:'fire',fusion:'hammer',astrolabe:'star',pandora:'chest',calling:'note',tinyhouse:'shield',armory:'swords',smith:'hammer'};for(const k in RICN)RIC[k]=icon(RICN[k])}
function showPick(){if(!DOM)return;const box=$('pickList');box.innerHTML='';const t=RELIC[R.picks[0]]?RELIC[R.picks[0]].t:1;
  $('pickH').textContent=t===4?'Choose a boss relic':'Choose a relic';$('pickSub').textContent=(t===4?'Boss relics are powerful, and most come with a price.':R.pickSrc==='elite'?'The elite was guarding a relic.':['','Silver relics','Gold relics','Prismatic relics'][t]+'.')+' Relics last the whole run.';
  for(const id of R.picks){const r=RELIC[id],col=['','#cfd8e0','#ffcf6a','#e6a8ff','#ff8a6a'][r.t],b=document.createElement('button');b.type='button';b.className='relic';b.style.setProperty('--c',col);
    b.innerHTML=`<span class="gem">${r.em?TRAITS[r.em].ic:RIC[id]||r.n[0]}</span><b>${r.n}</b><span>${r.d}</span>`;b.addEventListener('click',()=>{$('ovPick').hidden=true;takeRelic(id)});box.appendChild(b)}
  $('ovPick').hidden=false}
function showEnd(win){if(!DOM)return;$('endT').textContent=R.trueWin?'True Victory!':win?'Victory!':'The keep has fallen';
  $('endS').textContent=(R.trueWin?'The Rune Devourer is unmade. Bards will sing of this for a thousand years.':R.final?'The Devourer could not be stopped, but the realm was already saved.':R.rift&&R.won?'The Rift swallowed the keep, but the realm above was already saved.':win?`${MON[actD(2).boss].n} is slain. The realm is safe, for now.`:`You held out until floor ${R.wave}.`+(R.lastLeak&&MON[R.lastLeak]?` Last through the gate: ${MON[R.lastLeak].n}.`:''))+(R.newGr?` ${R.newGr.kills>1?`${grudgeName(R.newGr)} has beaten you again and grows stronger.`:`It has earned a name: ${grudgeName(R.newGr)}. It will be waiting in act ${['I','II','III'][R.newGr.act]} of your next run.`}`:'')+(R.ascUp?` Ascension ${META.asc} unlocked!`:'')+(R.daily?` Daily best: wave ${META.daily.best}${R.dailyNew?' (new best!)':''}.`:'');
  $('endStats').innerHTML=[['Waves',R.wave-1],['Monsters slain',fmt(R.stats.kills)],['Damage dealt',fmt(R.stats.dmg)],['Longest road',R.stats.maxMaze+' tiles'],['Portal gold',Math.floor(R.portalGold)],['Gems earned','+'+R.endGems]].map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('');
  $('endlessB').hidden=!win;$('copyB').hidden=!(META.hist&&META.hist.length);$('ovEnd').dataset.win=win?'1':'0';$('ovEnd').hidden=false;sfx(win?'level':'lose',.7)}
function hideEnd(){if(DOM)$('ovEnd').hidden=true}
let PAUSED=false;
function togglePause(on){if(!DOM||!R||R.phase==='over')return;PAUSED=on??!PAUSED;$('ovPause').hidden=!PAUSED;$('pauseSet').hidden=true;if(PAUSED){$('pauseS').textContent=`Wave ${R.wave} · ${R.stats.kills} monsters slain`;$('pauseRelics').innerHTML=(R.uniq||[]).map(u=>`<span style="--c:${UCOL}" title="${UNIQUES[u].d}">${UNIQUES[u].n}</span>`).join('')+(R.relics.map(id=>{const r=RELIC[id];return`<span style="--c:${['','#cfd8e0','#ffcf6a','#e6a8ff','#ff8a6a'][r.t]}" title="${r.d}">${r.n}</span>`}).join('')||'<span style="--c:#555">No relics yet</span>')}}
// Android back button: close the top panel first, then pause; only the main menu leaves the app, on a second press within two seconds
let BACKT=0;
function backPress(){if(!DOM)return true;{const f=$('omFx');if(f&&!f.hidden){f.click();return true}}const vis=id=>{const e=$(id);return!!e&&!e.hidden},tap=id=>{const e=$(id);if(e&&!e.hidden){e.click();return true}return false};
  if(vis('ovTip')){tap('tipOk');return true}
  if(vis('coach')){tap('coachOk');return true}
  if(vis('traitP')){$('traitP').hidden=true;return true}
  if(vis('info')){uiInfo(null);return true}
  if(SET.dmgOpen&&vis('dmgP')){SET.dmgOpen=false;saveSet();DMGSIG='';uiDmg();return true}
  if(vis('ovEnd')){PAUSED=false;$('ovPause').hidden=true;tap('menuB');return true}
  if(vis('pauseSet')){$('pauseSet').hidden=true;return true}
  if(vis('ovPause')){togglePause(false);return true}
  if(vis('ovCn')&&tap('cnX'))return true;
  if(vis('ovMap')&&tap('mapClose'))return true;
  if(vis('ovStart')){const on=document.querySelector('.tabs button.on');if(on&&on.dataset.tab!=='tPlay'){document.querySelector('.tabs button[data-tab="tPlay"]').click();return true}
    if(Date.now()-BACKT<2000)return false;BACKT=Date.now();toast('Press back again to leave');return true}
  if(R&&R.phase!=='over')togglePause(true);return true}
// the Android shell (Capacitor) reaches the game through window.Capacitor.Plugins.App; on the web there is none
function bindApp(){const C=typeof window!=='undefined'&&window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;if(!A||!A.addListener)return;
  try{A.addListener('backButton',()=>{if(!backPress())A.exitApp()});A.addListener('pause',()=>appAway(true));A.addListener('resume',()=>appAway(false))}catch(e){}}
// ---------- start screen ----------
// what the latest stage has added, shown once on the menu
// what changed in a release, shown once on the menu to players who played an earlier build (oldest first; add one per release)
const NEWS=[{b:42,t:'<b>New in build 42:</b> every trait now plays its own way (tap a trait to read its goal). The sky holds <b>rifts</b>: raise land onto one for more monsters and bigger rewards, and forge its shards into <b>unique artifacts</b>.'},
  {b:43,t:'<b>Also new:</b> Settings on the pause screen, the Android back button closes panels and pauses, a fight pauses itself when you leave the game, and each rune kind has its own symbol.'},
  {b:44,t:'<b>New:</b> every act has an <b>omen</b> that bends its rules, and after each boss you choose the next one. All 51 <b>abilities</b> are new. Pairs of heroes share <b>bonds</b> and strike together. Open rifts now make every monster tougher, and at 5 heat a <b>Rift Lord</b> comes for you. And whatever breaks your keep will <b>remember you</b>.'},
  {b:45,t:'<b>Also new:</b> tap the <b>strip above the field</b> to read the next wave in full: who comes, how tough they are and what they resist. The top bar now keeps every button on screen on any phone.'}];
function relNews(){const last=NEWS.reduce((a,n)=>Math.max(a,n.b),0),seen=META.newsSeen||0,fresh=(META.runs||0)>0?NEWS.filter(n=>n.b>seen).sort((a,b)=>a.b-b.b).map(n=>n.t):[];if(last>seen){META.newsSeen=last;saveMeta()}return fresh}
function stageNews(){const s=stage(),seen=META.stageSeen??-1;const news=['','New on the road: <b>events</b>, the <b>Merchant</b>, <b>potions</b>, the <b>Oracle</b>\'s blessing, and <b>omens</b>: a sky that bends the rules of every act.','New: <b>keep guardians</b>. Your keep fights too; see the Keep tab.'];
  const el=$('newT');const t=[];for(let i=Math.max(1,seen+1);i<=Math.min(2,s);i++)if(news[i])t.push(news[i]);if(seen<0&&(META.runs||0)===0)t.length=0;t.push(...relNews());el.innerHTML=t.join('<br>');el.hidden=!t.length;if(s>seen){META.stageSeen=s;saveMeta()}
  document.querySelector('.tabs button[data-tab="tKeep"]').hidden=s<2}
function showStart(){if(!DOM)return;$('ovStart').hidden=false;stageNews();$('contB').hidden=!hasSavedRun();$('bestT').textContent=META.best?`Best: wave ${META.best}${META.wins?` · ${META.wins} win${META.wins>1?'s':''}`:''}`:'';{const g=grudge(),e=$('grT');e.hidden=!g;if(g){e.innerHTML=`${icon('skull')} <b>${grudgeName(g)}</b> (${MON[g.k].n}) broke your keep and waits for you in act ${['I','II','III'][g.act]}.`}}renderAsc();renderWardens();renderChall();renderRes();renderKeep();renderRec();if(!$('tCol').hidden)renderCol();renderSettings('setList');MUSMODE='menu'}
// ascension picker and the daily challenge on the Play tab
let ASCSEL=null;
function renderAsc(){if(!DOM)return;const mx=META.asc||0;if(ASCSEL==null)ASCSEL=mx;ASCSEL=clamp(ASCSEL,0,mx);const box=$('ascBox');box.hidden=mx<1;
  $('ascT').textContent=ASCSEL?'Ascension '+ASCSEL:'Normal';$('ascD').innerHTML=ASCSEL?ASC.slice(0,ASCSEL).map((t,i)=>`<li${i===ASCSEL-1?' class="new"':''}>${t}</li>`).join('')+`<li class="gem">Gems ×${(1+.15*ASCSEL).toFixed(2)}</li>`:'<li>Win a run to unlock the next level.</li>';
  $('ascL').disabled=ASCSEL<=0;$('ascR').disabled=ASCSEL>=mx;
  const d=dayKey(),D=META.daily&&META.daily.d===d?META.daily:null;$('dailyS').textContent=D?`Today: best wave ${D.best} · ${D.tries} tr${D.tries>1?'ies':'y'}`:'Same shops, waves and map for everyone today.'}
function renderCol(){if(!DOM)return;$('gemsT2').textContent=META.gems;const box=$('heroList');box.innerHTML='';
  for(const k of HKEYS.slice().sort((a,b)=>(unlocked(a)-unlocked(b))||HEROES[a].c-HEROES[b].c)){const D=HEROES[k],lk=!unlocked(k),d=document.createElement('button');d.type='button';d.className='hcol'+(lk?' lk':'');d.style.setProperty('--c',TIERCOL[D.c]);d.disabled=!lk||META.gems<UNLOCK[k];
    d.innerHTML=`<b>${D.n}</b><small>${D.tr.map(t=>TRAITS[t].ic).join(' ')} · ${D.c}g</small><small>${lk?UNLOCK[k]+' gems to unlock':META.seen[k]?'Fielded':'Unlocked'}</small>`;const p=smallPortrait('h_',k,22);if(p)d.prepend(p);
    if(lk)d.addEventListener('click',()=>{if(META.gems<UNLOCK[k])return;META.gems-=UNLOCK[k];META.unl=META.unl||{};META.unl[k]=1;saveMeta();sfx('level',.6);toast(D.n+' joins the shop pool');renderCol();renderRes()});box.appendChild(d)}
  const sb=$('skinList');sb.innerHTML='';for(const S of SKINS){const ok=!S.ach||META.ach[S.ach],b=document.createElement('button');b.type='button';b.className='skin'+((SET.skin||'blue')===S.id?' on':'')+(ok?'':' lk');b.disabled=!ok;
    b.innerHTML=`<img alt="" src="gfx/${S.sh}.png"><b>${S.n}</b><small>${ok?(SET.skin||'blue')===S.id?'In use':'Tap to use':'Unlock: '+ACHN[S.ach].n}</small>`;b.addEventListener('click',()=>{SET.skin=S.id;saveSet();bgDirty=1;renderCol()});sb.appendChild(b)}
  {const ob=$('omenList');if(ob){ob.innerHTML='';const got=META.om||{};$('omenN').textContent=`${OMKEYS.filter(k=>got[k]).length} / ${OMKEYS.length}`;for(const k of OMKEYS){const O=OMENS[k],ok=!!got[k],d=document.createElement('div');d.className='ocol'+(ok?'':' lk');d.style.setProperty('--c',O.col);const p=omenPic(k,104,72,Math.min(2,window.devicePixelRatio||1));if(p)d.appendChild(p);d.insertAdjacentHTML('beforeend',ok?`<b>${icon(O.ic)} ${O.n}</b><small>${O.d}</small>`:'<b>???</b><small>You have not seen this sky yet.</small>');ob.appendChild(d)}}}
  {const bb=$('bondList');if(bb){bb.innerHTML='';const got=META.bonds||{};$('bondN').textContent=`${Object.keys(got).length} / ${BONDS.length}`;for(const b of BONDS){const ok=!!got[b.id],d=document.createElement('div');d.className='bcol'+(ok?'':' lk');d.style.setProperty('--c',b.col);d.innerHTML=`<div><b>${icon(b.ic)} ${b.n}</b><small>${HEROES[b.a].n} and ${HEROES[b.b].n}</small><small>${b.d}</small></div>`;for(const k of [b.b,b.a]){const p=smallPortrait('h_',k,20);if(p)d.prepend(p)}bb.appendChild(d)}}}
  // bestiary: every act's two biomes, then the Devourer
  const mb=$('monList');if(mb){mb.innerHTML='';const seen=META.ms||{},groups=ACTS.map((A,i)=>[A,BIOMES[BIOALT[i]]]).flat().map(A=>[A.n,[...A.roster,A.big,A.boss]]).concat([['The Rift',[...RIFT.roster,RIFT.big,RIFT.boss,'devourer']]]);
    for(const [nm,ks] of groups){const h=document.createElement('h4');h.className='rcat';h.textContent=nm;mb.appendChild(h);for(const k of [...new Set(ks)]){const D=MON[k],ok=seen[k],d=document.createElement('div');d.className='mcol'+(ok?'':' lk')+(D.boss?' boss':'');
      d.innerHTML=ok?`<b>${D.n}</b><small>${MTAGS(k).filter(t=>t[0]!=='BOSS'&&!(D.sig&&t[0].startsWith(D.sig.n))).map(t=>t[0].split(':')[0]).slice(0,4).join(' · ')||'Plain foot soldier'}</small>${D.sig?`<small class="sig"><b>${D.sig.n}</b>: ${D.sig.d}</small>`:''}`:'<b>???</b><small>Not met yet</small>';
      if(ok){const p=smallPortrait('m_',k,26);if(p)d.prepend(p)}mb.appendChild(d)}}}}
function renderRes(){if(!DOM)return;$('gemsT').textContent=META.gems;if($('gemsT2'))$('gemsT2').textContent=META.gems;if($('gemsT3'))$('gemsT3').textContent=META.gems;const box=$('resList');box.innerHTML='';let cat='';
  for(const r of RES){if(r.cat!==cat){cat=r.cat;const h=document.createElement('h4');h.className='rcat';h.textContent=cat;box.appendChild(h)}const l=rank(r.id),max=l>=r.max,cost=r.cost[l],b=document.createElement('button');b.type='button';b.className='node'+(max?' max':'');b.disabled=max||META.gems<cost;
    b.innerHTML=`<b>${r.n} ${'●'.repeat(l)}${'○'.repeat(r.max-l)}</b><small>${r.d(Math.max(1,max?l:l+1))}</small><small>${max?'Maxed':cost+' gems'}</small>`;
    b.addEventListener('click',()=>{if(b.disabled)return;META.gems-=cost;META.res[r.id]=l+1;saveMeta();sfx('pick',.6);renderRes();renderKeep()});box.appendChild(b)}}
// ---------- the Keep tab: guardians to unlock, station and train ----------
function renderKeep(){if(!DOM)return;const box=$('guardList');if(!box)return;box.innerHTML='';$('gemsT3').textContent=META.gems;META.geq=META.geq||['archers'];const slots=gSlots();
  $('slotT').textContent=`Guardians are gifted at random: ${slots} at the start of a run, one more after every act boss and one on entering the Rift. Each comes at the level you trained it to, so train them all.${slots<2?' Research Second Banner for a second one at the start.':''}`;
  for(const k of GKEYS){const G=GUARDS[k],l=gLevel(k),on=META.geq.includes(k),d=document.createElement('div');d.className='gcard'+(l?'':' lk');d.style.setProperty('--c',G.col);
    const prog=!l&&!G.un.gems?gProgress(k):'';
    d.innerHTML=`<div class="gh"><span class="gic">${G.ic}</span><div><b>${G.n}</b><small>${l?'Level '+l+' / 5':'Locked'}${G.tr.length?' · '+G.tr.map(t=>TRAITS[t].ic+' '+TRAITS[t].n).join(' '):''}</small></div></div><p>${G.d(Math.max(1,l))}</p>${l?'':`<p class="req">Unlock: ${G.un.d}${prog?` (${prog})`:''}</p>`}<div class="gb"></div>`;
    const gb=d.querySelector('.gb'),btn=(t,dis,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.disabled=dis;b.addEventListener('click',f);gb.appendChild(b)};
    if(!l&&G.un.gems)btn(`Unlock · ${G.un.gems} gems`,META.gems<G.un.gems,()=>{META.gems-=G.un.gems;META.gl[k]=1;saveMeta();sfx('level',.6);renderKeep()});
    if(l){if(l<5)btn(`Train to ${l+1} · ${GCOST[l]} gems`,META.gems<GCOST[l],()=>{META.gems-=GCOST[l];META.gl[k]=l+1;if(l+1>=5)award('guard5');saveMeta();sfx('level',.6);renderKeep();renderRes()});else btn('Max level',true,()=>{})}
    box.appendChild(d)}}
function uiKeep(){if(!DOM||!R)return;const el=$('info');el.innerHTML=`<button class="x" type="button" aria-label="Close">×</button><h3>The Keep</h3><p class="sub" style="text-align:left;margin:2px 0 6px">${Math.ceil(R.hp)} / ${R.hpMax} health. If it falls, the run ends.</p>`+(W=>W?`<div class="ab"><b style="color:${W.col}">${W.n}, ${W.t}</b>: blesses ${W.bless.map(t=>TRAITS[t].n).join(' and ')}, forbids ${W.ban.map(t=>TRAITS[t].n).join(' and ')}. ${W.syn.n}: ${W.syn.d}<br><b style="color:${W.col}">${W.pw.n}</b> (once per fight): ${W.pw.d}</div>`:'')(DY())+
    (R.guards||[]).map(g=>{const G=GUARDS[g.k];return`<div class="ab" style="margin-top:4px"><b style="color:${G.col}">${G.ic} ${G.n} · level ${g.l}</b>: ${G.d(g.l)}</div>`}).join('');el.querySelector('.x').addEventListener('click',()=>{el.hidden=true});el.hidden=false}
// ---------- wardens: pick who you play on the Play tab ----------
// the menu shows the pantheon; three of them are offered at the start of every run
function renderWardens(){if(!DOM)return;const box=$('wardBox');if(!box)return;box.hidden=stage()<1;if(box.hidden)return;
  box.innerHTML=`<div class="dhead">The gods: three are offered at the start of every run</div><div class="wrow">${DKEYS.map(k=>{const D=DEITIES[k];return`<button type="button" class="wcard dcard" data-k="${k}" style="--c:${D.col}" aria-label="${D.n}">${icon(D.ic)}<b>${D.n}</b></button>`}).join('')}</div><div class="wd" id="dInfo"></div>`;
  const info=k=>{const D=DEITIES[k],tn=a=>a.map(t=>TRAITS[t].n).join(' and ');$('dInfo').style.setProperty('--c',D.col);$('dInfo').innerHTML=`<b>${D.n}, ${D.t}</b> <em>${D.say}</em><span>Blesses <b>${tn(D.bless)}</b>; forbids <b>${tn(D.ban)}</b>.</span><span><b>${D.syn.n}</b>: ${D.syn.d}</span><span><b>${D.pw.n}</b> (once per fight): ${D.pw.d}</span>`;box.querySelectorAll('.dcard').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
  box.querySelectorAll('.dcard').forEach(b=>b.addEventListener('click',()=>info(b.dataset.k)));info(DKEYS[0])}
function uiPower(){if(!DOM||!R)return;const b=$('pwB'),W=DY();b.hidden=!W;if(!W)return;const wave=R.phase==='wave',used=wave&&R.b&&R.b.pw,sig=R.deity+wave+used;if(b.dataset.sig===sig)return;b.dataset.sig=sig;
  b.className='pwb'+(wave&&!used?' ready':'')+(used?' used':'');b.style.setProperty('--c',W.col);b.innerHTML=icon(W.pw.ic)+`<small>${W.pw.n}</small>`;b.title=W.pw.n+': '+W.pw.d}
// ---------- run summaries: plain text a player can paste to whoever is balancing the game ----------
const hName=x=>{const D=HEROES[x.slice(0,-1)];return D?D.n+' '+'★'.repeat(+x.slice(-1)):x};
function runText(h){const act=['I','II','III'][Math.min(2,(h.f/10)|0)],res=h.tw?'True victory: the Rune Devourer fell':h.fin?'Won, then fell to the Rune Devourer':h.rift?`Won, then fell in the Rift after floor ${h.f}`:h.win?'Victory':`Defeat on floor ${h.f+1} (act ${act})`,mm=h.secs!=null?`${(h.secs/60)|0}m ${String(h.secs%60).padStart(2,'0')}s of fighting`:'';
  return[`Rune Warden run, ${new Date(h.t).toLocaleDateString()}`,res+(h.by&&MON[h.by]?`, ended by ${MON[h.by].n}`:''),
    `${DEITIES[h.dy]?'Blessed by '+DEITIES[h.dy].n:'No deity'}, ascension ${h.asc||0}${h.day?', daily challenge':''}${h.ch&&CHALL[h.ch]?', challenge: '+CHALL[h.ch].n:''}`,
    h.om&&h.om.length?'Omens: '+h.om.map(k=>OMENS[k]?OMENS[k].n:k).join(', '):'',h.lords||h.joint?[h.lords?`Rift Lords slain: ${h.lords}`:'',h.joint?`Joint attacks: ${h.joint}`:''].filter(Boolean).join(', '):'',
    h.stars&&h.stars.length?'Stars: '+h.stars.length+(h.keys&&h.keys.length?' (keystones: '+h.keys.join(', ')+')':''):'',h.pacts?`Pacts kept: ${h.pacts}`:'',h.combo?`Best combo: ${h.combo}`:'',
    [`Level ${h.lvl}`,`${h.kills} kills`,h.leaks!=null?`${h.leaks} leaks`:'',h.hp!=null?`keep at ${h.hp} health`:'',mm].filter(Boolean).join(', '),
    h.team&&h.team.length?'Team: '+h.team.map(hName).join(', '):'',h.trs&&h.trs.length?'Traits: '+h.trs.map(t=>{const [k,n]=t.split(':');return(TRAITS[k]?TRAITS[k].n:k)+' '+n}).join(', '):'',
    h.top&&h.top.length?'Top damage: '+h.top.map(hName).join(', '):'',h.relics?`Relics (${h.rel}): `+h.relics.map(r=>RELIC[r]?RELIC[r].n:r).join(', '):`Relics: ${h.rel}`].filter(Boolean).join('\n')}
function copyText(t){const ok=()=>toast('Copied: paste it anywhere'),old=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}catch(e){toast('Could not copy on this device')}};
  if(typeof navigator!=='undefined'&&navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()}
function renderRec(){if(!DOM)return;$('recStats').innerHTML=[['Runs',META.runs],['Best wave',META.best],['Wins',META.wins||0],['Best endless',META.bestEndless||0],['Monsters slain',fmt(META.kills||0)],['Heroes fielded',Object.keys(META.seen).length+'/'+HKEYS.length],['Ascension',META.asc||0],['Bonds found',Object.keys(META.bonds||{}).length+'/'+BONDS.length],['Rift Lords slain',META.lords||0],['Grudges settled',META.slain||0],['Today\'s daily',META.daily&&META.daily.d===dayKey()?'wave '+META.daily.best:'not played']].map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('');
  const hb=$('histList');if(hb){const Hs=META.hist||[];hb.innerHTML=Hs.length?'':'<p class="sub">Your runs will be listed here.</p>';
    if(Hs.length){const mx=30,bars=Hs.slice().reverse().map(h=>`<i title="Floor ${h.f}" style="height:${Math.max(4,100*Math.min(h.f,mx)/mx)}%;background:${h.tw?'#c07aff':h.win?'#ffcf2e':'#8a6a4a'}"></i>`).join('');
      const causes={};for(const h of Hs)if(h.by)causes[h.by]=(causes[h.by]||0)+1;const worst=Object.entries(causes).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>`${MON[k]?MON[k].n:k} (${n})`).join(', ');
      hb.innerHTML=`<div class="hbars">${bars}</div><p class="sub" style="margin:4px 0">Floor reached in your last ${Hs.length} runs (gold: won, purple: true victory).${worst?' Most often broke through: '+worst+'.':''}</p>`+
        Hs.slice(0,8).map(h=>`<div class="hrow"><b>${h.tw?'True victory':h.win?'Victory':'Floor '+h.f}</b><small>${new Date(h.t).toLocaleDateString()}${DEITIES[h.dy]?' · '+DEITIES[h.dy].n:''}${h.asc?' · A'+h.asc:''}${h.day?' · daily':''}${(h.om||[]).filter(k=>OMENS[k]).map(k=>` <i class="omi" style="color:${OMENS[k].col}" title="${OMENS[k].n}">${icon(OMENS[k].ic)}</i>`).join('')}${h.secs?' · '+((h.secs/60)|0)+' min':''} · lv ${h.lvl} · ${h.rel} relics · ${fmt(h.kills)} kills</small><small>${h.top.map(x=>HEROES[x.slice(0,-1)]?HEROES[x.slice(0,-1)].n+' '+'★'.repeat(+x.slice(-1)):x).join(', ')}${h.by&&MON[h.by]?' · ended by '+MON[h.by].n:''}</small></div>`).join('')}}
  const box=$('achList');box.innerHTML='';for(const a of ACH){const got=!!META.ach[a.id],d=document.createElement('div');d.className='ach'+(got?' got':'')+(a.hidden?' hid':'');d.innerHTML=`<b>${a.hidden&&!got?'??? Secret':a.n}</b><small>${a.hidden&&!got?a.hidden:a.d}</small><small>${got?'Earned':'+'+a.g+' gems'}</small>`;box.appendChild(d)}}
// Settings render into the menu's tab, or into the pause card during a run (without the new-run options)
let SETBOX='setList';
function renderSettings(to){if(!DOM)return;if(to)SETBOX=to;const box=$(SETBOX);if(!box)return;const inRun=SETBOX!=='setList';box.innerHTML='';const row=(label,ctl)=>{const d=document.createElement('div');d.className='set';d.innerHTML=`<b>${label}</b>`;d.appendChild(ctl);box.appendChild(d)};
  const slider=k=>{const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=SET[k];i.addEventListener('input',()=>{SET[k]=+i.value;saveSet()});return i};
  const seg=(k,opts)=>{const d=document.createElement('div');d.className='seg';for(const [v,l] of opts){const b=document.createElement('button');b.type='button';b.textContent=l;b.className=SET[k]===v?'on':'';b.addEventListener('click',()=>{SET[k]=v;saveSet();renderSettings();if(k==='quality')resize()});d.appendChild(b)}return d};
  row('Music',slider('music'));row('Sound effects',slider('sfx'));row('Screen shake',seg('shake',[[1,'On'],[.4,'Low'],[0,'Off']]));row('Damage numbers',seg('nums',[[1,'On'],[0,'Off']]));row('Big moments (slow motion, cut-ins)',seg('cine',[[1,'On'],[0,'Off']]));row('Graphics',seg('quality',[['auto','Auto'],['high','High'],['low','Low']]));row('Show frame rate',seg('fps',[[true,'On'],[false,'Off']]));if(!inRun)row('All systems from the start',seg('allSys',[[true,'On'],[false,'Off']]));
  {const b=document.createElement('button');b.type='button';b.textContent='Show again';b.className='seg';b.style.cssText='border:1px solid rgba(255,207,106,.3);background:rgba(0,0,0,.25);border-radius:8px;padding:4px 10px';b.addEventListener('click',()=>{META.tips={};saveMeta();toast('Hint cards will show again')});row('Hint cards',b)}{const b=document.createElement('button');b.type='button';b.textContent=META.tut?'Replay':'On';b.className='seg';b.style.cssText='border:1px solid rgba(255,207,106,.3);background:rgba(0,0,0,.25);border-radius:8px;padding:4px 10px';b.addEventListener('click',()=>{META.tut=0;saveMeta();toast('The tutorial will play on your next new run');renderSettings()});if(!inRun)row('Tutorial',b)}
  if(inRun)return;const v=document.createElement('p');v.className='ver';v.textContent=BUILD_NO?`Rune Warden · build ${BUILD_NO}`:'Rune Warden · development build';box.appendChild(v)}
function startGame(o){o=Object.assign({},o);clearRun();const tut=!META.tut&&!o.daily;o.oracle=!tut&&stage()>=1;newRun(o);R.live=1;saveRun();$('ovStart').hidden=true;hideEnd();MUSMODE='game';bgDirty=1;uiRefresh();
  $('actT').onclick=openOmen;if(!tut&&R.omen&&R.phase!=='room')omenReveal(R.omen);
  if(tut)tutStart();else if(o.daily)toast(`Daily challenge ${R.daily}: ascension 2, and you start with ${RELIC[R.dailyRelic].n}`);if(R.phase==='room')showRoom();else if(needMap()&&!TUT)showMap()}
function bindUI(){if(!DOM)return;bindPanels();bindTut();bindMap();bindRooms();bindTips();
  $('ascL').addEventListener('click',()=>{ASCSEL--;renderAsc()});$('ascR').addEventListener('click',()=>{ASCSEL++;renderAsc()});
  $('dailyB').addEventListener('click',()=>startGame({daily:dayKey()}));
  $('xpB').addEventListener('click',()=>{if(buyXP())uiRefresh()});$('rollB').addEventListener('click',()=>{if(reroll())uiRefresh()});
  $('fightB').addEventListener('click',()=>{if(R.phase==='wave')cycleSpeed();else if(R.phase==='plan'||R.phase==='reward')fight()});
  $('waveP').addEventListener('click',uiNext);
  $('pauseB').addEventListener('click',()=>togglePause());$('resumeB').addEventListener('click',()=>togglePause(false));$('pSetB').addEventListener('click',()=>{const p=$('pauseSet');p.hidden=!p.hidden;if(!p.hidden)renderSettings('pauseSet')});
  // abandoning ends the run for good, so it takes a second tap within three seconds
  $('quitB').addEventListener('click',()=>{const b=$('quitB');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to abandon';b.classList.add('warn');clearTimeout(b._t);b._t=setTimeout(()=>{delete b.dataset.sure;b.textContent='Abandon run';b.classList.remove('warn')},3000);return}
    clearTimeout(b._t);delete b.dataset.sure;b.textContent='Abandon run';b.classList.remove('warn');togglePause(false);runOver(false)});
  $('playB').addEventListener('click',()=>startGame({asc:ASCSEL||0,ch:CHSEL}));bindCouncil();
  $('exB').addEventListener('click',()=>{if(R.phase!=='plan')return;if(UI.expand){UI.expand=false;uiRefresh();return}if(R.gold<expandCost()){toast(`Raising land costs ${expandCost()} gold.`);return}
    UI.expand=true;sfx('click');toast(`Tap a glowing hex at the edge of the island to raise ${isO('crumble')?'four':'three'} hexes of land for ${expandCost()} gold. Raising land onto a rift opens it (tap the rift twice): more monsters, better rewards.${isO('crumble')?'':' Land you raise also makes the next act\'s island bigger.'}`);uiRefresh()});
  $('pwB').addEventListener('click',()=>{const W=DY();if(!W)return;if(R.phase==='wave'&&R.b&&!R.b.pw)usePower();else toast(R.phase==='wave'?`${W.pw.n} is spent for this fight`:`${W.n}, ${W.t}. Blesses ${W.bless.map(t=>TRAITS[t].n).join(' and ')}, forbids ${W.ban.map(t=>TRAITS[t].n).join(' and ')}. ${W.syn.n}: ${W.syn.d} ${W.pw.n} (once per fight): ${W.pw.d}`)});
  $('copyB').addEventListener('click',()=>copyText(runText(META.hist[0])));$('copyHistB').addEventListener('click',()=>copyText((META.hist||[]).slice(0,10).map(runText).join('\n\n')));
  $('contB').addEventListener('click',()=>{if(loadRun()){$('actT').onclick=openOmen;$('ovStart').hidden=true;MUSMODE='game';bgDirty=1;uiRefresh();if(R.phase==='pick')showPick();else if(R.phase==='room')showRoom();else if(R.phase==='reward')showSpoils();else if(needMap())showMap()}});
  $('againB').addEventListener('click',()=>startGame(R&&R.daily?{daily:dayKey()}:{asc:R?R.asc:0,ch:R?R.ch:null}));
  $('menuB').addEventListener('click',()=>{hideEnd();showStart()});$('endlessB').addEventListener('click',()=>{goEndless();MUSMODE='game'});
  document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#ovStart .tab').forEach(t=>t.hidden=t.id!==b.dataset.tab);if(b.dataset.tab==='tCol')renderCol();ensureAudio()}));
  document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b&&!b.disabled){ensureAudio();sfx('click',.3)}},true);
  window.addEventListener('resize',()=>{measure();resize();fitTop(true)});
  // text widths change once the game's own fonts are in
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitTop(true)).catch(()=>{});
  {const hi=document.querySelector('#hpT .hi');if(hi)hi.innerHTML=icon('heart')}
  // the shop and top bar change height as cards and pills fill in: lay the field out again when they do
  if(typeof ResizeObserver!=='undefined'){let last='';const ro=new ResizeObserver(()=>{const s=$('shop'),t=$('top'),k=Math.round(s.getBoundingClientRect().height)+'|'+Math.round(t.getBoundingClientRect().height);if(k===last)return;last=k;measure();resize()});ro.observe($('shop'));ro.observe($('top'))}document.addEventListener('visibilitychange',()=>{if(document.hidden&&R&&R.phase==='wave')togglePause(true)})}
// how far the trait column reaches in from the left: a boss's name keeps clear of it (measured again when a boss arrives)
function traitEdge(){if(!DOM)return;const tr=$('traits');UI.trW=!ROT&&tr&&!tr.hidden&&tr.getBoundingClientRect?tr.getBoundingClientRect().right:0}
function measure(){if(!DOM)return;const s=$('shop'),sd=document.body.classList.contains('side');if(s&&s.getBoundingClientRect){const b=s.getBoundingClientRect();UI.shopH=sd?0:b.height;UI.shopW=sd?b.width:0}document.documentElement.style.setProperty('--shopH',UI.shopH+'px');document.documentElement.style.setProperty('--shopW',UI.shopW+'px');
  // portrait: the field starts under the top bar and the row of traits
  const t=$('top'),tr=$('traits');if(t&&t.getBoundingClientRect){const tb=t.getBoundingClientRect().bottom;document.documentElement.style.setProperty('--topB',tb+'px');traitEdge();UI.topH=ROT?tb+31:Math.max(tb,tr&&!tr.hidden&&tr.getBoundingClientRect?tr.getBoundingClientRect().bottom:0);document.documentElement.style.setProperty('--topH',UI.topH+'px')}}
