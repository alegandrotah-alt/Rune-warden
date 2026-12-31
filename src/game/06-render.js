// ---------- rendering ----------
let bgDirty=1,SHK=0,TIME=0;const TXT=[],FXL=[];let BANNER=null;
function fx(o){if(FXL.length>(LQ()?60:160))return;o.t=0;FXL.push(o)}
function floatText(x,y,t,col,s){if(TXT.length>40)TXT.shift();TXT.push({x,y,t,col,s:s||1,life:1.1})}
function banner(t,col){BANNER={t,col,life:2.4}}
function shake(v){SHK=Math.max(SHK,v*(SET.shake??1))}
// hit-stop: the fight freezes for a blink on a big blow; flash: a white wash over the field (both skipped by the headless sim)
let HSTOP=0,FLASH=0;function hitStop(t){if(DOM&&(SET.shake??1)>0)HSTOP=Math.max(HSTOP,t)}function flash(v){if(DOM&&(SET.shake??1)>0)FLASH=Math.max(FLASH,v)}
// monster sheets: the walk cycle, then (on newer sheets) attack and death frames in the last two quarters, framed wider
function monCells(k){const n=cells('m_'+k)||6;return n>=20?[n>>1,n>>2,n>>2]:[n,0,0]}
const MAF=1.3,MDF=1.7;
// a merge: three orbs fly from the copies into the hero that stays, then a ring of light and its new stars pop
// over it (drawn icons, never a text glyph). Works on the field and on the bench; drawn in screen space by drawMerge
const MFX=[];
function heroScr(h){if(!h)return null;if(h.c>=0&&R.board.includes(h)){const p=scr(hx(h.c,h.r),hy(h.r));return{x:p[0],y:p[1]-ss(T)*.45}}const i=R.bench.indexOf(h);if(i>=0){const s=benchSlot(i);return{x:s.x,y:s.y-s.w*.3}}return null}
function fxStar(h,src){if(DOM){if(MFX.length>8)MFX.shift();MFX.push({h,src:(src||[]).filter(Boolean),t:0,star:h.star})}sfx('level',.7)}
const STARCOL=['','#e8eef5','#e8eef5','#ffd76a','#ff9ad8'];
function drawMerge(dt){if(!MFX.length)return;const k=ss(T),gl=glow('255,215,110');ctx.save();
  for(let i=MFX.length-1;i>=0;i--){const m=MFX[i];m.t+=dt;if(m.t>1.35){MFX.splice(i,1);continue}const tg=heroScr(m.h)||m.last;if(!tg)continue;m.last=tg;const col=STARCOL[m.star]||'#ffd76a';
    // the copies fly in on a little arc, trailing light
    if(m.t<.42)for(const s of m.src){for(let j=0;j<4;j++){const u0=Math.max(0,m.t/.42-j*.06),u=u0*u0*(3-2*u0),x=s.x+(tg.x-s.x)*u,y=s.y+(tg.y-s.y)*u-Math.sin(u*Math.PI)*k*.7,r=k*(.16-j*.03);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9-j*.2;if(gl)ctx.drawImage(gl,x-r*3,y-r*3,r*6,r*6);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-j*.25;ctx.fillStyle='#fff7da';ctx.beginPath();ctx.arc(x,y,r*.45,0,7);ctx.fill()}}
    if(m.t<.34)continue;const v=Math.min(1,(m.t-.34)/1);
    // the flash, the ring and its rays
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-v)*.85;if(gl)ctx.drawImage(gl,tg.x-k*1.3,tg.y-k*1.3,k*2.6,k*2.6);ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=(1-v)*.9;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,k*.08*(1-v));ctx.beginPath();ctx.arc(tg.x,tg.y,k*(.25+v*1.05),0,7);ctx.stroke();
    ctx.lineWidth=Math.max(1,k*.05*(1-v));for(let a=0;a<8;a++){const an=a/8*6.283+.2,r0=k*(.3+v*.9),r1=r0+k*.25*(1-v);ctx.beginPath();ctx.moveTo(tg.x+Math.cos(an)*r0,tg.y+Math.sin(an)*r0);ctx.lineTo(tg.x+Math.cos(an)*r1,tg.y+Math.sin(an)*r1);ctx.stroke()}
    // the new stars pop up in a row and rise
    const pop=v<.14?v/.14*1.3:v<.26?1.3-(v-.14)/.12*.3:1,sz=k*.42*pop,n=m.star,y=tg.y-k*.55-v*k*.45;ctx.globalAlpha=v>.72?(1-v)/.28:1;
    for(let j=0;j<n;j++){const x=tg.x+(j-(n-1)/2)*sz*.95;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(x,y+sz*.04,sz*.52,0,7);ctx.fill();drawIcon('star',x,y,sz,col)}}
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
const TIERCOL=['','#b8c2cc','#5fd17a','#4aa8ff','#c77dff','#ffcf2e'];
function benchSlot(i){const B=bottomLayout(),n=R.bench.length;return{x:B.cx+(i-(n-1)/2)*B.w,y:B.y,w:B.w}}
let BGN=0;
// ---- floating island helpers ----
// the keep's own rock, past the last column. Sideways its court is wider: the guards stand in front of it and beside it
const VLANDS=[[[16,3],[16,4],[16,5],[16,6],[17,4],[17,5]],[[16,3],[16,4],[16,5],[16,6],[17,3],[17,4],[17,5],[17,6]]],vland=()=>VLANDS[ROT?0:1];
function landish(c,r){if(r<0||r>=ROWS||c<0)return false;if(c>=COLS)return vland().some(p=>p[0]===c&&p[1]===r);if(!R||!R.field)return true;const F=R.field;if(F.rise&&F.rise.some(q=>q.c===c&&q.r===r))return false;return isLand(c,r)}
function landCells(){const o=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(landish(c,r))o.push([c,r]);return o.concat(vland())}
// the hex across edge i (between corners i and i+1)
function edgeNb(c,r,i){const a=(-60+60*i)*Math.PI/180,x=hx(c,r)+Math.cos(a)*T,y=hy(r)+Math.sin(a)*T,rr_=Math.round((y-T/2)/RS);return[Math.round(x/T-.5-(rr_&1)*.5),rr_]}
const mixHex=(a,b,t)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=(s)=>Math.round(((p>>s)&255)*(1-t)+((q>>s)&255)*t);return'#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)};
const hexRGB=h=>{const n=parseInt(h.slice(1),16);return`${n>>16},${n>>8&255},${n&255}`};
// darken or lighten a #rrggbb colour
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k<0?v*(1+k):v+(255-v)*k,0,255));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
// what the light behind an act is like (motes, haze and the omens' skies go by it)
const BACKS=[{k:'peaks',a:'#141a26',b:'#232c3c',glow:'150,170,220'},{k:'trees',a:'#16281c',b:'#24402a',glow:'220,240,170'},{k:'peaks',a:'#260e0a',b:'#4a1c12',glow:'255,140,60'},
  {k:'trees',a:'#0e1c18',b:'#1c3228',glow:'150,220,190'},{k:'peaks',a:'#3a4a66',b:'#5a6c8a',glow:'230,240,255'},{k:'dunes',a:'#7a4e26',b:'#a06a36',glow:'255,220,150'}];
// vignette and a little colour grading on top of everything, cached per screen size and act
let VIG=null;const GRADE=['rgba(80,110,170,.06)','rgba(120,170,60,.05)','rgba(255,110,40,.07)','rgba(60,140,110,.07)','rgba(150,190,255,.07)','rgba(255,180,90,.07)'];
function drawVignette(dst){if(!VIG){VIG=mk(Math.max(1,Math.round(W/2)),Math.max(1,Math.round(H/2)));const g=VIG&&VIG.getContext('2d');if(!g||!g.createRadialGradient)return;const w=VIG.width,h=VIG.height;
    const bk=R?(actD(R.act).obs??R.act):0;g.fillStyle=GRADE[bk]||GRADE[0];g.fillRect(0,0,w,h);const v=g.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.45,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=v;g.fillRect(0,0,w,h)}
  if(VIG)(dst||ctx).drawImage(VIG,0,0,W,H)}
// drifting ambient particles: motes, fireflies, snow, embers, dust, spores
const AMB=[];const AMBK=[{c:'200,215,255',n:22,vy:-6,vx:3,r:1.6,tw:1},{c:'230,255,140',n:26,vy:-4,vx:6,r:1.8,tw:1,glow:1},{c:'255,140,50',n:34,vy:-22,vx:6,r:1.8,glow:1},{c:'170,255,200',n:24,vy:-5,vx:5,r:1.8,tw:1,glow:1},{c:'255,255,255',n:46,vy:22,vx:-9,r:2,tw:0},{c:'240,210,160',n:30,vy:-2,vx:24,r:1.4}];
function drawAmbient(dt){if(!R)return;const om=OM(),bk=om?R.omen:actD(R.act).obs??R.act,K=om?om.wx:AMBK[bk]||AMBK[0],n=LQ()?Math.round(K.n*.35):K.n;
  // particles live in screen space over the field, so snow falls down and embers rise in either layout
  if(AMB.k!==bk){AMB.length=0;AMB.k=bk}while(AMB.length<n)AMB.push({u:Math.random(),v:Math.random()*1.2-.1,z:.5+Math.random(),ph:Math.random()*6});
  const F=fieldBox(T*.6),bw=F.r-F.l,bh=F.b-F.t,k=ss(1);ctx.save();if(K.glow)ctx.globalCompositeOperation='lighter';
  // two batched paths (dim and bright) instead of one draw per particle
  const r0=Math.max(.8,ss(K.r));ctx.fillStyle=`rgb(${K.c})`;const P=[new Path2D(),new Path2D()];
  for(let i=0;i<AMB.length;i++){const p=AMB[i];p.u+=(K.vx+Math.sin(TIME*.7+p.ph)*4)*p.z*dt*k/bw;p.v+=K.vy*p.z*dt*VY*k/bh;p.ph+=dt;if(p.v<-.15)p.v=1.08;if(p.v>1.12)p.v=-.12;if(p.u<-.05)p.u=1.04;if(p.u>1.05)p.u=-.04;
    const x=F.l+p.u*bw,y=F.t+p.v*bh,r=r0*p.z,b=K.tw?(Math.sin(p.ph*2)>0?1:0):1;P[b].moveTo(x+r,y);P[b].arc(x,y,r,0,6.283);
    if(K.glow&&!LQ()&&i%4===0){const gl=glow(K.c);if(gl){ctx.globalAlpha=.5;ctx.drawImage(gl,x-r*4,y-r*4,r*8,r*8)}}}
  ctx.globalAlpha=.3;ctx.fill(P[0]);ctx.globalAlpha=.7;ctx.fill(P[1]);
  ctx.restore()}
