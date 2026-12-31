(()=>{
// ---------- core: helpers, canvas, settings, saved progress, sprite sheets ----------
/*@@BUILD@@*/
const $=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=a=>a[(Math.random()*a.length)|0],lerp=(a,b,t)=>a+(b-a)*t;
const fmt=n=>{n=Math.round(n);const a=Math.abs(n);return a>=1e9?(n/1e9).toFixed(1)+'B':a>=1e6?(n/1e6).toFixed(1)+'M':a>=1e4?(n/1e3).toFixed(1)+'K':String(n)};
const mk=(w,h)=>{if(typeof document==='undefined'||!document.createElement)return null;const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
// field: a COLS x ROWS board of pointy-top hexes (odd rows shifted right by half a hex), T world units between hex centres.
// Monsters enter on the left and walk to the keep on the right.
const COLS=16,ROWS=10,T=64,RS=T*.866,FW=(COLS+.5)*T,FH=(ROWS-1)*RS+T,VY=.62,HR=T/1.732;
const hx=(c,r)=>(c+.5+(r&1)*.5)*T,hy=r=>r*RS+T/2;
const NBO=[[[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[-1,0]],[[1,0],[1,-1],[1,1],[0,-1],[0,1],[-1,0]]];
function nbrs(c,r){const o=[];for(const [dc,dr] of NBO[r&1]){const nc=c+dc,nr=r+dr;if(nc>=0&&nr>=0&&nc<COLS&&nr<ROWS)o.push([nc,nr])}return o}
// the hex under a world point (null off the board)
function cellOf(x,y){let best=null,bd=1e9;const r0=Math.round((y-T/2)/RS);for(let r=r0-1;r<=r0+1;r++){if(r<0||r>=ROWS)continue;const c0=Math.round(x/T-.5-(r&1)*.5);for(let c=c0-1;c<=c0+1;c++){if(c<0||c>=COLS)continue;const d=(hx(c,r)-x)**2+(hy(r)-y)**2;if(d<bd){bd=d;best=[c,r]}}}return best&&bd<=HR*HR?best:null}
// hex outline in screen space (pointy top), optionally lifted
// hex outline in screen space with an optional lift (always straight up on screen); upright mode
function hexPathS(g,c,r,k,lift){const x=hx(c,r),y=hy(r),R_=HR*(k||1);g.beginPath();for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,p=scr(x+Math.cos(a)*R_,y+Math.sin(a)*R_);i?g.lineTo(p[0],p[1]-(lift||0)):g.moveTo(p[0],p[1]-(lift||0))}g.closePath()}
function hexPath(g,c,r,k,lift){const x=hx(c,r),y=hy(r),R_=HR*(k||1);g.beginPath();for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,px=sx(x+Math.cos(a)*R_),py=sy(y+Math.sin(a)*R_)-(lift||0);i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()}
const cv=$('cv'),ctx=cv&&cv.getContext?cv.getContext('2d',{alpha:false}):null; // opaque: the board always covers it, so the browser need not blend it with the page
let CVNEW=1,W=0,H=0,DPR=1,VIEW={s:1,ox:0,oy:0,px:0,py:0},VB={s:1,ox:0,oy:0,px:0,py:0},ZM={z:0,x:0,y:0},ROT=0,FB={l:0,r:0,b:0};
let SET={music:.6,sfx:.7,shake:1,nums:1,quality:'auto',speedPref:1,fps:false,cine:1};
try{const m=JSON.parse(localStorage.getItem('runewarden-settings')||'null');if(m)Object.assign(SET,m)}catch(e){}
const saveSet=()=>{try{localStorage.setItem('runewarden-settings',JSON.stringify(SET))}catch(e){}};
let META={gems:0,best:0,runs:0,res:{},ach:{},seen:{},wins:0,bestEndless:0,kills:0};
// kept twice: the second copy is written once a start and once a run, and read when the first is gone or broken (more copies outside the page: 09c-vault.js)
for(const k of ['runewarden-meta','runewarden-meta-b']){let ok=0;try{const m=JSON.parse(localStorage.getItem(k)||'null');if(m&&typeof m==='object'){META=Object.assign(META,m);ok=1}}catch(e){}if(ok)break}
if(!META.born)META.born=Date.now();
const keepB=()=>{try{localStorage.setItem('runewarden-meta-b',JSON.stringify(META))}catch(e){}};
const saveMeta=()=>{META.t=Date.now();try{const s=JSON.stringify(META);localStorage.setItem('runewarden-meta',s);toVault('game',s)}catch(e){}};
const rank=id=>META.res[id]||0;
const LQ=()=>SET.quality==='low'||(SET.quality==='auto'&&PERF.low);
// ---------- how sharp the board is drawn, and whether it keeps its effects ----------
// On Auto the game finds out by itself what the phone can hold (until build 52 one slow stretch, even while loading, left the board
// at a third of the phone's sharpness without any effects for the rest of the evening). pace() looks at 90 pictures in a row, only while the board is
// drawn and nothing is loading, and goes by the middle one. Too slow: less sharp, step by step; if that gains nothing, the phone simply shows no more
// pictures than that (a battery saver holds it at 30), and it goes back to sharp. Effects go last. When all is smooth for a while it tries one step up.
const QSHARP=[3,2.5,2,1.5],PERF={low:false,lv:0,b:[],s:0,t0:0,good:0,max:0};let FPSV=60;
const sharpest=()=>SET.quality==='low'?1.5:SET.quality==='high'?3:QSHARP[PERF.lv];
function paceStart(){const n=typeof navigator!=='undefined'?navigator:{};PERF.lv=clamp(SET.ql??((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=3?2:0),0,3);PERF.low=!!SET.qe}
function paceTo(lv,low){const P=PERF,was=P.lv;P.lv=lv;P.low=!!low;P.b.length=0;P.s=0;P.t0=performance.now();if(was!==lv||low!==undefined)resize()}
function paceKeep(){if(SET.ql!==PERF.lv||!!SET.qe!==PERF.low){SET.ql=PERF.lv;SET.qe=PERF.low?1:0;saveSet()}}
function pace(dt,now){const P=PERF;if(SET.quality!=='auto'||!(dt>0))return;if(now-SPR.t<1500||now-P.t0<1200){P.b.length=0;P.s=0;return}
  P.b.push(dt);P.s+=dt;if(P.b.length<90&&!(P.s>4&&P.b.length>=24))return;const m=P.b.sort((a,b)=>a-b)[P.b.length>>1]*1000,q=P.try;P.b=[];P.s=0;
  if(q){if(q.k==='up'){P.try=null;if(m>q.m*1.2){P.max=q.lv;if(q.low)P.fx=1;paceTo(q.lv,q.low)}else paceKeep();return}
    if(m<=q.m*.88){P.try=null;paceKeep()}else if(q.k==='down'){if(q.n<2&&P.lv<3){q.n++;paceTo(P.lv+1,P.low);return}P.try=null;P.flat=q.m;paceTo(q.lv,P.low);if(q.m>38&&!P.low){P.try={k:'fx',m:q.m};paceTo(q.lv,true)}return}
    else{P.try=null;P.flat=q.m;paceTo(P.lv,false);return}}
  if(m>25){P.good=0;if(P.flat&&m<P.flat*1.2)return;if(P.lv<3){P.try={k:'down',lv:P.lv,m,n:1};paceTo(P.lv+1,P.low)}else if(!P.low){P.try={k:'fx',m};paceTo(P.lv,true)}}
  else if(m<18.2){if(++P.good>=4&&!(R&&R.phase==='wave')){P.good=0;if(P.low&&!P.fx){P.try={k:'up',lv:P.lv,m,low:true};paceTo(P.lv,false)}else if(P.lv>P.max){P.try={k:'up',lv:P.lv,m,low:P.low};paceTo(P.lv-1,P.low)}}}
  else P.good=0}
// Two layouts. Landscape: the road runs left to right. Portrait (ROT): the same field turned so monsters come in at the top
// and the keep stands at the bottom. Field coordinates never change; only the view does.
// sx/sy map field x/y into "layout space"; in landscape that is the screen. In portrait, ground art (hexes, rings, roads) is drawn
// in layout space through gnd(), which swaps the axes; anything that stands upright (sprites, text, bars) uses scr() for its
// anchor and is drawn with upr(), so it never turns sideways.
function resize(){if(!cv)return;W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;DPR=Math.min(sharpest(),window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);CVNEW=1;
  const rot=H>W*1.05?1:0;if(rot!==ROT){ROT=rot;ZM.z=0;ZM.u=0;if(typeof document!=='undefined'&&document.body)document.body.classList.toggle('port',!!ROT)}
  // a phone held sideways: the shop moves to a column on the right, so the board gets the full height and nothing lies on top of it
  const sd=!ROT&&H<=480;if(typeof document!=='undefined'&&document.body&&document.body.classList.contains('side')!==sd)document.body.classList.toggle('side',sd);
  if(typeof measure==='function')measure();
  // behind the menu the island hangs free: upright between the title and the buttons, sideways on the right half of the screen
  if(UI.menu){const nw=ROT?FH+T*1.1:FW+T*3,nh=ROT?(FW+T*1.6)*VY+T*3.7:FH*VY+T*1.55,a=ROT?{x:-W*.04,y:H*.15,w:W*1.08,h:H*.52}:{x:W*.37,y:H*.12,w:W*.6,h:H*.8},s=Math.min(a.w/nw,a.h/nh);VB.s=s;
    if(ROT){VB.ox=VB.oy=0;VB.px=a.x+(a.w-nw*s)/2+T*.6*s;VB.py=a.y+(a.h-nh*s)/2+T*.95*VY*s}else{VB.px=VB.py=0;VB.ox=a.x+(a.w-nw*s)/2+T*1.15*s;VB.oy=a.y+(a.h-nh*s)/2+T*.5*s}
    FB={l:0,r:W,b:H+400};ZM.z=1;ZM.x=ZM.y=0;applyZoom();ZM.z=0;if(typeof bgDirty!=='undefined')bgDirty=1;return}
  if(ROT){// portrait: the field fills the width; the spawn sits above it, the keep and the bench strip below
    const top=(UI.topH||80)+4,bot=(UI.shopH||120)+4,availW=W-12,availH=H-top-bot-4;
    const nw=FH+T*1.1,nh=(FW+T*1.6)*VY+T*4,s=Math.min(availW/nw,availH/nh);VB.s=s;VB.ox=VB.oy=0;VB.px=6+(availW-nw*s)/2+T*.6*s;VB.py=top+(availH-nh*s)/2+T*.95*VY*s;
    FB={l:VB.px-T*.1*s,r:VB.px+(FH+T*.1)*s,b:VB.py+(FW+T*.62)*s*VY+T*1.3*s}}
  else{// fit the field (plus room for the keep, the spawn portal and the bench strip) between the top bar and the shop
    const short=H<=430,top=short?38:46,bot=(sd?0:UI.shopH||120)+4,side=short||W<700?62:176,availW=W-side-16-(sd?UI.shopW||150:0),availH=H-top-bot-4;
    const nw=FW+T*3,nh=FH*VY+T*(sd?3:1.55),s=Math.min(availW/nw,availH/nh);VB.s=s;VB.ox=side+8+(availW-nw*s)/2+T*1.15*s;VB.oy=top+(availH-nh*s)/2+T*.5*s;VB.px=VB.py=0;
    FB={l:VB.ox-T*.1*s,r:VB.ox+(FW+T*.1)*s,b:VB.oy+FH*s*VY}}
  // phones start zoomed in so heroes are big; the zoom button shows the whole board
  // (until the player moves the view it follows the layout: a taller shop pushes the castle up instead of covering its health)
  if(!(ZM.z>0)||!ZM.u){if(!(ZM.z>0))ZM.z=defZoom();ZM.x=ZM.y=0;centreZoom()}applyZoom();
  if(ROT&&typeof bottomLayout==='function'&&typeof R!=='undefined'&&R&&typeof document!=='undefined'&&document.documentElement){const B=bottomLayout(),q=document.documentElement.style;q.setProperty('--acX',Math.round((B.L+B.rackW+B.Rr-B.runeW)/2)+'px');q.setProperty('--acY',Math.round(B.iy)+'px')}
  if(typeof bgDirty!=='undefined')bgDirty=1}
// (the zoom is remembered per layout: upright phones start zoomed in, sideways shows the whole board)
const defZoom=()=>clamp(ROT?SET.zoom||(Math.min(W,H)<=500?1.3:1):SET.zoomL||1,1,ZMAX);
function keepZoom(){ZM.u=1;SET[ROT?'zoom':'zoomL']=ZM.z;saveSet()}
const ZMAX=2.4;
const sx=x=>VIEW.ox+x*VIEW.s,sy=y=>VIEW.oy+y*VIEW.s*VY,ss=v=>v*VIEW.s;
// field point -> screen point, in either layout
const scr=(x,y)=>ROT?[VIEW.px+y*VIEW.s,VIEW.py+x*VIEW.s*VY]:[VIEW.ox+x*VIEW.s,VIEW.oy+y*VIEW.s*VY];
// screen point -> field point
const unscr=(px,py)=>ROT?{x:(py-VIEW.py)/(VIEW.s*VY),y:(px-VIEW.px)/VIEW.s}:{x:(px-VIEW.ox)/VIEW.s,y:(py-VIEW.oy)/(VIEW.s*VY)};
// drawing modes: BASEM is the frame's base transform (pixel ratio and screen shake)
let BASEM=[1,0,0,1,0,0];
function upr(g,m){m=m||BASEM;(g||ctx).setTransform(m[0],m[1],m[2],m[3],m[4],m[5])}
function gnd(g,m){g=g||ctx;upr(g,m);if(ROT)g.transform(0,VY,1/VY,0,VIEW.px,VIEW.py)}
// the field's corners on screen (current zoom)
function fieldBox(pad){pad=pad||0;const a=scr(-pad,-pad),b=scr(FW+pad,FH+pad);return{l:Math.min(a[0],b[0]),r:Math.max(a[0],b[0]),t:Math.min(a[1],b[1]),b:Math.max(a[1],b[1])}}
// the bench and racks don't zoom
const bsx=x=>VB.ox+x*VB.s,bsy=y=>VB.oy+y*VB.s*VY,bss=v=>v*VB.s;
function applyZoom(){if(ZM.z<=1.001){ZM.z=1;ZM.x=ZM.y=0}
  const setV=()=>{VIEW.s=VB.s*ZM.z;VIEW.ox=VB.ox+(ROT?0:ZM.x);VIEW.oy=VB.oy+(ROT?0:ZM.y);VIEW.px=VB.px+(ROT?ZM.x:0);VIEW.py=VB.py+(ROT?ZM.y:0)};setV();
  // keep the middle of the screen on the field
  if(ZM.z>1){const cx=W/2,cy=H/2,F=fieldBox();if(F.l>cx)ZM.x-=F.l-cx;if(F.r<cx)ZM.x+=cx-F.r;if(F.t>cy)ZM.y-=F.t-cy;if(F.b<cy)ZM.y+=cy-F.b;setV()}
  if(typeof bgDirty!=='undefined')bgDirty=1}
// zoom keeping the field point under (mx,my) still
function zoomAt(mx,my,z){const w=unscr(mx,my);ZM.z=clamp(z,1,ZMAX);const s=VB.s*ZM.z;
  if(ROT){ZM.x=mx-VB.px-w.y*s;ZM.y=my-VB.py-w.x*s*VY}else{ZM.x=mx-VB.ox-w.x*s;ZM.y=my-VB.oy-w.y*s*VY}applyZoom()}
// start a zoomed view on the part of the field nearest the keep
function centreZoom(){if(ZM.z<=1)return;const z=ZM.z;ZM.z=1;applyZoom();const c=scr(FW*.55,FH/2);zoomAt(c[0],c[1],z);
  // upright: keep the castle in view just above the bench; the far end of the road scrolls under the top bar
  if(ROT){const kb=scr(FW+T*.62,FH/2)[1]+ss(T*1.3)+13;ZM.y+=FB.b-kb;applyZoom()}}
function panBy(dx,dy){if(ZM.z<=1)return;ZM.u=1;ZM.x+=dx;ZM.y+=dy;applyZoom()}
const UI={shopH:150,topH:80,shopW:0,topB:80,menu:0};
// ---------- sprite sheets rendered offline from CC0 3D models (gfx/) ----------
const SPR={img:{},st:{},cache:{},t:-1e9};
function sheet(name){const s=SPR.st[name];if(s===1)return SPR.img[name];if(s!==undefined)return null;if(typeof Image==='undefined'||!document.createElement){SPR.st[name]=-1;return null}
  SPR.st[name]=0;SPR.t=performance.now();const im=new Image();im.onload=()=>{SPR.st[name]=1;SPR.t=performance.now();if(typeof onSheet==='function')onSheet(name)};im.onerror=()=>{SPR.st[name]=-1};im.src='gfx/'+name+(LANDF[name]||name.startsWith('sky_')?'.webp':'.png');SPR.img[name]=im;return null}
// heroes too big for their cell (an axe, a hood, a tail runs off its edge): that edge fades instead of being cut with a ruler. l, r, t: which one
const HCUT={h_archmage:'t',h_berserker:'rt',h_bull:'lr',h_destrier:'l',h_druid:'rt',h_duelist:'lrt',h_husky:'lr',h_orcraider:'rt',h_rotking:'rt',h_storm:'rt',h_thorn:'t',h_tiefling:'rt',h_warlord:'rt',h_wyrm:'lt'};
// a frame, downscaled once to the size it is drawn at (cached per 8px bucket)
// how many cells a character sheet has (0 until it loads)
function cells(name){const im=sheet(name);return im&&im.naturalHeight?Math.round(im.naturalWidth/im.naturalHeight):0}
// character sheets are square cells in one row, so the cell size is the sheet's height (older 160px sheets still work)
function frame(name,cell,i,want){const im=sheet(name);if(!im)return null;if(im.naturalHeight&&name[1]==='_')cell=im.naturalHeight;const b=Math.max(16,Math.min(cell,Math.ceil(want/8)*8)),key=name+'|'+i+'|'+b;let c=SPR.cache[key];if(c)return c;
  c=mk(b,b);if(!c)return null;const g=c.getContext('2d');if(!g||!g.drawImage)return null;g.imageSmoothingQuality='high';
  let src=im,sx0=i*cell,sw=cell;while(sw/2>=b*1.3){const h=Math.round(sw/2),t=mk(h,h),tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(src,sx0,0,sw,sw,0,0,h,h);src=t;sx0=0;sw=h}
  g.drawImage(src,sx0,0,sw,sw,0,0,b,b);{const e=HCUT[name];if(e&&g.createLinearGradient){const k=b*.06;g.globalCompositeOperation='destination-out';for(const [q,x0,y0,x1,y1,X,Y,w_,h_] of [['l',0,0,k,0,0,0,k,b],['r',b,0,b-k,0,b-k,0,k,b],['t',0,0,0,k,0,0,b,k]])if(e.includes(q)){const m=g.createLinearGradient(x0,y0,x1,y1);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(X,Y,w_,h_)}g.globalCompositeOperation='source-over'}}if(Object.keys(SPR.cache).length>900)SPR.cache={};return SPR.cache[key]=c}
// ---------- Kenney CC0 particle textures, tinted on demand ----------
/*@@ASSETS@@*/
const AT={};let ATOK=0;
(function(){if(typeof Image==='undefined')return;const im=new Image();im.onload=()=>{AT.fx=im;ATOK=1};im.src=ATLIMG.fx})();
const TC={};
function tinted(name,col){const key=name+(col||'');if(TC[key]!==undefined)return TC[key];const r=ATLAS.fx[name];if(!r||!AT.fx)return null;const [x,y,w,h]=r,c=mk(w,h);if(!c)return TC[key]=null;const g=c.getContext('2d');if(!g||!g.drawImage)return TC[key]=null;
  g.drawImage(AT.fx,x,y,w,h,0,0,w,h);if(col){g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(AT.fx,x,y,w,h,0,0,w,h)}return TC[key]=c}
function dspr(name,col,x,y,w,h,rot,alpha,add){const c=tinted(name,col);if(!c)return false;const ga=ctx.globalAlpha,go=ctx.globalCompositeOperation;if(add)ctx.globalCompositeOperation='lighter';if(alpha!=null)ctx.globalAlpha=alpha;
  if(rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(c,-w/2,-h/2,w,h);ctx.restore()}else ctx.drawImage(c,x-w/2,y-h/2,w,h);ctx.globalAlpha=ga;ctx.globalCompositeOperation=go;return true}
const GLOW={};function glow(rgb){if(GLOW[rgb])return GLOW[rgb];const c=mk(64,64);if(!c)return null;const g=c.getContext('2d');if(!g||!g.createRadialGradient)return GLOW[rgb]=c;const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,`rgba(${rgb},1)`);gr.addColorStop(.35,`rgba(${rgb},.45)`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOW[rgb]=c}
