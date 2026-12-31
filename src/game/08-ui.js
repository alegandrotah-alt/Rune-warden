// ---------- DOM interface: messages, portraits, the top bar, traits, the shop, panels over the field ----------
const DOM=typeof document!=='undefined'&&!!document.body&&!!$('app');
const ACTR=['I','II','III','IV'],coin='<i class="coin"></i>',gemI='<i class="gm"></i>';
// short messages take turns: a new one waits until the last has been up for a moment, long ones stay long enough to read, and
// none of them shows while an omen reveals itself
let TOQ=[],TOAT=0,TOEND=0,TOREM='',TOH=0,TOF=0;
// somebody is reading a panel over the field: a message that finds no empty place waits until it is closed (20 seconds at most)
const reading=()=>['info','traitP','dmgP'].some(i=>{const e=$(i);return e&&!e.hidden&&e.offsetParent});
// rem: a reminder about the board; it goes when a screen comes up or the player has done something about it
function toast(t,rem){if(!DOM||!t||TOQ[TOQ.length-1]===t)return;const el=$('toast');if(!TOQ.length&&!el.hidden&&el.textContent===t){TOEND=Math.max(TOEND,performance.now()+1500);return}if(rem)TOREM=t;TOQ.push(t);if(TOQ.length>3)TOQ.shift();toastTick()}
function toastTick(){if(!DOM)return;const el=$('toast'),now=performance.now(),up=!el.hidden;if(!$('omFx').hidden||CUTON()){if(TOREM)remOff();if(!el.hidden){TOQ.unshift(el.textContent);el.hidden=true}return}
  if(TOH){if(now<TOH&&reading())return;TOF=now>=TOH?1:0;TOH=0}
  if(up&&now<TOEND&&(!TOQ.length||now-TOAT<900))return;if(!TOQ.length){if(up)el.hidden=true;return}
  const t=TOQ.shift();el.hidden=true;el.textContent=t;void el.offsetWidth;el.hidden=false;TOAT=now;TOEND=now+Math.min(8000,1800+t.length*42);toastSpot(1)}
// where a message goes: the first empty place from the top down, narrower if that helps. It never lies on words, buttons or panels
// while there is room for it anywhere, and it moves over when something opens where it stands
const SPOTF='#top>*,#traits .tr8,#tools button,#waveP,#info,#traitP,#dmgP,#hint,#coach,#shop,#acts button',SPOTS='h1,h2,h3,p,li,.btn,.ib,.opt,.mn,.mn small,#mapLeg span,.hx.big,.hchip,.stats>div,.st,.gems,nav button,summary,input,.set,.rr,.gcard,.skin,.ach,.hrow';
function toastSpot(fresh){if(!DOM)return;const el=$('toast');if(el.hidden)return;const scr=STG&&STG!=='omFx'?$(STG):null,A=[],vw=innerWidth,vh=innerHeight,y0=8+(UI.st||0);
  for(const e of document.querySelectorAll(scr?SPOTS:SPOTF)){if(scr&&!scr.contains(e)||!e.offsetParent)continue;// words count line by line: the empty half of a short line is a fine place
    let L=[e.getBoundingClientRect()];if(/^(H\d|P|LI)$/.test(e.tagName)){const g=document.createRange();g.selectNodeContents(e);L=[...g.getClientRects()]}for(const r of L)if(r.width>2&&r.bottom>0&&r.top<vh&&r.width*r.height<vw*vh*.8)A.push(e.classList.contains('tr8')?{left:r.left,top:r.top,right:r.right,bottom:r.bottom,k:.3}:r)}
  // on the field also what the canvas draws: a banner, the kill streak, the bench and its trays
  if(!scr&&R&&!UI.menu){const now=performance.now();if(BANNER&&BANNER.r)A.push(BANNER.r);if(UI.cmb&&now-UI.cmb.at<400)A.push(UI.cmb);if(R.bench&&FB){const B=bottomLayout(),n=R.bench.length,box=(l,t,r,b)=>A.push({left:l,top:t,right:r,bottom:b});box(B.L,B.iy-B.s*1.3,B.L+B.rackW,B.iy+B.s*1.3);box(B.cx-n*B.w/2,B.y-B.w*.9,B.cx+n*B.w/2,B.y+B.w*.35);box(B.Rr-B.runeW,B.iy-B.s*1.3,B.Rr,B.iy+B.s*1.3)}}
  const cost=(x,y,w,h)=>{let c=0;for(const r of A){const ox=Math.min(x+w+4,r.right)-Math.max(x-4,r.left),oy=Math.min(y+h+4,r.bottom)-Math.max(y-4,r.top);if(ox>0&&oy>0)c+=ox*oy*(r.k||1)}return c};
  if(!fresh){const r=el.getBoundingClientRect();if(!cost(r.left,r.top,r.width,r.height))return}
  const VW=vw-(scr?0:UI.shopW||0),max=Math.min(vw*.92,460,VW-16);let best=null;for(const mw of [max,320,230,190]){if(mw>max)continue;el.style.maxWidth=mw+'px';const w=el.offsetWidth,h=el.offsetHeight,end=vh-h-8-(scr?0:UI.shopH||0);
    const X=[(VW-w)/2];for(let d=26;d<(VW-w)/2-14;d+=26)X.push(X[0]-d,X[0]+d);X.push(14,VW-w-14);
    for(let y=y0;y<=end&&!(best&&!best.c);y+=6)for(const x of X){const c=cost(x,y,w,h);if(!best||c<best.c-1)best={c,x,y,mw};if(!c)break}if(best&&!best.c)break}
  if(best&&best.c>40&&!scr&&!TOF&&reading()){TOQ.unshift(el.textContent);el.hidden=true;TOH=performance.now()+20000;return}
  if(best){el.style.maxWidth=best.mw+'px';el.style.left=Math.round(best.x)+'px';el.style.top=Math.round(best.y)+'px'}}
function remOff(){if(!DOM||!TOREM)return;TOQ=TOQ.filter(t=>t!==TOREM);if($('toast').textContent===TOREM)$('toast').hidden=true;TOREM=''}
// big moments have the field to themselves: words over the board step aside until they are over
function quiet(){if(!DOM)return;document.body.classList.toggle('cine',CUTON());freeField();toastTick();toastSpot()}
// the part of the field no panel covers: banners and the kill streak stand in the middle of it
function freeField(){if(UI.menu||!R)return;const F={l:0,r:innerWidth-(UI.shopW||0),t:UI.topB||0,b:innerHeight-(UI.shopH||0)},w=$('waveP');if(!w.hidden&&w.offsetParent)F.t=w.getBoundingClientRect().bottom;
  for(const id of ['info','traitP','dmgP']){const e=$(id);if(e.hidden||!e.offsetParent)continue;const b=e.getBoundingClientRect();if(ROT){if(id==='dmgP'&&b.left>60)F.t=Math.max(F.t,b.bottom);else F.b=Math.min(F.b,b.top)}else if((b.left+b.right)/2>(F.l+F.r)/2)F.r=Math.min(F.r,b.left);else F.l=Math.max(F.l,b.right)}
  if(!ROT)F.l=Math.max(F.l,(UI.trW||0)+4);UI.free=F}