// a hash so decorations stay put for a run and act
const hh=(a,b,c)=>((a*73856093)^(b*19349663)^(c*83492791))>>>0;
function activeGates(){const q=R.b?R.b.gs:R.nextQ;const set=new Set();if(q)for(const e of q)set.add(e.g||0);if(!set.size)set.add(0);return set}
function gateCount(id){const q=R.b?R.b.q:R.nextQ;let n=0;if(q)for(const e of q)if((e.g||0)===id)n++;return n}
const GCOL=['255,240,200','215,160,255','160,220,255','255,170,140','190,255,170'];
// ---- the sky, live ----
// cloud banks drifting slowly through the sea of cloud under the island
// raised land climbs up out of the sky before it joins the island
function drawRise(){const F=R.field;if(!F.rise||!F.rise.length)return;const A=actD(R.act),S=ss(T);let done=true;
  for(const q of F.rise.slice().sort((a,b)=>ROT?a.c-b.c:a.r-b.r)){const e=Math.max(0,Math.min(1,(TIME-q.t0)/.8));if(e<1)done=false;const k=1-Math.pow(1-e,3),lift=-(1-k)*S*1.6;ctx.save();ctx.globalAlpha=Math.min(1,.35+e*3);
    if(loneTile(q.c,q.r,(1-k)*T*1.6)){ctx.restore();if(e>=1&&!q.dust){q.dust=1;fx({k:'ring',x:hx(q.c,q.r),y:hy(q.r),r:T*.8,col:'#e8d6a8',dur:.45})}continue}
    const pts=[];for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,p=scr(hx(q.c,q.r)+Math.cos(a)*HR,hy(q.r)+Math.sin(a)*HR);pts.push([p[0],p[1]-lift])}
    const xs=pts.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),yb=Math.max(...pts.map(p=>p[1])),cx=(x0+x1)/2;
    ctx.fillStyle=mixHex('#3a3029',A.edge,.25);ctx.beginPath();ctx.moveTo(x0,yb-S*.2);ctx.lineTo(x1,yb-S*.2);ctx.lineTo(cx+S*.1,yb+S*1.2);ctx.closePath();ctx.fill();
    ctx.fillStyle=mixHex('#7a6c5c',A.edge,.3);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]+S*.5):ctx.moveTo(p[0],p[1]+S*.5));ctx.closePath();ctx.fill();
    ctx.fillStyle=A.ground[0];ctx.strokeStyle=shade(A.edge,-.1);ctx.lineWidth=Math.max(1,S*.035);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    if(e>=1&&!q.dust){q.dust=1;fx({k:'ring',x:hx(q.c,q.r),y:hy(q.r),r:T*.8,col:'#e8d6a8',dur:.45})}}
  if(done){F.rise=null;bgDirty=1}}
// a ley hex glows and pulses under the hero on it
function drawLey(){const L=R.field.ley;if(!L||!L.length)return;ctx.save();const p=.5+.5*Math.sin(TIME*2.4);
  for(const q of L){hexPath(ctx,q.c,q.r,1.0);ctx.strokeStyle=`rgba(160,255,240,${.5+.4*p})`;ctx.lineWidth=Math.max(2,ss(4.5));ctx.stroke();hexPath(ctx,q.c,q.r,.88);ctx.fillStyle=`rgba(127,240,224,${.14+.12*p})`;ctx.fill();ctx.strokeStyle=`rgba(160,255,240,${.55+.35*p})`;ctx.lineWidth=Math.max(1.5,ss(3));ctx.stroke();hexPath(ctx,q.c,q.r,.62+.06*p);ctx.strokeStyle='rgba(200,255,250,.35)';ctx.lineWidth=Math.max(1,ss(1.5));ctx.stroke()}ctx.restore()}
