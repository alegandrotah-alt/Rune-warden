// ---------- a sealed chest on the field: its guard drags it along on a chain, and it bursts open wider when the guard falls ----------
// (drawing only.) Sideways it trails behind; upright its guard walks towards you and would hide it, so there it slides along beside
function chestSpot(m){const [x0,y0]=scr(m.x,m.y),size=ss(T*1.42*(m.sz||MON[m.k].sz))*1.15,to=ROT?-1:-fc(m);m.chs=m.chs==null?to:m.chs+(to-m.chs)*Math.min(1,FRAME_DT*4);return[x0,y0,x0+m.chs*(size*.3+ss(T*.42)),y0-(ROT?size*.1:-ss(T*.04))-Math.abs(Math.sin(m.wob*1.1))*ss(T*.03)]}
function dragChest(m,late){if(!guardsChest(m))return;const [x0,y0,x,y]=chestSpot(m);if((y>y0)!==!!late)return;const s=ss(T*1.02),n=7;
  shadow(x,y,s*.3,s*.1,.36);
  for(let i=1;i<n;i++){const p=i/n,X=x0+(x-x0)*p,Y=y0-ss(T*.3)*(1-p)-s*.2*p+Math.sin(p*Math.PI)*ss(T*.1),a=Math.atan2(y-y0,x-x0)+(i%2?.6:-.6);ctx.save();ctx.translate(X,Y);ctx.rotate(a);ctx.strokeStyle='#14101c';ctx.lineWidth=Math.max(2.6,ss(5));ctx.beginPath();ctx.ellipse(0,0,ss(5.4),ss(3.4),0,0,6.283);ctx.stroke();ctx.strokeStyle='#c9c2d8';ctx.lineWidth=Math.max(1.2,ss(2.2));ctx.stroke();ctx.restore()}
  drawChest(x,y,s,sealed(),chestNow())}
// the chest itself, with a sign for what is in it (v) once there is room to read it
function drawChest(x,y,s,seals,v){const gl=glow('255,205,90');if(gl){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4+.14*Math.sin(TIME*3);ctx.drawImage(gl,x-s*.75,y-s*1.02,s*1.5,s*1.3);ctx.restore()}
  const f=frame('props4',192,0,s*DPR);if(f)ctx.drawImage(f,x-s/2,y-s*.86,s,s);else{ctx.fillStyle='#8a5a2a';rr(x-s*.3,y-s*.45,s*.6,s*.42,s*.06);ctx.fill()}
  const r=Math.max(5,s*.1);for(let i=0;i<Math.min(4,seals);i++){const X=x+(i-(Math.min(4,seals)-1)/2)*r*2.1,Y=y-s*.12;hexI(X,Y,r);ctx.fillStyle='#c0263a';ctx.fill();ctx.strokeStyle='#ffb8a8';ctx.lineWidth=Math.max(1,r*.2);ctx.stroke();drawIcon('link',X,Y,r*1.2,'#fff')}
  if(v)gemSign(v,x,y-s*.98,Math.max(13,s*.24))}
// the gem that buys things between runs, as the page draws it (.gm): ice blue, so nobody takes it for a rift shard
function gemPic(x,y,s,a){const g=ctx.createLinearGradient(x-s*.4,y-s*.5,x+s*.4,y+s*.5);g.addColorStop(0,'#f2ffff');g.addColorStop(.4,'#7fe3ff');g.addColorStop(1,'#8a7bff');ctx.save();if(a!=null)ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.beginPath();for(const [px,py] of [[.24,.04],[.76,.04],[1,.38],[.5,1],[0,.38]])ctx.lineTo(x+(px-.5)*s,y+(py-.5)*s);ctx.closePath();ctx.fill();ctx.restore()}
// a number of gems on the field
function gemSign(v,x,y,px){ctx.font=FN(px,800);const w=ctx.measureText(String(v)).width+px*1.25;ctx.save();ctx.fillStyle=hsg(6,.72);rr(x-w/2-px*.3,y-px*.72,w+px*.6,px*1.44,px*.72);ctx.fill();gemPic(x-w/2+px*.42,y,px*.92);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(String(v),x-w/2+px*1.12,y+px*.04);ctx.restore()}
// its guard has fallen: what is inside doubles in front of your eyes
function chestFell(m){fx({k:'chest',x:m.x,y:m.y,m,a:chestNow(),b:chestNext(),dur:1.5})}
SFXK.chest=function(f,x,y,p,a){if(f.m)[,,x,y]=chestSpot(f.m);y+=ss(T*.3);const s=ss(T*1.12)*(1+.22*Math.sin(Math.min(1,p*3)*Math.PI)),q=Math.min(1,p*2.2),v=Math.round(f.a+(f.b-f.a)*q);ctx.save();ctx.globalAlpha=Math.min(1,a*2.4);drawChest(x,y,s,0,v);
  for(let i=0;i<18;i++){const an=i*2.4+1,d=ss(T)*(.3+((i*37)%10)/9)*q*1.35,X=x+Math.cos(an)*d,Y=y-s*.4+Math.sin(an)*d*.6-ss(T*.7)*Math.sin(q*Math.PI)*.8;gemPic(X,Y,Math.max(6,ss(T*.15))*(1-q*.3))}ctx.restore()};
// your best run on the keep's health bar: a small flag where it stood on this floor
function ghostMark(x,y,w,h){const g=ghostHp();if(!g||R.endless)return;const X=x-w/2+w*clamp(g/R.hpMax,0,1);ctx.save();ctx.fillStyle='#fff';ctx.strokeStyle=hsg(6);ctx.lineWidth=1;ctx.fillRect(X-.9,y-h*.55,1.8,h*1.55);drawIcon('flag',X+Math.max(4,h*.6),y-h*.62,Math.max(10,h*1.25),'#fff');ctx.restore()}
