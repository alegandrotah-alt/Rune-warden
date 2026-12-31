// ---------- motes: soft light drifting behind an open screen, and the effect always fits what the screen is about ----------
// One canvas (#motes) lies between the frosted board and the words, so nothing is ever drawn over text. moteTheme() picks what
// drifts there: embers at a campfire, sparks at the forge, glints on spoils and at the merchant, stars over the constellation and
// the gods, mist at an unknown room, the void at the Rift's gates, ash on a lost run, and on the map the weather of its act.
// Every god's card carries a small canvas of its own with that god's effect (moteAdd). Everything is a soft round light or a
// thin streak drawn from a cached picture, 30 times a second, and nothing runs while no screen is open.
const DSTY={solenne:'holy',morrow:'mist',sylvara:'leaf',vexis:'bubble',aurion:'star',korrun:'forge',hessa:'wind',grakka:'war'};
// the weather of each backdrop: crypts, wildwood, ember, bog, frost, dunes, the Rift
const MSTY=['mist','firefly','fire','bubble','snow','wind','void'];
// n: how many at once on a full phone screen (small canvases take a share), c: colours (r,g,b)
const MKIND={
  fire:{n:46,c:['255,150,60','255,196,110','255,96,40']},war:{n:46,c:['255,80,60','255,140,80','255,50,40']},
  glint:{n:26,c:['255,226,140','255,244,206','255,200,90']},star:{n:60,c:['206,224,255','255,255,255','170,196,255']},
  holy:{n:22,c:['255,232,160','255,248,220']},mist:{n:11,c:['190,206,240','160,180,226']},leaf:{n:20,c:['142,222,104','214,196,92','96,186,96']},
  bubble:{n:22,c:['178,240,124','214,255,170']},snow:{n:52,c:['232,244,255','255,255,255']},forge:{n:40,c:['255,206,120','255,150,60','255,240,200']},
  wind:{n:18,c:['255,224,170','255,240,214']},void:{n:44,c:['190,110,255','132,84,255','232,190,255']},ash:{n:34,c:['190,184,180','140,136,136']},firefly:{n:24,c:['214,255,130','255,244,150']}};