// ---- pictures: a whole figure on a transparent canvas, sharp on dense screens. The page scales it (CSS) ----
// A picture whose sheet is still loading waits in PWAIT and is drawn the moment it arrives, so no list has to be built twice.
// Portraits breathe: they join PORTS and portTick() plays their hero's idle loop about 10 times a second while they are on screen.
const PORTS=new Set(),PWAIT={};let portT=0,portAcc=0;
// how far a figure reaches across its cell (read once per sheet): wolves and dragons fill it, people stand in the middle.
// Pictures centre the figure itself and shrink the widest ones a little, so nobody's tail lies over the words beside it
const FIGX={};
function figX(name){if(FIGX[name])return FIGX[name];const f=frame(name,160,0,64);if(!f||!f.width)return null;let q=[.2,.8];try{const n=f.width,d=f.getContext('2d').getImageData(0,0,n,n).data;let a=n,b=0,cut=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>50){if(x<a)a=x;if(x>b)b=x;if(!y)cut++}if(b>a)q=[a/n,(b+1)/n,cut>1]}catch(e){}return FIGX[name]=q}
function picDraw(c,i){const g=c.getContext('2d'),s=c.width;if(!g||!g.drawImage)return;const f=frame(c._n,160,i,s);if(!f){(PWAIT[c._n]=PWAIT[c._n]||new Set()).add(c);return}const q=figX(c._n)||[.2,.8],k=Math.min(1,.7/(q[1]-q[0])),x=.5-(q[0]+q[1])/2*k;g.clearRect(0,0,s,s);g.imageSmoothingQuality='high';const y=s*.87*(1-k);g.drawImage(f,s*x,y,s*k,s*k);if(q[2]){const m=g.createLinearGradient(0,y,0,y+s*.07);m.addColorStop(0,'#000');m.addColorStop(1,'transparent');g.globalCompositeOperation='destination-out';g.fillStyle=m;g.fillRect(0,0,s,y+s*.07);g.globalCompositeOperation='source-over'}c._f=i}
function pic(name,px){const s=Math.min(256,Math.round(px*clamp(window.devicePixelRatio||2,2,3))),c=mk(s,s);if(!c)return c;c._n=name;c.setAttribute('aria-hidden','true');picDraw(c,0);return c}
function portrait(k,px){const c=pic('h_'+k,px);if(!c)return c;c._k=k;c._ph=Math.random()*12;PORTS.add(c);return c}
function portTick(dt){if(!DOM||!PORTS.size)return;portT+=dt;portAcc+=dt;if(portAcc<.1)return;portAcc=0;
  // a new frame has to be scaled once before it is cached: spend at most ~3ms a tick, so a fresh shop never hitches
  const t0=performance.now();for(const c of PORTS){if(!c.isConnected){PORTS.delete(c);continue}if(!c.offsetParent)continue;const n=heroCells(c._k)[0]||1,i=Math.floor(portT*9+c._ph)%n;if(i!==c._f)picDraw(c,i);if(performance.now()-t0>3)break}}
function onSheet(name){if(!DOM)return;const w=PWAIT[name];if(w){delete PWAIT[name];for(const c of w)if(c.isConnected)picDraw(c,c._f||0)}if(/^keep|^land_|^obs_|^sky_|^works|^isles|^om_/.test(name)){bgDirty=1;SKYNEW=1;omenLate()}if(/^isles|^marks|^sky_|^om_/.test(name)&&STG==='ovMap'&&R&&R.map){if($('scrim').classList.contains('air')||scrimSky())$('scrim').classList.add('air');showMap()}if(/^keep|^[hm]_|^land_|^obs_|^sky_|^works|^rooms/.test(name)&&R&&R.room&&!$('ovRoom').hidden)drawRoomArt()}
// little building blocks: stars, a trait or an icon in its hexagon
const starsH=n=>`<span class="stars" title="${n} star${n>1?'s':''}">${icon('star').repeat(n)}</span>`;
const hx_=(ic,col,cls)=>`<span class="hx${cls?' '+cls:''}"${col?` style="${lit(col)}"`:''}>${ic}</span>`;
const trChip=t=>`<span class="chip">${hx_(TRAITS[t].ic,TRAITS[t].col)}${TRAITS[t].n}</span>`;
const payH=(n,cls)=>`<span class="pay${cls?' '+cls:''}">${coin}${n}</span>`;
// ---- a panel over the field. p: name (sheet of a figure) or hx (icon, colour), h title, sub, body, foot ----
function openPanel(el,p){el.classList.add('sheet');if(p.col)litEl(el,p.col);else{for(const v of ['--h','--s','--g'])el.style.removeProperty(v)}
  el.innerHTML=`<header class="ph${p.name?' pic':''}">${p.hx||''}<div><h3>${p.h}</h3>${p.sub?`<div class="sub">${p.sub}</div>`:''}</div><button class="x" type="button" aria-label="Close"></button></header><div class="bd">${p.body||''}</div>${p.foot||''}`;
  if(p.name){const c=p.name[0]==='h'?portrait(p.name.slice(2),120):pic(p.name,120);if(c)el.querySelector('.ph').prepend(c)}
  // one panel at a time
  for(const id of ['info','traitP'])if(id!==el.id&&$(id)!==el)$(id).hidden=true;
  el.querySelector('.x').addEventListener('click',()=>{if(p.close)p.close();el.hidden=true});el.hidden=false;hintAway();return el}
// a number in the bar that changes gives a little jump
function bumpT(id,txt,v){const e=$(id);if(!e||e.textContent===String(txt))return;const o=e._v;e.textContent=txt;e._v=v;if(o!==undefined&&o!==v){const el=e.closest&&e.closest('.st')||e;el.classList.remove('up1','dn1');void el.offsetWidth;el.classList.add(v>o?'up1':'dn1')}}
// Expand: raise land at the island's edge between fights
function uiExpand(){const b=$('exB');if(!b||!R.field||!R.field.land)return;const can=R.phase==='plan'&&!R.final,cost=expandCost(),sig=can+'|'+cost+!!UI.expand+(R.gold<cost);b.hidden=!can;if(!can){UI.expand=false;return}if(b.dataset.sig===sig)return;b.dataset.sig=sig;
  b.innerHTML=`${icon('raise')}<span>${UI.expand?'Pick a hex':'Expand'}</span><b class="pays">${coin}${cost}</b>`;b.classList.toggle('on',!!UI.expand);b.classList.toggle('poor',R.gold<cost)}
