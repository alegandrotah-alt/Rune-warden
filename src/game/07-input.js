// ---------- input: drag heroes between bench and field, drop on the shop to sell, tap for details ----------
let DRAG=null,SEL=null,VALID=null;
// heroes move between fights; while a recruit choice waits behind a full bench the player may tidy up too
const tidy=()=>R.phase==='plan'||R.phase==='reward';
const toWorld=(px,py)=>unscr(px,py);
const cellAt=(px,py)=>{const w=toWorld(px,py),cl=cellOf(w.x,w.y);return cl?{c:cl[0],r:cl[1]}:null};
function benchAt(px,py){for(let i=0;i<R.bench.length;i++){const b=benchSlot(i);if(Math.abs(px-b.x)<b.w*.5&&Math.abs(py-b.y-b.w*.05)<b.w*.45)return i}return -1}
// the hero under a tap: the frontmost standing sprite that covers the point (heads stick up over the hexes behind),
// otherwise whoever stands on the tapped hex
function heroUnder(px,py){let best=null,by=-1e9;for(const h of R.board){const [x,y]=scr(hx(h.c,h.r),hy(h.r)),sz=ss(T*1.62*(HEROES[h.k].sz||1)),top=y-ss(T*.17)-sz*.8;
    if(Math.abs(px-x)>Math.max(sz*.3,ss(T*.42))||py<top||py>y+ss(T*.3))continue;if(y>by){by=y;best=h}}
  if(best)return best;const c=cellAt(px,py);return c?heroAt(c.c,c.r)||null:null}
function overShop(px,py){const el=$('shop');if(!el||!el.getBoundingClientRect)return false;const r=el.getBoundingClientRect();return py>=r.top-6&&px>=r.left&&px<=r.right}
function pdown(e){if(!R||R.phase==='over'||R.phase==='pick')return;ensureAudio();const px=e.clientX,py=e.clientY;
  if(UI.expand){const cl=cellAt(px,py);if(cl&&isleEdge(cl.c,cl.r)){
      // opening a rift lasts the whole act, so the first tap on one explains it and a second tap opens it
      const rf=skyAt(cl.c,cl.r),key=cl.c+','+cl.r;if(rf&&UI.riftOk!==key){UI.riftOk=key;toast(riftText(rf)+' Tap it again to open it.');sfx('click',.4);return}UI.riftOk=null;
      if(expandAt(cl.c,cl.r)){if(R.gold<expandCost())UI.expand=false;uiRefresh();saveRun()}}else{UI.expand=false;UI.riftOk=null;uiRefresh()}return}
  const ii=itemAt(px,py);if(ii>=0){DRAG={item:ii,x:px,y:py,sx:px,sy:py};return}
  for(let i=0;i<R.stones.length;i++){const p=stoneSlot(i);if(Math.hypot(px-p.x,py-p.y)<p.s*.8){DRAG={stone:i,x:px,y:py,sx:px,sy:py};const k=stK(R.stones[i]);if(k)toast(`${RKIND[k].n}: ${RKIND[k].d}`);return}}
  const bi=benchAt(px,py);if(bi>=0&&R.bench[bi]){DRAG={h:R.bench[bi],from:'bench',bi,x:px,y:py,sx:px,sy:py};startValid();return}
  const h=heroUnder(px,py);if(h){DRAG={h,from:'board',x:px,y:py,sx:px,sy:py,locked:!tidy()};startValid();return}
  {const K=keepPos(),[KX,KY]=scr(K.x,K.y);if(Math.abs(px-KX)<ss(T*.9)&&py<KY+ss(T*.6)&&py>KY-ss(T*2.4)){SEL=null;uiKeep();return}}
  if(R.b){const w=toWorld(px,py+ss(T*.3));let best=null,bd=T*.7;for(const m of R.b.mons){if(m.hp<=0)continue;const d=Math.hypot(m.x-w.x,(m.y-w.y))-(m.boss?T*.4:0);if(d<bd){bd=d;best=m}}if(best){SEL=null;uiMon(best);return}}
  {const cl=cellAt(px,py),sf=cl&&skyAt(cl.c,cl.r);if(sf){toast(riftText(sf));return}if(cl&&isLey(cl.c,cl.r)&&!heroAt(cl.c,cl.r))toast('Ley hex: the hero standing here deals 40% more damage and its spells hit 25% harder.');if(cl){const t=terAt(cl.c,cl.r),g=(R.field.gates||[]).find(q=>q.k!=='west'&&q.c===cl.c&&q.r===cl.r);
    const ru=runeAt(cl.c,cl.r);if(ru&&!g)toast(ru.k?`${RKIND[ru.k].n} ×${runeMul(ru)}: ${RKIND[ru.k].d}`:`Rune ×${runeMul(ru)}: anything fired through it is multiplied.`);
    else if(g)toast(g.k==='rift'?`${RIFTK[g.kind].n} (tier ${ROMAN[g.tier]}), open: it sends its own pack every fight until the act ends. Every fight won without a leak gives ${g.tier} rift shard${g.tier>1?'s':''} and ${RIFTK[g.kind].d(g.tier)}.`:(g.k==='breach'?'A breach in the field':'The '+g.k+' gate')+': monsters come through here when it glows. It always keeps a road to the keep.');
    else if(t)toast(TERN[t]+': '+['','shooters here get +1 range, melee heroes +20% damage.','monsters here are 35% slower.','monsters here bleed 1.4% of their health a second.','nothing can stand or walk here; shots fly over it.'][t])}}
  SEL=null;uiInfo(null);const now=performance.now();if(now-(pdown.lastTap||0)<320){if(ZM.z>1){ZM.z=1}else{const p=[px,py];zoomAt(p[0],p[1],Math.max(1.3,(ROT?SET.zoom:SET.zoomL)||1.3))}keepZoom();applyZoom();uiZoom()}pdown.lastTap=now;if(ZM.z>1)PAN={x:px,y:py}}
