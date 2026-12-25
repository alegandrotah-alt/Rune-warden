// ---------- big moments: cut-ins, the final blow, a boss coming apart, the keep's last stand; and the threads between bonded heroes ----------
// All of it is show: nothing here changes a fight's outcome (time slows for player and monsters alike), the headless sim
// skips it, and Settings > Big moments turns it off. Reduced motion keeps the pictures and drops the sliding and zooming.
const RM=(()=>{try{return typeof window!=='undefined'&&!!window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
const CINE=()=>DOM&&SET.cine!==0;
let CUT=null,CAM=null,SLOWT=0,SLOWK=1;
// slow the fight to k of its speed for t real seconds
function slowMo(t,k){if(!CINE())return;if(SLOWT>0&&SLOWK<k)return;SLOWT=t;SLOWK=k}
// the camera leans in on a field point for a moment
function camPunch(x,y,z,dur){if(!CINE()||RM||LQ())return;if(CAM&&CAM.z>z)return;CAM={x,y,z,t:0,dur}}
// the frame's base transform: pixel ratio, screen shake and the camera
function camBase(dt,shx,shy){let z=1,ox=0,oy=0;if(CAM){CAM.t+=dt;const p=CAM.t/CAM.dur;if(p>=1)CAM=null;else{const e=p<.18?p/.18:p>.6?1-(p-.6)/.4:1;z=1+(CAM.z-1)*e*e*(3-2*e);const [px,py]=scr(CAM.x,CAM.y);ox=px*(1-z);oy=py*(1-z)}}return[DPR*z,0,0,DPR*z,(shx+ox)*DPR,(shy+oy)*DPR]}
// ---- cut-ins: one or two heroes slide across a slanted band with a title ----
// (a boss's arrival has the stage to itself: a cut-in that is already running waits for it, a new one is dropped)
function cutIn(o){if(!CINE()||UI.menu||R&&R.demo||CUT&&CUT.t<CUT.dur*.7||R&&R.b&&R.b.intro)return;
  // somebody reading a panel in the middle of a fight is not interrupted; between fights the panel makes way
  if(!$('info').hidden||!$('traitP').hidden){if(R.phase==='wave')return;uiInfo(null);$('traitP').hidden=true}sheet('h_'+o.a);if(o.b)sheet('h_'+o.b);CUT=Object.assign({t:0,dur:1.35},o);quiet();slowMo(1.05,.22);sfx('elite',.35,1.5)}
// while a cut-in or a boss's arrival has the field, messages and hint cards wait their turn
const CUTON=()=>!!CUT||!!(R&&R.b&&R.b.intro);
// a cut-in plays the hero's cast once: those cells are framed wider, while attack swings can run off the edge of theirs.
// These two roll out of their cast cells halfway, so their middle frames are skipped.
const CUTF={rotking:[0,1,1,2,2,6,7,7],warlord:[0,1,1,2,2,6,7,7]};
function drawCut(dt){if(!CUT||R.b&&R.b.intro)return;const C=CUT;C.t+=Math.min(dt,.05);const p=C.t/C.dur;if(p>=1){CUT=null;return}const inn=Math.min(1,C.t/.22),out=p>.8?(1-p)/.2:1,e=(1-Math.pow(1-inn,3))*out,VW=W-(UI.shopW||0),bh=Math.min(H*.24,VW*.36,170)*(RM?1:.25+.75*e),cy=ROT?H*.4:H*.42,sk=bh*.35;
  ctx.save();ctx.globalAlpha=RM?Math.min(inn,out):Math.min(1,e*1.4);ctx.fillStyle=hsg(4,.5);ctx.fillRect(0,0,W,H);
  // the band: dark, with the pair's colour running along both edges
  const band=g=>{g.beginPath();g.moveTo(-10,cy-bh/2+sk*.5);g.lineTo(W+10,cy-bh/2-sk*.5);g.lineTo(W+10,cy+bh/2-sk*.5);g.lineTo(-10,cy+bh/2+sk*.5);g.closePath()};const rgb=hexRGB(C.col),g=ctx.createLinearGradient(0,0,VW,0);g.addColorStop(0,`rgba(${rgb},.75)`);g.addColorStop(.3,hsg(9,.95));g.addColorStop(.7,hsg(9,.95));g.addColorStop(1,`rgba(${rgb},${C.b?.75:.25})`);band(ctx);ctx.fillStyle=g;ctx.fill();ctx.save();band(ctx);ctx.clip();
  // speed lines
  if(!RM){ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<14;i++){const y=cy-bh/2+bh*((i*37%100)/100),L=W*(.12+((i*53)%30)/100),x=((i*211%997)/997*W*1.6+C.t*W*(1.6+(i%5)*.4)*(i%2?1:-1))%(W*1.6);const X=(x+W*1.6)%(W*1.6)-W*.3;ctx.moveTo(X,y);ctx.lineTo(X+L,y-L*.02)}ctx.stroke()}
  const put=(k,side,lit)=>{const D=HEROES[k],c=heroCells(k),j=clamp(((C.t-.12)*9)|0,0,c[2]-1),i=c[2]?c[0]+c[1]+(CUTF[k]?CUTF[k][j]:j):c[0]+(((C.t*13)|0)%Math.max(1,c[1])),fz=c[2]?HCF:1,wd=figX('h_'+k)||[.2,.8],sz=bh*1.75*Math.min(1.25,D.sz||1)*Math.min(1,.7/(wd[1]-wd[0])),fs=sz*fz,f=frame('h_'+k,160,i,fs*DPR),sl=RM?0:(1-e)*W*.4,x=side<0?VW*.17-sl:VW*.83+sl;if(lit){const gl=glow(rgb);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.7;if(gl)ctx.drawImage(gl,x-sz*.5,cy-sz*.5,sz,sz);ctx.restore();return}if(!f)return;ctx.save();ctx.translate(x,cy+bh*.52);if(side>0)ctx.scale(-1,1);ctx.drawImage(f,-fs/2,sz*.04-fs*(.5+.36/fz),fs,fs);ctx.restore()};
  const edge=q=>{ctx.strokeStyle=C.col;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-10,cy+q*bh/2+sk*.5);ctx.lineTo(W+10,cy+q*bh/2-sk*.5);ctx.stroke()};
  put(C.a,-1,1);if(C.b)put(C.b,1,1);ctx.restore();edge(-1);
  // the heroes break out over the top edge as they leap; only the lower edge cuts them off
  ctx.save();ctx.beginPath();ctx.moveTo(-10,cy-bh*1.4);ctx.lineTo(W+10,cy-bh*1.4);ctx.lineTo(W+10,cy+bh/2-sk*.5);ctx.lineTo(-10,cy+bh/2+sk*.5);ctx.closePath();ctx.clip();put(C.a,-1);if(C.b)put(C.b,1);ctx.restore();edge(1);
  // the title, in as many lines as it needs, and one small line under it
  const cx=VW*(C.b?.5:.66),mw=VW*(C.b?.42:.54);let fs=Math.min(VW/9,bh*.36,50);const wd=C.t1.split(' ');let L=[C.t1];ctx.font=FN(fs,800);if(ctx.measureText(C.t1).width>mw&&wd.length>1){let bi=1,bv=1e9;for(let i=1;i<wd.length;i++){const v=Math.max(ctx.measureText(wd.slice(0,i).join(' ')).width,ctx.measureText(wd.slice(i).join(' ')).width);if(v<bv){bv=v;bi=i}}L=[wd.slice(0,bi).join(' '),wd.slice(bi).join(' ')];if(bv>mw)fs*=mw/bv}else if(ctx.measureText(C.t1).width>mw)fs*=mw/ctx.measureText(C.t1).width;
  const y0=cy-(C.t2?bh*.07:0)-(L.length-1)*fs*.48;L.forEach((t,i)=>ink(t,cx,y0+i*fs*.96,fs,mixHex('#ffffff',C.col,.3)));if(C.t2)ink(C.t2,cx,y0+(L.length-1)*fs*.96+fs*.6+Math.max(12,fs*.36)*.6,Math.max(12,fs*.36),mixHex('#ffffff',C.col,.12),{w:650,thin:1});ctx.restore()}
// a legend takes the field for the first time in a run; a hero ascends to four stars
function legendIn(h){const L=R.cnt.lg||(R.cnt.lg={});if(L[h.k])return;L[h.k]=1;cutIn({a:h.k,t1:HEROES[h.k].n,t2:'A legend takes the field',col:TIERCOL[5]})}
function ascendIn(h){if(!CINE())return;setTimeout(()=>cutIn({a:h.k,t1:HEROES[h.k].n,t2:'Ascends to four stars',col:'#ff9ad8'}),900)}
// ---- the end of a fight: the last body gets a beat before the results; a boss gets the whole stage ----
function finalBlow(m){if(!m||!R.b)return;const big=m.boss;if(!CINE())return;if(big){slowMo(1.5,.2);camPunch(m.x,m.y-T*.3,1.4,1.9);fx({k:'finale',x:m.x,y:m.y,dur:1.6,col:m.lord?'#c07aff':'#ffd76a',seed:(m.id*13)%97})}else if(!R.b.q.length&&!R.b.mons.some(o=>o!==m&&o.hp>0&&!o.shade)){slowMo(.55,.25);camPunch(m.x,m.y-T*.2,m.elite?1.22:1.12,.9)}}
// how long the field stays up after the last monster falls (game seconds)
const lastBeat=()=>CINE()?(R.b.bigEnd?.42:.16):0;
// rays, sparks and rings where a boss fell
SFXK.finale=function(f,x,y,p,a){const r=ss(T)*(1+p*4.2),rgb=hexRGB(f.col),n=13;ctx.save();ctx.translate(x,y-ss(T*.5));ctx.globalCompositeOperation='lighter';if(!RM){ctx.rotate(TIME*.35+f.seed);for(let i=0;i<n;i++){const an=i/n*6.283,w=.07+.06*((i*7+f.seed)%5)/5,L=r*(1.1+.7*((i*5+f.seed)%7)/7),g=ctx.createLinearGradient(0,0,Math.cos(an)*L,Math.sin(an)*L);g.addColorStop(0,`rgba(${rgb},${.75*a})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(an-w)*L,Math.sin(an-w)*L);ctx.lineTo(Math.cos(an+w)*L,Math.sin(an+w)*L);ctx.closePath();ctx.fill()}}
  const gl=glow('255,240,200');ctx.globalAlpha=a;if(gl)ctx.drawImage(gl,-r*.6,-r*.6,r*1.2,r*1.2);ctx.restore();
  ctx.save();for(let i=0;i<26;i++){const an=i*2.4+f.seed,v=(.4+((i*31+f.seed)%60)/60)*ss(T)*4.4,q=Math.min(1,p*1.15),X=x+Math.cos(an)*v*q,Y=y-ss(T*.5)+Math.sin(an)*v*q*.7+ss(T)*2.6*q*q,s=ss(T)*(.05+.05*((i*11)%4)/4)*(1-p*.5);ctx.globalAlpha=a;ctx.fillStyle=i%3?f.col:'#fff6d0';ctx.save();ctx.translate(X,Y);ctx.rotate(an+TIME*5);ctx.fillRect(-s,-s*.5,s*2,s);ctx.restore()}ctx.restore()};
// ---- the last stand: under a quarter of its health the keep's heartbeat reddens the edges of the screen ----
let RVIG=null,HBT=0;
function drawLastStand(dt){if(!R||R.phase!=='wave'||!(R.hp>0)||R.hp>=R.hpMax*.25)return;if(!RVIG||RVIG.w0!==W||RVIG.h0!==H){RVIG=mk(Math.max(1,W>>2),Math.max(1,H>>2));const g=RVIG&&RVIG.getContext('2d');if(!g||!g.createRadialGradient)return;RVIG.w0=W;RVIG.h0=H;const w=RVIG.width,h=RVIG.height,q=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.42,w/2,h/2,Math.max(w,h)*.68);q.addColorStop(0,'rgba(200,0,10,0)');q.addColorStop(1,'rgba(200,0,10,1)');g.fillStyle=q;g.fillRect(0,0,w,h)}
  HBT+=dt;const T0=1.05;if(HBT>T0){HBT-=T0;sfx('m_slam',.16,.45);setTimeout(()=>sfx('m_slam',.1,.4),170)}const u=HBT/T0,b=RM?.5:Math.max(Math.exp(-Math.pow((u-.06)/.07,2)),.7*Math.exp(-Math.pow((u-.26)/.08,2)));ctx.save();ctx.globalAlpha=.16+.3*b;ctx.drawImage(RVIG,0,0,W,H);ctx.restore()}
// ---- threads between bonded heroes: solid and bright when their hexes touch, a faint dotted hint while planning ----
function drawBonds(){if(!R.board.length)return;const L=bondPairs();if(!L.length)return;ctx.save();ctx.lineCap='round';for(const {b,h,z,on} of L){if(!on&&R.phase!=='plan'||h.ko||z.ko)continue;const A=scr(hx(h.c,h.r),hy(h.r)),B=scr(hx(z.c,z.r),hy(z.r)),y0=ss(T*.04);if(on){const S=R.b&&R.b.bd&&R.b.bd[b.id],k=S?(S[b.a]?1:0)+(S[b.b]?1:0):0;ctx.globalCompositeOperation='lighter';ctx.strokeStyle=b.col;for(const [w,a] of [[ss(T*.16),.16+.1*k],[Math.max(2,ss(T*.05)),.85]]){ctx.globalAlpha=a;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(A[0],A[1]-y0);ctx.lineTo(B[0],B[1]-y0);ctx.stroke()}
      const gl=glow(hexRGB(b.col));if(gl&&!LQ())for(let i=0;i<2;i++){const u=.5+.5*Math.sin(TIME*(2+k)+i*Math.PI),X=lerp(A[0],B[0],u),Y=lerp(A[1],B[1],u)-y0,q=ss(T*.17);ctx.globalAlpha=.9;ctx.drawImage(gl,X-q,Y-q,q*2,q*2)}
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2-y0,r=Math.max(8,ss(T*.17))*(1+.12*k*(.5+.5*Math.sin(TIME*7)));hexI(mx,my,r*1.16);ctx.fillStyle=b.col;ctx.fill();drawIcon(b.ic,mx,my,r*1.4,hsg(10))}
    else{ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.6;ctx.strokeStyle=b.col;ctx.lineWidth=Math.max(2,ss(T*.05));ctx.setLineDash([ss(T*.02),ss(T*.17)]);ctx.lineDashOffset=-TIME*ss(T*.3);ctx.beginPath();ctx.moveTo(A[0],A[1]-y0);ctx.lineTo(B[0],B[1]-y0);ctx.stroke();ctx.setLineDash([])}}ctx.restore()}
