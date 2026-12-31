// ---------- keep guardians: the keep fights too ----------
// META.gl[k] = level (0 = locked); guardians are gifted at random in runs (giftGuard). Deeds unlock some guardians for free; others cost gems.
const gSlots=()=>1+rank('keep2');
function gDeed(k){const U=GUARDS[k].un;if(!U)return true;if(U.gems)return false;if(U.ach)return !!META.ach[U.ach];if(U.kills)return(META.kills||0)>=U.kills;if(U.elites)return(META.elk||0)>=U.elites;if(U.boss)return((META.bk||{})[U.boss[0]]||0)>=U.boss[1];return true}
function gProgress(k){const U=GUARDS[k].un;if(U.kills)return`${Math.min(U.kills,META.kills||0)}/${U.kills}`;if(U.elites)return`${Math.min(U.elites,META.elk||0)}/${U.elites}`;if(U.boss)return`${Math.min(U.boss[1],(META.bk||{})[U.boss[0]]||0)}/${U.boss[1]}`;return''}
// a guardian whose deed is done becomes level 1 for free
function gLevel(k){META.gl=META.gl||{};if(!META.gl[k]&&(k==='archers'||gDeed(k))){META.gl[k]=1;saveMeta()}return META.gl[k]||0}
function guardLoadout(){META.geq=(META.geq||['archers']).filter(k=>GUARDS[k]&&gLevel(k)>0).slice(0,gSlots());if(!META.geq.length)META.geq=['archers'];return META.geq.map(k=>({k,l:gLevel(k),t:1.5}))}
// guardians are gifted, not chosen: one (two with Second Banner) at the start of a run, another after every act boss
// (sky altars are gone: rifts are the only thing in the sky now). Each comes at the level you trained it to, so every guardian is worth training. A gift of one
// you already have raises it a level for this run instead (5 at most).
function giftGuard(quiet){if(!R.guards)R.guards=[];const own=new Set(R.guards.map(g=>g.k)),open=GKEYS.filter(k=>gLevel(k)>0);if(!open.length)return null;
  const fresh=open.filter(k=>!own.has(k));let g;
  if(fresh.length){const k=rndS(fresh);g={k,l:gLevel(k),t:1.5};R.guards.push(g);if(k==='banner'){R.hpMax+=10*g.l;R.hp+=10*g.l}}
  else{g=rndS(R.guards);if(g.l>=5)return null;g.l++;if(g.k==='banner'){R.hpMax+=10;R.hp+=10}}
  if(!quiet&&typeof banner==='function'){banner(GUARDS[g.k].n+(fresh.length?' joins the walls':' grows stronger'),GUARDS[g.k].col);sfx('level',.6)}
  if(typeof calcTraits==='function')calcTraits();return g}