function uiRefresh(){if(!DOM||!R)return;calcTraits();skin();const plan=R.phase==='plan',wave=R.phase==='wave';document.body.classList.toggle('plan',plan&&!TUT);document.body.classList.toggle('lowq',LQ());
  bumpT('floorN',R.wave,R.wave);{const p=R.final?1:R.rift?(R.wave-30)/RIFTN:((R.wave-1)%10+1)/10;$('ringF').style.strokeDasharray=`${Math.round(clamp(p,0,1)*100)} 100`}
  $('waveT').textContent=R.final?'The last fight':R.rift?'The Rift':R.endless?'Endless':'Act '+ACTR[R.act];
  {const o=OM(),t=o?o.n:actD(R.act).n,a=$('actT');if(a.dataset.t!==t){a.dataset.t=t;a.innerHTML=(o?icon(o.ic):'')+`<span class="nt">${t}</span>`;a.title=o?o.n+': '+o.d:''}}
  uiPots();uiPower();uiCouncil();
  bumpT('goldT',R.gold,R.gold);bumpT('lvlT','Lv '+R.lvl,R.lvl);const need=XPNEED[R.lvl]||0;$('xpF').style.width=(R.lvl>=10?100:100*R.xp/need)+'%';$('xpT').textContent=R.lvl>=10?'max':`${R.xp}/${need}`;
  uiExpand();{const f=$('fieldT'),t=`${icon('hero')}${fieldN()}/${boardMax()}`;if(f._h!==t){f._h=t;f.innerHTML=t}f.classList.toggle('short',fieldN()<boardMax()&&R.bench.some(Boolean))}
  bumpT('hpN',Math.ceil(R.hp),Math.ceil(R.hp));
  {const st=$('streakT'),n=Math.abs(R.streak),w=R.streak>0;st.hidden=n<2;if(n>=2){const t=icon(w?'flame':'frost')+n;if(st._h!==t){st._h=t;st.innerHTML=t}st.classList.toggle('cold',!w);st.title=`${n} ${w?'wins':'losses'} in a row`}}
  $('xpB').disabled=R.gold<4||R.lvl>=10;$('rollB').disabled=R.gold<rerollCost()||isO('draft');{const t=isO('draft')?'shut':rerollCost()?coin+rerollCost():'free',c=$('rollC');if(c._h!==t){c._h=t;c.innerHTML=t}}
  {const fb=$('fightB'),t=wave?`<b>×${R.speed}</b><small>speed</small>`:R.phase==='reward'?'<b>Recruits</b>':needMap()?'<b>Map</b><small>choose a room</small>':`<b>Fight</b><small>${R.final?'The Devourer':bossWave(R.wave)?'Boss':R.node&&NODES[R.node]&&R.node!=='battle'?NODES[R.node].n:KEYB?'Space':''}</small>`;if(fb._h!==t){fb._h=t;fb.innerHTML=t}fb.classList.toggle('speed',wave)}
  {const rt=$('riftT'),heat=riftHeat(),show=(R.shards||0)>0||heat>0||(R.uniq||[]).length>0||(R.field.sky||[]).some(q=>!q.got);rt.hidden=!show;if(show){const t=`${icon('gem')}${R.shards||0}<small>/${forgeCost()}</small>${heat?`<i class="heat">${icon('flame')}${heat}</i>`:''}`;if(rt._h!==t){rt._h=t;rt.innerHTML=t}rt.title=`Rift shards: ${R.shards||0} of ${forgeCost()} for the next unique artifact.${heat?` Heat ${heat}: ${heatText()}`:' Raise land onto a rift in the sky to open it.'}`}}
  $('relN').textContent=R.relics.length;if($('relN2'))$('relN2').textContent=R.relics.length||'';const mb=$('mapB');mb.hidden=!R.map;mb.classList.toggle('on',needMap()&&plan);
  renderShop();renderTraits();uiDmg();uiWave();uiZoom();fitTop()}
// ---- the top bar fits itself: steps drop the least important things first until every number and button is on screen ----
// (a streak, shards, heat and three-digit gold together used to push the keep's health and pause off sideways phones)
// Steps only pile up within a floor, so nothing jumps about. The styles are #top.t-<step> in 10-hud.css.
const TOPSTEP={land:['tight','bar','act','rift','xpt','tiny','field','streak'],port:['tight','rift','bar','xpt','tiny','field','streak']};
let TOPLV=0,TOPKEY='',TOPSIG='';
function topFits(t){const c=t.querySelector('.tc'),r=t.querySelector('.tr'),l=t.querySelector('.tl');if(!c||!c.clientWidth)return true;const kids=[...c.children].filter(e=>e.offsetWidth>0);if(!kids.length)return true;
  const cs=getComputedStyle(c),z=kids[kids.length-1],end=e=>e.offsetLeft+e.offsetWidth;if(end(z)>end(c)-(parseFloat(cs.paddingRight)||0)+2||kids[0].offsetLeft<c.offsetLeft+(parseFloat(cs.paddingLeft)||0)-2)return false;
  return end(r)<=t.clientWidth-2&&(ROT||end(l)<=c.offsetLeft+2&&end(c)<=r.offsetLeft+2)}
function fitTop(force){const t=$('top');if(!DOM||!R||!t||!t.querySelector||!t.clientWidth)return;const key=t.clientWidth+'|'+ROT+'|'+R.wave+'|'+$('waveT').textContent+'|'+$('actT').textContent.length,sig=key+'|'+[...t.querySelectorAll('.st,.ib')].map(e=>e.hidden?0:e.textContent.length+1).join();
  if(sig===TOPSIG&&!force)return;TOPSIG=sig;if(key!==TOPKEY||force){TOPKEY=key;TOPLV=0}const L=TOPSTEP[ROT?'port':'land'],put=()=>{t.className=L.slice(0,TOPLV).map(q=>'t-'+q).join(' ')};put();while(TOPLV<L.length&&!topFits(t)){TOPLV++;put()}}
