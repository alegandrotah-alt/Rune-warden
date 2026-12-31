// ---------- the land: every hex is a rendered tile with the cliff that hangs under it (tools/land/), and so is everything that was built on it ----------
// The tiles of an island are laid from back to front into one picture (ISL), once for every sharpness: whatever lies at the rim shows its cliff by
// itself, whatever lies inside hides it. Sky (SKYB) and island together are what stands still behind everything (BGC): one copy a frame.
// While the view moves the island is only pushed about; it is laid again when the fingers rest. A phone that can't load the pictures gets the
// plain board that still shows where everything is (plainGround).
const LANDB=['crypt','wood','ember','bog','frost','dunes','rift'],PPT=224;
const landOf=a=>LANDB[actD(a).obs??a]||'crypt',landSh=()=>'land_'+landOf(R.act)+(ROT?'_p':'_l');
const LANDOK=()=>!!(R&&SPR.st[landSh()]!==-1&&DOM);
let LK=1,SC={},SCK='',SCN=0,ISL=null,ISIG='',SKYB=null,SSIG='',BGC=null,BGOK=0,BGV='',BGT=0,LCUT={};
// a piece of a sheet at the sharpness the board has now (LK: phone pixels for one pixel of the sheet)
function piece(sh,k,ks){const F=LANDF[sh],f=F&&F[k];if(!f)return null;const id=sh+'|'+k+(ks?'|'+ks:'');let s=SC[id];if(s)return s;const im=sheet(sh);if(!im)return null;const q=(ks||1)*LK;
  const w=Math.max(1,Math.round(f[2]*q)),h=Math.max(1,Math.round(f[3]*q)),c=mk(w,h),g=c&&c.getContext('2d');if(!g||!g.drawImage)return null;let src=im,X=f[0],Y=f[1],a=f[2],b=f[3];
  while(a/2>=w*1.2&&a>24){const n=Math.round(a/2),m=Math.round(b/2),t=mk(n,m),tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(src,X,Y,a,b,0,0,n,m);src=t;X=Y=0;a=n;b=m}
  g.imageSmoothingQuality='high';g.drawImage(src,X,Y,a,b,0,0,w,h);return SC[id]={c,ax:f[4]*w/f[2],ay:f[5]*h/f[3]}}