const hasGuard=k=>!!(R&&R.guards&&R.guards.some(g=>g.k===k));
const guardLv=k=>{const g=R&&R.guards&&R.guards.find(q=>q.k===k);return g?g.l:0};
// guardians hit harder as the run goes on, a little slower than monsters grow
const gDmg=l=>10*Math.pow(1.155,R.wave-1)*(1+.3*(l-1));
function keepPos(){return{x:FW+T*.62,y:(hy(KEEP_ROWS[0])+hy(KEEP_ROWS[KEEP_ROWS.length-1]))/2}}
const targetable=m=>m.hp>0&&!m.phased&&!(m.charmT>0);
function guardWave(){const B=R.b;B.revived=0;B.gdmg=0;const s=guardLv('sentinel');if(s){const mx=220*s*Math.pow(1.12,R.wave-1);B.sent={hp:mx,max:mx,t:1}}for(const g of R.guards||[])g.t=Math.min(g.t,GUARDS[g.k].cd||1)}
function keepTick(dt){const B=R.b,K=keepPos(),sp=1+.1*rank('drill');
  for(const g of R.guards||[]){const G=GUARDS[g.k];if(!G.cd)continue;g.t-=dt*sp;if(g.t>0)continue;g.t=G.cd*(1-.05*(g.l-1));const dmg=gDmg(g.l);g.fire=.5;
    if(g.k==='archers'){let best=null,bd=T*5;for(const m of B.mons){if(!targetable(m))continue;const d=Math.hypot(m.x-K.x,m.y-K.y);if(d<bd){bd=d;best=m}}if(best)shoot(null,{x:K.x,y:K.y-T*1.2},best,dmg*.7,{kind:'arrow'});else g.t=.2}
    else if(g.k==='priestess'){for(const h of R.board)healHero(h,h.hpMax*(.08+.02*g.l));R.hp=Math.min(R.hpMax,R.hp+g.l);fx({k:'ring',x:K.x,y:K.y,r:T*1.2,col:'#7ddc6a',dur:.6});if(R.board.length)sfx('sp_heal',.2)}
    else if(g.k==='trebuchet'){let best=null,bn=0;for(const m of B.mons){if(!targetable(m))continue;let n=0;for(const o of B.mons)if(o.hp>0&&Math.hypot(o.x-m.x,o.y-m.y)<T*1.2)n++;if(n>bn){bn=n;best=m}}
      if(best){R.b.projs.push({x:K.x,y:K.y-T*1.4,tg:null,tx:best.x,ty:best.y,dmg:dmg*3,src:null,kind:'boulder',mult:1,mask:0,sp:T*6,c:-2,r:-2,aoe:T*1.2,stun:.8,arc:1,sx0:K.x,sy0:K.y});sfx('m_slam',.2,1.3)}else g.t=.5}
    else if(g.k==='sentinel'&&B.sent&&B.sent.hp>0){let n=0;for(const m of B.mons)if(m.hp>0&&!m.fly&&m.x>FW-T*.5){hit(m,dmg*1.4,null,{});n++}if(n){fx({k:'ring',x:FW,y:K.y,r:T*.9,col:'#b8c2cc',dur:.3});sfx('hit',.25,.7)}}
    else if(g.k==='reaper'){let best=null,bp=2;for(const m of B.mons){if(!targetable(m))continue;const p=m.hp/m.max;if(p<bp){bp=p;best=m}}
      if(best){fx({k:'slash',x:best.x,y:best.y,dur:.35,col:'#c9a8ff',face:-1,big:1});if(!best.boss&&best.hp<best.max*(.1+.02*g.l))dealRaw(best,best.hp+1,null,0,{big:1});else hit(best,dmg*1.5,null,{dt:'m',big:1})}else g.t=.5}
    else if(g.k==='dragon'){let best=null,bd=1e9;for(const m of B.mons){if(!targetable(m))continue;const d=K.x-m.x;if(d<bd){bd=d;best=m}}
      if(best){const y=best.y;for(const m of B.mons)if(m.hp>0&&Math.abs(m.y-y)<T*.55){hit(m,dmg*5,null,{dt:'m',big:1});m.dots.push({dps:dmg*.6,t:3,src:null})}fx({k:'beam',x:FW+T*.3,y,x1:0,y1:y,dur:.6,col:'#ff7a2a'});shake(4);sfx('sp_breath',.4,.9)}else g.t=.5}
    else if(g.k==='chrono'){if(B.mons.some(m=>m.hp>0)){B.ts=2+.3*g.l;fx({k:'ring',x:FW/2,y:FH/2,r:FW*.6,col:'#5fe1ff',dur:.9});sfx('sp_ice',.5,.6);banner('Time stops','#5fe1ff')}else g.t=1}}
  // the sentinel holds the gate while it stands
  if(B.sent&&B.sent.hp>0)for(const m of B.mons){if(m.hp<=0||m.fly||m.x<FW-T*.15)continue;m.x=FW-T*.15;m.satk=(m.satk||0)-dt;if(m.satk<=0){m.satk=1.2;B.sent.hp-=m.boss?mDmg(m)*3:Math.max(mDmg(m),m.max*.02);if(B.sent.hp<=0){B.sent.hp=0;fx({k:'die',x:FW,y:K.y,dur:.6,col:'#b8c2cc',r:T});sfx('crunch',.6);toast('The Stone Sentinel crumbles')}}}}
