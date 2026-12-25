// ---------- hero abilities ----------
// Every hero has its own ability, and each leans on that hero's two traits: Kingdom abilities read the treasury,
// Wildwood ones the root rings, Shadow ones the dying, Guardians shield and hold, Marksmen use the length of the shot...
// cast() puts on the show (name, sound, flash) and calls SPELL[hero] with C: h the hero, s its stats, tg the monster it
// was attacking, p its position, pw the damage of one full hit (damage x ab.m x spell power) and o the hit options.
// The numbers a player reads are in HEROES[..].d (01-data.js): change both together.
const isHeld=m=>!!(m.held||m.pinT>0||m.duelT>0);
const foes=(x,y,r)=>R.b.mons.filter(m=>m.hp>0&&!(m.charmT>0)&&Math.hypot(m.x-x,m.y-y)<r);
const pals=(p,r)=>R.board.filter(h=>{if(!heroUp(h))return false;const q=heroPos(h);return Math.hypot(q.x-p.x,q.y-p.y)<=r});
const immov=m=>frenzy()||affd(m,'jugg')||!!MON[m.k].final;
function spStun(m,t){if(m.hp>0&&!immov(m))m.stunT=Math.max(m.stunT,t*(m.boss?.5:1))}
function spRoot(m,t){if(m.hp>0&&!immov(m))m.rootT=Math.max(m.rootT,t*(m.boss?.5:1))}
const spSlow=(m,p,t)=>{if(m.hp>0&&!affd(m,'jugg'))slowM(m,1-p,t)};
const zap=(C,m,k,o)=>hit(m,C.pw*(k??1),C.h,o?Object.assign({},C.o,o):C.o);
function burn(C,m,k){if(m.hp>0&&m.dots.length<6)m.dots.push({dps:C.pw*k/3*(1-m.mr),t:3,src:C.h})}
const spFx=(C,k,x,y,r)=>fx({k,x,y,r:T*r,dur:.55,col:TRAITS[C.D.tr[1]].col});
// a hero's shield soaks damage before its health; it never holds more than 60% of its health and fades after 8 seconds
function shieldHero(h,amt){if(!heroUp(h)||!(amt>0))return;h.shd=Math.min(h.hpMax*.6,(h.shd||0)+amt);h.shT=8;if(!LQ()){const p=heroPos(h);fx({k:'ring',x:p.x,y:p.y,r:T*.62,col:'#ffe9b0',dur:.45})}}
// the monster with the most others around it, within reach (ties go to the one closest to the keep)
function thick(C,r){const L=foes(C.p.x,C.p.y,C.s.rng*T+T*.3).filter(targetable);let best=C.tg,bn=-1;for(const m of L){let n=0;for(const o of L)if(Math.abs(o.x-m.x)<r*T&&Math.hypot(o.x-m.x,o.y-m.y)<r*T)n++;const s=n-progress(m)/(T*1000);if(s>bn){bn=s;best=m}}return best}
const might=m=>(m.elite||m.boss?1e12:0)+m.hp;
// who a single-target ability picks: the strongest in reach for Assassins (and for abilities that always want the
// strongest), otherwise the weakest. walk: only monsters on the ground
function prey(C,strong,walk){const L=foes(C.p.x,C.p.y,C.s.rng*T+T*.4).filter(m=>targetable(m)&&(!walk||!m.fly));if(!L.length)return !walk&&C.tg.hp>0?C.tg:null;
  return strong||tier('assassin')>=0&&heroTr(C.h,'assassin')?L.sort((a,b)=>might(b)-might(a))[0]:L.sort((a,b)=>a.hp-b.hp)[0]}