// how much a piece is stretched: 1 once the view stands still
const ZRT=()=>VIEW.s*DPR*T/PPT/LK;
// stands a piece on the screen point x,y (its own foot there)
function putP(sh,k,x,y,ks,g){const s=piece(sh,k,ks);if(!s)return false;const z=ZRT()/DPR;(g||ctx).drawImage(s.c,x-s.ax*z,y-s.ay*z,s.c.width*z,s.c.height*z);return true}
const PORTR=[[-1,4],[-1,5]];// the rock the monsters' gate stands on
const onHill=(c,r)=>!!(R&&R.field&&R.field.ter&&c>=0&&c<COLS&&r>=0&&r<ROWS&&R.field.ter[r*COLS+c]===1&&LANDOK());
// how far the ground stands up under somebody (high ground is a step of .12 hexes)
function rise_(x,y){const q=cellOf(x,y);if(!q||!onHill(q[0],q[1]))return 0;const d=Math.hypot(x-hx(q[0],q[1]),y-hy(q[1]))/T;return ss(T*.122)*(d<.36?1:Math.max(0,1-(d-.36)/.16))}
const hillOf=h=>onHill(h.c,h.r)?ss(T*.122):0;
function landSum(){const F=R.field;let s=0;for(let i=0;i<F.ter.length;i++)s=(s*31+F.ter[i]*7+(F.land?F.land[i]:1)*3+1)>>>0;for(const g of F.gates||[])s=(s*33+g.c*17+g.r)>>>0;for(const o of F.obs)s=(s*37+o.c*19+o.r*3+o.k)>>>0;return s+(F.rise?'r'+F.rise.length:'')}
const hazeOf=()=>{const o=OM();return o?mixHex(o.sky[1],o.sky[0],.35):{crypt:'#22384f',wood:'#466e72',ember:'#5a2414',bog:'#234238',frost:'#4a6e98',dunes:'#8a6458',rift:'#3a2270'}[landOf(R.act)]};
const LPICK=[0,2,4,1,0,3,2,5,4];
function tileKey(c,r,h){if(c<0||c>=COLS)return c<0?'g'+(h&1?4:0):'k'+(h&1);const t=R.field.ter[r*COLS+c];return t===1?'h'+(h&1):t===2?'m'+(h&1):t===3?'t'+(h&1):t===4?'w0':'g'+LPICK[h%9]}
// a tile whose cliff fades into the haze below
function hazed(sh,k){const id='~'+sh+k;let s=SC[id];if(s)return s;const p=piece(sh,k);if(!p)return null;const c=mk(p.c.width,p.c.height),g=c.getContext('2d'),u=k[0]==='u',hz=hexRGB(hazeOf()),H1=p.c.height,y0=p.ay+(u?.2:.42)*PPT*LK,q=g.createLinearGradient(0,Math.min(y0,H1-2),0,H1);g.drawImage(p.c,0,0);g.globalCompositeOperation='source-atop';q.addColorStop(0,`rgba(${hz},${u?.12:0})`);q.addColorStop(1,`rgba(${hz},${u?.82:.6})`);g.fillStyle=q;g.fillRect(0,0,c.width,H1);return SC[id]={c,ax:p.ax,ay:p.ay}}
function waterTop(){const id='~water'+landSh();if(SC[id])return SC[id];const s=piece(landSh(),'w0');if(!s)return null;const U=PPT*LK,cy=s.ay+U*.062,c=mk(s.c.width,Math.min(s.c.height,Math.ceil(cy+U*.40))),g=c.getContext('2d');g.beginPath();for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,u=Math.cos(a)*U*.5774*.985,v=Math.sin(a)*U*.5774*.985;ROT?g.lineTo(s.ax+v,cy+u*VY):g.lineTo(s.ax+u,cy+v*VY)}g.closePath();g.clip();g.drawImage(s.c,0,0);return SC[id]={c,ax:s.ax,ay:s.ay}}
// how far a hex reaches up on the screen, dx hexes beside its middle (-1: it isn't there any more)
const hexTop=dx=>ROT?dx>.577?-1:VY*(dx<.289?.5:.5*(.577-dx)/.288):dx>.5?-1:VY*.577*(1-dx);
// how fine the island is laid: as the screen shows it, but never finer than its tiles are (zoomed in all the way that was 50 MB for nothing)
const isleK=()=>Math.min(VIEW.s*DPR,PPT/T);
// a big picture gives its memory back at once instead of whenever the browser cleans up
const letGo=c=>{if(c)c.width=c.height=0};
function buildIsland(){const sh=landSh(),b=landOf(R.act),im=sheet(sh);if(!im)return false;const F=R.field,sd=R.seed||0;let K=isleK();LK=K*T/PPT;{const k=[LK.toFixed(5),sh,R.omen||'',R.act].join();if(k!==SCK){SCK=k;SC={};LCUT={}}}// tiles cut to this size stay as long as size, land and light do
  const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(landish(c,r))cells.push([c,r]);for(const q of vland())cells.push(q);if(!UI.menu||1)for(const q of PORTR)cells.push(q);
  const at=(c,r)=>ROT?[hy(r)*K,hx(c,r)*K*VY]:[hx(c,r)*K,hy(r)*K*VY],P=cells.map(([c,r])=>{const p=at(c,r);return{c,r,x:p[0],y:p[1],h:hh(c+3,r+5,sd)}});let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
  const U=T*K;x0=Math.floor(x0-U*1.1);x1=Math.ceil(x1+U*1.1);y0=Math.floor(y0-U*1.0);y1=Math.ceil(y1+U*3.1);const w=x1-x0,h=y1-y0,c=mk(w,h),g=c&&c.getContext('2d');if(!g||!g.createLinearGradient)return false;
  P.sort((p,q)=>p.y-q.y||p.x-q.x);const set=new Set(cells.map(([a,b])=>a*100+b)),dist=new Map(),nb=([a,b])=>[0,1,2,3,4,5].map(i=>edgeNb(a,b,i));
  {let q=cells.filter(p=>nb(p).some(([a,b])=>!set.has(a*100+b)));for(const p of q)dist.set(p[0]*100+p[1],1);for(let i=0;i<q.length;i++)for(const n of nb(q[i])){const k=n[0]*100+n[1];if(set.has(k)&&!dist.has(k)){dist.set(k,dist.get(q[i][0]*100+q[i][1])+1);q.push(n)}}}
  const lay=(s,x,y)=>g.drawImage(s.c,Math.round(x-x0-s.ax),Math.round(y-y0-s.ay));
  // rock that hangs from the middle of the island, then the tiles from back to front
  for(const p of P){const d=dist.get(p.c*100+p.r)||1;if(d<2)continue;const s=hazed(sh,'u'+(p.h>>>4)%4);if(s)lay(s,p.x,p.y+U*.35*Math.min(d,4))}
  for(const p of P){const k=tileKey(p.c,p.r,p.h),s=hazed(sh,k)||hazed(sh,'g0');p.k=k;if(s)lay(s,p.x,p.y+(k==='w0'||k[0]==='k'?0:((p.h>>>9)%7-3)*.0055*U))}
  const m=mk(w,h);m.getContext('2d').drawImage(c,0,0);
  // the land is not one colour: patches of light and shade, brighter towards the light, tinted by an omen
  // (the patches are soft, so they are gathered in a picture of a sixth of the size and laid on in one go)
  {const f=6,q=mk(w/f,h/f),z=q.getContext('2d');z.scale(1/f,1/f);for(let i=0;i<26;i++){const p=P[hh(i,71,sd)%P.length],r=U*(1.2+(hh(i,73,sd)%100)/60),x=p.x-x0,y=(p.y-y0)/VY,d=i%5<3,v=d?'0,0,0':'255,244,214',l=z.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,`rgba(${v},${d?.42:.30})`);l.addColorStop(1,`rgba(${v},0)`);z.save();z.scale(1,VY);z.fillStyle=l;z.fillRect(x-r,y-r,r*2,r*2);z.restore()}
   g.globalCompositeOperation='soft-light';g.drawImage(q,0,0,q.width*f,q.height*f)}
  // soft-light also touches what is empty: cut it back to the land (its shape was kept)
  g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation='source-atop';
  {const q=g.createLinearGradient(0,0,w*.7,h*.75);q.addColorStop(0,'rgba(255,240,205,.10)');q.addColorStop(.45,'rgba(255,240,205,0)');q.addColorStop(1,'rgba(4,8,24,.20)');g.fillStyle=q;g.fillRect(0,0,w,h)}
  const o=OM();if(o){// (an omen colours the land; only the moonless one also takes its light)
    const t=hexRGB(mixHex('#ffffff',o.sky[1],.55)).split(',').map(Number),k=R.omen==='moonless'?1:248/Math.max(...t);g.globalCompositeOperation='multiply';g.globalAlpha=.62;g.fillStyle=`rgb(${t.map(v=>Math.min(255,Math.round(v*k))).join()})`;g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation='source-atop'}
  letGo(m);
  // water: the sky lies on it, the bank throws a soft shadow on it, and a thin line of foam runs along the bank
  const WP=P.filter(p=>p.k==='w0').map(p=>{const pts=[];for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,vx=hx(p.c,p.r)+Math.cos(a)*HR,vy=hy(p.r)+Math.sin(a)*HR;pts.push(ROT?[vy*K-x0,vx*K*VY-y0+U*.062]:[vx*K-x0,vy*K*VY-y0+U*.062])}return{p,pts,cx:p.x-x0,cy:p.y-y0+U*.062}});
  if(WP.length){const E=[[],[]],sk=hexRGB(mixHex((o||actD(R.act)).sky[1],'#dff2ff',.42));g.save();g.beginPath();for(const w_ of WP){w_.pts.forEach((v,i)=>{const X=w_.cx+(v[0]-w_.cx)*1.01,Y=w_.cy+(v[1]-w_.cy)*1.01;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath()}g.save();g.clip();{const wt=waterTop(),k=1.035;if(wt)for(const w_ of WP)g.drawImage(wt.c,w_.p.x-x0-wt.ax*k,w_.p.y-y0-U*.062*(k-1)-wt.ay*k,wt.c.width*k,wt.c.height*k)}g.restore();g.fillStyle=`rgba(${sk},.21)`;g.fill();g.clip();
    for(const {p,pts,cx,cy} of WP)for(let i=0;i<6;i++){const n=edgeNb(p.c,p.r,i),land=set.has(n[0]*100+n[1]);if(!land||n[0]>=0&&n[0]<COLS&&F.ter[n[1]*COLS+n[0]]===4)continue;const A=pts[i],B=pts[(i+1)%6];E[(A[1]+B[1])/2<cy+1?0:1].push([A,B,cx,cy,p.h+i*2])}
    g.lineCap='round';g.lineJoin='round';for(const [L,k,al] of [[E[0],1,.15],[E[1],.42,.10]])for(let j=1;j<=6;j++){g.strokeStyle=`rgba(0,8,20,${al})`;g.lineWidth=U*.115*j*k;g.beginPath();for(const [A,B] of L){g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke()}
    g.strokeStyle='rgba(226,244,255,.34)';g.lineWidth=Math.max(1,U*.016);g.beginPath();for(const [A,B,cx,cy,h] of E[0].concat(E[1]))for(let j=0;j<=7;j++){const u=j/7,w_=.13+.035*Math.sin(j*2.4+h%9),x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u,X=x+(cx-x)*w_,Y=y+(cy-y)*w_;j?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();g.restore()}
  // water at the rim falls into the sky, down to where land in front of it hides it
  const FL=[];for(const {p,pts,cx,cy} of WP)for(let i=0;i<6;i++){const n=edgeNb(p.c,p.r,i);if(set.has(n[0]*100+n[1]))continue;let A=pts[i],B=pts[(i+1)%6];if((A[1]+B[1])/2<=cy+1||Math.abs(A[0]-B[0])<U*.2)continue;if(A[0]>B[0])[A,B]=[B,A];
    const lim=(x,y)=>{let l=2.1*U;for(const q of P){const qy=q.y-y0;if(qy<=cy+2)continue;const t=hexTop(Math.abs(x-(q.x-x0))/U);if(t>=0)l=Math.min(l,qy+(q.k==='w0'?U*.062:0)-t*U-y)}return Math.max(0,l)},e=(B[0]-A[0])*.04,l0=lim(A[0]+e,A[1]),l1=lim(B[0]-e,B[1]);if(Math.max(l0,l1)>U*.08)FL.push([A[0],A[1],B[0],B[1],l0,l1])}
  for(const f of FL){const near=(x,y,i)=>FL.some(q=>q!==f&&Math.abs(q[i]-x)<U*.03&&Math.abs(q[i+1]-y)<U*.03);f.push(near(f[0],f[1],2),near(f[2],f[3],0))}// which sides go on in the next sheet of water
  // what stands here throws its shadow once and for all; the wells of the other gates are part of the ground
  const drop=(s_,k,x,y,ks)=>{const s=piece(s_,k,ks);if(s)lay(s,x,y)};
  for(const q of F.gates||[])if(q.k!=='west'){const p=at(q.c,q.r);g.globalCompositeOperation='source-over';drop('works','well',p[0],p[1]);g.globalCompositeOperation='source-atop'}
  for(const q of F.obs){const p=at(q.c,q.r),l=F.ter[q.r*COLS+q.c]===1?U*.122:0;drop('obs_'+(LANDB[q.a??R.act]||b),'s'+q.k%6,p[0],p[1]-l)}
  {const [a,b_]=[hy(4)*.5+hy(5)*.5,FW+T*.62],p=ROT?[a*K,b_*K*VY]:[b_*K,a*K*VY];drop('keep_blue','s',p[0],p[1]+(ROT?.75:.5)*U-U*.35,KEEPK);const G=gateSpot(),e=ROT?[G[1]*K,G[0]*K*VY]:[G[0]*K,G[1]*K*VY];drop('works','gate_'+(ROT?'P':'L')+'_s',e[0],e[1],GATEK);g.globalCompositeOperation='source-over';drop('works','gate_'+(ROT?'P':'L'),e[0],e[1],GATEK)}
  let lo=-1e9;for(const p of P)lo=Math.max(lo,p.y);ISL={c,K,x0,y0,lo,P,FL,all:!!(sheet('works')&&sheet('obs_'+b)&&sheet('keep_blue'))};return true}
const KEEPK=.80,GATEK=.86,gateSpot=()=>[-T*.55,(hy(4)+hy(5))/2];
// ---- the sky ----
// where the sun of a land stands in its picture (as tools/land/sky.c has it): from the left, from the top, how big, its colour
const SUNS={crypt:[.608,.157,.030,'#dbe9ff'],bog:[.400,.189,.030,'#e8f4c4'],wood:[.612,.199,.028,'#ffe9b4'],frost:[.392,.220,.022,'#ffeedd'],ember:[.604,.252,.036,'#ffb070'],dunes:[.612,.226,.032,'#ffe2b4'],rift:[.396,.178,.034,'#ffc4f6']};
function buildSky(){const b=landOf(R.act),im=sheet('sky_'+b);SKYLATE=0;const c=paintSky(Math.min(DPR,1.5),1);if(c)SKYB={c,ok:!!im&&!SKYLATE}}
// q: how sharp; far: with islands in the distance (not behind the act map, where every isle is a room)
function paintSky(q,far){const w=Math.max(2,Math.round(W*q)),h=Math.max(2,Math.round(H*q)),c=mk(w,h),g=c&&c.getContext('2d');if(!g||!g.createLinearGradient)return null;const o=OM(),map=!far;if(o){const S=omenSpot(map),hy=(S.y+S.r*(map?.62:.30))*q,D=Math.max(w*(ROT?2:1),(h-hy)/.66,ROT?0:hy/.31);skyOn(g,w,h,D,(w-D)/2,hy-D*.32,far,{o});if(!omenRise(g,R.omen,S.x*q,S.y*q,S.r*q,w,h,hy))SKYLATE=1}else{const D=ROT?h*1.02:Math.max(w,h*1.4);skyOn(g,w,h,D,(w-D)/2,ROT?-h*.01:h*.33-D*.315,far)}
  // the picture steps back behind the island, the bars above and the shop below
  const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(4,8,18,.30)');v.addColorStop(.3,'rgba(4,8,18,.10)');v.addColorStop(.62,'rgba(4,8,18,.16)');v.addColorStop(1,'rgba(4,8,18,.55)');g.fillStyle=v;g.fillRect(0,0,w,h);return c}
// D: how big the square picture is drawn, ox, oy: where (its horizon lies at .32 of its height). false while it isn't there yet
let SKYLATE=0,SKYNEW=0;// a picture came too late for the sky, a new one has arrived
function skyOn(g,w,h,D,ox,oy,far,q){const b=landOf(R?R.act:0),im=sheet('sky_'+b),A=actD(R?R.act:0),o=q?q.o:OM();
  const s0=g.createLinearGradient(0,0,0,h);s0.addColorStop(0,(o||A).sky[0]);s0.addColorStop(1,(o||A).sky[1]);g.fillStyle=s0;g.fillRect(0,0,w,h);if(!im)return false;
  g.imageSmoothingQuality='high';if(oy>2){const t=mk(w,Math.ceil(D*.3)),e=t.getContext('2d');e.imageSmoothingQuality='high';e.drawImage(im,ox,0,D,D);e.globalCompositeOperation='destination-in';const k=e.createLinearGradient(0,0,0,D*.2);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(1,'rgba(0,0,0,1)');e.fillStyle=k;e.fillRect(0,0,w,t.height);const cut=Math.round(oy+D*.25);g.save();g.beginPath();g.rect(0,cut,w,h);g.clip();g.drawImage(im,ox,oy,D,D);g.restore();g.save();g.beginPath();g.rect(0,0,w,cut);g.clip();g.drawImage(t,0,oy);g.restore()}else g.drawImage(im,ox,oy,D,D);
  if(o){// an omen gives the clouds its own colours
    g.globalCompositeOperation='color';const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,o.sky[0]);k.addColorStop(.35,o.sky[1]);k.addColorStop(1,mixHex(o.sky[1],o.sky[0],.4));g.fillStyle=k;g.fillRect(0,0,w,h);g.globalCompositeOperation='multiply';g.globalAlpha=.5;g.fillStyle=mixHex('#ffffff',o.sky[1],.5);g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  else{const S=SUNS[b],x=ox+D*S[0],y=oy+D*S[1],r=D*S[2],rgb=hexRGB(S[3]),wh=hexRGB(mixHex(S[3],'#ffffff',.65)),night=b==='crypt'||b==='bog'||b==='rift',rad=(x,y,r0,r1,c1,c2,k)=>{const z=g.createRadialGradient(x,y,r0,x,y,r1);z.addColorStop(0,c1);z.addColorStop(1,c2);g.fillStyle=z;g.fillRect(x-r1,y-r1,r1*2,r1*2)};
    g.globalCompositeOperation='screen';for(const [k,a] of night?[[8,.20],[2.6,.26],[1.25,.30]]:[[10,.30],[3.6,.42],[1.5,.6]])rad(x,y,0,r*k,`rgba(${rgb},${a})`,`rgba(${rgb},0)`);g.globalCompositeOperation='source-over';rad(x,y,r*(night?.64:.5),r*(night?.67:.66),`rgba(${wh},1)`,`rgba(${wh},0)`);
    // at night it is a moon: its far side in shade, a few soft seas
    if(night){g.save();g.beginPath();g.arc(x,y,r*.665,0,6.283);g.clip();const dk=hexRGB(mixHex(S[3],A.sky[0],.62));const z=g.createRadialGradient(x-r*.26,y-r*.28,r*.30,x-r*.10,y-r*.10,r*.86);z.addColorStop(0,`rgba(${dk},0)`);z.addColorStop(1,`rgba(${dk},.62)`);g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);for(const [dx,dy,m,v] of [[-.16,-.10,.34,.22],[.14,-.24,.22,.16],[.12,.16,.30,.18]])rad(x+dx*r,y+dy*r,0,m*r,`rgba(${dk},${v})`,`rgba(${dk},0)`);g.restore()}}
  // islands far away
  const L=b==='bog'?'g':b[0],hz=hexRGB(hazeOf()),sd=(R.seed||0)+R.act*7;for(let i=0;far&&i<7;i++){const h1=hh(i,57,sd),f=LANDF.isles&&LANDF.isles[L+i%3],is=f&&sheet('isles');if(!is)break;const u=[.05,.93,.16,.84,.02,.97,.72][i],v=[.40,.47,.60,.70,.80,.62,.36][i],k=(.10+.05*((h1>>>4)%5))*(.55+v)*D/900,X=w*(u+((h1%100)/100-.5)*.08),Y=h*(v+((h1>>>7)%100/100-.5)*.06),fg=clamp(.86-v*.62,.2,.8),t=mk(f[2],f[3]),tg=t.getContext('2d');
    tg.drawImage(is,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);tg.globalCompositeOperation='source-atop';const e=tg.createLinearGradient(0,0,0,f[3]);e.addColorStop(0,`rgba(${hz},${fg})`);e.addColorStop(1,`rgba(${hz},${Math.min(1,fg+.3)})`);tg.fillStyle=e;tg.fillRect(0,0,f[2],f[3]);g.drawImage(t,X-f[4]*k,Y-f[5]*k,f[2]*k,f[3]*k)}
  return true}
// pictures of lands and omens that lie behind you go out of the phone's memory (about 28 MB a land)
let LWAS='',LTIDY=0;function tidyLand(){const b=landOf(R.act),keep=new Set([landSh(),'obs_'+b,'sky_'+b,'om_'+(R.omen||'')]);for(const k of Object.keys(SPR.img))if(/^(land|obs|sky|om)_/.test(k)&&!keep.has(k)&&SPR.st[k]===1&&!(STG&&/^(om|obs)_/.test(k))){delete SPR.img[k];delete SPR.st[k]}}
// ---- every frame: what stands still, in one copy ----
function layIsland(g){const q=ISL,z=VIEW.s*DPR/q.K,x=(ROT?VIEW.px:VIEW.ox)*DPR+q.x0*z,y=(ROT?VIEW.py:VIEW.oy)*DPR+q.y0*z,a=z===1?Math.round(x):x,b=z===1?Math.round(y):y;g.drawImage(q.c,a/DPR,b/DPR,q.c.width*z/DPR,q.c.height*z/DPR)}
function plainIsland(g){const A=actD(R.act),F=R.field,e=mixHex(A.edge,'#05070c',.35);g.lineWidth=1;for(const [c,r] of landCells()){const t=c>=0&&c<COLS&&F&&F.ter?F.ter[r*COLS+c]:0;hexPathS(g,c,r,1.0);g.fillStyle=t===4?'#1d4a6e':t===2?mixHex(e,'#2a1c10',.6):t===3?mixHex(e,'#5a2438',.5):t===1?mixHex(e,'#ffffff',.16):e;g.fill();g.strokeStyle='rgba(255,255,255,.09)';g.stroke()}}// for the blink until the pictures are there
function plainGround(){const A=actD(R.act),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,A.sky[0]);g.addColorStop(1,A.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);plainIsland(ctx);veil(ctx)}
// the land of an act is asked for as soon as the act begins, long before its board is seen
function fetchLand(){if(!DOM||!R)return;const b=landOf(R.act);for(const k of[landSh(),'obs_'+b,'sky_'+b,'isles','marks'])sheet(k)}
// Pictures that are still coming (a cold start, a phone being turned) leave the sky empty for a moment, and the island comes in softly.
// Only when that takes longer the plain board steps in. false: nothing to stand on yet
let LWAIT=0,LFADE=0;const landIn=()=>{if(!LFADE)return;const p=(performance.now()-LFADE)/260;if(p>=1||!SKYB){LFADE=0;return}ctx.save();upr();ctx.globalAlpha=1-p;ctx.drawImage(SKYB.c,0,0,W,H);ctx.restore()};
function drawGround(){if(!LANDOK()){plainGround();return}
  const b=landOf(R.act),now=performance.now(),v=[VIEW.s,VIEW.ox,VIEW.oy,VIEW.px,VIEW.py,W,H,DPR].join();
  {const k=landSh()+(R.omen||'');if(k!==LWAS){LWAS=k;clearTimeout(LTIDY);LTIDY=setTimeout(()=>{if(R)tidyLand()},6000)}}
  if(bgDirty){bgDirty=0;const s=[landSh(),R.seed,R.act,R.omen||'',landSum(),!!sheet(landSh())].join('|');if(s!==ISIG){ISIG=s;if(ISL)letGo(ISL.c);ISL=null;BGOK=0}
    const k=[b,W,H,DPR,ROT,R.omen||'',R.seed,UI.menu?1:0,ROT?0:Math.round(fieldBox().t/8)].join('|');if(k!==SSIG){SSIG=k;SKYB=null;BGOK=0}}
  if(ISL&&!ISL.all&&sheet('works')&&sheet('obs_'+b)&&sheet('keep_blue')){letGo(ISL.c);ISL=null;BGOK=0}
  if(v!==BGV){BGT=BGV?now:0;BGV=v;BGOK=0}
  const rest=now-BGT>150;if(!ISL||rest&&Math.abs(ISL.K/isleK()-1)>.002){const old=ISL;if(buildIsland()){BGOK=0;if(old&&old!==ISL)letGo(old.c)}}
  if(!SKYB||!SKYB.ok&&SKYNEW){SKYNEW=0;buildSky();BGOK=0}
  if(ISL){if(LWAIT){LFADE=RM?0:now;LWAIT=0}}else if(!LWAIT)LWAIT=now;
  if(!rest||!ISL){if(SKYB)ctx.drawImage(SKYB.c,0,0,W,H);const w=!ISL&&now-LWAIT<1200;if(ISL)layIsland(ctx);else if(!w)plainIsland(ctx);veil(ctx);if(ISL&&!LQ())softly(ctx);return w?false:undefined}
  if(!BGOK){if(!BGC||BGC.width!==cv.width||BGC.height!==cv.height)BGC=mk(cv.width,cv.height);const g=BGC.getContext('2d',{alpha:false});g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';if(SKYB)g.drawImage(SKYB.c,0,0,W,H);layIsland(g);veil(g);BGOK=1;BGN++}
  if(LQ()){ctx.drawImage(BGC,0,0,W,H);return}
  // clouds pass and mist drifts so slowly that eleven times a second is enough: in between even they are part of the still picture.
  // (never more often than every fifth picture, or a phone that is slow anyway would do it for each)
  BGSF++;if(!BGS||BGS.width!==cv.width||BGS.height!==cv.height||BGSN!==BGN||!RM&&now-BGST>90&&BGSF>4){BGST=now;BGSN=BGN;BGSF=0;if(!BGS||BGS.width!==cv.width||BGS.height!==cv.height)BGS=mk(cv.width,cv.height);const g=BGS.getContext('2d',{alpha:false});g.setTransform(1,0,0,1,0,0);g.drawImage(BGC,0,0);g.setTransform(DPR,0,0,DPR,0,0);softly(g)}
  ctx.drawImage(BGS,0,0,W,H)}
let BGS=null,BGST=0,BGSN=0,BGSF=0,SOFTB=null;const CQ=3;
// everything that is only soft light and shade, gathered in a picture a third of a point fine and stretched over the board
function softly(t){const w=Math.ceil(W/CQ),h=Math.ceil(H/CQ);if(!SOFTB||SOFTB.width!==w||SOFTB.height!==h)SOFTB=mk(w,h);const g=SOFTB&&SOFTB.getContext('2d');if(!g||!g.setTransform)return;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(1/CQ,0,0,1/CQ,0,0);cloudShade(g);drawMist(g);t.drawImage(SOFTB,0,0,w*CQ,h*CQ)}
function veil(g){const A=actD(R.act);g.fillStyle=A.fog;g.globalAlpha=.6;g.fillRect(0,0,W,H);g.globalAlpha=1;if(VIG&&(VIG.W!==W||VIG.H!==H))VIG=null;const n=!VIG;drawVignette(g);if(n&&VIG){VIG.W=W;VIG.H=H}}
// a tile that is not part of the island yet, or no longer: dy is how far below its place it hangs (in field units). Whatever stands in front hides it
let LONE=null;function loneTile(c,r,dy,rot,sc){const sh=landSh();if(!LANDOK()||!ISL||!ISL.P)return false;const s=hazed(sh,tileKey(c,r,hh(c+3,r+5,R.seed||0)))||hazed(sh,'g0');if(!s)return false;const K=ISL.K,U=T*K,x0=(ROT?hy(r):hx(c,r))*K,y0=(ROT?hx(c,r):hy(r))*K*VY,w=Math.ceil(s.c.width*1.35),h=Math.ceil(s.c.height*1.2),cx=w/2,cy=s.ay*1.2;
  if(!LONE||LONE.width<w||LONE.height<h)LONE=mk(w,h);const g=LONE.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,LONE.width,LONE.height);g.translate(cx,cy);if(rot)g.rotate(rot);if(sc)g.scale(sc,sc);g.drawImage(s.c,-s.ax,-s.ay);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';
  for(const p of ISL.P){if(p.y<=y0+U*.04||Math.abs(p.x-x0)>U*1.7||p.y-y0-dy*K>h)continue;const t=hazed(sh,p.k)||hazed(sh,'g0');if(t)g.drawImage(t.c,cx+p.x-x0-t.ax,cy+p.y-y0-dy*K-t.ay)}
  const z=VIEW.s/K,[X,Y]=scr(hx(c,r),hy(r));ctx.drawImage(LONE,0,0,w,h,X-cx*z,Y+ss(dy)-cy*z,w*z,h*z);return true}
// ---- what moves: mist at the island's foot, the shadows of clouds, water ----
const PUFF={};function puff(rgb,i){const id=rgb+i;if(PUFF[id])return PUFF[id];const c=mk(256,128),g=c&&c.getContext('2d');if(!g||!g.createRadialGradient)return null;for(let k=0;k<34;k++){const h=hh(k,i*7+3,91),a=(h%1000)/1000,u=((h>>>10)%100)/100,r=16+30*u*(1-Math.abs(a*2-1)*.6),x=30+196*a,y=74-22*Math.sin(a*3.14)*(.4+u)+8*((h>>>17)%10)/10,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},.16)`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}return PUFF[id]=c}
const LT=()=>RM?0:TIME;// whoever asks their phone for less movement gets water and mist that stand still
function drawMist(g){const o=OM(),b=landOf(R.act),rgb=o?hexRGB(mixHex(o.sky[1],'#ffffff',.35)):{crypt:'150,186,220',wood:'196,214,196',ember:'150,74,44',bog:'132,176,150',frost:'196,216,240',dunes:'226,190,164',rift:'140,104,216'}[b],z=VIEW.s/ISL.K,lo=(ROT?VIEW.py:VIEW.oy)+ISL.lo*z,S=ss(T),end=H-(ROT?(UI.shopH||0)*.6:0);
  for(let i=0;i<8;i++){const h=hh(i,77,3),w=W*(ROT?.75:.42)*(.8+((h>>>4)%20)/30),sp=(4+h%7)*(i%2?1:-1)*.8,D=W+w*2,x=(((h%997)/997*D+LT()*sp)%D+D)%D-w,y=lo+S*(.9+((h>>>9)%100)/100*2.6);if(y-w*.25>end||x+w/2<0||x-w/2>W)continue;const p=puff(rgb,i%3);if(!p)break;g.globalAlpha=.55+.2*Math.sin(LT()*.2+i);g.drawImage(p,x-w/2,y-w*.25,w,w*.5)}}
let CSH=null;function cloudShade(g){if(RM)return;if(!CSH){CSH=mk(128,128);const g=CSH&&CSH.getContext('2d');if(!g||!g.createRadialGradient)return;for(let i=0;i<9;i++){const a=i*.7,x=64+Math.cos(a)*24*(.4+(i%3)*.3),y=64+Math.sin(a)*20,r=26+(i%4)*6,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(6,10,26,.22)');q.addColorStop(1,'rgba(6,10,26,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}}
  const S=ss(T);g.globalAlpha=1;for(let i=0;i<2;i++){const w=S*(i?5:6.5),L=(ROT?W:W-(UI.shopW||0))+w*2,x=((TIME*S*.10+i*L*.53)%L)-w,y=H*(i?.62:.36)+Math.sin(TIME*.05+i*2)*S;g.drawImage(CSH,x-w/2,y-w*.32,w,w*.64)}}
function liveWater(){const F=R.field;if(!F.ter||LQ()||!ISL)return;const L=[];for(let i=0;i<F.ter.length;i++)if(F.ter[i]===4&&(!F.land||F.land[i]))L.push([i%COLS,(i/COLS)|0]);if(!L.length)return;const S=ss(T),dy=S*.062,s=waterTop();if(!s)return;ctx.save();ctx.beginPath();
  for(const [c,r] of L){const x=hx(c,r),y=hy(r);for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180,p=scr(x+Math.cos(a)*HR*.97,y+Math.sin(a)*HR*.97);i?ctx.lineTo(p[0],p[1]+dy):ctx.moveTo(p[0],p[1]+dy)}ctx.closePath()}ctx.clip();
  ctx.globalAlpha=.40;const z=ZRT()/DPR,mx=Math.sin(LT()*.7)*S*.07,my=Math.cos(LT()*.53)*S*.045;for(const [c,r] of L){const [x,y]=scr(hx(c,r),hy(r));ctx.drawImage(s.c,x-s.ax*z+mx,y-s.ay*z+my,s.c.width*z,s.c.height*z)}
  ctx.globalCompositeOperation='lighter';for(const [c,r] of L){const [x,y0]=scr(hx(c,r),hy(r)),y=y0+dy;for(let k=0;k<3;k++){const ph=(LT()*.32+k*.37+c*.17+r*.29)%1;ctx.globalAlpha=Math.sin(ph*Math.PI)*.5;ctx.fillStyle='#e6f6ff';ctx.beginPath();ctx.ellipse(x+((k*.31+c*.13)%1-.5)*S*.7+(ph-.5)*S*.12,y+((k*.47+r*.21)%1-.5)*S*.38,S*.055,S*.008,0,0,6.283);ctx.fill()}}ctx.restore();
  const q=ISL,k=VIEW.s/q.K,X=(ROT?VIEW.px:VIEW.ox)+q.x0*k,Y=(ROT?VIEW.py:VIEW.oy)+q.y0*k;for(const f of q.FL)fallAt(X+f[0]*k,Y+f[1]*k,X+f[2]*k,Y+f[3]*k,f[4]*k,f[5]*k,S,f[6],f[7])}
// the streaks that run down a fall, thinner and thinner until nothing is left of them: one small picture for all falls, once a frame
let STREAK=null,FALLP=null,FALLT=-1;function falling(){if(!STREAK){STREAK=mk(64,128);const g=STREAK&&STREAK.getContext('2d');if(!g||!g.createLinearGradient){STREAK=null;return null}for(let i=0;i<64;i++){const h=hh(i,5,17),x=h%64,y=(h>>>6)%128,l=20+(h>>>13)%60;for(const o of [0,128,-128]){const q=g.createLinearGradient(0,y+o,0,y+o+l);q.addColorStop(0,'rgba(235,248,255,0)');q.addColorStop(.5,`rgba(235,248,255,${.25+(h%5)*.1})`);q.addColorStop(1,'rgba(235,248,255,0)');g.fillStyle=q;g.fillRect(x,y+o,1+h%2,l)}}}
  if(!FALLP)FALLP=mk(64,224);if(FALLT!==TIME){FALLT=TIME;const g=FALLP.getContext('2d'),t=(LT()*181)%128;g.globalCompositeOperation='copy';g.drawImage(STREAK,0,t-128);g.globalCompositeOperation='source-over';g.drawImage(STREAK,0,t);g.drawImage(STREAK,0,t+128);
    g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,0,224);q.addColorStop(0,'#000');q.addColorStop(.35,'rgba(0,0,0,.85)');q.addColorStop(.7,'rgba(0,0,0,.36)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,224)}
  return FALLP}
function fallAt(xa,ya,xb,yb,la,lb,S,jl,jr){
  // whole pixels, so that two sheets side by side show no seam; the one that faces away from the light is darker
  xa=Math.round(xa*DPR)/DPR;xb=Math.round(xb*DPR)/DPR;const l=Math.max(la,lb),w=xb-xa,full=l>S*1.6,x0=jl?0:w*.05,x1=jr?w:w*.95,lit=yb<ya-.5?.80:1;if(w<1)return;ctx.save();ctx.beginPath();ctx.moveTo(xa,ya-1);ctx.lineTo(xb,yb-1);ctx.lineTo(xb,yb+lb);ctx.lineTo(xa,ya+la);ctx.closePath();ctx.clip();ctx.transform(1,(yb-ya)/w,0,1,xa,ya);
  const H_=full?l:S*2,q=ctx.createLinearGradient(0,0,0,H_);q.addColorStop(0,'rgba(150,206,234,.62)');q.addColorStop(.5,'rgba(170,220,245,.26)');q.addColorStop(1,'rgba(200,232,250,0)');ctx.fillStyle=q;ctx.globalAlpha=lit;ctx.fillRect(x0,-1,x1-x0,H_);ctx.globalAlpha=.5*lit;ctx.fillRect(0,-1,w,H_);
  const f=falling();if(f){ctx.globalAlpha=.72*lit;ctx.drawImage(f,0,-1,w,S*2.1)}ctx.restore();
  // spray where it goes over the edge
  const pf=puff('226,244,255',1);if(pf){ctx.save();ctx.globalAlpha=.45;ctx.transform(1,(yb-ya)/w,0,1,xa,ya);ctx.drawImage(pf,-w*.10,-S*.09,w*1.2,S*.22);ctx.restore()}}
// ---- whoever stands on the land throws a shadow, away from the sun the land was rendered under ----
// A figure leaves what it was drawn with in CASTF; its shadow is that picture of a moment ago, dark, soft and laid on its side. It ends where the
// land does (the rest falls past the rim), so that none lies on the open sky.
const CASTF=new WeakMap(),SILH=new WeakMap(),CASTK=[.80,.29];
function silh(f){let c=SILH.get(f);if(c)return c;c=mk(44,44);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(f,0,0,44,44);g.globalCompositeOperation='source-in';g.fillStyle='#04060e';g.fillRect(0,0,44,44);SILH.set(f,c);return c}
const casts=()=>!LQ()&&!!ISL&&LANDOK();
function leave(o,f,x0,y0,s,sx,sy,fly){let q=CASTF.get(o);if(!q)CASTF.set(o,q={k:-1,n:0});q.f=f;q.x0=x0;q.y0=y0;q.s=s;q.sx=sx;q.sy=sy;q.fly=fly}
const onLand=(x,y)=>{const r=Math.round((y-T/2)/RS);return landish(Math.round(x/T-.5-(r&1)*.5),r)};
// how much of a shadow's length there is land for, from .12 to 1 (its far end is as wide as a head: .4 hexes)
function castRoom(fx,fy){let l=.1;const u=CASTK[1]/CASTK[0]/VY;for(let d=.25;d<1.5;d+=.15){const a=d*T,b=a*u;if(!(ROT?onLand(fx-b,fy+a):onLand(fx+a,fy-b)))break;l=d}return clamp((l-.4)/1.0,.12,1)}
function castShadow(o,x,y,fx,fy){const q=CASTF.get(o);if(!q||!q.f||o.ko)return;if(q.k<0)q.k=q.w=castRoom(fx,fy);else if((++q.n&3)===0)q.w=castRoom(fx,fy);q.k+=(q.w-q.k)*.18;const kx=CASTK[0]*q.k,ky=CASTK[1]*(.4+.6*q.k),fl=q.fly;
  ctx.save();ctx.globalAlpha=.40;ctx.imageSmoothingQuality='low';ctx.transform(1,0,-kx,ky,x+kx*fl,y-ky*fl);ctx.scale(q.sx,q.sy);ctx.drawImage(silh(q.f),q.x0,q.y0,q.s,q.s);ctx.restore()}
// the light that lives between the two horns of the monsters' gate
function gateLight(on){const G=gateSpot(),[x,y0]=scr(G[0],G[1]),S=ss(T)*GATEK,y=y0-S*.52,rx=S*(ROT?.60:.30),ry=S*.66;ctx.save();ctx.translate(x,y);if(!ROT)ctx.rotate(.10);ctx.globalAlpha=on?1:.35;
  const q=ctx.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(14,2,30,.95)');q.addColorStop(.55,'rgba(74,18,130,.80)');q.addColorStop(.86,'rgba(190,80,255,.42)');q.addColorStop(1,'rgba(190,80,255,0)');ctx.save();ctx.scale(rx,ry);ctx.fillStyle=q;ctx.beginPath();ctx.arc(0,0,1,0,6.283);ctx.fill();ctx.restore();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  for(let i=0;i<5;i++){const k=((TIME*.22+i/5)%1),r=1-k,a=TIME*(1.1+i*.13)+i*1.3;ctx.strokeStyle=`rgba(${i%2?'255,120,240':'170,90,255'},${Math.sin(k*Math.PI)*.75})`;ctx.lineWidth=Math.max(1,S*.035*r+.6);ctx.beginPath();ctx.ellipse(0,0,rx*r*.92,ry*r*.92,0,a,a+2.1+r);ctx.stroke()}
  const gl=glow('170,80,255');if(gl){ctx.globalAlpha=(on?.55:.2)+.12*Math.sin(TIME*2.6);ctx.drawImage(gl,-rx*2.1,-ry*1.7,rx*4.2,ry*3.4)}ctx.restore()}
// fires and lamps on the things that stand about: [land][thing] -> x, y (in hexes from its foot), size, colour
const OLIT={crypt:{2:[0,-.38,.55,'90,190,255'],3:[-.12,-.42,.5,'90,190,255'],4:[.24,-.55,.5,'100,200,255'],5:[0,-.10,.55,'255,170,80'],0:[.02,-.08,.4,'255,170,80']},bog:{0:[0,-.62,.8,'60,255,214'],2:[0,-.52,.45,'80,255,200'],3:[-.1,-.32,.45,'190,120,255'],5:[0,-.72,.7,'100,255,210']},ember:{0:[0,-.15,.6,'255,100,40'],1:[.02,-.24,.45,'255,120,50'],2:[0,-.50,.6,'255,110,40'],3:[0,-.30,.4,'255,110,40'],4:[0,-.86,.85,'255,140,50']},frost:{0:[0,-.3,.5,'120,210,255'],2:[0,-.25,.45,'120,210,255']},rift:{0:[0,-.35,.7,'180,90,255'],1:[0,-.55,.6,'190,90,255'],2:[0,-.45,.5,'255,90,220'],3:[0,-.62,.5,'240,110,255'],4:[.1,-.4,.45,'180,90,255'],5:[0,-.60,.75,'255,90,230']}};
function drawThing(o,x,y0){const b=LANDB[o.a??R.act]||'crypt',k=o.k%6,y=y0-(onHill(o.c,o.r)?ss(T*.122):0);if(!putP('obs_'+b,String(k),x,y))return false;const l=OLIT[b]&&OLIT[b][k];if(l&&!LQ()){const S=ss(T),gl=glow(l[3]),r=S*l[2]*(1+.06*Math.sin(TIME*(b==='ember'?9:2.4)+o.c*2.1));if(gl){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42+.10*Math.sin(TIME*(b==='ember'?13:3.1)+o.r*1.7);ctx.drawImage(gl,x+l[0]*S-r,y+l[1]*S-r,r*2,r*2);ctx.restore()}}return true}
// the keep, with the stone that floats above its highest roof
function drawKeep_(kx,ky){const id=(SKINS.find(q=>q.id===SET.skin)||SKINS[0]).id,sh=sheet('keep_'+id)?'keep_'+id:'keep_blue',S=ss(T)*KEEPK;if(!putP(sh,'k',kx,ky-ss(T)*.35,KEEPK))return false;const c={blue:'90,170,255',red:'255,100,80',green:'90,255,170',yellow:'255,205,90'}[id]||'90,170,255',gl=glow(c);if(gl&&!LQ()){const y=ky-ss(T)*.35-S*2.40,r=S*(.40+.05*Math.sin(TIME*2.2));ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.75;ctx.drawImage(gl,kx+S*.02-r,y-r,r*2,r*2);const g2=glow('255,160,70');if(g2){const q=S*(.42+.03*Math.sin(TIME*8));ctx.globalAlpha=.38+.06*Math.sin(TIME*11);ctx.drawImage(g2,kx-q,ky-ss(T)*.35+S*.10-q,q*2,q*2)}ctx.restore()}return true}
// a castle by itself, for the menu: px points tall
function keepPic(id,px){const c=mk(1,1);if(!c)return null;const q=Math.min(3,window.devicePixelRatio||1),go=()=>{const f=LANDF['keep_'+id];if(!f)return;const k=cutOut('keep_'+id,'k',px/f.k[3],q);if(!k)return false;c.width=k.c.width;c.height=k.c.height;c.style.width=k.w+'px';c.getContext('2d').drawImage(k.c,0,0);return true};if(!go()){let n=0;const t=setInterval(()=>{if(go()||++n>40||!c.isConnected&&n>3)clearInterval(t)},150)}return c}
// ---- the act map: every room is a small isle in the act's own sky, with what waits there standing on it ----
const ISLL=b=>b==='bog'?'g':b[0];
// the picture behind the map: the sky itself, not the frosted board
function scrimSky(){const c=$('scrimC');if(!c||!R||!sheet('sky_'+landOf(R.act)))return false;if(!MAPAT)return true;const k=paintSky(1.5,0);if(!k)return false;c.width=k.width;c.height=k.height;c.getContext('2d').drawImage(k,0,0);return true}
// a piece of a sheet at any size, for pictures that are painted once (q: phone pixels a point); fade: its foot is lost in the mist
function cutOut(sh,k,u,q,o){o=o||{};const f=LANDF[sh]&&LANDF[sh][k],im=f&&sheet(sh);if(!im)return null;const w=Math.max(1,Math.round(f[2]*u*q)),h=Math.max(1,Math.round(f[3]*u*q)),t=mk(w,h),e=t&&t.getContext('2d');if(!e||!e.drawImage)return null;let src=im,X=f[0],Y=f[1],a=f[2],b=f[3];
  while(a/2>w*1.1&&a>16){const n=Math.round(a/2),m=Math.round(b/2),z=mk(n,m),y=z.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(src,X,Y,a,b,0,0,n,m);src=z;X=Y=0;a=n;b=m}
  e.imageSmoothingQuality='high';if(o.flip){e.translate(w,0);e.scale(-1,1)}e.drawImage(src,X,Y,a,b,0,0,w,h);e.setTransform(1,0,0,1,0,0);const hz=o.hz||'0,0,0';
  if(o.haze){e.globalCompositeOperation='source-atop';const g=e.createLinearGradient(0,h*(o.from??.3),0,h);g.addColorStop(0,`rgba(${hz},0)`);g.addColorStop(1,`rgba(${hz},${o.haze})`);e.fillStyle=g;e.fillRect(0,0,w,h)}
  if(o.dim){e.globalCompositeOperation='source-atop';e.fillStyle=`rgba(${hz},${o.dim})`;e.fillRect(0,0,w,h)}
  if(o.fade){e.globalCompositeOperation='destination-out';const g=e.createLinearGradient(0,h*o.fade[0],0,h*o.fade[1]);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');e.fillStyle=g;e.fillRect(0,h*o.fade[0],w,h)}
  return{c:t,ax:(o.flip?f[2]-f[4]:f[4])*u,ay:f[5]*u,w:w/q,h:h/q}}
const MISTC={crypt:'150,186,220',wood:'206,222,206',ember:'176,96,60',bog:'142,184,160',frost:'206,224,244',dunes:'232,198,172',rift:'150,112,224'};
// N: rooms {x,y,t,boss,can,here,past,nx,gr,h}; E: roads {a,b,s} between them, s: gone, live, old or ''; u: how big an isle is
const MARKK={battle:'battle',elite:'elite',event:'event',rest:'rest',merchant:'shop',treasure:'treasure'};
function mapArt(box,N,E,vert,u){const b=landOf(R.act),L=ISLL(b),is=LANDF.isles&&sheet('isles'),mk_=LANDF.marks&&sheet('marks');box.classList.toggle('land',!!is);if(!is)return null;
  const q=Math.min(3,window.devicePixelRatio||1),M=60,w=box.clientWidth+M*2,h=box.clientHeight+M*2,c=mk(Math.round(w*q),Math.round(h*q)),g=c&&c.getContext('2d');if(!g||!g.setTransform)return null;c.id='mapArt';c.style.cssText=`left:${-M}px;top:${-M}px;width:${w}px;height:${h}px`;c.setAttribute('aria-hidden','true');g.setTransform(q,0,0,q,M*q,M*q);g.imageSmoothingQuality='high';
  const o=OM(),hz=hexRGB(hazeOf()),mc=o?hexRGB(mixHex(o.sky[1],'#ffffff',.35)):MISTC[b],KEPT={},cut=(sh,k,z,op)=>{const id=sh+k+z.toFixed(3)+JSON.stringify(op);return KEPT[id]||(KEPT[id]=cutOut(sh,k,z,q,Object.assign({hz},op)))},put=(s,x,y)=>{if(s)g.drawImage(s.c,Math.round((x-s.ax)*q)/q,Math.round((y-s.ay)*q)/q,s.w,s.h)},shine=(x,y,rx,ry,col,a)=>{const gl=glow(col);if(!gl)return;g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(gl,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'},k0=u/.27,
    // the way upward is also the way into the distance
    far=y=>1.06-.14*(vert?1-y/box.clientHeight:.35);
  // roads: stones that hang in the air from isle to isle
  const S=[];for(const e of E){const A=N[e.a],B=N[e.b],d=Math.hypot(B.x-A.x,B.y-A.y),n=Math.max(2,Math.round(d/8.5)),ra=(A.boss?56:24)*k0/d,rb=(B.boss?62:24)*k0/d;for(let i=1;i<n;i++){const t=i/n;if(t<ra||t>1-rb)continue;const k=.45,m=1-t,P=vert?[A.x,A.y+(B.y-A.y)*k,B.x,B.y-(B.y-A.y)*k]:[A.x+(B.x-A.x)*k,A.y,B.x-(B.x-A.x)*k,B.y],x=m*m*m*A.x+3*m*m*t*P[0]+3*m*t*t*P[2]+t*t*t*B.x,y=m*m*m*A.y+3*m*m*t*P[1]+3*m*t*t*P[3]+t*t*t*B.y;S.push({x,y:y+6*k0,s:e.s,h:hh(Math.round(x),Math.round(y),5)})}}
  S.sort((p,r)=>p.y-r.y);for(const p of S){if(p.s==='gone'||p.s==='live')shine(p.x,p.y,10,7,p.s==='gone'?'255,226,150':'190,226,255',.6);put(cut('isles',L+p.h%3,.030+.007*(p.h%4),{haze:.5,dim:p.s==='old'?.55:p.s?0:.14}),p.x+(p.h>>>5)%5-2,p.y+(p.h>>>8)%3-1)}
  // the isles, from back to front; the foot of each is lost in the clouds, so it covers nobody below it
  for(const n of N.slice().sort((p,r)=>p.y-r.y)){const f=far(n.y),z=u*f*(n.boss?1.72:n.can?1.12:1),dim=n.past?.62:n.can||n.here||n.nx||n.boss||n.gr?0:.10,y=n.y+(n.boss?22:9)*k0,W_=60*z/.27;
    if(n.can||n.nx||n.here)shine(n.x,y+2,W_*.95,W_*.62,n.here?'255,226,150':'200,232,255',n.nx?.95:n.here?.4:.7);if(n.boss||n.gr)shine(n.x,y-8,W_*.9,W_*.75,'255,80,60',.75);
    put(cut('isles',L+n.h%3,z,n.boss?{haze:.7,from:.3,fade:[.62,1]}:{haze:.75,from:.28,dim,fade:[.42,.86]}),n.x,y);
    // a ring of light on the ground of every isle you can go to, a white one where you have already said you will
    if(n.can||n.nx){g.save();g.strokeStyle=n.nx?'#ffffff':hsk(84,.95);g.lineWidth=(n.nx?3:2)*k0;g.shadowColor=hsk(74);g.shadowBlur=(n.nx?12:9)*q;g.beginPath();g.ellipse(n.x,y+1.5*k0,W_*.43,W_*.43*VY,0,0,6.283);g.stroke();g.shadowBlur=0;g.globalAlpha=n.nx?.24:.12;g.fillStyle=hsk(80);g.fill();g.restore()}
    if(n.boss){// what stands about on this land also stands at the boss's door
      const ob='obs_'+b;if(LANDF[ob]&&sheet(ob)){const p=[[-.42,-.10],[.43,-.07]];p.forEach(([dx,dy],i)=>put(cut(ob,String((n.h+i*2)%6),z*.62,{hz}),n.x+dx*W_,y+dy*W_))}}
    const pf=puff(mc,n.h%3);if(pf&&!n.boss){g.globalAlpha=n.past?.35:.55;g.drawImage(pf,n.x-W_*.72,y+W_*.20,W_*1.44,W_*.52);g.globalAlpha=1}else if(pf){g.globalAlpha=.6;g.drawImage(pf,n.x-W_*.75,y+W_*.42,W_*1.5,W_*.55);g.globalAlpha=1}
    // nothing stands any more on what lies behind you; where you are stands the best of your heroes
    if(n.boss||n.gr||n.past||n.here&&!n.at)continue;const sh=glow('0,0,0'),mz=z*(n.can||n.nx?1.10:.98);if(sh){g.globalAlpha=.5;g.drawImage(sh,n.x-15*mz/.27,y-7*mz/.27,36*mz/.27,15*mz/.27);g.globalAlpha=1}
    if(n.at){const H_=R.board.concat(R.bench||[]).filter(Boolean).sort((p,r)=>r.star-p.star||(HEROES[r.k]||{}).cost-(HEROES[p.k]||{}).cost)[0],fr=H_&&frame('h_'+H_.k,160,0,Math.round(70*k0*q));if(fr){const v=62*k0;g.drawImage(fr,n.x-v/2,y+5*k0-v*.9,v,v)}continue}
    if(mk_)put(cut('marks',MARKK[n.t]||'event',mz,{}),n.x-1,y+3*k0)}
  // below the map stands what the signs mean: the rock of the lowest isles is gone by there
  {const y0=box.clientHeight-8,y1=box.clientHeight+16,v=g.createLinearGradient(0,y0,0,y1);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.9)');g.globalCompositeOperation='destination-out';g.fillStyle=v;g.fillRect(-M,y0,w,M+10);g.globalCompositeOperation='source-over'}
  box.prepend(c);
  // what stands where, for the names that look for a free place
  const k=k0,B=N.map(n=>n.boss?[[n.x-58*k,n.y-60*k,n.x+58*k,n.y+36*k]]:n.past||n.here&&!n.at?[[n.x-11,n.y-6,n.x+11,n.y+16]]:n.at?[[n.x-16*k,n.y-46*k,n.x+16*k,n.y+10*k],[n.x+5,n.y+3,n.x+26,n.y+25]]:[[n.x-20*k,n.y-32*k,n.x+20*k,n.y+10*k],n.can||n.nx?[n.x+5,n.y+2,n.x+31,n.y+32]:[n.x+4,n.y+2,n.x+26,n.y+26]]);B.k=k;return B}