// ---- the shop ----
let SHOPSIG='';
function renderShop(force){if(!DOM||!R)return;const owned={};for(const h of allHeroes())if(h.star===1)owned[h.k]=(owned[h.k]||0)+1;
  const sig=R.shop.join()+'|'+R.shop.map(k=>k?R.pool[k]:0).join()+'|'+(R.shopEd||[]).join()+'|'+R.gold+'|'+(R.omen||'')+(R.mktF===R.wave)+(R.twF===R.wave)+!!UI.shopW+'|'+JSON.stringify(owned)+'|'+R.shop.map(k=>k&&bondOwned(k)?1:0).join('');if(sig===SHOPSIG&&!force)return;SHOPSIG=sig;const box=$('cards');box.innerHTML='';
  // what the omen does to the shop: a line on top of the cards, or shutters
  {const mk_=isO('nightmarket')&&R.mkt?`Tonight: ${TRAITS[R.mkt].n}`+(R.mktF===R.wave||UI.shopW?'':', first one free'):isO('twins')?R.twF!==R.wave?UI.shopW?'Next hero: two for one':'The next hero comes twice':UI.shopW?'Twin taken':'The twin is taken for this floor':'',on=!!mk_,was=box.classList.contains('mkt');box.classList.toggle('mkt',on);if(on)box.dataset.mk=mk_;else delete box.dataset.mk;
    // the line needs room of its own: the buttons above the shop move up for it
    if(on!==was)requestAnimationFrame(()=>{measure();resize()});if(isO('draft')){box.innerHTML='<div class="shutters"><b>The shop is shut</b><small>Draft three heroes after every fight</small></div>';renderShop.key='';return}}
  R.shop.forEach((k,i)=>{const b=document.createElement('button');b.type='button';if(!k){b.className='hc empty';b.disabled=true;box.appendChild(b);return}
    const D=HEROES[k],E=R.shopEd&&MARKS[R.shopEd[i]],hc=heroCost(k),n=owned[k]||0;b.className='hc'+(R.gold<hc?' poor':'')+(n===2?' pair':'')+(E?' marked':'')+(D.c===5?' leg':'');litEl(b,TIERCOL[D.c]);if(E)b.style.setProperty('--m',E.col);b.setAttribute('aria-label',`${D.n}, ${hc} gold`);
    b.innerHTML=`<span class="hx cost${hc?'':' free'}">${hc||'0'}</span><span class="ths">${D.tr.map(t=>`<span class="hx" style="${lit(TRAITS[t].col)}" title="${TRAITS[t].n}">${TRAITS[t].ic}</span>`).join('')}</span><span class="cap">${n?`<span class="own" title="You own ${n}: three make a two-star">${[0,1,2].map(q=>`<i${q<n?' class="y"':''}>${icon('star')}</i>`).join('')}</span>`:''}<span class="nm${D.n.length>10?' lng':''}">${D.n}</span><span class="meta" title="Copies left in the shared pool">${R.pool[k]} left${bondChip(k)}</span></span>${E?`<span class="mk">${E.n}</span>`:''}`;
    const p=portrait(k,92);if(p)b.prepend(p);b.addEventListener('click',()=>shopTap(i));b.addEventListener('contextmenu',e=>{e.preventDefault();shopTap(i)});box.appendChild(b)});
  // the shop changed under a selected card: drop the selection
  const key=R.shop.join();if(SHOPSEL>=0&&(!R.shop[SHOPSEL]||key!==renderShop.key)){SHOPSEL=-1;if(!$('info').hidden)$('info').hidden=true}const fr=key!==renderShop.key&&!R.shop.some(k=>!k);if(fr){box.classList.remove('fresh');void box.offsetWidth}box.classList.toggle('fresh',fr);renderShop.key=key;markShopSel()}
// ---- traits ----
let TRSIG='';
// a live readout on the chips of traits that build a resource: the treasury bonus, trophies, the deepest roots
function traitLive(t){if(tier(t)<0)return'';if(t==='kingdom')return '+'+Math.round(TV.kingAs[tier(t)]*treasury()*100)+'%';if(t==='assassin')return (R.cnt.troph||0)+' '+icon('skull');if(t==='wildwood'){const n=Math.max(0,...R.board.map(rings));return n?n+' '+icon('leaf'):''}return''}
function renderTraits(){if(!DOM)return;const sig=JSON.stringify(SYN)+'|'+['kingdom','assassin','wildwood'].map(traitLive).join();if(sig===TRSIG)return;TRSIG=sig;const box=$('traits');box.innerHTML='';
  const list=TRAIT_ORDER.filter(t=>SYN[t]&&SYN[t].n>0).sort((a,b)=>(SYN[b].tier-SYN[a].tier)||(SYN[b].n-SYN[a].n));
  for(const t of list){const T_=TRAITS[t],s=SYN[t],d=document.createElement('button'),on=s.tier>=0,lv=traitLive(t);d.type='button';d.className='tr8 '+(on?'on':'off');litEl(d,T_.col);
    d.innerHTML=`<span class="hx${on?'':' off'}">${T_.ic}</span><span class="n">${s.n}</span><span class="tx">${T_.n}${lv?` <em class="live">${lv}</em>`:''}<small>${s.n} of ${T_.bp.map((b,i)=>i<=s.tier?`<b>${b}</b>`:b).join(', ')}</small></span>`;
    d.title=T_.n+': '+T_.d(Math.max(0,s.tier));d.setAttribute('aria-label',`${T_.n}, ${s.n} heroes`);d.addEventListener('click',()=>openTrait(t));box.appendChild(d)}}
// ---- panels ----
function uiItem(id){if(!DOM||!id)return;const I=ITEMS[id];
  const rec=isComp(id)?'<p class="q">It combines with:</p><div class="recipes">'+COMPS.map(c=>{const F=ITEMS[RECIPE[[id,c].sort().join('+')]];return`<div>${hx_(ITEMS[c].ic,ITEMS[c].col)}<div><b>${F.n}</b><small>${F.d}</small></div></div>`}).join('')+'</div>':`<p class="q">Made from ${ITEMS[I.c[0]].n} and ${ITEMS[I.c[1]].n}.</p>`;
  openPanel($('info'),{col:I.col,hx:hx_(I.ic,I.col),h:I.n,body:`<p>${I.d}</p>${rec}<p class="q">Drag it onto a hero. Two parts on one hero combine, and a hero carries three items.</p>`})}
// a hero that just reached two stars opens its panel so a path can be picked
function pathPrompt(h){if(!DOM)return;setTimeout(()=>{if(h.path!=null||!allHeroes().includes(h)||STG)return;SEL=h;uiInfo(h);toast(`${HEROES[h.k].n} reached two stars: pick a path for its ${STYLE[styleOf(h.k)].n.toLowerCase()}.`)},60)}
function styleHTML(h){const S=STYLE[styleOf(h.k)],rc=reachOf(h.k),RC=rc?TRAITS[rc]:null,P=h.path,head=`<b>${S.n}</b>${RC?` (${RC.n})`:''}: ${S.d}`;
  if(h.preview||h.star<2)return`<div class="ab sty">${head}<small>At two stars it takes a path: <b>${S.p[0].n}</b> (${S.p[0].d}) or <b>${S.p[1].n}</b> (${S.p[1].d})</small></div>`;
  if(P!=null)return`<div class="ab sty">${head}<small>Path: <b>${S.p[P].n}</b>, ${S.p[P].d}</small></div>`;
  return`<div class="ab sty pick">${head}<small>Pick a path:</small><div class="paths">${S.p.map((q,i)=>`<button type="button" data-path="${i}"><b>${q.n}</b><small>${q.d}</small></button>`).join('')}</div></div>`}