// hexes up the road (away from the keep) and down it, from where a monster walks
function roadUp(m,n){const d=R.field.dist,out=[];if(!d||!(m.c>=0))return out;let c=m.c,r=m.r;for(let i=0;i<n;i++){let b=null,bv=d[r*COLS+c];for(const [a,e] of nbrs(c,r)){const v=d[e*COLS+a];if(v>bv){bv=v;b=[a,e]}}if(!b)break;[c,r]=b;out.push([c,r])}return out}
function roadDown(m,n){const out=[];if(!R.field.dist||!(m.c>=0)||m.c>=COLS)return out;let c=m.c,r=m.r;for(let i=0;i<n;i++){const q=nextCell(c,r);if(!q)break;[c,r]=q;out.push([c,r])}return out}
// arrows at the monsters closest to the keep, one each until they run out of monsters
function volley(C,n,mark){const {h,s,p}=C,L=foes(p.x,p.y,s.rng*T+T*.3).filter(targetable).sort((a,b)=>progress(a)-progress(b));for(let i=0;i<n;i++){const m=L[i%Math.max(1,L.length)]||C.tg;shoot(h,p,m,C.pw,{kind:C.D.proj==='melee'?'star':C.D.proj,spell:1,crit:Math.random()<s.crit});if(mark&&m.hp>0)m.markT=4}}
// a bolt that leaps from monster to monster; each(m,i,died) runs after every hit and may return extra leaps
function leap(C,first,n,k,grow,col,each){let cur=first,from=C.p,i=0;const done=new Set();while(cur&&n>0&&done.size<16){n--;done.add(cur);const up=cur.hp>0;zap(C,cur,k,{chainHit:1});fx({k:'bolt',x:from.x,y:from.y,x1:cur.x,y1:cur.y,dur:.28,col});if(each)n+=each(cur,i,up&&cur.hp<=0)||0;i++;k*=grow;from={x:cur.x,y:cur.y};let nb=null,nd=T*2.6;for(const m of R.b.mons){if(m.hp<=0||m.charmT>0||done.has(m))continue;const d=Math.hypot(m.x-from.x,m.y-from.y);if(d<nd){nd=d;nb=m}}cur=nb}}
// a bolt through everything in a line, nearest first; runes on the line multiply it
function lance(C,each){const {h,s,p,tg}=C,a=Math.atan2(tg.y-p.y,tg.x-p.x),L=s.rng*T*1.7,ux=Math.cos(a),uy=Math.sin(a),x1=p.x+ux*L,y1=p.y+uy*L,ra=hasIt(h,'runearrow'),mm=lineMult(p.x,p.y,x1,y1,ra?1:0)*(ra?1.5:1),on=[];
  for(const m of R.b.mons){if(m.hp<=0||m.charmT>0)continue;const t=(m.x-p.x)*ux+(m.y-p.y)*uy;if(t<0||t>L||Math.abs((m.y-p.y)*ux-(m.x-p.x)*uy)>T*.42)continue;on.push({m,t})}
  on.sort((q,z)=>q.t-z.t).forEach((q,i)=>{zap(C,q.m,mm*lshot(h,q.t),{mult:mm});if(each&&q.m.hp>0)each(q.m,i)});fx({k:'line',x:p.x,y:p.y,x1,y1,dur:.32,col:'#ffd76a',mult:mm})}
// a fallen monster walks again and fights its own kind for t seconds (Shadow's shades, the Necromancer, the Black Knight)
function riseShade(g,src,t,o){const B=R.b;o=o||{};if(!B||MON[g.k].final||(B.shades||0)>=10)return null;
  const c=spawnMon(g.k,0,g.x,g.y);c.max=g.max*(o.hp||.4);c.hp=c.max;c.charmT=t;c.charmBy=src;c.shade=1;c.child=1;c.portals=-1;c.bounty=0;c.c=g.c;c.r=g.r;if(g.sz)c.sz=g.sz;if(o.plg)c.plg=o.plg;
  B.shades=(B.shades||0)+1;R.stats.shades=(R.stats.shades||0)+1;if(R.stats.shades>=50)award('shade50');if(!LQ())fx({k:'ring',x:g.x,y:g.y,r:T*.6,col:'#b48cff',dur:.5});if(TXT.length<16)floatText(g.x,g.y-T*1.1,'RISEN','#c9a8ff',.9);return c}
