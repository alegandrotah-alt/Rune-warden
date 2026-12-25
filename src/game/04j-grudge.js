// ---------- grudges: the monster that ended your last run remembers it ----------
// When a run is lost, the monster that broke the keep earns a name and a twist and waits in that act of a later run: one map
// room carries its portrait, so the player can hunt it (gems, a finished item, gold) or walk around it. If it wins again it
// comes back stronger. There is only ever one, and it is only that monster: META.grudge = {k,n,kills,act,aff:[...]}.
const GN1=['Gru','Mor','Skar','Vex','Thul','Drog','Ong','Zar','Bru','Nar','Kru','Sha','Ulf','Rag','Gor','Bal','Hesh','Tor'],GN2=['gash','nak','dor','mok','thar','zul','rok','gut','vek','bane','mar','goth','kar','dred','lash','fang'];
const GTITLE=['','the Keepbreaker','the Twice-Crowned','the Undefeated'];
const GAFF=['vamp','shield','swift','thorns','regen','ward','molten','jugg','hex'];
const grudge=()=>{const g=META.grudge;return g&&MON[g.k]&&!MON[g.k].boss?g:null};
const grudgeName=g=>`${g.n} ${GTITLE[Math.min(3,g.kills)]}`;
// after a loss: a new grudge, or the old one grows
function grudgeBorn(){if(R.daily||R.endless||R.rift||stage()<1||!R.lastLeak)return null;const G=grudge();
  if(G&&R.lastGr){G.kills++;G.act=Math.min(2,R.act);if(G.aff.length<3){const a=GAFF.filter(q=>!G.aff.includes(q)&&!((q==='vamp'||q==='hex')&&!MON[G.k].atk));if(a.length)G.aff.push(rnd(a))}return G}
  if(G||!MON[R.lastLeak]||MON[R.lastLeak].boss)return null;const k=R.lastLeak;return META.grudge={k,n:rnd(GN1)+rnd(GN2),kills:1,act:Math.min(2,R.act),aff:[rnd(GAFF.filter(q=>!((q==='vamp'||q==='hex')&&!MON[k].atk)))]}}
// its room on the act map: a battle or an elite between floors 4 and 8
function grudgeMap(){const G=grudge(),M=R.map;if(!G||!M||R.daily||R.rift||R.grDone||G.act!==R.act)return;const c=[];for(let f=3;f<=7;f++)for(const n of M.nodes[f]||[])if(n&&isFight(n.t)&&n.t!=='boss')c.push(n);if(c.length)rnd(c).gr=1}
const grudgeHere=()=>{const M=R.map,q=M&&M.next;return!!(q&&M.nodes[q.f]&&M.nodes[q.f][q.l]&&M.nodes[q.f][q.l].gr&&grudge()&&!R.grDone)};
function grudgeQ(q){const G=grudge();if(!G||!grudgeHere()||q.some(e=>e.gr))return q;q.splice(Math.ceil(q.length*.6),0,{k:G.k,gr:1,g:q.length?q[0].g:0});return q}
function grudgeMon(m){const G=grudge();if(!G)return;m.gr=1;m.elite=true;m.sz=(MON[m.k].sz||1)*1.35;m.max*=6*(1.15+.25*G.kills);m.hp=m.max;m.w*=4;m.bounty=5;m.sp*=.85;[m.aff,m.aff2,m.aff3]=G.aff;
  for(const a of G.aff){if(a==='swift')m.sp*=1.4;if(a==='shield')m.sh=m.max*.35}
  if(!R.b.intro){R.b.intro={k:m.k,t:0,dur:2.8,gr:1};shake(10);sfx('elite',.9,.7)}}
function grudgeSlain(m){const G=grudge();if(!G)return;const gems=10+8*G.kills;META.gems+=gems;META.slain=(META.slain||0)+1;R.grDone=1;R.gold+=8;dropItem(randomFinished(),m.x,m.y);banner(`${G.n.toUpperCase()} IS AVENGED`,'#ffd76a');floatText(m.x,m.y-T*1.5,`+${gems} gems  +8 gold`,'#8affc8',1.3);shake(12);hitStop(.16);META.grudge=null;saveMeta();award('grudge1')}