// what a hero does: stats, items (with what each does), attack, ability, bonds, traits. A shop card shows the same, plus a Buy button
function uiInfo(h){if(!DOM)return;const el=$('info');if(!h){el.hidden=true;if(SHOPSEL>=0){SHOPSEL=-1;markShopSel()}return}const D=HEROES[h.k],s=h.preview?{dmg:D.dmg,as:D.as,rng:D.rng,crit:0}:heroStats(h);
  if(h.shop==null&&SHOPSEL>=0){SHOPSEL=-1;markShopSel()}
  const front=isFront(h.k),owned=allHeroes().filter(x=>x.k===h.k&&x.star===1).length,fielded=new Set(R.board.map(x=>x.k)),poor=R.gold<heroCost(h.k),E=h.ed&&MARKS[h.ed];
  const items=h.preview?'':`<div class="its">${(h.it||[]).map(id=>{const I=ITEMS[id];return`<div class="it">${hx_(isComp(id)?I.ic:ITEMS[I.c[0]].ic,I.col)}<div><b>${I.n}</b><small>${I.d}</small></div></div>`}).join('')||'<p class="q">No items yet. Drag one onto this hero; it carries up to three.</p>'}</div>`;
  const trn=D.tr.map(t=>{const T_=TRAITS[t],n=(SYN[t]?SYN[t].n:0)+(h.preview&&!fielded.has(h.k)?1:0),nx=T_.bp.find(b=>b>n);return`<div class="it">${hx_(T_.ic,T_.col)}<div><b>${T_.n}</b><small>${h.preview&&!fielded.has(h.k)?'Fielding it makes '+n:n+' fielded'}${nx?`, next bonus at ${nx}`:', full bonus'}</small></div></div>`}).join('');
  const foot=h.shop!=null?`<div class="buy"><button type="button" class="btn pri" ${poor?'disabled':''}>${heroCost(h.k)?`Buy ${coin}${heroCost(h.k)}`:'Take it, free'}</button><small>${poor?'Not enough gold.':owned===2?'You have two: buying makes a two-star!':owned?`You have ${owned}. Three make a two-star.`:'Or tap the card again.'} ${R.pool[h.k]} left in the pool.</small></div>`:'';
  openPanel(el,{col:TIERCOL[D.c],name:'h_'+h.k,h:D.n,sub:`${h.star>1?starsH(h.star)+' ':''}${h.vet?`Veteran${h.vet>1?' of the second rank':''}, costs`:'Costs'} ${D.c} gold, ${front?'frontline':'backline'}`,close:()=>{SEL=null;if(SHOPSEL>=0){SHOPSEL=-1;markShopSel()}},foot,
    body:`<div class="stt"><div><small>Damage</small>${fmt(s.dmg)}</div><div><small>Speed</small>${s.as.toFixed(2)}</div><div><small>Range</small>${s.rng.toFixed(1)}</div><div><small>${D.dt==='m'?'Magic':'Physical'}</small>${s.crit?Math.round(s.crit*100)+'% crit':'no crit'}</div></div>${E?`<div class="ab"><b style="color:${E.col}">${E.n}</b>: this hero ${E.d}</div>`:''}${h.preview||h.star<2||h.path!=null?'':styleHTML(h)}
    <div class="ab"><b>${D.ab.n}</b> (${D.mana} mana): ${D.d}</div>${items}${h.preview||h.star<2||h.path!=null?styleHTML(h):''}${bondHTML(h)}
    <div class="ab"><b>${front?'Frontline':'Backline'}</b>: ${front?'35% more health, and it slows monsters near it by 15%.':'it deals the damage from behind the line.'}${D.fl?` <b>${D.fl.n}</b>: ${D.fl.d}`:''}</div>${D.lg?`<div class="ab"><b>Legend, ${D.lg.n}</b>: ${D.lg.d}${h.hoard?` (${h.hoard} stacks)`:''}</div>`:''}<div class="its">${trn}</div>
    ${h.preview?'':`<p class="q">Health ${h.hpMax&&R.phase==='wave'?fmt(h.hp)+' of ':''}${fmt(heroMaxHp(h))}. Sells for ${sellValue(h)} gold: drag it onto the shop. ${h.star<4?'Three of a kind merge into the next star':'Ascended: attacks 50% faster, spells hit 60% harder, starts every fight with full mana'}; ${R.pool[h.k]} copies left in the pool.</p>`}`});
  const bb=el.querySelector('.buy button');if(bb)bb.addEventListener('click',()=>shopBuy(h.shop));
  for(const b of el.querySelectorAll('[data-path]'))b.addEventListener('click',()=>{if(pathPick(h,+b.dataset.path)){sfx('level',.4);saveRun();uiInfo(h);uiRefresh()}})}
// shop cards: the first tap shows the hero, a second tap (or Buy) buys it
let SHOPSEL=-1;
function markShopSel(){const box=$('cards');if(!box)return;[...box.children].forEach((b,i)=>{if(!b.classList.contains('hc'))return;b.classList.toggle('sel',i===SHOPSEL);const t=b.querySelector('.tapb');if(i===SHOPSEL&&!t){const s=document.createElement('span');s.className='tapb';s.textContent='Tap to buy';b.querySelector('.cap').appendChild(s)}else if(i!==SHOPSEL&&t)t.remove()})}
function shopBuy(i){const k=R.shop[i];if(!k)return;if(buy(i)){SHOPSEL=-1;$('info').hidden=true;uiRefresh()}else toast(R.gold<heroCost(k)?'Not enough gold':'Your bench is full')}
function shopTap(i){if(SHOPSEL===i){shopBuy(i);return}SHOPSEL=i;markShopSel();uiInfo({k:R.shop[i],star:1,preview:1,shop:i,ed:R.shopEd&&R.shopEd[i]});sfx('click',.3)}
function uiMon(m){if(!DOM)return;const D=MON[m.k],A=D.atk,tags=MTAGS(m.k).map(t=>t[0]).filter(t=>t!=='BOSS');
  const atk=!A?'It does not attack heroes.':A.k==='melee'?'It swings at heroes next to the road.':A.k==='bolt'?`It throws bolts at heroes up to ${A.r} hexes away${A.chill?' and chills them (slower attacks)':''}.`:A.k==='slam'?'It slams the ground, hitting every hero close by.':'It breathes fire in a cone.';
  openPanel($('info'),{col:m.lord?'#c07aff':m.boss?'#ff6a5a':m.elite?'#ffcf2e':'#ff9a8a',name:'m_'+m.k,h:(m.elite?'Elite ':'')+D.n,sub:m.boss?'Boss':'',body:`<div class="stt"><div><small>Health</small>${fmt(m.hp)}</div><div><small>Armour</small>${Math.round(m.ar*100)}%</div><div><small>Magic res.</small>${Math.round(m.mr*100)}%</div><div><small>Keep damage</small>${m.w}</div></div>${[m.aff,m.aff2].filter(Boolean).map(a=>`<div class="ab"><b style="color:${AFFIX[a].col}">${AFFIX[a].n}</b>: ${AFFIX[a].d}</div>`).join('')}${tags.map(t=>{const i=t.indexOf(':');return`<div class="ab">${i<0?`<b>${t}</b>`:`<b>${t.slice(0,i)}</b>${t.slice(i)}`}</div>`}).join('')}<p class="q">${atk}${m.psn?` Poisoned: ${m.psn.n} stacks.`:''}</p>`})}