const zone=(C,k,x,y,r,t,o)=>{const z=Object.assign({k,x,y,r:r*T,t,t0:t,tick:0,src:C.h,s:C.s,dmg:C.pw,o:C.o},o||{});R.b.zones.push(z);if(R.b.zones.length>30)R.b.zones.shift();return z};
const SPELL={
  // ---- cost 1
  squire(C){const {h,p}=C;shieldHero(h,h.hpMax*(.25+.05*treasury()));h.tauntT=Math.max(h.tauntT||0,3);for(const m of foes(p.x,p.y,T*1.5)){zap(C,m);spStun(m,.8)}spFx(C,'nova',p.x,p.y,1.5);shake(2)},
  archer(C){volley(C,5+rings(C.h))},
  apprentice(C){const k=1+.08*treasury(),c=thick(C,k);for(const m of foes(c.x,c.y,T*k)){zap(C,m,k);burn(C,m,.5*k)}spFx(C,'fire',c.x,c.y,k);shake(2)},
  cutpurse(C){const {h}=C,m=prey(C);h.hideT=1.5;if(!m)return;zap(C,m,1,{gold:1,crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ff4a6a',face:h.face,big:1})},
  tinker(C){const {h,s,p,tg}=C,B=R.b,L=B.turrets||(B.turrets=[]),own=L.filter(t=>t.src===h);if(own.length>=2)L.splice(L.indexOf(own[0]),1);
    const spot=nbrs(h.c,h.r).filter(([c,r])=>!heroAt(c,r)&&!L.some(t=>t.c===c&&t.r===r)).sort((a,b)=>Math.hypot(hx(a[0],a[1])-tg.x,hy(a[1])-tg.y)-Math.hypot(hx(b[0],b[1])-tg.x,hy(b[1])-tg.y))[0]||[h.c,h.r];
    L.push({c:spot[0],r:spot[1],x:hx(spot[0],spot[1]),y:hy(spot[1]),src:h,t:8,t0:8,cd:.2,dmg:C.pw,crit:s.crit,rng:s.rng*T+T*.3,face:1});fx({k:'cast',x:hx(spot[0],spot[1]),y:hy(spot[1]),dur:.5,col:'#ffd27a'})},
  alchemist(C){const c=thick(C,1.05);for(const m of foes(c.x,c.y,T*1.05)){zap(C,m);poison(m,C.h,3,C.s);m.arT=5}spFx(C,'poison',c.x,c.y,1.05)},
  alpaca(C){const c=thick(C,1.05);for(const m of foes(c.x,c.y,T*1.05)){zap(C,m);spSlow(m,.4,3);m.gobT=3}spFx(C,'poison',c.x,c.y,1.05)},
  wolf(C){const {h}=C,m=prey(C);if(!m)return;zap(C,m,1,{crit:1});fx({k:'dash',x:C.p.x,y:C.p.y,x1:m.x,y1:m.y,hk:h.k,dur:.3});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ff8aa6',face:h.face,big:1});
    for(const [c,r] of nbrs(h.c,h.r)){const o=heroAt(c,r);if(!o||o===h||!heroUp(o)||!heroTr(o,'beast')||m.hp<=0)continue;const q=heroPos(o);hit(m,heroStats(o).dmg*.6*C.s.spell,o,{});fx({k:'dash',x:q.x,y:q.y,x1:m.x,y1:m.y,hk:o.k,dur:.35})}},
  bombard(C){const {h}=C,c=thick(C,1.15);for(const m of foes(c.x,c.y,T*1.15)){const q=m.psn;if(q){m.psn=null;dealRaw(m,q.n*q.dps*psnMul()*Math.min(4,q.t)*1.4*(1-m.mr*.5),h,0,{big:1})}zap(C,m);if(m.hp>0){knock(m,.8);slam(h,m);poison(m,h,3,C.s)}}spFx(C,'poison',c.x,c.y,1.15);fx({k:'ring',x:c.x,y:c.y,r:T*1.2,col:'#ffb060',dur:.35});shake(3)},
  shieldmaiden(C){const {h}=C;leap(C,C.tg,4,1,1,'#ffe0a0',m=>{if(m.hp>0){knock(m,.5);slam(h,m)}});setTimeoutSafe(()=>shieldHero(h,h.hpMax*.18),350)},
  blightarcher(C){lance(C,(m,i)=>poison(m,C.h,Math.min(6,1+i),C.s))},
  // ---- cost 2
  berserker(C){const {p}=C;for(const m of foes(p.x,p.y,T*1.4))zap(C,m,isHeld(m)?2:1);fx({k:'swipe',x:p.x,y:p.y,a:0,r:T*1.4,full:1,dur:.4,col:'#ffd0a0'});spFx(C,'nova',p.x,p.y,1.4);shake(3)},
  hexwitch(C){const c=thick(C,1.25);for(const m of foes(c.x,c.y,T*1.25)){zap(C,m);if(m.hp<=0)continue;if(m.dots.length<6)m.dots.push({dps:C.s.dmg*2.4*C.s.spell/4*(1-m.mr),t:4,src:C.h});m.doomT=4;m.doomBy=C.h}spFx(C,'hex',c.x,c.y,1.25)},
  scout(C){const {h,s,p,tg}=C,w=tg.fly?foes(p.x,p.y,s.rng*T).find(m=>!m.fly):tg;if(!w){volley(C,3);return}const [q]=roadDown(w,1),x=q?hx(q[0],q[1]):w.x,y=q?hy(q[1]):w.y;R.b.traps.push({x,y,root:2,dmg:C.pw,uses:3+rings(h),t:10,src:h,hit:new Set()});shoot(h,p,w,s.dmg,{kind:'bolt'})},
  nightblade(C){leap(C,C.tg,4,1,1.2,'#b48cff',(m,i,died)=>died?2:0)},
  bogwitch(C){const m=prey(C,1);if(!m)return;zap(C,m);poison(m,C.h,5,C.s);if(m.boss||immov(m))spSlow(m,.5,4);else{m.toadT=4;floatText(m.x,m.y-T,'Toad!','#a6e04a',1.05)}spFx(C,'poison',m.x,m.y,.8)},
  duelist(C){const {h}=C,m=prey(C,1,1);if(!m)return;zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ff8aa8',face:h.face,big:1});healHero(h,h.hpMax*.15);if(m.hp>0&&!immov(m)){m.duelT=m.boss?1.5:4;m.duelU=h.uid;h.duelT=m.duelT;h.duelId=m.id;floatText(m.x,m.y-T,'Duel!','#ff8aa8',1)}},
  doe(C){const {p}=C,c=thick(C,1.5);for(const m of foes(c.x,c.y,T*1.5))zap(C,m);for(const x of pals(p,T*2.1)){healHero(x,x.hpMax*.15);if(x!==C.h&&heroTr(x,'beast'))x.mana+=15}spFx(C,'nova',c.x,c.y,1.5);fx({k:'ring',x:p.x,y:p.y,r:T*2,col:'#cfe4ff',dur:.6})},
  fox(C){leap(C,C.tg,3+R.board.filter(o=>o!==C.h&&heroUp(o)&&heroTr(o,'beast')).length,1,1,'#ff9a4a',m=>{burn(C,m,.6)})},
  husky(C){const {h,p}=C;for(const m of foes(p.x,p.y,T*1.35)){zap(C,m);if(m.hp>0){knock(m,1);slam(h,m);spSlow(m,.4,3)}}spFx(C,'ice',p.x,p.y,1.35);shake(2)},
  bastion(C){lance(C,m=>{spRoot(m,1);if(!immov(m))m.pinT=m.boss?.5:1})},
  thorn(C){const {tg}=C,w=tg.fly?foes(C.p.x,C.p.y,C.s.rng*T).find(m=>!m.fly):tg;if(!w){for(const m of foes(tg.x,tg.y,T)){zap(C,m);poison(m,C.h,3,C.s)}return}
    zap(C,w,2);let L=roadDown(w,3);if(!L.length)L=[[Math.max(0,w.c),Math.max(0,w.r)]];for(const [c,r] of L)zone(C,'briar',hx(c,r),hy(r),.6,8,{sd:c*7+r});fx({k:'roots',x:w.x,y:w.y,r:T*.8,dur:.5,col:'#7ddc6a'})},
  gravebrute(C){const {h}=C,L=foes(C.p.x,C.p.y,C.s.rng*T+T*.4).filter(m=>targetable(m)&&!m.fly&&!m.boss&&!immov(m)).sort((a,b)=>a.hp-b.hp),m=L[0]||prey(C);if(!m)return;zap(C,m,1,{crit:1});const up=roadUp(m,2),q=up[up.length-1],x=q?hx(q[0],q[1]):m.x,y=q?hy(q[1]):m.y;if(m.hp>0){knock(m,2);slam(h,m)}
    m.hop=.34;setTimeoutSafe(()=>{if(!R||!R.b)return;for(const o of foes(x,y,T*1.05))if(o!==m)zap(C,o,.9);fx({k:'ring',x,y,r:T*1.1,col:'#d8a060',dur:.35});shake(3);sfx('m_slam',.3,1.1)},320)},
  hound(C){const {h}=C,L=foes(C.p.x,C.p.y,C.s.rng*T+T*.4).filter(m=>targetable(m)&&!m.boss&&!m.elite).sort((a,b)=>b.hp-a.hp),m=L[0]||prey(C);if(!m)return;zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#a6e04a',face:h.face,big:1});if(m.hp<=0)return;if(m.boss||m.elite||immov(m))poison(m,h,5,C.s);else{m.charmT=4;m.charmBy=h;m.plg=3;poison(m,h,2,C.s);floatText(m.x,m.y-T,'Rabid!','#c8ff7a',1)}},
  // ---- cost 3
  paladin(C){const {p}=C;zone(C,'holy',p.x,p.y,1.6,5);R.hp=Math.min(R.hpMax,R.hp+1);floatText(FW+T*.2,FH/2-T,'+1','#7dff9a',1);spFx(C,'nova',p.x,p.y,1.6)},
  druid(C){const B=R.b,c=thick(C,1.55);for(const m of foes(c.x,c.y,T*1.55)){zap(C,m);spRoot(m,1.6)}if((B.wild||0)<3){B.wild=(B.wild||0)+1;for(const h of R.board)if(heroUp(h)&&heroTr(h,'wildwood')&&tier('wildwood')>=0){const q=heroPos(h);fx({k:'cast',x:q.x,y:q.y,dur:.5,col:'#7ddc6a'})}}spFx(C,'roots',c.x,c.y,1.55)},
  ninja(C){const {h,p}=C;h.hideT=1.2;const L=R.b.mons.filter(m=>targetable(m)&&m.x>0).sort((a,b)=>a.hp/a.max-b.hp/b.max||progress(a)-progress(b));if(!L.length)return;let from=p;for(let i=0;i<6;i++){const m=L[i%L.length];setTimeoutSafe(()=>{if(!R||!R.b||!R.board.includes(h))return;const t=m.hp>0?m:R.b.mons.find(o=>targetable(o)&&o.x>0);if(!t)return;zap(C,t,1,{crit:Math.random()<C.s.crit});fx({k:'dash',x:from.x,y:from.y,x1:t.x,y1:t.y,hk:h.k,dur:.22});fx({k:'slash',x:t.x,y:t.y,dur:.2,col:'#c9a8ff',face:i%2?1:-1,big:1});from={x:t.x,y:t.y}},60*i)}},
  plague(C){const {p,tg}=C,[q]=roadDown(tg,1),x=q&&!tg.fly?hx(q[0],q[1]):tg.x,y=q&&!tg.fly?hy(q[1]):tg.y;zone(C,'psn',x,y,1.4,5,{psn:3});for(const x2 of pals(p,T*2.1))healHero(x2,x2.hpMax*.2);spFx(C,'poison',x,y,1.4)},
  frostmage(C){const c=thick(C,1.5);for(const m of foes(c.x,c.y,T*1.5)){zap(C,m);if(m.hp<=0)continue;spStun(m,.9);spSlow(m,.4,3.9);m.brit=1}spFx(C,'ice',c.x,c.y,1.5);shake(2)},
  destrier(C){const {h,p,tg}=C,a=Math.atan2(tg.y-p.y,tg.x-p.x),L=T*4.2,ux=Math.cos(a),uy=Math.sin(a);for(const m of R.b.mons){if(m.hp<=0||m.charmT>0)continue;const t=(m.x-p.x)*ux+(m.y-p.y)*uy;if(t<-T*.2||t>L||Math.abs((m.y-p.y)*ux-(m.x-p.x)*uy)>T*.62)continue;zap(C,m);if(m.hp>0){knock(m,1);slam(h,m);spStun(m,.4)}}
    fx({k:'dash',x:p.x,y:p.y,x1:p.x+ux*L,y1:p.y+uy*L,hk:h.k,dur:.5,n:3});shake(4)},
  stag(C){const {h}=C,B=R.b,W=B.mons.filter(m=>m.hp>0&&!m.fly&&!(m.charmT>0)&&m.c>=0);let best=null,bn=-1;for(const rt of R.field.routes||[]){if(!rt||rt.length<2)continue;let n=0;for(const m of W)if(rt.some(([c,r])=>c===m.c&&r===m.r))n++;if(n>bn||n===bn&&best&&rt.length<best.length){bn=n;best=rt}}if(!best)return;
    (B.herd||(B.herd=[])).push({pts:best.slice().reverse().map(([c,r])=>[hx(c,r),hy(r)]),d:0,hit:new Set(),C});shake(3)},
  orcraider(C){const {h,p}=C;let n=0;for(const m of foes(p.x,p.y,T*1.4)){zap(C,m);if(m.hp<=0)n++;else{knock(m,.6);slam(h,m)}}if(n){const b=h.feast||0;h.feast=Math.min(40,b+n);if(h.feast>b){const g=h.hpMax*.015*(h.feast-b);h.hpMax+=g;h.hp+=g;floatText(p.x,p.y-T,`+${((h.feast-b)*1.5).toFixed(1).replace('.0','')}% health`,'#ff9a7a',.95)}}fx({k:'swipe',x:p.x,y:p.y,a:0,r:T*1.4,full:1,dur:.35,col:'#ff8a5a'});spFx(C,'nova',p.x,p.y,1.4);shake(3)},
  venom(C){const m=prey(C);if(!m)return;zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#a6e04a',face:C.h.face,big:1});if(m.hp>0)poison(m,C.h,Math.max(6,m.psn?m.psn.n:0),C.s)},
  breaker(C){const {h,p}=C;for(const m of foes(p.x,p.y,T*1.4)){zap(C,m);if(m.hp<=0)continue;spStun(m,.8);knock(m,1.2);slam(h,m);m.arT=6}spFx(C,'nova',p.x,p.y,1.4);shake(4)},
  oakheart(C){const {h,p}=C;h.plantT=5;zone(C,'roots',p.x,p.y,3,5,{own:1,n:2+rings(h)});fx({k:'roots',x:p.x,y:p.y,r:T*.9,dur:.6,col:'#7ddc6a'})},
  spy(C){const m=prey(C,1);if(!m)return;if(!(m.bounT>0))m.bounG=m.boss?5:m.elite?3:1;m.bounT=8;zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ffcf2e',face:C.h.face,big:1})},
  // ---- cost 4
  werewolf(C){const {h,p}=C;h.buffT=4;h.buffAs=2;h.frenz=1;fx({k:'nova',x:p.x,y:p.y,r:T*.8,dur:.4,col:'#ff6a8a'})},
  tiefling(C){const {h}=C,c=thick(C,1.65);let n=0;for(const m of foes(c.x,c.y,T*1.65)){zap(C,m);if(m.hp<=0)n++;else burn(C,m,.5)}if(n){h.mana+=Math.min(60,12*n);floatText(C.p.x,C.p.y-T*1.05,`${n} soul${n>1?'s':''}`,'#ff9ad0',.9)}spFx(C,'fire',c.x,c.y,1.65);shake(3)},
  blackknight(C){const {h}=C,m=prey(C,1);if(!m)return;const g={k:m.k,x:m.x,y:m.y,max:m.max,c:m.c,r:m.r,sz:m.sz};zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.35,col:'#b48cff',face:h.face,big:1});shake(4);if(m.hp<=0&&!m.boss)riseShade(g,h,7,{hp:.6})},
  warlord(C){const {h,p}=C;let n=0;for(const m of foes(p.x,p.y,T*1.65)){zap(C,m);if(m.hp>0){spStun(m,1.2);n++}}h.tauntT=4;shieldHero(h,h.hpMax*.05*Math.min(8,n));fx({k:'ring',x:p.x,y:p.y,r:T*2.2,col:'#ff5a3a',dur:.6});spFx(C,'nova',p.x,p.y,1.65);shake(6)},
  necromancer(C){const {h}=C,B=R.b,G=B.graves||[];let n=0;for(let i=0;i<3&&G.length;i++)if(riseShade(G.pop(),h,7,{hp:.5,plg:3}))n++;const c=thick(C,1.6);for(const m of foes(c.x,c.y,T*1.6)){zap(C,m);poison(m,h,3+(3-n),C.s)}spFx(C,'hex',c.x,c.y,1.6)},
  bull(C){const {h,p}=C,m=prey(C,1,1)||prey(C,1);if(!m)return;const pts=[[m.x,m.y]].concat(roadUp(m,2).map(([c,r])=>[hx(c,r),hy(r)]));zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ff9a5a',face:h.face,big:1});
    for(const o of foes(m.x,m.y,T*2.6)){if(o===m||!pts.some(q=>Math.hypot(o.x-q[0],o.y-q[1])<T*.75))continue;zap(C,o,.8);if(o.hp>0){spStun(o,.8);knock(o,.5);slam(h,o)}}if(m.hp>0){knock(m,2);spStun(m,.8);slam(h,m)}shake(5)},
  storm(C){const c=thick(C,1.9);zone(C,'storm',c.x,c.y,1.9,5);fx({k:'ring',x:c.x,y:c.y,r:T*1.9,col:'#9ad8ff',dur:.6})},
  hunt(C){volley(C,7,1)},
  physician(C){const {p,tg}=C,c=thick(C,1.7),[q]=c.fly?[]:roadDown(c,1),x=q?hx(q[0],q[1]):tg.x,y=q?hy(q[1]):tg.y;zone(C,'psn',x,y,1.7,5,{psn:2,gold:3});for(const x2 of pals(p,T*2.1))healHero(x2,x2.hpMax*.25);spFx(C,'poison',x,y,1.7)},
  // ---- legends
  templar(C){const beam=(k)=>{const y=C.tg.y,mm=lineMult(0,y,FW,y);for(const m of R.b.mons)if(m.hp>0&&!(m.charmT>0)&&Math.abs(m.y-y)<T*.55)zap(C,m,mm*k,{mult:mm});fx({k:'beam',x:0,y,x1:FW,y1:y,dur:.5,col:'#ffe9a0',mult:mm});shake(5)};beam(1);if(treasury()>=5)setTimeoutSafe(()=>{if(R&&R.b)beam(.6)},380)},
  vampire(C){const {h,s,p}=C;for(const m of foes(p.x,p.y,T*1.6))zap(C,m);R.hp=Math.min(R.hpMax,R.hp+2);floatText(FW+T*.2,FH/2-T,'+2','#7dff9a',1);healHero(h,h.hpMax*.3);
    const c=foes(p.x,p.y,s.rng*T+T*.4).filter(m=>!m.boss).sort((a,b)=>b.hp-a.hp)[0];if(c){c.charmT=6;c.charmBy=h;fx({k:'ring',x:c.x,y:c.y,r:T*.6,col:'#ff4a8a',dur:.6});floatText(c.x,c.y-T,'Charmed!','#ff8ab0',1)}spFx(C,'hex',p.x,p.y,1.6);shake(2)},
  wyrm(C){const {h,p,tg}=C,a=Math.atan2(tg.y-p.y,tg.x-p.x),r=2.6*T;for(const m of R.b.mons){if(m.hp<=0||m.charmT>0)continue;const dx=m.x-p.x,dy=m.y-p.y;if(Math.hypot(dx,dy)>r)continue;let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.65){zap(C,m);burn(C,m,.4)}}fx({k:'cone',x:p.x,y:p.y,a,r,dur:.5,col:'#ff7a2a'});shake(3);
    if((h.hoard||0)>=60){const y=tg.y;for(const m of R.b.mons)if(m.hp>0&&!(m.charmT>0)&&Math.abs(m.y-y)<T*.55)zap(C,m,.6);fx({k:'beam',x:0,y,x1:FW,y1:y,dur:.5,col:'#ff7a2a'})}},
  fenrir(C){const {h}=C,m=prey(C);if(!m)return;if(!m.boss&&m.hp<m.max*.2){floatText(m.x,m.y-T,'DEVOURED','#ff6a6a',1);dealRaw(m,m.hp*50,h,1)}else zap(C,m,1,{crit:1});fx({k:'slash',x:m.x,y:m.y,dur:.3,col:'#ff4a6a',face:h.face,big:1});shake(3);healHero(h,h.hpMax*.25)},
  archmage(C){const c=thick(C,2);for(const m of foes(c.x,c.y,T*2)){zap(C,m);if(m.hp>0){spStun(m,.5);burn(C,m,.5)}}for(let i=0;i<5;i++)fx({k:'meteor',x:c.x+Math.cos(i*1.26)*T*1.1*(i?1:0),y:c.y+Math.sin(i*1.26)*T*.9*(i?1:0),dur:.5+i*.06});spFx(C,'fire',c.x,c.y,2);shake(5)},
  rotking(C){const {h,p}=C;for(const m of foes(p.x,p.y,T*1.8)){zap(C,m);if(m.hp>0){knock(m,1);slam(h,m);poison(m,h,6,C.s)}}spFx(C,'poison',p.x,p.y,1.8);shake(5)},
};
function cast(h,s,tg){
  const D=HEROES[h.k],A=D.ab,p=heroPos(h),crit=hasIt(h,'gauntlet')&&Math.random()<s.crit,col=TRAITS[D.tr[1]].col,C={h,s,tg,D,A,p,pw:s.dmg*(A.m||0)*s.spell*(crit?s.cm:1),o:{spell:1,dt:D.dt,big:1,crit}};
  h.atk=.6;h.castA=.6;fx({k:'cast',x:p.x,y:p.y,dur:.5,col});if(TXT.filter(t=>t.cast).length<3){floatText(p.x,p.y-T*.75,A.n+'!',col,.9);TXT[TXT.length-1].cast=1}sfx(A.snd||'zap',.32,.92+Math.random()*.16);
  if(hasIt(h,'bloom'))for(const x of pals(p,T*2.1))healHero(x,x.hpMax*.25);
  SPELL[h.k](C);bondCast(h)}
// ---------- what abilities leave behind: turrets, clouds, briars, the herd ----------
function spellReset(h){h.ghost=0;h.shd=0;h.shT=0;h.hideT=0;h.duelT=0;h.duelId=0;h.plantT=0;h.frenz=0}
function spellHero(h,dt){if(h.shT>0){h.shT-=dt;if(h.shT<=0)h.shd=0}if(h.hideT>0)h.hideT-=dt;if(h.duelT>0)h.duelT-=dt;if(h.plantT>0)h.plantT-=dt;if(h.frenz&&!(h.buffT>0))h.frenz=0}
// timers a monster carries; true while a duel keeps it busy
function spellMon(m,dt){for(const k of ['arT','toadT','pinT','gobT','doomT','bounT'])if(m[k]>0)m[k]-=dt;if(m.plg&&!(m.charmT>0))m.plg=0;if(m.toadT>0&&immov(m))m.toadT=0;
  if(m.duelT>0){m.duelT-=dt;if(immov(m)||!R.board.some(h=>h.uid===m.duelU&&heroUp(h)))m.duelT=0}return m.duelT>0}
function spellTick(dt){const B=R.b;
  if(B.turrets&&B.turrets.length){for(const t of B.turrets){t.t-=dt;t.cd-=dt;if(t.fire>0)t.fire-=dt;if(t.cd>0||t.t<=0||!R.board.includes(t.src))continue;let best=null,bp=1e9;for(const m of B.mons){if(!targetable(m))continue;const d=Math.hypot(m.x-t.x,m.y-t.y);if(d>t.rng||m.veil&&!(m.revT>0)&&d>T*2)continue;const pr=progress(m);if(pr<bp){bp=pr;best=m}}
      if(!best){t.cd=.15;continue}t.cd=.75;t.fire=.2;t.face=best.x>=t.x?1:-1;t.a=Math.atan2(best.y-t.y,best.x-t.x);shoot(t.src,t,best,t.dmg,{kind:'bolt',spell:1,crit:Math.random()<t.crit})}B.turrets=B.turrets.filter(t=>t.t>0)}
  if(B.herd&&B.herd.length){for(const H of B.herd){H.d+=dt*6.5;const n=H.pts.length-1,i=Math.min(n,H.d|0),f=H.d-i,a=H.pts[i],b=H.pts[Math.min(n,i+1)];H.x=lerp(a[0],b[0],Math.min(1,f));H.y=lerp(a[1],b[1],Math.min(1,f));for(const m of B.mons){if(m.hp<=0||m.fly||m.charmT>0||H.hit.has(m.id)||Math.hypot(m.x-H.x,m.y-H.y)>T*.8)continue;H.hit.add(m.id);zap(H.C,m);if(m.hp>0){knock(m,1);spStun(m,.4)}}}B.herd=B.herd.filter(H=>H.d<H.pts.length)}
  for(const z of B.zones){z.t-=dt;z.tick-=dt;if(z.own&&(!R.board.includes(z.src)||z.src.ko)){z.t=0;continue}if(z.tick>0||z.t<=0)continue;const L=foes(z.x,z.y,z.r);
    if(z.k==='holy'){z.tick=1;for(const m of L)hit(m,z.dmg,z.src,{spell:1,dt:'m'});for(const h of pals(z,z.r+T*.3))healHero(h,h.hpMax*.04)}
    else if(z.k==='storm'){z.tick=.5;const T0=L.filter(targetable);if(T0.length){const m=T0[(Math.random()*T0.length)|0];fx({k:'sky',x:m.x,y:m.y,dur:.28,col:'#bfe8ff'});hit(m,z.dmg,z.src,z.o);if(m.hp>0){knock(m,.5);slam(z.src,m)}sfx('zap',.18,.8+Math.random()*.3)}}
    else if(z.k==='briar'){z.tick=.5;z.n=(z.n||0)+1;for(const m of L)if(!m.fly){hit(m,z.dmg,z.src,{spell:1,dt:'m'});if(z.n%2)poison(m,z.src,1,z.s);spSlow(m,.4,.8)}}
    else if(z.k==='roots'){z.tick=1;for(const m of L.filter(m=>targetable(m)&&!m.fly).sort((a,b)=>progress(a)-progress(b)).slice(0,z.n)){hit(m,z.dmg,z.src,z.o);spRoot(m,.8);slam(z.src,m);fx({k:'roots',x:m.x,y:m.y,r:T*.5,dur:.45,col:'#8ad05a'})}}
    else{z.tick=1;for(const m of L)if(!m.fly)poison(m,z.src,z.psn,z.s)}}
  B.zones=B.zones.filter(z=>z.t>0)}
// a hexed monster bursts when it dies, and its burst can set off the next one
function doomBurst(m){const B=R.b;for(const o of B.mons)if(o!==m&&o.hp>0&&!(o.charmT>0)&&Math.hypot(o.x-m.x,o.y-m.y)<T*1.15)dealRaw(o,m.max*.12*(o.boss?.25:1)*(1-o.mr*.5),m.doomBy,0,{big:1,burst:1});if(!LQ())fx({k:'hex',x:m.x,y:m.y,r:T*1.1,dur:.4,col:'#b070ff'});sfx('sp_hex',.16,1.3)}
// what a death leaves behind: a grave for the Necromancer, the bounty on its head, gold from the Apothecary's cloud
function spellKill(m,src){const B=R.b;let g=0;if(!m.child&&!m.boss&&m.x>0){const G=B.graves||(B.graves=[]);G.push({k:m.k,x:m.x,y:m.y,max:m.max,c:m.c,r:m.r,sz:m.sz});if(G.length>12)G.shift()}
  if(m.bounT>0&&m.bounG)g+=m.bounG;for(const z of B.zones)if(z.gold>0&&!m.child&&Math.hypot(m.x-z.x,m.y-z.y)<z.r){z.gold--;g++;break}
  if(src&&src.frenz&&src.buffT>0)src.buffT=Math.min(8,src.buffT+1);if(m.doomT>0)doomBurst(m);return g}
