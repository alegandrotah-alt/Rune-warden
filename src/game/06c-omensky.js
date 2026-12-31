// ---------- the sky of an omen: one big thing that rises out of the clouds behind the island ----------
// The same picture is on the choice cards, in the reveal and in the collection, so a sky is recognised wherever it shows. The pictures come from
// tools/land/omens.py (om_<key>.webp); its body has a radius of OMR of its points. Broken and weightless isles are the land's own.
const backOf=bk=>{const o=OM();return o?Object.assign({},BACKS[bk]||BACKS[0],o.back):BACKS[bk]||BACKS[0]};
const OMR=250*560/720,OMFREE={nightmarket:1,starfall:1,twins:1,runes:1,skysplit:1,draft:1,tide:1,crumble:1,feather:1,convergence:1};// these hang free, the others stand in the clouds
function omenBody(g,key,x,y,r){const O=OMENS[key];if(!O||!g.createRadialGradient)return true;const H_=(i,k)=>(hh(i,k||3,key.length*31+7)%1000)/1000,halo=a=>{const q=g.createRadialGradient(x,y,0,x,y,r*1.9);q.addColorStop(0,`rgba(${O.back.glow},${a})`);q.addColorStop(1,`rgba(${O.back.glow},0)`);g.fillStyle=q;g.fillRect(x-r*1.9,y-r*1.9,r*3.8,r*3.8)};
  if(key==='crumble'||key==='feather'){halo(.42);if(!sheet('isles'))return false;const L=ISLL(landOf(R?R.act:0)),hz=hexRGB(mixHex(O.sky[1],O.sky[0],.25)),P=[];
    // land that has broken off tumbles; land that weighs nothing hangs upright, higher and higher
    for(let i=0;i<13;i++){const z=.16+.34*H_(i,83)**1.6,a=H_(i,73)*6.283,d=.35+1.15*H_(i,79);P.push(key==='crumble'?{x:x+Math.cos(a)*d*r*1.5,y:y+Math.sin(a)*d*r*.8,z,t:(H_(i,89)-.5)*2.4}:{x:x+(i%2?1:-1)*r*(.30+1.25*H_(i,157)),y:y+(H_(i,163)-.55)*r*2.0,z:z*1.1,t:(H_(i,89)-.5)*.10})}
    for(const [i,p] of P.sort((a,b)=>a.z-b.z).entries()){const k=r*p.z*2/226,c=cutOut('isles',L+i%3,k,1,{hz,haze:.5,from:.2,dim:clamp(.62-p.z,.05,.5)});if(!c)continue;g.save();g.translate(p.x,p.y);g.rotate(p.t);g.drawImage(c.c,-c.ax,-c.ay);g.restore()}return true}
  const n='om_'+key,f=LANDF[n]&&LANDF[n].k,im=f&&sheet(n);if(!im){halo(.4);return false}const z=r/OMR;g.imageSmoothingQuality='high';g.drawImage(im,f[0],f[1],f[2],f[3],x-f[4]*z,y-f[5]*z,f[2]*z,f[3]*z);return true}
// where it hangs: huge, half hidden behind the island. Upright phones show it low, around the keep; sideways it rises over the far rim, to the right of the strip that shows the next wave. On the act map it stands behind the boss
function omenSpot(map){if(map){const A=MAPAT||{x:W*.5,y:H*.31};return ROT?R.omen==='draft'?{x:A.x,y:A.y+H*.08,r:W*.62}:{x:A.x,y:A.y+W*(R.omen==='giants'?-.09:.02),r:W*.31}:{x:Math.min(W*.82,A.x-W*.06),y:H*.42,r:Math.min(H*.34,W*.2)}}const F=fieldBox(0),k=R.omen;return ROT?k==='giants'?{x:W*.87,y:H*.607,r:W*.29}:k==='draft'?{x:W*.5,y:H*.47,r:W*.62}:{x:W*.5,y:H*.6,r:W*.44}:{x:F.l+(F.r-F.l)*(k==='draft'?.62:.72),y:F.t+(F.b-F.t)*.03-(k==='giants'||k==='ancestors'?H*.05:0),r:Math.min(H*.27,W*.2)}}
// the body in its sky: painted on g, whose clouds already lie there. hy: the horizon. Whatever stands in the clouds is hidden by them from there down
function omenRise(g,key,x,y,r,w,h,hy){let c=null;if(!OMFREE[key]){c=mk(w,h);const q=c&&c.getContext('2d');if(q&&q.drawImage){q.drawImage(g.canvas,0,0);q.globalCompositeOperation='destination-in';const m=q.createLinearGradient(0,hy-r*.10,0,hy+r*.16);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=m;q.fillRect(0,0,w,h)}else c=null}
  const ok=omenBody(g,key,x,y,r);if(c)g.drawImage(c,0,0);return ok}