// the priestess gets a fallen hero back up, once per wave
function priestessSave(h){if(!hasGuard('priestess')||R.b.revived)return false;R.b.revived=1;h.ko=0;h.hp=h.hpMax*.4;const p=heroPos(h);fx({k:'star',x:p.x,y:p.y,dur:.8,col:'#7ddc6a'});floatText(p.x,p.y-T*.6,'Saved!','#7ddc6a',1);return true}
// ---------- drawing: guardian badges on the battlements, the sentinel at the gate, frozen time ----------
const GFIG={archers:'archer',banner:'squire',priestess:'druid',trebuchet:'tinker',sentinel:'warlord',oracle:'apprentice',reaper:'nightblade',dragon:'wyrm',chrono:'frostmage'};
// where they stand, in hexes from the middle of the castle's ground: beside it on the paving, never in front of its towers
const GSPOT=[[[-1.04,.20],[1.06,.17],[-1.42,.03],[1.56,-.04],[-1.79,-.13]],[[-.76,.80],[1.06,.50],[.46,.92],[1.0,-.80],[-.86,-.50]]];
function drawGuards(kx,ky,ks){if(!R.guards)return;const B=R.b,S=ss(T),y0=ky-S*(ROT?.75:.5),L=R.guards.map((g,i)=>{const q=GSPOT[ROT?0:1][i%5];return{g,i,x:kx+q[0]*S,y:y0+q[1]*S}}).sort((a,b)=>a.y-b.y);
  for(const {g,i,x:fx,y:fy} of L){const st=g.k==='sentinel',fs=S*(st?1.0:1.12),busy=g.fire>0,[gi,ga]=st?[monCells('golem')[0],0]:heroCells(GFIG[g.k]),fi=busy&&ga?gi+Math.min(ga-1,((1-g.fire/.5)*ga)|0):((TIME*gi*(st?.5:1)+i*2)|0)%gi;
    // the sentinel leaves its place when it stands at the gate
    if(!(st&&B&&B.sent)){shadow(fx,fy+S*.02,fs*.24,fs*.09,.42);const fr=frame(st?'m_golem':'h_'+GFIG[g.k],160,fi,fs*DPR);if(fr){ctx.save();ctx.translate(fx,fy);ctx.scale(fx<kx&&ROT?1:-1,1);ctx.drawImage(fr,-fs/2,-fs*.86,fs,fs);ctx.restore()}}
    if(g.k==='banner'){ctx.strokeStyle='#d8c8a8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx+fs*.25,fy);ctx.lineTo(fx+fs*.25,fy-fs*1.1);ctx.stroke();ctx.fillStyle='#4a8ae8';ctx.beginPath();ctx.moveTo(fx+fs*.25,fy-fs*1.1);ctx.lineTo(fx+fs*.25+fs*.4,fy-fs*.95+Math.sin(TIME*4)*fs*.05);ctx.lineTo(fx+fs*.25,fy-fs*.8);ctx.fill()}}
  // each wears its sign at its feet: what it is, its level, and in a fight how soon it acts again
  for(const {g,x:fx,y:fy} of L){const G=GUARDS[g.k],r=Math.max(7.5,S*.155),x=fx,y=fy+S*.10;if(g.fire>0)g.fire-=FRAME_DT;
    ctx.save();if(g.fire>0){ctx.globalCompositeOperation='lighter';const gl=glow('255,230,150');if(gl)ctx.drawImage(gl,x-r*2.4,y-r*2.4,r*4.8,r*4.8);ctx.globalCompositeOperation='source-over'}
    hexI(x,y,r*1.15);ctx.fillStyle=hsg(11,.92);ctx.fill();ctx.strokeStyle=G.col;ctx.lineWidth=Math.max(1.2,r*.15);ctx.stroke();
    if(G.cd&&B){const p=1-clamp(g.t/(G.cd*(1-.05*(g.l-1))),0,1);ctx.strokeStyle=hexA(G.col,.9);ctx.lineWidth=Math.max(1.6,r*.22);ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,r*1.4,-1.571,-1.571+p*6.283);ctx.stroke()}
    drawIcon(G.icn,x,y,r*1.35,G.col);ctx.textAlign='center';ctx.textBaseline='middle';
    const br=Math.max(5.5,r*.52),bx=x+r*.95,by=y+r*.70;ctx.fillStyle=G.col;ctx.beginPath();ctx.arc(bx,by,br,0,6.283);ctx.fill();ctx.fillStyle=hsg(10);ctx.font=FN(Math.max(8.5,br*1.5),800,1);ctx.fillText(g.l,bx,by+.5);ctx.restore()}
  if(B&&B.sent&&B.sent.hp>0){const f=frame('m_golem',160,0,ss(T*1.2)*DPR),[x,y]=(p=>[p[0],p[1]+ss(T*.35)])(scr(FW-T*.05,keepPos().y)),s=ss(T*1.2);if(f){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(f,-s/2,-s*.86,s,s);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25;ctx.drawImage(f,-s/2,-s*.86,s,s);ctx.restore()}
    hpBar(B.sent,x,y-s*.95,ss(T*.8),Math.max(4,ss(5)),B.sent.hp/B.sent.max,'#c8d2de')}}
function drawTimeStop(){const B=R.b;if(!B||!(B.ts>0))return;ctx.save();ctx.globalAlpha=Math.min(.28,B.ts*.3);ctx.fillStyle='#4ab8ff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=Math.min(1,B.ts);ctx.strokeStyle='#bff0ff';ctx.lineWidth=3;const cx=W/2,cy=(fieldBox().t+fieldBox().b)/2,r=ss(T*1.2);ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(TIME*.2)*r*.8,cy+Math.sin(TIME*.2)*r*.8);ctx.moveTo(cx,cy);ctx.lineTo(cx,cy-r*.55);ctx.stroke();ctx.restore()}