// unclaimed finds hang in the sky on little rocks, bobbing, each with its icon in a glowing medallion
function drawSky(){const S=ss(T);if(R.field.ley&&!LQ())for(const q of R.field.ley){const [X,Y]=scr(hx(q.c,q.r),hy(q.r));ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const t=(TIME*.45+i/6)%1,a=i*1.7+TIME*.6,x=X+Math.cos(a)*S*.32,y=Y-t*S*1.3;ctx.fillStyle=`rgba(150,255,235,${(1-t)*.7})`;ctx.beginPath();ctx.arc(x,y,Math.max(1.2,S*.035*(1-t*.5)),0,6.283);ctx.fill()}ctx.restore()}
  const L=R.field.sky;if(!L||!L.length)return;const A=actD(R.act);
  // unopened rifts: a torn swirl over a little rock, with the reward's medallion and its tier (I to III) underneath
  for(const s of L){if(s.got||!RIFTK[s.kind])continue;const K=RIFTK[s.kind],h=hh(s.c,s.r,5),bob=Math.sin(TIME*1.5+h%7)*S*.06,[X,Y0]=scr(hx(s.c,s.r),hy(s.r)),Y=Y0+bob,w=S*.42;ctx.save();
    if(!(LANDF.isles&&putP('isles',ISLL(landOf(R.act))+h%3,X,Y,.74))){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(X,Y0+S*.75,w*.8,w*.2,0,0,6.283);ctx.fill();
    const ug=ctx.createLinearGradient(0,Y,0,Y+w*1.7);ug.addColorStop(0,mixHex('#5c4c6c',A.edge,.3));ug.addColorStop(1,'rgba(30,24,40,0)');ctx.fillStyle=ug;ctx.beginPath();ctx.moveTo(X-w,Y);ctx.lineTo(X+w,Y);ctx.lineTo(X+w*.35,Y+w*.9);ctx.lineTo(X,Y+w*1.7);ctx.lineTo(X-w*.4,Y+w*.85);ctx.closePath();ctx.fill();
    ctx.fillStyle=shade(A.ground[0],-.18);ctx.beginPath();ctx.ellipse(X,Y,w,w*.36,0,0,6.283);ctx.fill()}
    {const gv=glow('150,80,255');if(gv){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;ctx.drawImage(gv,X-w*1.1,Y-w*.62,w*2.2,w*1.2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}}
    const my=Y-S*.42,mr=S*.22,sp=TIME*(1.4+.4*s.tier);
    // the swirl: violet arcs, more and faster for higher tiers, around a glow in the reward's colour
    const gl=glow(hexRGB(K.col));if(gl){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45+.2*Math.sin(TIME*3+h);ctx.drawImage(gl,X-mr*2.6,my-mr*2.6,mr*5.2,mr*5.2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
    ctx.lineWidth=Math.max(1.5,S*.045);for(let k=0;k<2+s.tier;k++){const a0=sp*(k%2?-1:1)+k*2.1,rr=mr*(1.25+.18*k);ctx.strokeStyle=k%2?K.col:'#c890ff';ctx.globalAlpha=.85-.12*k;ctx.beginPath();ctx.arc(X,my,rr,a0,a0+1.2+.2*s.tier);ctx.stroke()}ctx.globalAlpha=1;
    hexI(X,my,mr*1.12);ctx.fillStyle=K.col;ctx.fill();drawIcon(K.icn,X,my,mr*1.3,hsg(10));
    // tier: one to three pips, and the numeral so it does not rely on colour
    const ty=my+mr*1.75;ink(ROMAN[s.tier],X,ty,Math.max(10,S*.2),'#f0e0ff',{nar:1,thin:1});
    for(let k=0;k<s.tier;k++){const px=X+(k-(s.tier-1)/2)*S*.12,py=ty+S*.16;ctx.fillStyle='#c890ff';ctx.beginPath();ctx.moveTo(px,py-S*.04);ctx.lineTo(px+S*.035,py);ctx.lineTo(px,py+S*.04);ctx.lineTo(px-S*.035,py);ctx.closePath();ctx.fill()}
    ctx.restore()}}
// while choosing where to raise land: the sky hexes next to the island glow, with a + in each
function drawExpand(){if(!UI.expand||R.phase!=='plan'||!R.field.land)return;ctx.save();const p=.5+.5*Math.sin(TIME*4);
  // a rift at the edge glows violet instead (its medallion is drawn on top): raising land there opens it
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(!isleEdge(c,r))continue;const rf=skyAt(c,r),sel=rf&&UI.riftOk===c+','+r;hexPath(ctx,c,r,.9);ctx.fillStyle=rf?`rgba(200,140,255,${(sel?.28:.12)+.1*p})`:`rgba(255,215,120,${.12+.1*p})`;ctx.fill();ctx.setLineDash([ss(6),ss(5)]);ctx.strokeStyle=rf?'rgba(210,160,255,.95)':'rgba(255,225,150,.85)';ctx.lineWidth=Math.max(1.5,ss(sel?3.5:2.5));ctx.stroke();ctx.setLineDash([]);
    if(rf)continue;upr();const [x,y]=scr(hx(c,r),hy(r)),s=ss(T*.16);ctx.strokeStyle='#fff3c8';ctx.lineWidth=Math.max(2,ss(3.5));ctx.beginPath();ctx.moveTo(x-s,y);ctx.lineTo(x+s,y);ctx.moveTo(x,y-s);ctx.lineTo(x,y+s);ctx.stroke();gnd()}
  ctx.restore()}
function drawRoute(){const F=R.field,act=activeGates(),wave=R.phase==='wave';ctx.save();ctx.lineWidth=Math.max(2,ss(5));ctx.setLineDash([ss(10),ss(12)]);ctx.lineDashOffset=-TIME*ss(40);ctx.lineCap='round';ctx.lineJoin='round';
  for(const g of F.gates||[{k:'west',id:0}]){if(!act.has(g.id))continue;const rt=g.id===0?F.route:(F.routes||[])[g.id];if(!rt||rt.length<2)continue;
    ctx.strokeStyle=`rgba(${GCOL[g.id%GCOL.length]},${wave?.16:.5})`;ctx.beginPath();if(g.k==='west')ctx.moveTo(sx(-T*.6),sy(hy(rt[0][1])));else ctx.moveTo(sx(hx(rt[0][0],rt[0][1])),sy(hy(rt[0][1])));
    for(const [c,r] of rt)ctx.lineTo(sx(hx(c,r)),sy(hy(r)));ctx.lineTo(sx(FW+T*.5),sy(hy(rt[rt.length-1][1])));ctx.stroke()}
  ctx.restore()}
// water glints and the monster gates in the field
function drawLiveTerrain(){const F=R.field,NEW=LANDOK()&&!!ISL;
  const act=activeGates(),plan=R.phase!=='wave';
  for(const g of F.gates||[]){if(g.k==='west')continue;const x=sx(hx(g.c,g.r)),y=sy(hy(g.r)),s=ss(T),on=act.has(g.id);if(g.flash>0)g.flash-=FRAME_DT;
    ctx.save();ctx.translate(x,y);ctx.scale(1,VY);if(!NEW){ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.arc(0,0,s*.42,0,6.283);ctx.fill();ctx.strokeStyle=on?'#9a7ab8':'#6a6470';ctx.lineWidth=Math.max(2,s*.07);ctx.stroke()}
    ctx.fillStyle=on?'#c9a8ff':'#8a8490';if(!NEW)for(let i=0;i<6;i++){const an=i*1.047+.3;ctx.fillRect(Math.cos(an)*s*.42-s*.03,Math.sin(an)*s*.42-s*.03,s*.06,s*.06)}
    if(on){const gr=ctx.createRadialGradient(0,0,0,0,0,s*.4);gr.addColorStop(0,'rgba(20,0,40,.95)');gr.addColorStop(.6,'rgba(110,40,170,.8)');gr.addColorStop(1,'rgba(170,90,255,.2)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,s*(NEW?.31:.36),0,6.283);ctx.fill();
      ctx.strokeStyle='rgba(220,170,255,.75)';ctx.lineWidth=Math.max(1.2,s*.025);for(let i=0;i<3;i++){ctx.rotate(TIME*(1.2+i*.5));ctx.beginPath();ctx.arc(0,0,s*(.3-i*.07),0,4)}ctx.stroke()}
    ctx.restore();
    if(on){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45+.2*Math.sin(TIME*3+g.id)+(g.flash>0?.4:0);const gl=glow('170,90,255');if(gl)ctx.drawImage(gl,x-s*.6,y-s*.75,s*1.2,s*1.1);ctx.restore()}
    if(on&&plan){const n=gateCount(g.id);if(n){const [X,Y]=scr(hx(g.c,g.r),hy(g.r));SIGNS.push({y:Y,X:X+s*.3,Y:Y-s*.42,g:n,px:Math.max(8,s*.17)})}}}}
// The numbers on runes, portals and gates belong to a hex: they are drawn with whoever stands about, from back to front, so that
// nothing behind them ever covers them, and no tree in front of them either.
let SIGNS=[];
function drawSign(n){if(n.g)return gateBadge(n.g,n.X,n.Y,n.px);ink(n.t,n.X,n.Y,n.px,n.col);const K=n.K;if(K&&K.icn){const r=Math.max(8,ss(10)),gy=n.Y-Math.max(15,ss(22));hexI(n.X,gy,r*1.15);ctx.fillStyle=K.col;ctx.fill();drawIcon(K.icn,n.X,gy,r*1.4,hsg(9))}}
function drawRunes(){
  for(const q of R.field.runes){const x=sx(hx(q.c,q.r)),y=sy(hy(q.r)),s=ss(T),f=q.flash>0?q.flash/.3:0;if(q.flash>0)q.flash-=FRAME_DT;const v=runeMul(q);if(LANDOK()&&ISL){const [X,Y]=scr(hx(q.c,q.r),hy(q.r));ctx.save();upr();putP('works','disc_rune',X,Y);ctx.restore()}
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.25*Math.sin(TIME*3+q.c)+f*.5;const K=q.k&&RKIND[q.k],gl=glow(K?K.rgb:'120,170,255');if(gl)ctx.drawImage(gl,x-s*.8,y-s*.55,s*1.6,s*1.1);ctx.restore();
    if(K){ctx.strokeStyle=K.col;ctx.lineWidth=Math.max(1,ss(1.5));ctx.setLineDash([ss(5),ss(4)]);ctx.beginPath();ctx.ellipse(x,y,s*.47,s*.47*VY,TIME*.6,0,6.283);ctx.stroke();ctx.setLineDash([])}
    ctx.strokeStyle=f?'#ffffff':K?K.col:'#9cc4ff';ctx.lineWidth=Math.max(1.5,ss(2.5));ctx.beginPath();ctx.ellipse(x,y,s*.38,s*.38*VY,0,0,6.283);ctx.stroke();
    ctx.save();ctx.translate(x,y);ctx.scale(1,VY);ctx.rotate(TIME*.6+q.ph);ctx.strokeStyle='rgba(190,215,255,.85)';ctx.lineWidth=Math.max(1,ss(1.6));for(let i=0;i<6;i++){ctx.rotate(1.047);ctx.beginPath();ctx.moveTo(s*.2,0);ctx.lineTo(s*.32,0);ctx.stroke()}ctx.restore();
    {const [X,Y]=scr(hx(q.c,q.r),hy(q.r));SIGNS.push({y:Y,X,Y,t:'×'+v,px:Math.max(13,ss(21)),col:f?'#ffffff':'#e4eeff',K})}}}
function drawPortals(){
  for(const q of R.field.portals){const x=sx(hx(q.c,q.r)),y=sy(hy(q.r)),s=ss(T),f=q.flash>0?q.flash/.4:0;if(q.flash>0)q.flash-=FRAME_DT;if(LANDOK()&&ISL){const [X,Y]=scr(hx(q.c,q.r),hy(q.r));ctx.save();upr();putP('works','disc_port',X,Y);ctx.restore()}
    ctx.save();ctx.translate(x,y);ctx.scale(1,VY);for(let i=0;i<3;i++){ctx.rotate(TIME*(1.4+i*.4));ctx.strokeStyle=`rgba(${190-i*30},${110+i*20},255,${.75-i*.15})`;ctx.lineWidth=Math.max(1.5,ss(3-i*.6));ctx.beginPath();ctx.arc(0,0,s*(.38-i*.08),0,4.4);ctx.stroke()}
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6+f*.4;const gl=glow('170,90,255');if(gl)ctx.drawImage(gl,-s*.5,-s*.5,s,s);ctx.restore();
    {const [X,Y]=scr(hx(q.c,q.r),hy(q.r));SIGNS.push({y:Y,X,Y:Y-s*.42,t:'×'+portalMul(q),px:Math.max(12,ss(18)),col:'#ecd6ff'})}}}
// how many monsters a gate sends: a violet hexagon with the number
function gateBadge(n,x,y,r){hexI(x,y,r*1.3);const g=ctx.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,'#e2c4ff');g.addColorStop(1,'#a566ff');ctx.fillStyle=g;ctx.fill();ctx.font=FN(Math.max(10,r*1.35),800,1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1c0a33';ctx.fillText(n,x,y+.5)}
function drawSpawnAndKeep(){const NEW=LANDOK()&&!!ISL;
  const [x,y]=scr(-T*.55,(hy(SPAWN_ROWS[0])+hy(SPAWN_ROWS[SPAWN_ROWS.length-1]))/2),s=ss(T),won=activeGates().has(0);if(!NEW){ctx.save();ctx.translate(x,y);if(ROT){ctx.rotate(Math.PI/2);ctx.scale(.75,1)}if(!won)ctx.globalAlpha=.35;
  const gr=ctx.createRadialGradient(0,0,0,0,0,s*.9);gr.addColorStop(0,'rgba(10,0,20,.95)');gr.addColorStop(.6,'rgba(80,20,120,.75)');gr.addColorStop(1,'rgba(120,40,200,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(0,0,s*.55,s*1.05,0,0,6.283);ctx.fill();
  ctx.strokeStyle='rgba(200,120,255,.8)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,s*(.42+.06*Math.sin(TIME*3+i*2)),s*(.95+.05*Math.sin(TIME*2+i)),0,0,6.283);ctx.stroke()}ctx.restore()}
  if(won&&R.phase!=='wave'&&(R.field.gates||[]).length>1){const n=gateCount(0);if(n){const br=Math.max(8,s*.17);const by0=ROT?y-s*.6:y-s*.95;gateBadge(n,x,by0,br)}}
  const [kx,ky0]=scr(FW+T*.62,(hy(KEEP_ROWS[0])+hy(KEEP_ROWS[KEEP_ROWS.length-1]))/2),ky=ky0+ss(T*(ROT?.75:.5)),ks=ss(T*3.1);
  if(!NEW||!drawKeep_(kx,ky)){ctx.fillStyle='#6a7080';ctx.fillRect(kx-ks*.2,ky-ks*.6,ks*.4,ks*.6);ctx.fillStyle='#8a90a0';ctx.fillRect(kx-ks*.24,ky-ks*.66,ks*.48,ks*.1)}
  drawGuards(kx,ky,ks);
  // keep health under the castle
  if(UI.menu)return;const p=clamp(R.hp/R.hpMax,0,1),bw=ss(T*1.6),by=ky+ss(T*(ROT?-.07:.88));hpBar(KBAR,kx,by,bw,Math.max(6,ss(9)),p,p>.5?'#7de08a':p>.25?'#ffc04a':'#ff5a52');ghostMark(kx,by,bw,Math.max(6,ss(9)));ink(String(Math.ceil(R.hp)),kx,by+Math.max(6,ss(9))+Math.max(8,ss(11)),Math.max(12,ss(15)),'#fff')}
const KBAR={};
// a stone plinth under every fielded hero: the hex is raised, with its front faces showing
function drawPlatform(h){const lift=ss(T*.17),c=h.c,r=h.r,x=hx(c,r),y=hy(r),R_=HR*.93,pts=[],up=hillOf(h);for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,p=scr(x+Math.cos(a)*R_,y+Math.sin(a)*R_);pts.push([p[0],p[1]-up])}const [X0,Y1]=scr(x,y),Y0=Y1-up,STONE=LANDOK()&&!!ISL&&!!piece('works','plinth_Pn');
  // front faces: the edges between vertices 1-2, 2-3 and 3-4 (right-lower, bottom, left-lower)
  const col=TRAITS[HEROES[h.k].tr[0]].col;ctx.save();if(STONE){shadow(X0+ss(T*.10),Y0+ss(T*.03),ss(R_*1.22),ss(R_*1.10)*VY,.5);putP('works','plinth_'+(ROT?'P':'L')+(HEROES[h.k].c===5?'g':'n'),X0,Y0)}else{ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(X0,Y0+ss(T*.06),ss(R_*1.05),ss(R_*1.05)*VY,0,0,6.283);ctx.fill()}
  if(!STONE)for(const [a,b,sh] of ROT?[[0,1,.75],[1,2,.6],[2,3,.75]]:[[1,2,.75],[2,3,.6],[3,4,.75]]){ctx.fillStyle='#4a4640';ctx.beginPath();ctx.moveTo(pts[a][0],pts[a][1]-lift);ctx.lineTo(pts[b][0],pts[b][1]-lift);ctx.lineTo(pts[b][0],pts[b][1]);ctx.lineTo(pts[a][0],pts[a][1]);ctx.closePath();ctx.fill();ctx.fillStyle=`rgba(0,0,0,${1-sh})`;ctx.fill()}
  ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py-lift):ctx.moveTo(px,py-lift));ctx.closePath();const gr=ctx.createLinearGradient(0,Y0-ss(R_)*VY-lift,0,Y0+ss(R_)*VY-lift);const leg=HEROES[h.k].c===5;gr.addColorStop(0,leg?'#fff0b0':'#c8bca4');gr.addColorStop(1,leg?'#c8962a':'#8a8070');ctx.fillStyle=gr;if(!STONE)ctx.fill();
  ctx.strokeStyle=leg?'#ffe58a':hexA(col,.85);ctx.lineWidth=Math.max(1.5,ss(leg?3:2.2));ctx.stroke();
  if(leg&&!LQ()){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const ph=(TIME*.5+i/4+h.uid*.37)%1,an=i*1.57+TIME*.8;ctx.globalAlpha=(1-ph)*.9;ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(X0+Math.cos(an)*ss(R_*.6),Y0-lift-ph*ss(T*1.1),Math.max(1.2,ss(2.2)),0,6.283);ctx.fill()}ctx.restore()}ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=1;ctx.beginPath();{const tp=ROT?[3,4,5,0]:[4,5,0];tp.forEach((k,i)=>i?ctx.lineTo(pts[k][0],pts[k][1]-lift):ctx.moveTo(pts[k][0],pts[k][1]-lift))}ctx.stroke();
  // veteran chevrons carved into the front of the plinth
  if(h.vet){const fp=ROT?[(pts[1][0]+pts[2][0])/2,(pts[1][1]+pts[2][1])/2]:pts[3],k=Math.max(3,lift*.34),y=fp[1]-lift*.5;ctx.strokeStyle='#ffd24a';ctx.lineWidth=Math.max(1.6,lift*.17);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<h.vet;i++){const x=fp[0]+(i-(h.vet-1)/2)*k*1.5;ctx.moveTo(x-k*.4,y-k);ctx.lineTo(x+k*.4,y);ctx.lineTo(x-k*.4,y+k)}ctx.stroke()}ctx.restore();return lift+up}