// a picture of an omen's sky (choice cards, the reveal, the collection): its body at fx,fy (shares of the picture), an isle with the keep in front of it.
// What is still loading is painted again when it has come (omenLate)
const OMLATE=new Set();function omenLate(){for(const p of [...OMLATE]){if(!p.c.isConnected&&performance.now()-p.t>4000){OMLATE.delete(p);continue}if(paintOmen(p))OMLATE.delete(p)}}
function omenPic(k,w,h,dpr,fx,fy,noIsle,ix,iu){const O=OMENS[k],c=O&&mk(Math.round(w*dpr),Math.round(h*dpr));if(!c||!c.getContext)return null;const p={k,c,w,h,dpr,fx:fx??.5,fy:fy??.38,noIsle,ix,iu,t:performance.now()};if(!paintOmen(p))OMLATE.add(p);return c}
function paintOmen({k,c,fx,fy,noIsle,ix,iu}){const O=OMENS[k],g=c.getContext('2d');if(!g||!g.createLinearGradient)return true;const Q=c.width,Z=c.height,x=Q*fx,r=Math.min(Q*.40,Z*.40),y=Z*fy,hy=y+r*.42,D=Math.max(Q*1.35,(Z-hy)/.64,hy/.30);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  let ok=skyOn(g,Q,Z,D,(Q-D)/2,hy-D*.32,0,{o:O});ok=omenRise(g,k,x,y,r,Q,Z,hy)&&ok;
  // the isle, with the keep on it
  const L=ISLL(landOf(R?R.act:0)),hz=hexRGB(mixHex(O.sky[1],O.sky[0],.45)),X=ix==null?x:Q*ix,u=Math.min(Q*.56,Z*.46)/226*(iu||1),iy=Math.min(Z*.80,y+r*1.02),a=cutOut('isles',L+'0',u,1,{hz,haze:.7,from:.3,dim:.22,fade:[.55,.98]}),b=cutOut(sheet('keep_'+SET.skin)?'keep_'+SET.skin:'keep_blue','k',u*.36,1,{hz,dim:.12});
  if(noIsle)return ok;if(a&&b){g.drawImage(a.c,X-a.ax,iy-a.ay);g.drawImage(b.c,X-b.ax,iy+u*20-b.ay)}else ok=false;return ok}
// ---- the reveal: the new sky fills the screen, with the omen's name and its one rule; nothing else shows until it is done ----
// how: 'fate' (act I, waits for the player), 'chosen' (you just picked it: a short look), 'look' (its name was tapped)
// the whole screen: whatever rises stands on one side, the isle on the other, the words below (sideways: on the left)
const omenBig=(k,w,h)=>omenPic(k,w,h,Math.min(2,window.devicePixelRatio||1),ROT?.42:.62,ROT?.30:.44,0,ROT?.72:.86,ROT?.76:.86);
let OMT=0;
function omenReveal(k,how){const O=OMENS[k],box=$('omFx');if(!DOM||!O||!box)return;how=how||'chosen';clearTimeout(OMT);const w=window.innerWidth,h=window.innerHeight,p=omenBig(k,w,h);
  box.innerHTML='';litEl(box,O.col);box.dataset.o=k;if(p){p.className='omSky';box.appendChild(p)}const d=document.createElement('div');d.className='omTxt';d.innerHTML=`<h2>${O.n}</h2><p>${O.d}</p>`+(how==='chosen'?'':`<p class="q">${R&&R.endless?'It hangs over the next ten floors.':`It hangs over act ${ACTR[R?R.act:0]} until the boss falls.`}</p><button type="button" class="btn pri">${how==='fate'?'Begin':'Close'}</button>`);box.appendChild(d);
  box.classList.remove('out');delete box.dataset.shut;box.hidden=false;turn();toastTick();sfx('sp_dark',.55,.7);box.onclick=omenShut;if(how==='chosen')OMT=setTimeout(omenShut,2600)}
function omenResize(){const box=$('omFx'),k=box.dataset.o,old=box.querySelector('.omSky');if(box.hidden||!OMENS[k]||!old)return;const p=omenBig(k,window.innerWidth,window.innerHeight);if(p){p.className='omSky';p.style.animation='none';old.replaceWith(p)}}
// closing runs once, however often it is tapped: a second tap used to start the fade over and leave an unseen layer that swallowed every touch
function omenShut(){const box=$('omFx');if(!box||box.hidden||box.dataset.shut)return;box.dataset.shut=1;clearTimeout(OMT);const end=()=>{box.hidden=true;box.innerHTML='';box.classList.remove('out');delete box.dataset.shut;turn()};if(RM){end();return}
  // what waits behind it comes up while the sky fades
  box.classList.add('out');OMT=setTimeout(end,300);turn()}
// the rule again, opened from the omen's name at the top
function openOmen(){const o=OM();if(!DOM||!R)return;if(o)omenReveal(R.omen,'look');else toast(actD(R.act).n)}
// land that breaks off tumbles down into the clouds
function drawFall(){const F=R.field;if(!F.fall||!F.fall.length)return;const A=actD(R.act),S=ss(T);F.fall=F.fall.filter(q=>TIME-q.t0<1.5);
  for(const q of F.fall){const e=clamp((TIME-q.t0)/1.5,0,1),[x,y0]=scr(hx(q.c,q.r),hy(q.r)),y=y0+e*e*S*4.5,shk=e<.15?Math.sin(TIME*60)*S*.04:0;ctx.save();ctx.globalAlpha=1-e*e;{ctx.translate(shk,0);if(loneTile(q.c,q.r,e*e*T*4.5,(((q.c*7+q.r*3)%5)-2)*.16*e,1-e*.2)){ctx.restore();continue}ctx.translate(-shk,0)}ctx.translate(x+shk,y);ctx.rotate((((q.c*7+q.r*3)%5)-2)*.22*e);ctx.scale(1-e*.3,1-e*.3);
    ctx.fillStyle=mixHex('#5e4630',A.edge,.3);ctx.beginPath();ctx.moveTo(-S*.5,0);ctx.lineTo(S*.5,0);ctx.lineTo(S*.12,S*.75);ctx.lineTo(-S*.2,S*.6);ctx.closePath();ctx.fill();ctx.fillStyle=A.ground[0];ctx.beginPath();for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180;ctx.lineTo(Math.cos(a)*S*.56,Math.sin(a)*S*.56*VY)}ctx.closePath();ctx.fill();ctx.restore()}}
