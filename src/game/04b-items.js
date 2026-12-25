// ---------- items: components drop from elites and bosses; two on one hero combine into a finished item ----------
const NOIT={dmg:0,as:0,sp:0,mana:0,crit:0,hp:0,rng:0,regen:0};
// the Heart of the Mountain turns items off (they stay on the hero)
function itemStats(h){const it=h&&h.it;if(!it||!it.length||hasU('mountain'))return NOIT;const key=it.join();if(h._ik===key)return h._is;const o=Object.assign({},NOIT);for(const id of it){const st=ITEMS[id].st;for(const k in st)o[k]+=st[k]}h._ik=key;h._is=o;return o}
const hasIt=(h,id)=>!!(h&&h.it&&h.it.includes(id))&&!hasU('mountain');
const isComp=id=>!ITEMS[id].c;
const ITEM_MAX=10;const FLY=[];
function stashItem(id){if(R.items.length<ITEM_MAX){R.items.push(id);return true}R.gold+=2;toast(`No room for the ${ITEMS[id].n}: sold for 2 gold`);return false}
function dropItem(id,x,y){if(!stashItem(id))return;R.itemNew=1;const i=R.items.length-1;if(x!=null)floatText(x,y-T*.9,'+ '+ITEMS[id].n,ITEMS[id].col,1.05);
  if(DOM)FLY.push({id,i,x0:x!=null?scr(x,y)[0]:W/2,y0:x!=null?scr(x,y)[1]-ss(T*.5):H*.4,t:0});sfx('item',.45)}
// put an item on a hero; a component on a hero that holds a component makes a finished item
function giveItem(h,id){h.it=h.it||[];
  if(isComp(id)){const j=h.it.findIndex(isComp);if(j>=0){const fin=RECIPE[[h.it[j],id].sort().join('+')];h.it[j]=fin;if(DOM)toast(`${ITEMS[fin].n}: ${ITEMS[fin].d}`);fxItem(h);checkKit(h);return true}}
  if(h.it.length>=3){stashItem(id);return false}h.it.push(id);fxItem(h);checkKit(h);return true}
function canTake(h,id){h.it=h.it||[];return h.it.length<3||isComp(id)&&h.it.some(isComp)}
function equipFrom(i,h){const id=R.items[i];if(!id||!h)return false;if(!canTake(h,id)){toast('A hero can hold 3 items');return false}R.items.splice(i,1);giveItem(h,id);sfx('item',.5);if(h.hpMax)h.hpMax=heroMaxHp(h);R.itemNew=0;if((META.itemHint||0)<2){META.itemHint=2;saveMeta()}return true}
function checkKit(h){if(h.it.filter(x=>!isComp(x)).length>=3)award('items3')}
function fxItem(h){if(h.c>=0)fx({k:'star',x:hx(h.c,h.r),y:hy(h.r),dur:.5,col:'#ffd76a'})}
function randomFinished(){return rndS(FINISHED)}
// ---------- the bottom strip: ITEMS rack on the left, the hero bench in the middle, RUNES on the right ----------
// landscape: one strip under the field. Portrait: the bench across the full width, the ITEMS and RUNES racks under it.
// iy is the centre line of the racks.
function bottomLayout(){const n=R.bench.length,L=FB.l,Rr=FB.r;
  // upright the bench and the trays use the whole width of the screen, whatever the size of the island
  if(ROT){const L=12,Rr=W-12,s=clamp(bss(T*.57),16,(Rr-L)/12),w=Math.min(bss(T*1.42),(Rr-L)/n*.985),y=FB.b+w*.36,rackW=5*s*1.12,runeW=2*s*1.12;return{s,w,cx:W/2,y,iy:y+w*.42+s*1.32,L,Rr,rackW,runeW}}
  // sideways there is more room under the island than beside it: one row of larger places, clear of the shop and of the buttons below it
  if(UI.shopW){const Q=Math.min(W-UI.shopW-78,Rr-L+70),s=clamp(Q/(8.9+2.1*n),13,19.5),w=s*2.1,rackW=5*s*1.12,runeW=2*s*1.12,x0=Math.max(66,(L+Rr)/2-Q/2),x1=x0+Q,y=Math.min(H-66-s*1.2,FB.b+bss(T*.62)+s*1.2);return{s,w,cx:x0+rackW+(Q-rackW-runeW)/2,y:y+s*.18,iy:y,L:x0,Rr:x1,rackW,runeW}}
  const s=Math.max(14,bss(T*.44)),gap=s*.45,rackW=5*s*1.12,runeW=2*s*1.12,avail=Rr-L-rackW-runeW-gap*2,w=Math.min(bss(T*.9),avail/n),y=FB.b+bss(T*.3)+w*.42;
  return{s,w,cx:L+rackW+gap+avail/2,y,iy:y,L,Rr,rackW,runeW}}