function startValid(){VALID=null;if(!tidy())return;VALID=new Uint8Array(COLS*ROWS);const was=DRAG.from==='board'?DRAG.h:null;if(was){R.board.splice(R.board.indexOf(was),1);rebuildBlk()}
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)VALID[r*COLS+c]=canPlace(c,r)?1:0;if(was){R.board.push(was);rebuildBlk()}}
function pmove(e){if(!DRAG)return;DRAG.x=e.clientX;DRAG.y=e.clientY;DRAG.moved=DRAG.moved||Math.hypot(DRAG.x-DRAG.sx,DRAG.y-DRAG.sy)>8;DRAG.over=cellAt(DRAG.x,DRAG.y+ss(T*.2));DRAG.overBench=benchAt(DRAG.x,DRAG.y);DRAG.sell=!!DRAG.h&&overShop(DRAG.x,DRAG.y);if(DRAG.item!=null)DRAG.tgt=itemTarget(DRAG.x,DRAG.y);uiSellHint(DRAG.sell&&DRAG.h?sellValue(DRAG.h):0)}
function pup(e){if(!DRAG)return;const d=DRAG;DRAG=null;uiSellHint(0);pmove({clientX:d.x,clientY:d.y});
  if(d.item!=null){if(!d.moved){uiItem(R.items[d.item]);return}const h=itemTarget(d.x,d.y);if(h){if(equipFrom(d.item,h)){calcTraits();if(SEL===h)uiInfo(h)}}else toast('Drop items on a hero');uiRefresh();if(R.phase==='plan')saveRun();return}
  if(!d.moved){if(d.h){SEL=d.h;uiInfo(d.h)}VALID=null;return}
  if(d.stone!=null){const c=cellAt(d.x,d.y+ss(T*.2));if(!c||!placeStone(d.stone,c.c,c.r))toast('Drop rune stones on an empty tile');VALID=null;uiRefresh();return}
  const h=d.h,over=cellAt(d.x,d.y+ss(T*.2)),bi=benchAt(d.x,d.y);
  if(overShop(d.x,d.y)){sellHero(h);if(SEL===h){SEL=null;uiInfo(null)}}
  else if(bi>=0){const other=R.bench[bi];if(d.from==='bench'){R.bench[d.bi]=other;R.bench[bi]=h}else if(!other){const i=R.board.indexOf(h);if(d.locked){toast('Heroes can only move between waves')}else{R.board.splice(i,1);h.c=h.r=-1;R.bench[bi]=h;rebuildBlk()}}
    else if(!d.locked){const c=h.c,r=h.r;R.board.splice(R.board.indexOf(h),1);h.c=h.r=-1;R.bench[bi]=h;other.c=c;other.r=r;R.board.push(other);rebuildBlk()}}
  else if(over){if(!tidy())toast('Place heroes between waves');
    else{const x=heroAt(over.c,over.r);
      if(x&&x!==h){if(d.from==='board'){const c=h.c,r=h.r;h.c=x.c;h.r=x.r;x.c=c;x.r=r;rebuildBlk()}else{R.bench[d.bi]=x;R.board.splice(R.board.indexOf(x),1);x.c=x.r=-1;h.c=over.c;h.r=over.r;R.board.push(h);rebuildBlk()}}
      else if(!x){if(d.from==='bench'&&h.ed!=='hollow'&&fieldN()>=boardMax())toast(`Your field holds ${boardMax()} heroes. Level up for more`);else if(!placeHero(h,over.c,over.r))toast(R.field.blk[over.r*COLS+over.c]===2||runeAt(over.c,over.r)||portalAt(over.c,over.r)?'That tile is taken':'That would block the road completely')}}}
  VALID=null;calcTraits();uiRefresh();if(tidy())saveRun()}