// which way a sprite faces on screen: along the road in landscape, across it in portrait
const fc=o=>ROT?(o.fy||1):(o.face||1);
// the first 40% of a hero sheet is the idle loop, the rest the attack (4+6 on old sheets, 8+12 on new ones)
// hero sheets: idle, attack and 8 cast frames (36 cells: 12 idle, 16 attack; 28-cell sheets: 8 and 12), which are framed wider (HCF) and drawn that much larger
const HCF=1.3;let HFZ=1;
function heroCells(k){const n=cells('h_'+k)||10;if(n>=36)return[12,16,n-28];if(n>=28)return[8,12,n-20];const ni=Math.round(n*.4);return[ni,n-ni,0]}
function heroFrame(h){const [ni,na,nc]=heroCells(h.k),wave=R.phase==='wave',busy=h.atk>0&&wave;HFZ=1;if(h.castA>0){h.castA=wave?h.castA-FRAME_DT:0;if(nc&&h.castA>0){HFZ=HCF;return ni+na+clamp(((1-h.castA/.6)*nc)|0,0,nc-1)}}if(busy){const p=1-h.atk/.42;return ni+clamp((p*na)|0,0,na-1)}return((TIME*ni*1.25+h.uid)|0)%ni}
// a soft round shadow, cached, instead of a flat ellipse
let SHD=null;function shadow(x,y,rx,ry,a){if(LQ()){ctx.fillStyle=`rgba(0,0,0,${(a||.3)*.9})`;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.283);ctx.fill();return}if(!SHD){SHD=mk(64,64);const g=SHD&&SHD.getContext('2d');if(g&&g.createRadialGradient){const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(.55,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}}if(!SHD)return;ctx.save();ctx.globalAlpha*=Math.min(1,(a||.3)*1.9);ctx.drawImage(SHD,x-rx*1.35,y-ry*1.35,rx*2.7,ry*2.7);ctx.restore()}
// health bars: rounded, with a pale chunk that drains after a hit
function hpBar(o,x,y,w,h,p,col){const r=h/2;if(o.hpS==null||o.hpS<p)o.hpS=p;else o.hpS=Math.max(p,o.hpS-FRAME_DT*.6);ctx.fillStyle=hsg(7,.85);rr(x-w/2-1.5,y-1.5,w+3,h+3,r+1.5);ctx.fill();if(o.hpS>p+.004){ctx.fillStyle='rgba(255,255,255,.92)';rr(x-w/2,y,Math.max(h,w*o.hpS),h,r);ctx.fill()}if(p>0){ctx.fillStyle=col;rr(x-w/2,y,Math.max(h,w*p),h,r);ctx.fill();ctx.fillStyle='rgba(255,255,255,.28)';rr(x-w/2+1,y+.5,Math.max(1,w*p-2),h*.38,r*.5);ctx.fill()}}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath()}
function drawHeroAt(h,x,y,size,ghost,live){
  const fi=live&&h.ko?0:heroFrame(h),fz=live&&h.ko?1:HFZ,zs=size*fz,fx0=-zs/2,fy0=-zs*(.5+.36/fz),f=frame('h_'+h.k,160,fi,zs*DPR);
  if(live&&h.ko){ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,y,size*.22,size*.07,0,0,6.283);ctx.fill();if(f){ctx.translate(x,y);ctx.rotate((fc(h)<0?-1:1)*1.3);ctx.drawImage(f,-size/2,-size*.75,size,size)}ctx.restore();
    const q=Math.max(4,size*.075),y0=y-size*.4;ctx.strokeStyle='#ff9a8f';ctx.lineWidth=Math.max(2,size*.035);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-q,y0-q);ctx.lineTo(x+q,y0+q);ctx.moveTo(x+q,y0-q);ctx.lineTo(x-q,y0+q);ctx.stroke();return}
  shadow(x,y,size*.25,size*.085,.34);
  // a marked hero stands in a pool of its mark's light
  if(h.ed&&MARKS[h.ed]&&!LQ()){const gl=glow(MARKS[h.ed].rgb);if(gl){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.2*Math.sin(TIME*3+(h.uid||0));ctx.drawImage(gl,x-size*.42,y-size*.2,size*.84,size*.4);ctx.restore()}}
  // a slow breath while idle, a quick stretch into each attack
  const br=live&&h.atk>0?1+.05*Math.sin((1-h.atk/.42)*Math.PI):1+.012*Math.sin(TIME*2.2+(h.uid||0));
  if(h.star>1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=h.star>=4?.75+.2*Math.sin(TIME*3+(h.uid||0)):h.star===3?.7:.4;const gl=glow(h.star>=4?'255,110,200':h.star===3?'255,200,60':'150,200,255'),gs=h.star>=4?1.25:.9;if(gl)ctx.drawImage(gl,x-size*gs/2,y-size*(gs-.15),size*gs,size*gs);if(h.star>=4&&!LQ()){const g2=glow('255,215,120');for(let i=0;i<3;i++){const a=TIME*1.6+i*2.094,rx=x+Math.cos(a)*size*.36,ry=y-size*.32+Math.sin(a)*size*.12;if(g2)ctx.drawImage(g2,rx-size*.07,ry-size*.07,size*.14,size*.14)}}ctx.restore()}
  if(live&&h.ghost>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6+.2*Math.sin(TIME*6);const gl=glow('140,255,220');if(gl)ctx.drawImage(gl,x-size*.5,y-size*.85,size,size);ctx.restore()}
  if(ghost)ctx.globalAlpha=.6;else if(live&&h.ghost>0)ctx.globalAlpha=.55+.12*Math.sin(TIME*5);else if(live&&h.hideT>0)ctx.globalAlpha=.32;
  if(f){if(live!==undefined&&!ghost)CASTF.set(h,{f,x0:fx0,y0:fy0,s:zs,sx:fc(h)<0?-1:1,sy:1});ctx.save();ctx.translate(x,y);ctx.scale(fc(h)<0?-1/br:1/br,br);ctx.drawImage(f,fx0,fy0,zs,zs);if(live&&h.hurtT>0&&!LQ()){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;ctx.drawImage(f,fx0,fy0,zs,zs)}ctx.restore();
    if(live&&h.shd>0){ctx.save();const q=clamp(h.shd/(h.hpMax*.6||1),0,1);ctx.globalAlpha=.25+.35*q+.06*Math.sin(TIME*5);ctx.strokeStyle='#ffe9b0';ctx.lineWidth=Math.max(1.5,size*.025);ctx.beginPath();ctx.ellipse(x,y-size*.34,size*.34,size*.42,0,0,6.283);ctx.stroke();ctx.globalAlpha*=.35;ctx.fillStyle='#ffe9b0';ctx.fill();ctx.restore()}
    if(live&&h.seizT>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.25*Math.sin(TIME*10);const gl=glow('170,80,255');if(gl)ctx.drawImage(gl,x-size*.4,y-size*.8,size*.8,size*.8);ctx.restore()}
    if(live&&(h.hurtT>0||h.chillT>0)){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=h.hurtT>0?.6:.35;const gl=glow(h.hurtT>0?'255,60,40':'120,200,255');if(gl)ctx.drawImage(gl,x-size*.32,y-size*.7,size*.64,size*.64);ctx.restore()}}
  else{ctx.fillStyle=TIERCOL[HEROES[h.k].c];ctx.beginPath();ctx.arc(x,y-size*.35,size*.22,0,6.283);ctx.fill()}
  ctx.globalAlpha=1;
  // stars, cost colour
  if(h.star>=2&&h.path==null&&R.phase!=='wave'){const br=Math.max(8,size*.12),bx=x+size*.28,by=y-size*.95,pu=1+.1*Math.sin(TIME*6);ctx.save();hexI(bx,by,br*1.25*pu);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=hsk(70);ctx.lineWidth=2;ctx.stroke();drawIcon('fork',bx,by,br*1.45,hsg(12));ctx.restore()}
  drawStars(h.star,x,y+Math.max(9,size*.16)*.55,Math.max(9,size*.16),h.star>=4?'#ff9ad8':h.star===3?'#ffd76a':h.star===2?'#cfe6ff':TIERCOL[HEROES[h.k].c])}