function uiKeep(){if(!DOM||!R)return;const W=DY(),nm=a=>a.map(t=>TRAITS[t].n).join(' and ');openPanel($('info'),{col:'#ff8fa0',hx:hx_(icon('castle'),'#ff8fa0'),h:'The keep',sub:`${Math.ceil(R.hp)} of ${R.hpMax} health`,body:'<p>If it falls, the run ends.</p>'+(W?`<div class="ab"><b style="color:${W.col}">${W.n}, ${W.t}</b> blesses ${nm(W.bless)} and forbids ${nm(W.ban)}. ${W.syn.n}: ${W.syn.d}</div><div class="ab"><b style="color:${W.col}">${W.pw.n}</b> (once per fight): ${W.pw.d}</div>`:'')+(R.guards||[]).map(g=>{const G=GUARDS[g.k];return`<div class="it">${hx_(G.ic,G.col)}<div><b>${G.n}, level ${g.l}</b><small>${G.d(g.l)}</small></div></div>`}).join('')})}
function uiSellHint(v){if(!DOM)return;const el=$('sellHint');el.hidden=!v;if(v)el.textContent=`Sell for ${v} gold`}
function uiPower(){if(!DOM||!R)return;const b=$('pwB'),W=DY();b.hidden=!W;if(!W)return;const wave=R.phase==='wave',used=wave&&R.b&&R.b.pw,sig=R.deity+wave+used;if(b.dataset.sig===sig)return;b.dataset.sig=sig;
  b.className='pwb'+(wave&&!used?' ready':'')+(used?' used':'');litEl(b,W.col);b.innerHTML=icon(W.pw.ic)+`<small>${W.pw.n}</small>`;b.title=W.pw.n+': '+W.pw.d;b.setAttribute('aria-label',W.pw.n)}
// the keyboard hint on the fight button is only for people with a keyboard
const KEYB=(()=>{try{return typeof window!=='undefined'&&!!window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}})();
function fight(){if(!R)return;if(R.phase==='room'){showRoom();return}if(R.phase==='reward'){showSpoils();return}if(R.phase==='pick'){showPick();return}if(R.phase!=='plan')return;$('traitP').hidden=true;if($('info').querySelector('.nx'))$('info').hidden=true;if(needMap()){showMap();return}if(!R.board.length){toast('Drag a hero from your bench onto the field first');return}if(startWave()){hintOff();uiRefresh()}}
function cycleSpeed(){R.speed=R.speed>=3?1:R.speed+1;SET.speedPref=R.speed;saveSet();uiRefresh()}
const RIC={};{const RICN={quagmire:'drop',bramble:'leaf',surveyor:'eye',ram:'fist',warhorn:'flag',wardstone:'shield',sealstone:'rune',stones:'rune',tithe:'coin',scholar:'eye',haste:'arrow',masons:'shield',mire:'drop',eagle:'eye',arcana:'star',runesmith:'hammer',baron:'coin',richer:'scales',recruit:'flag',cheap:'dice',crit:'sword',collector:'gem',egg:'drop',reaper:'scythe',heart:'heart',kingmaker:'crown',treasury:'chest',ascend:'star',riftlord:'eye',echo:'note',
  belt:'flask',shovel:'hammer',whetstone:'sword',membership:'scales',toolbox:'hammer',bloodvial:'heart',prayer:'star',crown:'crown',philo:'gem',dome:'rune',ecto:'moon',sozu:'flask',coffee:'fire',fusion:'hammer',astrolabe:'star',pandora:'chest',calling:'note',tinyhouse:'shield',armory:'swords',smith:'hammer'};for(const k in RICN)RIC[k]=icon(RICN[k])}
const RELCOL=['','#cfd8e0','#ffcf6a','#d9a0ff','#ff8a6a'],relIc=r=>r.em?TRAITS[r.em].ic:RIC[r.id]||icon('gem');
// ---- one choice on a screen. o: col, pic (html) or hero, n, s (small line), d (text), pay, cls ----
function optBtn(o){const b=document.createElement('button');b.type='button';b.className='opt'+(o.cls?' '+o.cls:'')+(o.pic||o.hero?'':' noart');litEl(b,o.col||'#a8c8ff');b.innerHTML=`${o.pic||o.hero?`<span class="pic">${o.pic||''}${o.payTop||''}</span>`:''}<span class="tx"><b class="n">${o.n}</b>${o.s?`<span class="s">${o.s}</span>`:''}${o.d?`<span class="d">${o.d}</span>`:''}${o.pay||''}</span>`;if(o.hero){const p=portrait(o.hero,156);if(p)b.querySelector('.pic').appendChild(p)}return b}
// the same screen built again (a ware bought, a hero drafted) stands still instead of rising in once more
function still(ov,key){const e=$(ov),k=String(key);e.classList.toggle('still',e.dataset.k===k);e.dataset.k=k}
function showPick(){if(!DOM)return;const box=$('pickList');box.innerHTML='';const t=RELIC[R.picks[0]]?RELIC[R.picks[0]].t:1;still('ovPick',R.wave+R.picks.join());
  $('pickH').textContent=t===4?'Choose a boss relic':'Choose a relic';$('pickSub').textContent=t===4?'Boss relics are powerful, and most come with a price. They last the whole run.':(R.pickSrc==='elite'?'The elite was guarding it. ':'')+['','Silver relics','Gold relics','Prismatic relics'][t]+' last the whole run.';hintIn('pickHi',t===4?'boss':'relic');
  for(const id of R.picks){const r=RELIC[id],b=optBtn({col:RELCOL[r.t],pic:hx_(relIc(r)),n:r.n,d:r.d});b.addEventListener('click',()=>{if($('ovPick').hidden)return;$('ovPick').hidden=true;takeRelic(id)});box.appendChild(b)}
  box.scrollTop=0;$('ovPick').hidden=false}