function itemSlot(i){const B=bottomLayout(),col=i%5,row=(i/5)|0;return{x:B.L+B.s*.56+col*B.s*1.12,y:B.iy-B.s*.56+row*B.s*1.12,s:B.s}}
// an item is a hexagon in its own colour; a finished one is a brighter, larger-lit piece with both of its parts
function drawItemIcon(id,x,y,s,alpha){const I=ITEMS[id];if(!I)return;ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;const fin=!isComp(id),A=fin?ITEMS[I.c[0]]:I,B_=fin?ITEMS[I.c[1]]:I,r=s*.56,q=hsOf(A.col);
  if(fin&&!LQ()){const gl=glow(hexRGB(A.col));if(gl){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.75;ctx.drawImage(gl,x-s*.95,y-s*.95,s*1.9,s*1.9);ctx.restore()}}
  hexI(x,y,r+Math.max(1,s*.045));ctx.fillStyle='rgba(6,10,20,.8)';ctx.fill();const g=ctx.createLinearGradient(0,y-r,0,y+r);if(fin){g.addColorStop(0,'#fff');g.addColorStop(1,A.col)}else{g.addColorStop(0,`hsl(${q[0]},${Math.round(q[1]*62)}%,42%)`);g.addColorStop(1,`hsl(${q[0]},${Math.round(q[1]*62)}%,21%)`)}hexI(x,y,r);ctx.fillStyle=g;ctx.fill();
  if(fin){const d=`hsl(${q[0]},60%,17%)`;drawIcon(A.icn,x-s*.16,y-s*.12,s*.46,d);drawIcon(B_.icn,x+s*.16,y+s*.15,s*.46,d)}else drawIcon(I.icn,x,y,s*.62,mixHex('#ffffff',I.col,.35));ctx.restore()}
// a glass tray in the colour of the sky (the bench, the items, the runes); hot: something new lies in it
function tray(x,y,w,h,hot){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,hsg(24,.78));g.addColorStop(1,hsg(10,.86));ctx.fillStyle=g;rr(x,y,w,h,Math.min(15,h*.34));ctx.fill();ctx.lineWidth=hot?2:1;ctx.strokeStyle=hot?hsk(80,.55+.4*Math.sin(TIME*5)):hsk(88,.2);ctx.stroke()}
function drawItems(){const B=bottomLayout(),p0=itemSlot(0),s=B.s,x0=B.L-s*.06,y0=p0.y-s*.66,wd=B.rackW+s*.12,ht=s*2.44;ctx.save();tray(x0,y0,wd,ht,R.itemNew);
  // ten places, always in sight, so a player knows where items go
  for(let i=0;i<ITEM_MAX;i++){const p=itemSlot(i);hexI(p.x,p.y,s*.46);ctx.fillStyle=hsk(80,.09,50);ctx.fill()}if(!R.items.length)drawIcon('sword',itemSlot(2).x,(itemSlot(2).y+itemSlot(7).y)/2,s*.8,hsk(86,.3));ctx.restore();
  for(let i=0;i<R.items.length;i++){if(DRAG&&DRAG.item===i&&DRAG.moved)continue;if(FLY.some(f=>f.i===i))continue;const p=itemSlot(i);drawItemIcon(R.items[i],p.x,p.y,p.s*.94)}
  // items flying in from where they dropped
  for(let k=FLY.length-1;k>=0;k--){const f=FLY[k];f.t+=FRAME_DT;const p=itemSlot(f.i),e=Math.min(1,f.t/.75),q=e*e*(3-2*e),x=lerp(f.x0,p.x,q),y=lerp(f.y0,p.y,q)-Math.sin(q*Math.PI)*s*2.5;
    ctx.save();ctx.globalCompositeOperation='lighter';const gl=glow('255,230,150');if(gl)ctx.drawImage(gl,x-s,y-s,s*2,s*2);ctx.restore();drawItemIcon(f.id,x,y,s*(1.3-.3*q));if(e>=1||f.i>=R.items.length)FLY.splice(k,1)}
  // until the first items are equipped, point at the tray
  if(R.items.length&&(META.itemHint||0)<2&&R.phase!=='wave'||R.itemNew&&R.items.length&&(META.itemHint||0)<2){const px=Math.max(13,s*.5),bob=Math.sin(TIME*5)*s*.12;ink('Drag onto a hero',x0+4,(ROT?benchSlot(0).y-benchSlot(0).w*.5:y0)-px*.75+bob,px,'#fff',{al:'left'})}}
function drawHeroItems(h,x,y,size){if(!h.it||!h.it.length)return;const s=Math.max(11,size*.2);for(let i=0;i<h.it.length;i++)drawItemIcon(h.it[i],x+(i-(h.it.length-1)/2)*s*1.08,y,s)}
function itemAt(px,py){for(let i=0;i<R.items.length;i++){const p=itemSlot(i);if(Math.abs(px-p.x)<p.s*.55&&Math.abs(py-p.y)<p.s*.55)return i}return -1}