// a row of drawn stars on a dark pill, centred on x (the ★ glyph sat off-centre in most fonts)
function drawStars(n,x,y,s,col){const gap=s*.92,w=gap*(n-1)+s*1.1;ctx.save();ctx.fillStyle=hsg(6,.66);rr(x-w/2,y-s*.6,w,s*1.2,s*.6);ctx.fill();for(let i=0;i<n;i++)drawIcon('star',x+(i-(n-1)/2)*gap,y,s*1.02,col);ctx.restore()}
function drawMon(m){
  const D=MON[m.k],toad=m.toadT>0,mk_=toad?'frog':m.k,[x,y1]=scr(m.x,m.y),y=y1-rise_(m.x,m.y),size=ss(T*1.42*(toad?.62:m.sz||D.sz))*(m.boss?1.15:1);if(m.hop>0)m.hop-=FRAME_DT;const fly=(m.fly&&!toad?ss(T*.55)+Math.sin(m.wob)*ss(4):0)+(m.hop>0?Math.sin(Math.PI*(1-m.hop/.34))*ss(T*1.1):0)+(toad?Math.abs(Math.sin(m.wob*.9))*ss(T*.18):0);
  m.age=(m.age||0)+FRAME_DT;const pop=m.age<.3?m.age/.3:1,pk=pop<1?1-(1-pop)*(1-pop):1;if(m.boss)dragChest(m);shadow(x,y,size*.25*pk,size*.085*pk,m.fly?.2:.34);
  if(pop<1&&!LQ()){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-pop)*.8;const gl=glow(m.gate!=null?'190,120,255':'255,240,210');if(gl)ctx.drawImage(gl,x-size*.5,y-size*.75-fly,size,size);ctx.restore()}
  if(m.boss&&D.sig&&m.sigT!=null&&m.sigT<1.1&&m.sigT>0&&m.x>T*.5){const q=1-m.sigT/1.1,r=size*(1.1-.6*q);ctx.save();ctx.strokeStyle=`rgba(255,215,106,${.25+.6*q})`;ctx.lineWidth=Math.max(2,ss(3+4*q));ctx.beginPath();ctx.ellipse(x,y,r,r*VY,0,0,6.283);ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5*q;const gl=glow('255,200,90');if(gl)ctx.drawImage(gl,x-size*.6,y-size*.95-fly,size*1.2,size*1.2);ctx.restore()}
  if(m.elite||m.boss){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.2*Math.sin(TIME*6);const gl=glow(m.lord?'170,80,255':m.boss||m.gr?'255,80,60':'255,200,60');if(gl)ctx.drawImage(gl,x-size*.5,y-size*.4-fly,size,size*.6);ctx.restore()}
  if(m.risen||m.thief){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.2*Math.sin(TIME*7+m.id);const gl=glow(m.thief?'255,210,90':'255,40,40');if(gl)ctx.drawImage(gl,x-size*.42,y-size*.75-fly,size*.84,size*.84);ctx.restore()}
  if(m.slowT>0&&m.slowP<1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35;const gl=glow('120,200,255');if(gl)ctx.drawImage(gl,x-size*.35,y-size*.7-fly,size*.7,size*.7);ctx.restore()}
  const [nc,na]=monCells(mk_);if(m.atkA>0)m.atkA-=FRAME_DT;const swing=na&&m.atkA>0,fz=swing?MAF:1,fi=swing?nc+clamp(((1-m.atkA/.36)*na)|0,0,na-1):((m.wob*1.1*nc/6)|0)%nc,f=frame('m_'+mk_,160,(m.stunT>0||m.rootT>0)&&!swing?0:fi,size*fz*DPR),bob=m.stunT>0||m.rootT>0||m.fly?1:1+.025*Math.sin(m.wob*2.2);if(m.lunge>0)m.lunge-=FRAME_DT;const lg=m.lunge>0?Math.sin(m.lunge/.25*Math.PI)*size*.12*fc(m):0;
  if(m.phased)ctx.globalAlpha=.3;else if(m.veil&&!(m.revT>0))ctx.globalAlpha=.4+.08*Math.sin(TIME*3+m.id);if(MON[m.k].final){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.2*Math.sin(TIME*3);const gl=glow('150,60,255');if(gl)ctx.drawImage(gl,x-size*.7,y-size*1.05,size*1.4,size*1.2);ctx.restore()}
  if(m.charmT>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;const gl=glow(m.shade?'160,100,255':'255,80,160');if(gl)ctx.drawImage(gl,x-size*.4,y-size*.8,size*.8,size*.8);ctx.restore();if(m.shade)ctx.globalAlpha=.62}
  if(m.held&&R.phase==='wave'){ctx.save();ctx.strokeStyle=`rgba(255,207,106,${.55+.3*Math.sin(TIME*7+m.id)})`;ctx.lineWidth=Math.max(1.5,ss(2.5));ctx.beginPath();ctx.ellipse(x,y,size*.27,size*.27*VY,0,0,6.283);ctx.stroke();ctx.restore()}
  if(f){const fs=size*fz,fx0=-fs/2,fy0=-fs*(.5+.36/fz);CASTF.set(m,{f,x0:fx0,y0:fy0,s:fs,sx:(fc(m)<0?-1:1)*pk,sy:pk,fly});ctx.save();ctx.translate(x+lg,y-fly);ctx.scale((fc(m)<0?-1:1)*pk/bob,pk*bob);ctx.drawImage(f,fx0,fy0,fs,fs);if(m.hitT>0&&!LQ()){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=m.hitT*3;ctx.drawImage(f,fx0,fy0,fs,fs)}ctx.restore()}
  else{ctx.fillStyle='#c8c0b0';ctx.beginPath();ctx.arc(x,y-size*.3-fly,size*.22,0,6.283);ctx.fill()}ctx.globalAlpha=1;if(m.boss)dragChest(m,1);
  if(m.thief){const ts=size*.36,tx=x-fc(m)*size*.24,ty=y-size*.36+Math.sin(m.wob*2)*size*.03;ctx.fillStyle='#7a5226';ctx.strokeStyle='#2c1a0a';ctx.lineWidth=Math.max(1,size*.018);ctx.beginPath();ctx.moveTo(tx-ts*.16,ty-ts*.5);ctx.quadraticCurveTo(tx-ts*.62,ty,tx-ts*.4,ty+ts*.42);ctx.quadraticCurveTo(tx,ty+ts*.56,tx+ts*.4,ty+ts*.42);ctx.quadraticCurveTo(tx+ts*.62,ty,tx+ts*.16,ty-ts*.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffcf2e';ctx.fillRect(tx-ts*.2,ty-ts*.5,ts*.4,ts*.1);drawIcon('coin',tx,ty+ts*.05,ts*.55,'#ffd76a')}
  if((m.held||m.pinT>0||m.duelT>0)&&R.phase==='wave'){const bs=Math.max(6,size*.08),by=y-size*1.02-fly,du=m.duelT>0;ctx.fillStyle='rgba(30,22,10,.85)';ctx.beginPath();ctx.arc(x,by,bs,0,6.283);ctx.fill();drawIcon(du?'swords':'shield',x,by,bs*1.45,du?'#ff8aa8':'#ffcf6a')}
  if(m.brit&&!LQ()){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.2*Math.sin(TIME*9+m.id);const gl=glow('190,235,255');if(gl)ctx.drawImage(gl,x-size*.32,y-size*.72-fly,size*.64,size*.7);ctx.restore()}
  if(m.sleepT>0){ctx.fillStyle='#cfe6ff';ctx.font=FN(Math.max(10,size*.16),800);ctx.textAlign='center';for(let i=0;i<3;i++){const ph=(TIME*.8+i/3)%1;ctx.globalAlpha=1-ph;ctx.fillText('z',x+size*.15+ph*size*.2,y-size*(.75+ph*.35)-fly)}ctx.globalAlpha=1}
  if(m.dreadT>0){ctx.strokeStyle='rgba(180,80,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,size*.26,size*.08,0,0,6.283);ctx.stroke()}
  if(m.rootT>0){ctx.strokeStyle='#6ad04a';ctx.lineWidth=Math.max(1.5,ss(2.5));for(let i=0;i<4;i++){const a=i*1.57+TIME;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*size*.2,y);ctx.quadraticCurveTo(x+Math.cos(a)*size*.25,y-size*.25,x+Math.cos(a+.6)*size*.12,y-size*.4);ctx.stroke()}}
  if(m.stunT>0){ctx.fillStyle='#ffe066';for(let i=0;i<3;i++){const a=TIME*5+i*2.09;ctx.beginPath();ctx.arc(x+Math.cos(a)*size*.2,y-size*.85-fly+Math.sin(a)*size*.05,Math.max(1.5,size*.04),0,6.283);ctx.fill()}}
  if(m.psn&&m.psn.n>0){const n=m.psn.n,px=x+size*.24,py=y-size*.62-fly;ctx.fillStyle='#4a7a1a';ctx.beginPath();ctx.arc(px,py,Math.max(5,size*.08),0,6.283);ctx.fill();ctx.font=FN(Math.max(8,size*.1),800,1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d8ff8a';ctx.fillText(n,px,py+.5)}
  // property badges beside the health bar: plated (grey shield), veiled (violet eye), flying (sky-blue wing)
  {const bs=Math.max(7,size*.085);let bx=x-size*(m.boss?.5:.33)-bs,n=0;for(const [on,ic,col] of [[m.plate&&!(m.arT>0),'shield','#c0c8d4'],[m.veil&&!(m.revT>0),'eye','#b8a8ff'],[m.fly,'wing','#9ad8ff'],...statusMarks(m)]){if(!on)continue;const by=y-size*.92-fly+n*bs*2.1;ctx.fillStyle=hsg(8,.86);ctx.beginPath();ctx.arc(bx,by,bs,0,6.283);ctx.fill();drawIcon(ICON[ic]?ic:'star',bx,by,bs*1.5,col);n++}}
  if(m.dots.length){ctx.fillStyle='rgba(180,255,90,.8)';const ph=(TIME*1.5+m.id*.3)%1;ctx.globalAlpha=1-ph;ctx.beginPath();ctx.arc(x+size*.12,y-size*(.5+ph*.4)-fly,Math.max(1.5,size*.05),0,6.283);ctx.fill();ctx.globalAlpha=1}
  if(m.hp<m.max||m.boss||m.elite){const bw=size*(m.boss?.9:.55),by=y-size*.92-fly,p=clamp(m.hp/m.max,0,1);hpBar(m,x,by,bw,Math.max(3.5,size*(m.boss?.065:.055)),p,m.boss?'#ff5a4a':m.elite?'#ffcf2e':'#e8473f');
    if(m.sh>0){ctx.fillStyle='rgba(235,245,255,.9)';ctx.fillRect(x-bw/2,by-Math.max(2,size*.03)-1,bw*clamp(m.sh/(m.max*.35),0,1),Math.max(2,size*.03))}
    if(m.boss){const bp=Math.max(13,ss(15));ctx.font=FN(bp,800);const bn=m.lord?'Rift Lord '+MON[m.k].n:MON[m.k].n,bw2=ctx.measureText(bn).width/2,bl=(UI.trW||0)+bw2+6,br=W-(UI.shopW||0)-bw2-6,bx=x>-size*.3&&x<W+size*.3&&bl<br?clamp(x,bl,br):x;ink(bn,bx,by-3,bp,m.lord?'#ecd4ff':'#fff',{bl:'bottom'})}
    else if(m.gr&&grudge()){const fs=Math.max(12,ss(14));ink(grudge().n,x,by-3,fs,'#ffb0a2',{bl:'bottom'});drawIcon('crown',x,by-fs*1.75,fs*1.35,'#ffd24a')}
    else if(m.aff)ink(AFFIX[m.aff].n+(m.aff2?', '+AFFIX[m.aff2].n:''),x,by-3,Math.max(10.5,ss(12)),mixHex('#ffffff',AFFIX[m.aff].col,.6),{bl:'bottom',nar:1,thin:1})}
}
function drawProj(q){const P0=scr(q.x,q.y),x=P0[0],y=P0[1]-ss(T*.35)-(q.lob?Math.sin(Math.PI*Math.max(0,Math.min(1,1-Math.hypot(q.tx-q.x,q.ty-q.y)/q.d0)))*ss(T*1.1):0),big=q.mult>1,s=ss(T)*(big?1.25:1);
  // a fading trail behind every shot, tinted by what it is
  if(!LQ()&&q.kind!=='boulder'&&q.kind!=='flask'){const tr=q.tr||(q.tr=[]);tr.push(x,y);if(tr.length>12)tr.splice(0,2);if(tr.length>=4){const tc=q.kind==='fire'?'255,140,60':q.kind==='ice'?'170,225,255':q.kind==='holy'?'255,230,150':q.kind==='arrow'||q.kind==='bolt'||q.kind==='star'?'255,245,220':q.src&&HEROES[q.src.k]&&HEROES[q.src.k].tr.includes('shadow')?'190,120,255':'120,200,255';
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(let i=2;i<tr.length;i+=2){const t=i/tr.length;ctx.strokeStyle=`rgba(${tc},${t*.55})`;ctx.lineWidth=Math.max(1,ss(q.kind==='arrow'||q.kind==='bolt'?2:5)*t*(big?1.5:1));ctx.beginPath();ctx.moveTo(tr[i-2],tr[i-1]);ctx.lineTo(tr[i],tr[i+1]);ctx.stroke()}ctx.restore()}}
  const PT=scr(q.tx,q.ty),a=Math.atan2(PT[1]-P0[1],PT[0]-P0[0]);
  if(big){ctx.save();ctx.globalCompositeOperation='lighter';const gl=glow('170,140,255');if(gl)ctx.drawImage(gl,x-s*.3,y-s*.3,s*.6,s*.6);ctx.restore()}
  if(q.kind==='arrow'||q.kind==='bolt'){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle=q.kind==='bolt'?'#d8d0c0':'#e8d4a8';ctx.lineWidth=Math.max(1.5,ss(2.2));ctx.beginPath();ctx.moveTo(-s*.22,0);ctx.lineTo(s*.12,0);ctx.stroke();ctx.fillStyle='#e8eef5';ctx.beginPath();ctx.moveTo(s*.18,0);ctx.lineTo(s*.08,-s*.05);ctx.lineTo(s*.08,s*.05);ctx.fill();ctx.restore();return}
  if(q.kind==='star'){ctx.save();ctx.translate(x,y);ctx.rotate(TIME*20);ctx.fillStyle='#dfe6ee';ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.04:s*.11;ctx.lineTo(Math.cos(i*.785)*r,Math.sin(i*.785)*r)}ctx.fill();ctx.restore();return}
  if(q.kind==='boulder'){const tot=Math.hypot(q.tx-q.sx0,q.ty-q.sy0)||1,pr=1-Math.hypot(q.tx-q.x,q.ty-q.y)/tot,h=Math.sin(clamp(pr,0,1)*Math.PI)*ss(T*2.2);ctx.fillStyle='#8a7a68';ctx.strokeStyle='#2a2018';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-h,ss(T*.16),0,6.283);ctx.fill();ctx.stroke();return}
  if(q.kind==='flask'){ctx.save();ctx.translate(x,y-Math.sin(clamp(1-Math.hypot(q.tx-q.x,q.ty-q.y)/(T*3),0,1)*Math.PI)*s*.3);ctx.rotate(TIME*12);ctx.fillStyle='#8ad04a';ctx.strokeStyle='#1a2a0a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,s*.02,s*.07,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#d8c8a0';ctx.fillRect(-s*.025,-s*.09,s*.05,s*.05);ctx.restore();return}
  const col=q.kind==='fire'?'255,120,40':q.kind==='ice'?'150,220,255':q.kind==='holy'?'255,230,140':q.src&&HEROES[q.src.k].tr.includes('shadow')?'190,120,255':'110,200,255';
  ctx.save();ctx.globalCompositeOperation='lighter';const gl=glow(col);if(gl)ctx.drawImage(gl,x-s*.25,y-s*.25,s*.5,s*.5);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,s*.05,0,6.283);ctx.fill();ctx.restore()}