const MO={list:[],t:0,acc:0,main:null,off:(()=>{try{return typeof window!=='undefined'&&!!window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})()};
const MSPR={};
// two cached pictures per colour: a soft light and a four-pointed glint
function moteSpr(rgb,k){const key=k+rgb;if(MSPR[key])return MSPR[key];const s=k==='glint'?64:48,c=mk(s,s),g=c&&c.getContext('2d');if(!g||!g.createRadialGradient)return null;const m=s/2,r=g.createRadialGradient(m,m,0,m,m,m);
  if(k==='glint'){r.addColorStop(0,`rgba(${rgb},.75)`);r.addColorStop(.25,`rgba(${rgb},.16)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,s,s);g.fillStyle=`rgba(${rgb},.95)`;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?m*.085:m*.96;g.lineTo(m+Math.cos(a)*q,m+Math.sin(a)*q)}g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(m,m,m*.1,0,6.283);g.fill()}
  else if(k==='fog'){r.addColorStop(0,`rgba(${rgb},.34)`);r.addColorStop(.6,`rgba(${rgb},.12)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,s,s)}
  else{r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.16,`rgba(${rgb},.95)`);r.addColorStop(.42,`rgba(${rgb},.26)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,s,s)}
  return MSPR[key]=c}
function moteAdd(c,k){if(!c||!MKIND[k])return null;const q={c,k,p:[],w:0,h:0};MO.list.push(q);return q}
// what fits the screen whose turn it is
function moteFor(id){if(id==='ovRoom'){const t=R&&R.room&&R.room.t;return{deity:'star',oracle:'star',omen:'star',rest:'fire',merchant:'glint',treasure:'glint',chest:'glint',event:'mist',gate:'void',devour:'void',forge:'forge'}[t]||'mist'}
  if(id==='ovMap'||id==='ovPause'){const k=MSTY[R?actD(R.act).obs??R.act:0]||'mist';return id==='ovMap'&&(k==='mist'||OM())?'star':k}if(id==='ovReward'||id==='ovPick')return'glint';if(id==='ovEnd')return $('ovEnd').dataset.win==='1'?'glint':'ash';return'star'}
function moteTheme(){if(!DOM)return;if(!MO.main){MO.main=moteAdd($('motes'),'star');if(!MO.main)return}const on=covered()&&STG!=='omFx';MO.main.on=on;if(!on)return;const k=moteFor(STG);if(MO.main.k!==k){MO.main.k=k;MO.main.p.length=0}}
// one mote: born somewhere on the canvas (first=1: anywhere along its path, so a screen never starts empty)
function moteBorn(q,first){const K=MKIND[q.k],w=q.w,h=q.h,r=Math.random,om=q===MO.main&&STG==='ovMap'&&OM(),p={c:om?hexRGB(mixHex(om.col,'#ffffff',.35)):K.c[(r()*K.c.length)|0],x:r()*w,y:r()*h,vx:0,vy:0,s:2+r()*3,l:0,L:3+r()*4,ph:r()*6.283};
  switch(q.k){case'fire':case'war':p.y=h+6;p.vy=-(26+r()*44);p.vx=(r()-.5)*12;p.s=3+r()*r()*11;p.L=(h*(.35+r()*.75))/-p.vy;break;
    case'forge':p.x=w*(.12+r()*.5);p.y=h+4;p.vy=-(h*.52+r()*h*.42);p.vx=(r()-.4)*w*.32;p.g=h*.42;p.s=2.4+r()*4;p.L=2.6;break;
    case'glint':p.s=9+r()*r()*24;p.L=1.1+r()*1.5;p.vy=-3;break;case'star':p.s=1.6+r()*r()*r()*9;p.L=2.4+r()*4;p.vx=1.6;break;
    case'holy':p.s=60+r()*150;p.y=h+p.s*.4;p.vy=-(16+r()*22);p.L=(h*.9)/-p.vy;p.w=1.5+r()*3;break;
    case'mist':p.s=140+r()*220;p.vx=(r()<.5?-1:1)*(5+r()*9);p.y=h*(.25+r()*.85);p.L=9+r()*8;break;
    case'leaf':p.y=-14;p.x=r()*w*1.2-w*.1;p.vy=26+r()*26;p.vx=-6-r()*12;p.s=4+r()*4.5;p.L=(h+30)/p.vy;break;
    case'bubble':p.y=h+10;p.vy=-(13+r()*26);p.s=3+r()*r()*13;p.L=(h*(.4+r()*.6))/-p.vy;break;
    case'snow':p.y=-8;p.x=r()*w*1.1;p.vy=18+r()*30;p.vx=-4-r()*8;p.s=2.4+r()*5;p.L=(h+16)/p.vy;break;
    case'wind':p.x=-w*.3;p.vx=w*(.35+r()*.5);p.s=40+r()*110;p.L=1.3*w/p.vx;p.w=1+r()*1.8;break;
    case'void':{const a=r()*6.283,d=Math.hypot(w,h)*(.3+r()*.4);p.x=w/2+Math.cos(a)*d;p.y=h*.55+Math.sin(a)*d;p.L=3+r()*3.5;p.vx=-Math.cos(a)*d/p.L*.85;p.vy=-Math.sin(a)*d/p.L*.85;p.s=2.6+r()*r()*10;break}
    case'ash':p.y=-6;p.vy=11+r()*17;p.vx=-3-r()*6;p.s=1.8+r()*3.4;p.L=(h+12)/p.vy;break;
    case'firefly':p.vx=(r()-.5)*16;p.vy=(r()-.5)*12;p.s=5+r()*8;p.L=4+r()*5}
  // on a god's card the same effect, only smaller
  if(q!==MO.main&&(q.k==='mist'||q.k==='holy'||q.k==='wind')){p.s*=q.k==='mist'?.26:.45;p.L*=.6}
  if(first){const u=r()*.9*p.L;p.l=u;p.x+=p.vx*u;p.y+=p.vy*u+(p.g?p.g*u*u/2:0);if(p.g)p.vy+=p.g*u}q.p.push(p)}
function moteDraw(q,dt){const c=q.c,r=c.clientWidth?[c.clientWidth,c.clientHeight]:[0,0];if(!r[0])return;const k=q===MO.main?Math.min(1.25,window.devicePixelRatio||1):Math.min(2,window.devicePixelRatio||1);if(q.w!==r[0]||q.h!==r[1]){q.w=r[0];q.h=r[1];c.width=Math.round(r[0]*k);c.height=Math.round(r[1]*k);q.p.length=0}
  const g=c.getContext('2d');if(!g)return;const K=MKIND[q.k],T_=MO.t,want=Math.max(4,Math.round(K.n*Math.min(1.6,q===MO.main?Math.sqrt(q.w*q.h/330000):.34)*(PERF.low?.5:1)));if(!q.p.length)for(let i=0;i<want;i++)moteBorn(q,1);
  while(q.p.length<want)moteBorn(q);g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,q.w,q.h);
  g.globalCompositeOperation=q.k==='ash'||q.k==='leaf'?'source-over':'lighter';const dot=(p,s,a,kind)=>{const im=moteSpr(p.c,kind||'dot');if(!im||a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(im,p.x-s,p.y-s,s*2,s*2)};
  // a low fire keeps the bottom of the screen warm
  if(q.k==='fire'||q.k==='war'||q.k==='forge'){const f=.5+.14*Math.sin(T_*7.3)*Math.sin(T_*3.1)+.08*Math.sin(T_*13),im=moteSpr(K.c[0],'fog');if(im){g.globalAlpha=f;g.drawImage(im,-q.w*.3,q.h*.62,q.w*1.6,q.h*.8)}}
  for(let i=q.p.length-1;i>=0;i--){const p=q.p[i];p.l+=dt;if(p.l>=p.L){q.p.splice(i,1);continue}const a=p.l/p.L,io=Math.sin(a*Math.PI);if(p.g)p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    switch(q.k){case'fire':case'war':p.x+=Math.sin(T_*2.1+p.ph)*14*dt;dot(p,p.s*(1.25-a*.6),Math.min(1,a*7)*(1-a)*(.72+.28*Math.sin(T_*12+p.ph)));break;
      case'forge':dot(p,p.s*(1.2-a*.5),Math.min(1,a*9)*(1-a*a));break;case'glint':{const s=p.s*io;dot(p,s,io,'glint');break}
      case'star':dot(p,p.s*(.8+.35*Math.sin(T_*2.2+p.ph)),io*(p.s>5?.95:.8));break;
      case'holy':{const gr=g.createLinearGradient(0,p.y-p.s/2,0,p.y+p.s/2);gr.addColorStop(0,`rgba(${p.c},0)`);gr.addColorStop(.4,`rgba(${p.c},.7)`);gr.addColorStop(1,`rgba(${p.c},0)`);g.globalAlpha=io*.75;g.fillStyle=gr;g.fillRect(p.x-p.w/2,p.y-p.s/2,p.w,p.s);break}
      case'mist':dot(p,p.s,io*.8,'fog');break;
      case'leaf':{p.x+=Math.sin(T_*1.7+p.ph)*26*dt;g.save();g.translate(p.x,p.y);g.rotate(Math.sin(T_*1.9+p.ph)*1.1+p.ph);g.scale(1,.45+.35*Math.sin(T_*2.7+p.ph));g.globalAlpha=Math.min(1,a*8)*(a>.85?(1-a)/.15:1)*.9;g.fillStyle=`rgb(${p.c})`;g.beginPath();g.moveTo(-p.s*1.5,0);g.quadraticCurveTo(0,-p.s,p.s*1.5,0);g.quadraticCurveTo(0,p.s,-p.s*1.5,0);g.fill();g.restore();break}
      case'bubble':{p.x+=Math.sin(T_*1.6+p.ph)*9*dt;const s=p.s*(a>.93?1+(a-.93)*7:1);g.globalAlpha=(a>.93?(1-a)/.07:Math.min(1,a*6))*.8;g.strokeStyle=`rgba(${p.c},.75)`;g.lineWidth=1.1;g.beginPath();g.arc(p.x,p.y,s,0,6.283);g.stroke();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(p.x-s*.35,p.y-s*.38,Math.max(.6,s*.17),0,6.283);g.fill();break}
      case'snow':p.x+=Math.sin(T_*1.1+p.ph)*9*dt;dot(p,p.s,Math.min(1,a*8)*(a>.9?(1-a)*10:1)*.85);break;
      case'wind':{const gr=g.createLinearGradient(p.x-p.s,0,p.x,0);gr.addColorStop(0,`rgba(${p.c},0)`);gr.addColorStop(1,`rgba(${p.c},.7)`);g.globalAlpha=io*.8;g.strokeStyle=gr;g.lineWidth=p.w;g.lineCap='round';const y=p.y+Math.sin(T_*1.4+p.ph)*7;g.beginPath();g.moveTo(p.x-p.s,y+4);g.quadraticCurveTo(p.x-p.s*.5,y-5,p.x,y);g.stroke();break}
      case'void':dot(p,p.s*(1.1-a*.7),Math.min(1,a*5)*(1-a*a));break;case'ash':p.x+=Math.sin(T_*.9+p.ph)*10*dt;dot(p,p.s,io*.6);break;
      case'firefly':p.x+=Math.sin(T_*.8+p.ph)*13*dt;p.y+=Math.cos(T_*.7+p.ph)*10*dt;dot(p,p.s,io*Math.pow(.5+.5*Math.sin(T_*2.4+p.ph),2))}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function moteTick(dt){if(!DOM||!MO.main)return;MO.acc+=dt;if(MO.acc<(PERF.low?1/20:1/31))return;const d=Math.min(.1,MO.acc);MO.acc=0;MO.t+=d;
  for(let i=MO.list.length-1;i>=0;i--){const q=MO.list[i];if(q!==MO.main&&!q.c.isConnected){MO.list.splice(i,1);continue}if(q===MO.main?!q.on:!covered())continue;if(MO.off){if(!q.still||q.still!==q.k){q.p.length=0;moteDraw(q,.001);q.still=q.k}continue}moteDraw(q,d)}}