function drawPlacement(){
  if(DRAG&&VALID&&DRAG.h&&DRAG.moved){for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(heroAt(c,r)||!isLand(c,r))continue;hexPath(ctx,c,r,.9);ctx.fillStyle=VALID[r*COLS+c]?'rgba(140,255,140,.13)':'rgba(255,60,60,.12)';ctx.fill()}
    // hexes that would join this hero to a bonded partner glow in the bond's colour
    for(const b of BONDH[DRAG.h.k]||[])for(const o of R.board)if(o!==DRAG.h&&o.k===bondMate(b,DRAG.h.k))for(const [c,r] of nbrs(o.c,o.r))if(VALID[r*COLS+c]&&!heroAt(c,r)){ctx.globalAlpha=.6+.3*Math.sin(TIME*5);hexPath(ctx,c,r,.84);ctx.strokeStyle=b.col;ctx.lineWidth=Math.max(2,ss(4));ctx.stroke();ctx.globalAlpha=1}
    if(DRAG.over){const o=DRAG.over,ok=VALID[o.r*COLS+o.c]||heroAt(o.c,o.r);drawRange(DRAG.h,o.c,o.r);ctx.strokeStyle=ok?'#9dff8a':'#ff5a5a';ctx.lineWidth=2.5;hexPath(ctx,o.c,o.r,.92);ctx.stroke()}}
  if(DRAG&&DRAG.stone!=null&&DRAG.moved){const o=cellAt(DRAG.x,DRAG.y+ss(T*.2));if(o){ctx.strokeStyle='#9cc4ff';ctx.lineWidth=2.5;hexPath(ctx,o.c,o.r,.92);ctx.stroke()}}
  if(SEL&&R.board.includes(SEL)&&!DRAG)drawRange(SEL,SEL.c,SEL.r);
  if(R.phase==='plan'&&!DRAG)drawAuras()}