// effects that lie on the ground are drawn in layout space; the rest stand upright on screen
const FXG=new Set(['ring','nova','hex','fire','roots','ice','poison','breach','cone']);
function drawFx(dt){
  for(const f of FXL){f.t+=dt;const p=Math.min(1,f.t/f.dur),a=1-p,gk=FXG.has(f.k);if(gk)gnd();else upr();const [x,y]=gk?[sx(f.x),sy(f.y)]:scr(f.x,f.y);if(SFXK[f.k]){SFXK[f.k](f,x,y,p,a);continue}
    if(f.k==='pillar'){ctx.save();ctx.globalCompositeOperation='lighter';const w=ss(T*.5)*(1-p*.5),g2=ctx.createLinearGradient(0,y-ss(T*4),0,y);g2.addColorStop(0,'rgba(255,230,140,0)');g2.addColorStop(1,`rgba(255,230,140,${a*.8})`);ctx.fillStyle=g2;ctx.fillRect(x-w/2,y-ss(T*4),w,ss(T*4));ctx.restore()}
    else if(f.k==='zz'){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#cfe6ff';ctx.font=FN(Math.max(12,ss(18)),800);ctx.textAlign='center';ctx.fillText('zz',x,y-ss(T*.9)-p*ss(20));ctx.restore()}
    else if(f.k==='mslash'){ctx.save();ctx.translate(x,y-ss(T*.35));ctx.scale(-(f.face||1),1);ctx.globalAlpha=a;ctx.strokeStyle='#ff5a4a';ctx.lineWidth=Math.max(2,ss(4));ctx.lineCap='round';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-ss(T*.18)+i*ss(7),-ss(T*.2));ctx.lineTo(ss(T*.06)+i*ss(7),ss(T*.12));ctx.stroke()}ctx.restore()}
    else if(f.k==='mbolt'){const q=p,bx=lerp(f.x,f.x1,q),by=lerp(f.y,f.y1,q);ctx.save();ctx.globalCompositeOperation='lighter';const gl=glow(f.col==='#8ad8ff'?'140,210,255':f.col==='#b8ffd8'?'160,255,200':'190,110,255');const [BX,BY]=scr(bx,by);if(gl)ctx.drawImage(gl,BX-ss(T*.3),BY-ss(T*.65),ss(T*.6),ss(T*.6));ctx.restore()}
    else if(f.k==='ring'||f.k==='nova'||f.k==='hex'||f.k==='fire'||f.k==='roots'||f.k==='ice'||f.k==='poison'){const r=ss(f.r)*(f.k==='ring'?.6+.4*p:.85+.15*p);ctx.save();ctx.globalAlpha=a*(f.k==='ring'?.9:.55);
      if(f.k!=='ring'){ctx.fillStyle=f.k==='fire'?'rgba(255,110,40,.6)':f.k==='hex'?'rgba(150,80,220,.55)':f.k==='roots'?'rgba(90,200,60,.5)':f.k==='ice'?'rgba(170,225,255,.55)':f.k==='poison'?'rgba(140,210,60,.5)':hexA(f.col,.4);ctx.beginPath();ctx.ellipse(x,y,r,r*VY,0,0,6.283);ctx.fill()}
      ctx.strokeStyle=f.col;ctx.lineWidth=Math.max(2,ss(4)*a);ctx.beginPath();ctx.ellipse(x,y,r,r*VY,0,0,6.283);ctx.stroke();ctx.restore();if(f.k!=='ring'&&!LQ()){upr();const [X,Y]=scr(f.x,f.y);spellFx(f,X,Y,ss(f.r),p,a)}}
    else if(f.k==='breach'){const s=ss(T)*(p<.15?p/.15:1),fa=p>.8?(1-p)/.2:1;ctx.save();ctx.translate(x,y);ctx.scale(1,VY);ctx.globalAlpha=fa;const gr=ctx.createRadialGradient(0,0,0,0,0,s*.55);gr.addColorStop(0,'rgba(10,0,25,.95)');gr.addColorStop(.6,'rgba(110,40,170,.8)');gr.addColorStop(1,'rgba(170,90,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,s*.55,0,6.283);ctx.fill();ctx.strokeStyle='rgba(230,190,255,.8)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.rotate(TIME*(2+i));ctx.beginPath();ctx.arc(0,0,s*(.4-i*.1),0,3.6);ctx.stroke()}ctx.restore()}
    else if(f.k==='spark'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineCap='round';ctx.lineWidth=Math.max(1.2,ss(2.2)*(1-p));const r0=ss(T*.08)+p*ss(T*.2),r1=r0+ss(T*.16)*(1-p*.6),cy0=y-ss(T*.35);ctx.globalAlpha=a;ctx.beginPath();for(let i=0;i<7;i++){const an=i*.9+f.rot;ctx.moveTo(x+Math.cos(an)*r0,cy0+Math.sin(an)*r0);ctx.lineTo(x+Math.cos(an)*r1,cy0+Math.sin(an)*r1)}ctx.stroke();ctx.globalAlpha=a*.7;const gl=glow(f.rgb);if(gl)ctx.drawImage(gl,x-r1*1.6,cy0-r1*1.6,r1*3.2,r1*3.2);ctx.restore()}
    else if(f.k==='thorn'){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#ff6a6a';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x+(i-1)*ss(5),y-ss(T*.25)-p*ss(12)-i*ss(3),Math.max(1.2,ss(2.2)),0,6.283);ctx.fill()}ctx.restore()}
    else if(f.k==='corpse')drawCorpse(f,x,y,p,a);
    else if(f.k==='die'){ctx.save();ctx.globalAlpha=a;for(let i=0;i<6;i++){const an=i*1.05,d=ss(f.r)*p;ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(x+Math.cos(an)*d,y-ss(T*.3)+Math.sin(an)*d*VY-ss(10)*p,Math.max(1.5,ss(4)*a),0,6.283);ctx.fill()}ctx.restore();dspr('smoke_04','#5a5048',x,y-ss(T*.3),ss(f.r*2)*(.6+p),ss(f.r*2)*(.6+p),f.x,a*.5)}
    else if(f.k==='slash'&&FXOK()&&dspr('slash_02',f.col==='#ffffff'?'#fff4d8':f.col,x,y-ss(T*.32),ss(T*(f.big?1.3:.85)),ss(T*(f.big?1.3:.85)),(f.face<0?Math.PI:0)+p*.9-.4,a,1)){}
    else if(f.k==='slash'){ctx.save();ctx.translate(x,y-ss(T*.3));ctx.scale(f.face||1,1);ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=Math.max(2,ss(f.big?6:3.5));ctx.lineCap='round';ctx.beginPath();ctx.arc(0,0,ss(T*(f.big?.5:.32)),-1.9+p*.6,-.2+p*.6);ctx.stroke();ctx.restore()}
    else if(f.k==='cast'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;const gl=glow('255,255,255');if(gl)ctx.drawImage(gl,x-ss(T*.5),y-ss(T*1.1)-ss(10)*p,ss(T),ss(T));ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,ss(T*.45)*(.5+p),ss(T*.45)*(.5+p)*VY,0,0,6.283);ctx.stroke();ctx.restore()}
    else if(f.k==='line'||f.k==='bolt'||f.k==='beam'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=f.mult>1?'#c9a8ff':f.col;ctx.lineWidth=Math.max(2,ss(f.k==='beam'?18:f.k==='line'?7:3))*(f.k==='bolt'?1:a+.3);ctx.lineCap='round';ctx.beginPath();
      if(f.k==='bolt'){const n=5;ctx.moveTo(x,y-ss(T*.35));for(let i=1;i<=n;i++){const t=i/n;const Q=scr(lerp(f.x,f.x1,t),lerp(f.y,f.y1,t));ctx.lineTo(Q[0]+(i<n?(Math.random()-.5)*ss(14):0),Q[1]-ss(T*.35))}}
      else{const Q=scr(f.x1,f.y1);ctx.moveTo(x,y-ss(T*.35));ctx.lineTo(Q[0],Q[1]-ss(T*.35))}ctx.stroke();
      if(f.k==='beam'){ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1,ss(5))*a;ctx.stroke()}
      if(f.mult>1){ctx.font=FN(Math.max(12,ss(18)),800);ctx.fillStyle='#e6dcff';ctx.textAlign='center';{const Q=scr((f.x+f.x1)/2,(f.y+f.y1)/2);ctx.fillText('×'+fmt(f.mult),Q[0],Q[1]-ss(T*.6))}}ctx.restore()}
    else if(f.k==='swipe'){const Q=scr(f.x+Math.cos(f.a)*T,f.y+Math.sin(f.a)*T),an=Math.atan2(Q[1]-y,Q[0]-x),r=ss(f.r)*(.75+.25*p);ctx.save();ctx.translate(x,y-ss(T*.3));ctx.globalAlpha=a*.9;ctx.strokeStyle=f.col;ctx.lineCap='round';
      const w=f.full?Math.PI:1.05,a0=f.full?an+p*6.283:an-w+p*w*.4,sw=f.full?5.5:w*1.6;ctx.lineWidth=Math.max(3,ss(T*.16))*(1-p*.5);ctx.beginPath();ctx.ellipse(0,0,r,r*VY,0,a0,a0+sw);ctx.stroke();ctx.globalAlpha=a*.25;ctx.fillStyle=f.col;ctx.beginPath();ctx.moveTo(0,0);ctx.ellipse(0,0,r,r*VY,0,a0,a0+sw);ctx.closePath();ctx.fill();ctx.restore()}
    else if(f.k==='cone'){ctx.save();ctx.globalAlpha=a*.7;ctx.translate(x,y);ctx.scale(1,VY);ctx.fillStyle='rgba(255,120,40,.55)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,ss(f.r)*(.6+.4*p),f.a-.65,f.a+.65);ctx.closePath();ctx.fill();ctx.restore()}
    else if(f.k==='star'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;const gl=glow('255,215,100');if(gl)ctx.drawImage(gl,x-ss(T)*(1+p),y-ss(T)*(1.4+p),ss(T*2)*(1+p),ss(T*2)*(1+p));ctx.restore()}}
  upr();for(let i=FXL.length-1;i>=0;i--)if(FXL[i].t>=FXL[i].dur)FXL.splice(i,1)}