function heroChip(k,star){const d=document.createElement('div');d.className='hchip';d.title=HEROES[k].n;const p=portrait(k,78);if(p)d.appendChild(p);d.insertAdjacentHTML('beforeend',starsH(star));return d}
function showEnd(win){if(!DOM)return;$('endT').textContent=R.trueWin?'True victory':win?'Victory':'The keep has fallen';
  $('endS').innerHTML=(R.trueWin?'The Rune Devourer is unmade. Bards will sing of this for a thousand years.':R.final?'The Devourer could not be stopped, but the realm was already saved.':R.rift&&R.won?'The Rift swallowed the keep, but the realm above was already saved.':win?`${MON[actD(2).boss].n} is slain. The realm is safe, for now.`:`You held out until floor ${R.wave}.`)+(R.ascUp?` Ascension ${META.asc} unlocked!`:'')+(R.daily?` Daily best: floor ${META.daily.best}${R.dailyNew?', a new best':''}.`:'')+` You earned <b>${gemI}${R.endGems}</b>.`;
  {const g=$('endG'),G=R.newGr,bad=!win&&R.lastLeak&&MON[R.lastLeak]?R.lastLeak:null;g.innerHTML='';g.hidden=!bad;if(bad){const p=pic('m_'+bad,110);if(p)g.appendChild(p);const t=document.createElement('p');t.textContent=G?G.kills>1?`${grudgeName(G)} has beaten you again and grows stronger.`:`It has earned a name: ${grudgeName(G)}. It will be waiting in act ${ACTR[G.act]} of your next run.`:`${MON[bad].n} broke the gate.`;g.appendChild(t)}}
  endNear();
  {const tm=$('endTeam');tm.innerHTML='';for(const h of R.board.slice().sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star).slice(0,10))tm.appendChild(heroChip(h.k,h.star))}
  $('endStats').innerHTML=[['Floors',R.wave-1],['Monsters slain',fmt(R.stats.kills)],['Damage dealt',fmt(R.stats.dmg)],['Longest road',R.stats.maxMaze],['Portal gold',Math.floor(R.portalGold)],['Best combo',R.stats.combo||0]].map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('');
  $('endlessB').hidden=!win;$('againB').classList.toggle('pri',!win);$('copyB').hidden=!(META.hist&&META.hist.length);$('ovEnd').dataset.win=win?'1':'0';$('ovEnd').hidden=false;sfx(win?'level':'lose',.7)}
// how far the keep held: the acts as one bar, your best run marked on it, what the boss had left, and what became of a sealed chest
function endNear(){const e=$('endNear'),N=R.near,C=R.chestEnd,L=[];if(N){const d=N.was==null?null:N.f-N.was;if(N.boss)L.push(['skull',`${MON[N.boss.k].n} had <b>${N.boss.left}%</b> of its health left.`]);
    if(d!=null)L.push(['flag',d>0?`Your best run at this ascension: <b>${N.f}</b> floors, ${d} further than before.`:d===0?`As far as your best run: <b>${N.f}</b> floors.`:`Your best run held <b>${N.was}</b> floors, ${-d} more.`])}
  if(C)L.push(['chest',C.lost?`The chest you sealed lies under the ruins with ${gemI}${C.lost} in it.`:`Your chest opens: ${gemI}<b>${C.got}</b>.`]);
  const pc=v=>(v/N.all*100).toFixed(1)+'%',acts=N?[10,20,30].filter(v=>v<N.all):[];e.hidden=!N&&!C;
  e.innerHTML=(N?`<div class="nb"><i style="width:${pc(N.f)}"></i>${acts.map(v=>`<u style="left:${pc(v)}"></u>`).join('')}${N.was!=null&&N.was!==N.f?`<em style="left:${pc(Math.min(N.all,N.was))}">${icon('flag')}</em>`:''}</div><div class="nl">${(N.all>30?['Act I','Act II','Act III','Rift']:['Act I','Act II','Act III']).map((t,i)=>`<span style="left:${pc([0,10,20,30][i])}">${t}</span>`).join('')}</div>`:'')+L.map(([i,t])=>`<p>${icon(i)}<span>${t}</span></p>`).join('')}
function hideEnd(){if(DOM)$('ovEnd').hidden=true}
let PAUSED=false;
function togglePause(on){if(!DOM||!R||R.phase==='over'||!$('ovStart').hidden)return;PAUSED=on??!PAUSED;$('ovPause').hidden=!PAUSED;pauseSet(false);if(PAUSED){$('pauseS').textContent=`Floor ${R.wave}, ${fmt(R.stats.kills)} monsters slain.${R.phase==='wave'?'':' Your run is saved.'}`;
    $('pauseRelics').innerHTML=(R.uniq||[]).map(u=>`<span title="${UNIQUES[u].d}">${hx_(icon(UNIQUES[u].ic),UCOL)}${UNIQUES[u].n}</span>`).join('')+R.relics.map(id=>{const r=RELIC[id];return`<span title="${r.d}">${hx_(relIc(r),RELCOL[r.t])}${r.n}</span>`}).join('')}}
// settings take the pause screen over, with one button back
function pauseSet(on){$('pauseSet').hidden=!on;$('ovPause').classList.toggle('cfg',on);$('pSetB').textContent=on?'Back':'Settings';$('ovPause').querySelector('h2').textContent=on?'Settings':'Paused';if(on)renderSettings('pauseSet')}
// Android back button: close the top panel first, then pause; only the main menu leaves the app, on a second press within two seconds
let BACKT=0;
function backPress(){if(!DOM)return true;turn();{const f=$('omFx');if(f&&!f.hidden){omenShut();return true}}{const f=$('ovKeep');if(f&&!f.hidden){if(['load','ask'].includes(f.dataset.v))keepSheet('home');else keepShut();return true}}const vis=id=>{const e=$(id);return!!e&&!e.hidden},tap=id=>{const e=$(id);if(e&&!e.hidden){e.click();return true}return false};
  if(vis('ovStart')){const o=$('ovStart');if(o.dataset.tab!=='tPlay'){menuTab('tPlay');return true}if(Date.now()-BACKT<2000)return false;BACKT=Date.now();toast('Press back again to leave');return true}
  if(vis('pauseSet')&&vis('ovPause')){pauseSet(false);return true}
  if(vis('ovPause')){togglePause(false);return true}
  if(vis('ovEnd')){PAUSED=false;tap('menuB');return true}
  if(vis('ovCn')&&tap('cnX'))return true;
  if(!STG){if(vis('coach')){if(!tap('coachOk'))togglePause(true);return true}
    if(vis('traitP')){$('traitP').hidden=true;return true}if(vis('info')){uiInfo(null);return true}
    if(SET.dmgOpen&&vis('dmgP')){SET.dmgOpen=false;saveSet();DMGSIG='';uiDmg();return true}if(vis('hint')){hintOff();return true}}
  if(STG==='ovMap'&&tap('mapClose'))return true;
  if(R&&R.phase!=='over')togglePause(true);return true}