// the hexes a hero reaches from (c,r): orange for frontline heroes, blue for backline; road hexes in reach glow brighter
function drawRange(h,c,r){const s=heroStats(h),front=isFront(h.k),x0=hx(c,r),y0=hy(r),rt=R.field.route||[],onRoad=new Set(rt.map(([a,b])=>a+','+b));let cov=0;ctx.save();
  for(let rr=0;rr<ROWS;rr++)for(let cc=0;cc<COLS;cc++){const d=Math.hypot(hx(cc,rr)-x0,hy(rr)-y0);if(d>s.rng*T+T*.3||cc===c&&rr===r)continue;const road=onRoad.has(cc+','+rr);if(road)cov++;
    hexPath(ctx,cc,rr,.88);ctx.fillStyle=front?(road?'rgba(255,150,60,.34)':'rgba(255,150,60,.13)'):(road?'rgba(90,170,255,.34)':'rgba(90,170,255,.12)');ctx.fill()}
  const F=HEROES[h.k].fl;if(F&&['rally','howl','warcry','ward','tend','bulwark'].includes(F.k))for(const [cc,rr] of nbrs(c,r)){hexPath(ctx,cc,rr,.8);ctx.strokeStyle='rgba(255,215,106,.85)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([])}
  if(F&&['dread','thirst','taunt'].includes(F.k)||h.k==='templar'){const rad=h.k==='templar'?2.1:1.5;ctx.strokeStyle=h.k==='templar'?'rgba(255,230,140,.8)':'rgba(255,110,90,.8)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(sx(x0),sy(y0),ss(rad*T),ss(rad*T)*VY,0,0,6.283);ctx.stroke();ctx.setLineDash([])}
  const lab=`${front?'Frontline':'Backline'} · reaches ${cov} road hex${cov===1?'':'es'}`+(F?` · ${F.n}`:'');upr();const [tx,ty0]=scr(x0,y0),ty=ty0-ss(T*1.45);
  ctx.font=`800 ${Math.max(11,ss(13))}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(lab,tx,ty);ctx.fillStyle=front?'#ffc08a':'#a8d4ff';ctx.fillText(lab,tx,ty);ctx.restore();gnd()}
// between waves, thin gold links show which heroes are buffed by a frontline aura, and the Templar's holy ground glows
function drawAuras(){ctx.save();for(const h of R.board){const F=HEROES[h.k].fl;if(h.k==='templar'){for(let rr=0;rr<ROWS;rr++)for(let cc=0;cc<COLS;cc++){if(Math.hypot(hx(cc,rr)-hx(h.c,h.r),hy(rr)-hy(h.r))<T*2.1){hexPath(ctx,cc,rr,.9);ctx.fillStyle='rgba(255,230,140,.08)';ctx.fill()}}}
    if(!F||!['rally','howl','warcry','ward','tend','bulwark'].includes(F.k))continue;for(const [c,r] of nbrs(h.c,h.r)){if(!heroAt(c,r))continue;ctx.strokeStyle='rgba(255,215,106,.55)';ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(sx(hx(h.c,h.r)),sy(hy(h.r)));ctx.lineTo(sx(hx(c,r)),sy(hy(r)));ctx.stroke();ctx.setLineDash([])}}ctx.restore()}
function itemTarget(px,py){const h=heroUnder(px,py+ss(T*.2))||heroUnder(px,py);if(h)return h;const bi=benchAt(px,py);return bi>=0?R.bench[bi]:null}
function drawDrag(){if(!DRAG||!DRAG.moved)return;if(DRAG.item!=null){const s=Math.max(22,ss(T*.5)),t=DRAG.tgt;if(t){let x,y;if(t.c>=0){[x,y]=scr(hx(t.c,t.r),hy(t.r));y-=ss(T*.17)}else{const b=benchSlot(R.bench.indexOf(t));x=b.x;y=b.y}ctx.strokeStyle=canTake(t,R.items[DRAG.item])?'#ffd76a':'#ff5a5a';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,y,ss(T*.45),ss(T*.45)*VY,0,0,6.283);ctx.stroke()}drawItemIcon(R.items[DRAG.item],DRAG.x,DRAG.y-s*.4,s);return}if(DRAG.h)drawHeroAt(DRAG.h,DRAG.x,DRAG.y+ss(T*.4),ss(T*1.5),1);else if(DRAG.stone!=null){const st=R.stones[DRAG.stone],v=stV(st),K=RKIND[stK(st)],s=Math.max(16,ss(T*.38));ctx.fillStyle=K?shade(K.col,-.6):'#2a3a6a';ctx.strokeStyle=K?K.col:'#9cc4ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(DRAG.x,DRAG.y,s*.6,0,6.283);ctx.fill();ctx.stroke();ctx.font=`900 ${s*.6}px Cinzel,serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText('×'+v,DRAG.x,DRAG.y)}}
// two fingers pinch to zoom and pan; one finger pans an empty spot while zoomed; the mouse wheel zooms
let PAN=null,PINCH=null;const PTR=new Map();
const mid=()=>{const v=[...PTR.values()];return{x:(v[0].x+v[1].x)/2,y:(v[0].y+v[1].y)/2,d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)||1}};
function uiZoom(){const o=$('zoomOB'),i=$('zoomIB');if(o)o.disabled=ZM.z<=1.001;if(i)i.disabled=ZM.z>=ZMAX-.01}
// zoom buttons step around the middle of the field on screen and remember the choice
function zoomStep(k){const F=fieldBox(),cx=clamp(W/2,F.l,F.r),cy=clamp((F.t+F.b)/2,0,H);zoomAt(cx,cy,ZM.z*k);keepZoom();uiZoom()}
if(cv&&cv.addEventListener){
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(PTR.size===2){DRAG=null;VALID=null;PAN=null;uiSellHint(0);const m=mid();PINCH={d0:m.d,z0:ZM.z,x:m.x,y:m.y};return}if(PTR.size>2)return;pdown(e)});
  cv.addEventListener('pointermove',e=>{if(PTR.has(e.pointerId))PTR.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(PINCH&&PTR.size===2){const m=mid();zoomAt(m.x,m.y,PINCH.z0*m.d/PINCH.d0);panBy(m.x-PINCH.x,m.y-PINCH.y);PINCH.x=m.x;PINCH.y=m.y;uiZoom();return}
    if(PAN){panBy(e.clientX-PAN.x,e.clientY-PAN.y);PAN.x=e.clientX;PAN.y=e.clientY;return}pmove(e)});
  const up=e=>{PTR.delete(e.pointerId);if(PINCH){if(PTR.size<2){PINCH=null;keepZoom()}return}if(PAN){PAN=null;return}if(e.type==='pointercancel'){DRAG=null;VALID=null;return}pup(e)};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,ZM.z*(e.deltaY<0?1.12:1/1.12));keepZoom();uiZoom()},{passive:false})}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(!R||document.activeElement&&document.activeElement.tagName==='INPUT')return;
  if(e.key===' '){e.preventDefault();if(R.phase==='plan')fight();else if(R.phase==='wave')cycleSpeed()}else if(e.key==='d'||e.key==='D'){reroll();uiRefresh()}else if(e.key==='f'||e.key==='F'){buyXP();uiRefresh()}else if(e.key==='q'||e.key==='Q'){if(R.phase==='wave')usePower()}else if(e.key==='Escape'||e.key==='p')togglePause()});