function render(dt){
  if(!ctx||!R)return;TIME+=dt;CVNEW=0;
  let shx=0,shy=0;if(SHK>0){shx=(Math.random()-.5)*SHK;shy=(Math.random()-.5)*SHK;SHK=Math.max(0,SHK-dt*40)}BASEM=camBase(dt,shx,shy);ctx.save();upr();
  if(drawGround()===false){if(!UI.menu)drawBench();ctx.restore();return}const NEW=LANDOK()&&!!ISL;
  upr();if(NEW){liveWater();gateLight(activeGates().has(0))}drawRise();drawFall();gnd();SIGNS.length=0;drawLiveTerrain();drawLey();drawRoute();drawPortals();drawRunes();drawExpand();upr();drawSky();gnd();
  if(R.b)for(const tp of R.b.traps){const x=sx(tp.x),y=sy(tp.y),s=ss(T*.35);ctx.strokeStyle='#9aff6a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,s,s*VY,0,0,6.283);ctx.stroke();for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(i*1.57+.78)*s,y+Math.sin(i*1.57+.78)*s*VY);ctx.stroke()}}
  drawZones();
  drawPlacement();if(R.phase==='wave')for(const h of R.board)if(h.k==='templar'&&!h.ko)for(let rr=0;rr<ROWS;rr++)for(let cc=0;cc<COLS;cc++){if(Math.hypot(hx(cc,rr)-hx(h.c,h.r),hy(rr)-hy(h.r))<T*2.1){hexPath(ctx,cc,rr,.9);ctx.fillStyle=`rgba(255,230,140,${.07+.03*Math.sin(TIME*3)})`;ctx.fill()}}
  upr();
  // everything that stands on the field, back to front
  const list=[],dep=(x,y)=>scr(x,y)[1];for(const o of R.field.obs)list.push({y:dep(hx(o.c,o.r),hy(o.r)),o});for(const h of R.board)if(!(DRAG&&DRAG.h===h))list.push({y:dep(hx(h.c,h.r),hy(h.r)),h});if(R.b){for(const m of R.b.mons)if(m.hp>0)list.push({y:dep(m.x,m.y)+(m.fly?ss(T*1.2):0),m});for(const t of R.b.turrets||[])list.push({y:dep(t.x,t.y),t});for(const s of R.b.herd||[])if(s.x!=null)list.push({y:dep(s.x,s.y),s});for(const z of R.b.zones)if(z.k==='briar')list.push({y:dep(z.x,z.y)-ss(T*.12),z})}
  for(const n of SIGNS){let y=n.y-.5;for(const o of R.field.obs){const [ox,oy]=scr(hx(o.c,o.r),hy(o.r));if(oy>n.y+1&&oy<n.y+ss(T*1.2)&&Math.abs(ox-n.X)<ss(T*.62))y=Math.max(y,oy+.2)}list.push({y,n})}
  list.sort((a,b)=>a.y-b.y);
  // first the plinths, then everybody's shadow, then the figures themselves
  if(casts()){for(const it of list)if(it.h)it.lift=drawPlatform(it.h);for(const it of list){if(it.h){const h=it.h,X=hx(h.c,h.r),Y=hy(h.r),[x,y]=scr(X,Y);castShadow(h,x,y-it.lift+ss(T*.12),X,Y)}else if(it.m&&!it.m.phased&&!(it.m.veil&&!(it.m.revT>0))){const m=it.m,[x,y]=scr(m.x,m.y);castShadow(m,x,y-rise_(m.x,m.y),m.x,m.y)}}}
  for(const it of list){if(it.o&&NEW&&drawThing(it.o,...scr(hx(it.o.c,it.o.r),hy(it.o.r))))continue;if(it.o){const [x,y]=scr(hx(it.o.c,it.o.r),hy(it.o.r)),s=ss(T);shadow(x,y+s*.04,s*.36,s*.14,.4);ctx.fillStyle='#5c5e60';ctx.beginPath();ctx.ellipse(x,y-s*.16,s*.30,s*.30,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.ellipse(x-s*.08,y-s*.25,s*.15,s*.12,0,0,6.283);ctx.fill()}
    else if(it.h){const h=it.h,[x,y0]=scr(hx(h.c,h.r),hy(h.r)),lift=it.lift??drawPlatform(h),yb=y0-lift;if(h.tauntT>0&&R.phase==='wave'){ctx.strokeStyle=`rgba(255,90,58,${.4+.3*Math.sin(TIME*8)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,yb,ss(T*.42),ss(T*.42)*VY,0,0,6.283);ctx.stroke()}
      drawHeroAt(h,x,yb+ss(T*.12),ss(T*1.62*(HEROES[h.k].sz||1)),0,R.phase==='wave');drawHeroItems(h,x,yb+ss(T*.36),ss(T*1.45));
      {const rg=rings(h);if(rg&&!h.ko){const bs=Math.max(7,ss(T*.13)),bx=x-ss(T*.34),by=yb+ss(T*.2);ctx.save();ctx.fillStyle='rgba(16,30,12,.88)';ctx.beginPath();ctx.arc(bx,by,bs,0,6.283);ctx.fill();ctx.strokeStyle='#7ddc6a';ctx.lineWidth=1.5;ctx.stroke();drawIcon('leaf',bx,by-bs*.05,bs*1.1,'#9dff8a');
        ink(rg,bx+bs*.85,by+bs*.35,Math.max(9,bs),'#c8ffb0',{al:'left',nar:1,thin:1});ctx.restore()}}
      if(R.phase==='wave'&&!h.ko){const D=HEROES[h.k],y=yb-ss(T*1.3),bw=ss(T*.62),bh=Math.max(3,ss(4.5));
        if(h.hpMax){const p=clamp(h.hp/h.hpMax,0,1);hpBar(h,x,y-bh-2,bw,bh,p,h.hurtT>0?'#ffffff':p>.5?'#5fd16a':p>.25?'#ffc04a':'#ff4a4a');if(h.shd>0){ctx.fillStyle='#ffe9b0';rr(x-bw/2,y-bh*2-3,Math.max(3,bw*clamp(h.shd/h.hpMax,0,1)),Math.max(2,bh*.55),1);ctx.fill()}}
        const mp=clamp(h.mana/D.mana,0,1),mh=Math.max(2,bh*.6);ctx.fillStyle=hsg(7,.85);rr(x-bw/2-1.5,y+.5,bw+3,mh+3,mh);ctx.fill();if(mp>0){ctx.fillStyle=mp>=1?'#bfe8ff':'#4ab8ff';rr(x-bw/2,y+2,Math.max(mh,bw*mp),mh,mh/2);ctx.fill()}}}
    else if(it.n)drawSign(it.n);else if(it.t)drawTurret(it.t);else if(it.s)drawHerd(it.s);else if(it.z)drawBriar(it.z);else drawMon(it.m)}
  drawBonds();drawZoneTops();drawSpawnAndKeep();
  if(R.b)for(const q of R.b.projs)drawProj(q);
  drawFx(dt);drawAmbient(dt);landIn();drawBench();drawMerge(dt);
  // floating text
  ctx.textAlign='center';ctx.textBaseline='middle';for(const t of TXT){t.life-=dt;const a=clamp(t.life*2,0,1),age=1.1-t.life,fs=Math.max(11,ss(15))*t.s*(age<.12?.6+age/.12*.75:age<.22?1.35-(age-.12)/.1*.35:1);ctx.globalAlpha=a;ctx.font=FN(fs,800,1);ctx.lineWidth=Math.max(3,fs*.24);ctx.lineJoin='round';ctx.strokeStyle=hsg(6,.82);const [tx0,ty0]=scr(t.x,t.y),y=ty0-ss(T*.4)-(1.1-t.life)*ss(26);let X=tx0;
    // longer words stay on the screen
    if(t.t.length>5){const w2=(t.w||(t.w=ctx.measureText(t.t).width/fs))*fs/2+6,xr=W-(UI.shopW||0);X=w2*2<xr?clamp(tx0,w2,xr-w2):xr/2}ctx.strokeText(t.t,X,y);ctx.fillStyle=t.col;ctx.fillText(t.t,X,y)}ctx.globalAlpha=1;for(let i=TXT.length-1;i>=0;i--)if(TXT[i].life<=0)TXT.splice(i,1);
  // from here on nothing leans in with the camera
  BASEM=[DPR,0,0,DPR,0,0];upr();
  // kill combo, top of the field: it swells with every kill and fades when the streak runs out
  const FR=UI.free||{l:0,r:W-(UI.shopW||0),t:UI.topH||60,b:H};if(R.b&&R.b.combo>=5&&R.b.comboT>0){const B=R.b,fb=fieldBox(),p=B.comboP>0?B.comboP:0;if(B.comboP>0)B.comboP-=dt*5;const fs=(ROT?Math.min(W/18,26):19)*(1+.35*p)*(1+Math.min(.5,B.combo/120)),hot=B.combo>=40?'#ff7a4a':B.combo>=20?'#ffcf2e':'#fff3d0';cx=ROT?(fb.l+fb.r)/2:(FR.l+FR.r)/2,cy=ROT?Math.max(fb.t+fs*.9,(UI.topH||120)+fs*.8):(UI.topH||38)+fs*.95;if(!BANNER&&FR.r-FR.l>150){ctx.save();ctx.globalAlpha=Math.min(1,B.comboT/.6);ink(B.combo+' in a row',cx,cy,fs,hot);ctx.restore();UI.cmb={left:cx-fs*3.2,right:cx+fs*3.2,top:cy-fs*.7,bottom:cy+fs*.7,at:performance.now()}}}
  // a banner stands in the middle of the free part of the field: beside or under an open panel, never behind it
  if(BANNER&&!CUT&&!(R.b&&R.b.intro)){BANNER.life-=dt;const a=clamp(BANNER.life*1.6,0,1),age=2.4-BANNER.life,e=RM?1:1-Math.pow(1-Math.min(1,age/.28),3),VW=FR.r-FR.l,fs=Math.min(VW/Math.max(9,BANNER.t.length*.56),ROT?46:52)*(.8+.2*e),fb=fieldBox(),bY=clamp(ROT?fb.t+(fb.b-fb.t)*.3:sy(FH*.25),FR.t+fs*1.15,Math.max(FR.t+fs*1.15,FR.b-fs*1.15)),bX=(FR.l+FR.r)/2;ctx.save();ctx.globalAlpha=a*e;
    // a soft band of the sky's own dark behind the words
    const g=ctx.createLinearGradient(FR.l,0,FR.r,0);g.addColorStop(0,hsg(6,0));g.addColorStop(.3,hsg(6,.55));g.addColorStop(.7,hsg(6,.55));g.addColorStop(1,hsg(6,0));ctx.fillStyle=g;ctx.fillRect(FR.l,bY-fs*.95,VW,fs*1.9);ink(BANNER.t,bX,bY,fs,mixHex('#ffffff',BANNER.col,.5));ctx.restore();const hw=Math.min(VW/2,BANNER.t.length*fs*.27);BANNER.r={left:bX-hw,right:bX+hw,top:bY-fs*.8,bottom:bY+fs*.8};if(BANNER.life<=0)BANNER=null}
  drawLastStand(dt);
  if(FLASH>0){ctx.fillStyle=`rgba(255,244,220,${Math.min(.7,FLASH)})`;ctx.fillRect(0,0,W,H);FLASH=Math.max(0,FLASH-dt*1.6)}
  // the fps counter is a page element now (fpsTick in 10-loop.js), so screens and buttons cannot hide it
  drawTimeStop();drawBossIntro();drawCut(dt);drawTutHand();drawDrag();ctx.restore()}
// a boss arrives: the sky darkens in its colour, it slides in with its name and its one move, and the world slows down
function drawBossIntro(){const I=R.b&&R.b.intro;if(!I)return;const p=I.t/I.dur,q=Math.min(1,I.t/.42),inn=1-Math.pow(1-q,3),out=p>.84?(1-p)/.16:1,a=inn*out,P=ROT,VW=W-(UI.shopW||0),D=MON[I.k],gI=I.gr&&grudge(),col=I.k==='devourer'||I.lord?'#b478ff':gI?'#ff6a5a':'#ff5a48',rgb=hexRGB(col);
  ctx.save();ctx.globalAlpha=a;const bg=ctx.createLinearGradient(0,0,P?0:W,P?H:0);if(P){bg.addColorStop(0,'rgba(10,3,14,.35)');bg.addColorStop(.42,'rgba(10,3,14,.55)');bg.addColorStop(.62,'rgba(10,3,14,.93)');bg.addColorStop(1,'rgba(10,3,14,.8)')}else{bg.addColorStop(0,'rgba(10,3,14,.6)');bg.addColorStop(.4,'rgba(10,3,14,.86)');bg.addColorStop(1,'rgba(10,3,14,.9)')}ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // upright: the boss above, the words under it. Sideways: the boss on the left, the words beside it
  const VH=P?H-(UI.shopH||0):H,sz=P?Math.min(VH*.52,W*.98):Math.min(H*.86,VW*.44),cx=P?W/2:VW*.24,by=P?VH*.62:H*.86,sl=RM?0:(1-inn)*W*.22,ix=cx-sl,f=frame('m_'+I.k,160,((TIME*8)|0)%monCells(I.k)[0],sz*DPR),gl=glow(rgb);
  ctx.save();ctx.globalCompositeOperation='lighter';if(gl){ctx.globalAlpha=a*.8;ctx.drawImage(gl,ix-sz*.72,by-sz*1.05,sz*1.44,sz*1.3)}ctx.restore();if(f){ctx.imageSmoothingQuality='high';ctx.drawImage(f,ix-sz/2,by-sz*.88,sz,sz)}
  const tx=(P?Math.max(22,W*.06):VW*.45)+sl,mw=P?W-tx-22:VW-tx-22;let y=P?by+H*.055:H*.36;const nm=gI?grudgeName(gI):D.n;let nf=P?Math.min(W*.135,62):Math.min(H*.17,60);ctx.font=FN(nf,800);const nw=ctx.measureText(nm).width;if(nw>mw)nf*=mw/nw;
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';ctx.font=FN(nf,800);ctx.fillText(nm,tx,y+nf*.75);y+=nf*.75;
  const line=(t,px,c,gap)=>{ctx.font=FN(px,600);ctx.fillStyle=c;let l='';y+=gap;const put=()=>{y+=px*1.28;ctx.fillText(l.trim(),tx,y);l=''};for(const w of t.split(' ')){if(l&&ctx.measureText(l+w).width>mw)put();l+=w+' '}put()};
  line(gI?`It remembers you. ${D.n}`:I.lord?'A Rift Lord answers the open rifts':EPITHET[I.k]||'',P?16.5:Math.max(13.5,H*.041),mixHex(col,'#ffffff',.5),nf*.02);if(D.sig)line(D.sig.n+': '+D.sig.d,P?16.5:Math.max(13.5,H*.041),'rgba(255,255,255,.88)',P?9:5);if(sealed()&&!I.lord&&!gI&&(D.final||I.k===actD(R.act).boss))line(`It drags your chest along: ${Math.round((sealHp()-1)*100)}% more health, ${chestNext()} gems if it falls.`,P?16.5:Math.max(13.5,H*.041),'#ffd76a',P?9:5);ctx.restore()}
function drawBench(){
  if(UI.menu)return;const n=R.bench.length,a=benchSlot(0),b=benchSlot(n-1),hh_=a.w*.68;ctx.save();tray(a.x-a.w*.56,a.y-hh_*.62,b.x-a.x+a.w*1.12,hh_*1.18);
  for(let i=0;i<n;i++){const q=benchSlot(i),over=DRAG&&DRAG.overBench===i;ctx.fillStyle=over?hsk(80,.4):hsk(84,.1,50);ctx.beginPath();ctx.ellipse(q.x,q.y+hh_*.2,q.w*.38,q.w*.17,0,0,6.283);ctx.fill();if(over){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}}ctx.restore();
  for(let i=0;i<n;i++){const q=benchSlot(i),h=R.bench[i];if(h&&!(DRAG&&DRAG.h===h)){drawHeroAt(h,q.x,q.y+hh_*.22,q.w*1.14);drawHeroItems(h,q.x,q.y-hh_*.5,q.w*1.05)}}
  drawItems();
  // rune stones waiting to be placed
  drawRuneRack();R.stones.forEach((st,i)=>{if(i>3||DRAG&&DRAG.stone===i)return;const p=stoneSlot(i);drawStone(st,p.x,p.y,p.s)})}
// a rune stone: a hexagon that glows in the colour of its kind, the kind's symbol on its shoulder
function drawStone(st,x,y,s){const v=stV(st),K=RKIND[stK(st)],col=K?K.col:'#9cc4ff',q=hsOf(col),gl=glow(K?K.rgb:'120,170,255');ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.8;if(gl)ctx.drawImage(gl,x-s,y-s,s*2,s*2);ctx.restore();
  hexI(x,y,s*.6);const g=ctx.createLinearGradient(0,y-s*.6,0,y+s*.6);g.addColorStop(0,`hsl(${q[0]},${Math.round(q[1]*70)}%,46%)`);g.addColorStop(1,`hsl(${q[0]},${Math.round(q[1]*70)}%,20%)`);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=mixHex(col,'#ffffff',.35);ctx.lineWidth=1.5;ctx.stroke();ink('×'+v,x,y+1,s*.56,'#fff',{thin:1});
  if(K&&K.icn){const r=s*.25,gx=x+s*.42,gy=y-s*.4;ctx.fillStyle=col;ctx.beginPath();ctx.arc(gx,gy,r,0,6.283);ctx.fill();drawIcon(K.icn,gx,gy,r*1.45,`hsl(${q[0]},70%,14%)`)}}
// stones sit centred in the rack: one in the middle, two side by side, three or four in a square
function stoneSlot(i){const B=bottomLayout(),n=Math.min(4,R.stones.length),col=i%2,row=((i/2)|0)%2,cx=B.Rr-B.runeW/2,cy=B.iy-B.s*.06,d=B.s*.56;
  if(n<=1)return{x:cx,y:cy,s:B.s*.95};if(n===2)return{x:cx+(col?d:-d),y:cy,s:B.s*.95};if(n===3&&i===2)return{x:cx,y:cy+d,s:B.s*.95};return{x:cx+(col?d:-d),y:cy+(row?d:-d),s:B.s*.95}}
function drawRuneRack(){const B=bottomLayout(),s=B.s,x0=B.Rr-B.runeW-s*.06,y0=B.iy-s*1.22,w=B.runeW+s*.12;ctx.save();tray(x0,y0,w,s*2.44,R.stones.length>0);if(!R.stones.length)drawIcon('rune',x0+w/2,y0+s*1.22,s*.95,hsk(86,.3));ctx.restore()}

const FXOK=()=>ATOK>0;
// sprite particles that make each spell type look different
function spellFx(f,x,y,r,p,a){if(!FXOK())return;const n=f.k==='nova'?6:8,seed=(f.x*7+f.y*3)|0;
  for(let i=0;i<n;i++){const an=i/n*6.283+seed,d=r*(.25+.6*((i*37+seed)%10)/10),px=x+Math.cos(an)*d,py=y+Math.sin(an)*d*VY;
    if(f.k==='fire'){const h=r*.5*(1-p*.4);dspr(i%2?'fire_01':'flame_02','#ff8a2a',px,py-h*.45-p*r*.25,h*.8,h,0,a,1)}
    else if(f.k==='roots'){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=i%2?'#5aa83a':'#8ad05a';ctx.lineWidth=Math.max(2,r*.05);ctx.lineCap='round';const g=Math.min(1,p*3)*r*.35;ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+Math.cos(an*3)*g*.5,py-g*.6,px+Math.cos(an)*g*.3,py-g);ctx.stroke();ctx.restore()}
    else if(f.k==='hex'){dspr('twirl_01','#b070ff',px,py-r*.15,r*.45,r*.45,TIME*4+i,a*.8,1)}
    else if(f.k==='ice'){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=i%2?'#e8f8ff':'#9ad8ff';ctx.strokeStyle='#4a8ab8';ctx.lineWidth=1;const hgt=r*.32*Math.min(1,p*4);ctx.beginPath();ctx.moveTo(px-r*.06,py);ctx.lineTo(px,py-hgt);ctx.lineTo(px+r*.06,py);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
    else if(f.k==='poison'){dspr(i%2?'smoke_04':'circle_05','#9ad04a',px,py-r*.15-p*r*.25,r*.4,r*.4,TIME+i,a*.7,0)}
    else{dspr(i%2?'star_06':'spark_05',f.col,px,py-r*.2-p*r*.3,r*.3,r*.3,TIME*3+i,a,1)}}
  if(f.k==='hex'||f.k==='nova')dspr('circle_05',f.col,x,y,r*2.2*(.6+.4*p),r*2.2*(.6+.4*p)*VY,0,a*.8,1)}
// a monster's last moment: it tips over, sinks and fades
function drawCorpse(f,x,y,p,a){const size=ss(T*1.42*(f.sz||1))*(f.boss?1.15:1),[nw,na,nd]=monCells(f.mk),fly=f.fly?ss(T*.55)*(1-Math.min(1,p*1.6)):0;
  if(nd){const fs=size*MDF,fr=frame('m_'+f.mk,160,nw+na+clamp((p*1.5*nd)|0,0,nd-1),fs*DPR);if(!fr)return;ctx.save();ctx.globalAlpha=p<.6?1:Math.max(0,1-(p-.6)/.4);ctx.translate(x,y-fly);if(f.face<0)ctx.scale(-1,1);ctx.drawImage(fr,-fs/2,-fs*(.5+.36/MDF),fs,fs);ctx.restore();return}
  const fr=frame('m_'+f.mk,160,0,size*DPR);if(!fr)return;
  ctx.save();ctx.globalAlpha=a*a;ctx.translate(x,y-fly+p*size*.12);ctx.rotate((f.face<0?-1:1)*Math.min(1,p*2.2)*1.25);if(f.face<0)ctx.scale(-1,1);ctx.drawImage(fr,-size/2,-size*.86,size,size);ctx.restore()}