// the Android shell (Capacitor) reaches the game through window.Capacitor.Plugins.App; on the web there is none
function bindApp(){const C=typeof window!=='undefined'&&window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;if(!A||!A.addListener)return;
  try{A.addListener('backButton',()=>{if(!backPress())A.exitApp()});A.addListener('pause',()=>appAway(true));A.addListener('resume',()=>appAway(false))}catch(e){}}
function startGame(o){o=Object.assign({},o);clearRun();const tut=!META.tut&&!o.daily;o.oracle=!tut&&stage()>=1;newRun(o);R.live=1;saveRun();$('ovStart').hidden=true;hideEnd();PAUSED=false;$('ovPause').hidden=true;MUSMODE='game';bgDirty=1;turn();uiRefresh();
  if(!tut&&R.omen&&R.phase!=='room')omenReveal(R.omen,'fate');
  if(tut)tutStart();else if(o.daily)toast(`Daily challenge ${R.daily}: ascension 2, and you start with ${RELIC[R.dailyRelic].n}`);if(R.phase==='room')showRoom();else if(needMap()&&!TUT)showMap()}
// back into a saved run, on the screen where it was left
function resumeRun(){if(!(R&&R.live&&R.phase!=='over')&&!loadRun())return;$('ovStart').hidden=true;MUSMODE='game';bgDirty=1;turn();uiRefresh();if(R.phase==='pick')showPick();else if(R.phase==='room')showRoom();else if(R.phase==='reward')showSpoils();else if(needMap())showMap()}
function bindUI(){if(!DOM)return;for(const e of document.querySelectorAll('#info,#traitP,#dmgP'))e.classList.add('sheet');bindPanels();bindTut();bindMap();bindRooms();bindTips();bindMenu();
  $('xpB').querySelector('small').innerHTML=coin+4;$('xpB').addEventListener('click',()=>{if(buyXP())uiRefresh()});$('rollB').addEventListener('click',()=>{if(reroll())uiRefresh()});
  $('fightB').addEventListener('click',()=>{if(R.phase==='wave')cycleSpeed();else if(R.phase==='plan'||R.phase==='reward')fight()});
  $('waveP').addEventListener('click',uiNext);$('actT').addEventListener('click',openOmen);
  $('pauseB').addEventListener('click',()=>togglePause());$('resumeB').addEventListener('click',()=>togglePause(false));$('pSetB').addEventListener('click',()=>pauseSet($('pauseSet').hidden));
  // abandoning ends the run for good, so it takes a second tap within three seconds
  $('quitB').addEventListener('click',()=>{const b=$('quitB'),off=()=>{clearTimeout(b._t);delete b.dataset.sure;b.textContent='Abandon run';b.classList.remove('warn')};if(!b.dataset.sure){b.dataset.sure=1;b.textContent=sealed()?`Tap again: ${chestNow()} sealed gems are lost`:'Tap again to abandon';b.classList.add('warn');clearTimeout(b._t);b._t=setTimeout(off,3000);return}off();togglePause(false);runOver(false)});
  bindCouncil();
  $('exB').addEventListener('click',()=>{if(R.phase!=='plan')return;if(UI.expand){UI.expand=false;uiRefresh();return}if(R.gold<expandCost()){toast(`Raising land costs ${expandCost()} gold.`);return}
    UI.expand=true;uiInfo(null);$('traitP').hidden=true;sfx('click');toast(`Tap a glowing hex at the edge of the island to raise ${isO('crumble')?'four':'three'} hexes of land for ${expandCost()} gold. Land on a rift opens it.${isO('crumble')?'':' Land you raise also makes the next act\'s island bigger.'}`,1);uiRefresh()});
  $('pwB').addEventListener('click',()=>{const W=DY();if(!W)return;if(R.phase==='wave'&&R.b&&!R.b.pw)usePower();else toast(R.phase==='wave'?`${W.pw.n} is spent for this fight`:`${W.pw.n}, once per fight: ${W.pw.d}`)});
  $('copyB').addEventListener('click',()=>copyText(runText(META.hist[0])));
  $('againB').addEventListener('click',()=>startGame(R&&R.daily?{daily:dayKey()}:{asc:R?R.asc:0,ch:R?R.ch:null}));
  $('menuB').addEventListener('click',()=>{hideEnd();showStart()});$('endlessB').addEventListener('click',()=>{goEndless();MUSMODE='game'});
  document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b&&!b.disabled){ensureAudio();sfx('click',.3)}},true);
  window.addEventListener('resize',()=>{measure();resize();if(R&&!UI.menu)uiRefresh();fitTop(true);turned()});
  // text widths change once the game's own letters are in
  if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 16px Brico'),document.fonts.load('800 condensed 16px Brico')]).then(()=>{measure();resize();fitTop(true)}).catch(()=>{});
  {const hi=document.querySelector('#hpT .hi');if(hi)hi.innerHTML=icon('heart')}
  // the shop and top bar change height as cards and numbers fill in: lay the field out again when they do
  if(typeof ResizeObserver!=='undefined'){let last='';const ro=new ResizeObserver(()=>{if(!$('ovStart').hidden)return;const k=[$('shop'),$('top')].map(e=>Math.round(e.getBoundingClientRect().height)).join('|');if(k===last)return;last=k;measure();resize()});ro.observe($('shop'));ro.observe($('top'))}document.addEventListener('visibilitychange',()=>{if(document.hidden&&R&&R.phase==='wave')togglePause(true)})}
// how far the trait column reaches in from the left: a boss's name keeps clear of it (measured again when a boss arrives)
function traitEdge(){if(!DOM)return;const tr=$('traits');UI.trW=!ROT&&tr&&!tr.hidden&&tr.getBoundingClientRect?tr.getBoundingClientRect().right:0}
// what the page covers: the field is laid out in what is left (resize() in 00-core.js). Behind the menu nothing covers it
function measure(){if(!DOM)return;const st=document.documentElement.style,px=(k,v)=>st.setProperty(k,Math.round(v*10)/10+'px');if(!$('ovStart').hidden){UI.menu=1;UI.shopW=0;return}UI.menu=0;UI.st=Math.max(0,(parseFloat(getComputedStyle($('top')).paddingTop)||0)-6);const s=$('shop'),sd=document.body.classList.contains('side');
  if(s&&s.getBoundingClientRect){const b=s.getBoundingClientRect();UI.shopH=sd?0:b.height;UI.shopW=sd?b.width:0}px('--shopH',UI.shopH);px('--shopW',UI.shopW);
  // upright: the field starts under the top bar and the row of traits and tools
  const t=$('top');if(t&&t.getBoundingClientRect){const tb=t.getBoundingClientRect().bottom;px('--topB',tb);traitEdge();UI.topB=tb;UI.topH=ROT?tb+43:tb;px('--topH',UI.topH)}}
