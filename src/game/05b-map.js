// ---------- the act map: branching roads of rooms, ten floors per act, the boss at the end ----------
// Every floor is a round of the auto-battler (income, XP, a fresh shop). Fights spawn a wave; other rooms don't.
const MAPF=10,MAPL=5;
const isFight=t=>!!(NODES[t]&&NODES[t].fight);
const MAP_W=[['battle',44],['event',20],['elite',15],['rest',10],['merchant',8],['treasure',3]];
function pickType(f,parents,FN){FN=FN||MAPF;const sh=FN<MAPF;
  if(f===0)return 'battle';if(f===FN-2)return 'rest';if(f===5)return 'treasure';
  const opts=MAP_W.filter(([k])=>!(stage()<1&&(k==='event'||k==='merchant'))&&!(k==='elite'&&f<(sh?1:3))&&!(k==='rest'&&(sh||f<4))&&!(k==='merchant'&&f<2)&&!(k==='treasure'&&(sh||f<3))&&!(['elite','rest','merchant','treasure'].includes(k)&&parents.includes(k)));
  let tot=0;for(const o of opts)tot+=o[1];let x=rng()*tot;for(const [k,w] of opts){x-=w;if(x<0)return k}return 'battle'}
function genMap(){if(R.endless||R.final||R.wave>30&&!R.rift){R.map=null;R.node='battle';return}
  // the Rift is a short road: five floors, the Herald on the last
  const FN=R.rift?RIFTN:MAPF,N=[];for(let f=0;f<FN;f++)N.push(new Array(MAPL).fill(null));
  const edges=[];const cross=(f,a,b)=>edges.some(e=>e.f===f&&(e.a-a)*(e.b-b)<0);
  const starts=R.act===0?[2,2,2,2]:[rng()*MAPL|0,rng()*MAPL|0,rng()*MAPL|0,rng()*MAPL|0];if(R.act>0&&new Set(starts).size<2)starts[0]=(starts[1]+2)%MAPL;
  for(const s0 of starts){let l=s0;for(let f=0;f<FN-1;f++){N[f][l]=N[f][l]||{nx:[]};if(f===FN-2){if(!N[f][l].nx.includes(2))N[f][l].nx.push(2);break}
    let nl=clamp(l+((rng()*3|0)-1),0,MAPL-1);if(cross(f,l,nl))nl=l;if(!N[f][l].nx.includes(nl)){N[f][l].nx.push(nl);edges.push({f,a:l,b:nl})}l=nl}}
  N[FN-1][2]={nx:[],t:'boss'};
  for(let f=0;f<FN-1;f++)for(let l=0;l<MAPL;l++){const n=N[f][l];if(!n)continue;const par=[];if(f>0)for(let k=0;k<MAPL;k++){const p=N[f-1][k];if(p&&p.nx.includes(l))par.push(p.t)}n.t=pickType(f,par,FN)}
  // every act has at least one elite to hunt
  if(!N.some(row=>row.some(n=>n&&n.t==='elite'))){const c=[];for(let f=FN<MAPF?1:3;f<FN-2;f++)for(let l=0;l<MAPL;l++)if(N[f][l]&&N[f][l].t==='battle')c.push(N[f][l]);if(c.length)rndS(c).t='elite'}
  R.map={act:R.act,nodes:N,pos:null,next:null,seen:[],w0:R.rift?R.wave:0};R.node=null;grudgeMap()}
let MAPAT=null;// where the boss stands on the screen (null: the map isn't laid out yet)
let GHF=-1;// the row of the map where your best run fell (-1: not in this act)
const mapFloor=()=>R.map&&R.map.w0?R.wave-R.map.w0:(R.wave-1)%MAPF;
function mapOptions(){const M=R.map;if(!M||!M.nodes||R.endless)return[];const f=mapFloor(),row=M.nodes[f];if(!row)return[];
  let ls=M.pos&&M.pos.f===f-1&&M.nodes[f-1][M.pos.l]?M.nodes[f-1][M.pos.l].nx.slice():row.map((n,l)=>n?l:-1).filter(l=>l>=0);
  return ls.filter(l=>row[l]).map(l=>({f,l,t:row[l].t}))}
// the map must be opened when there is a real choice, or the only road leads to a room without monsters
function needMap(){if(!R||!R.map||R.phase!=='plan'||R.map.next)return false;const o=mapOptions();return o.length>1||o.length===1&&!isFight(o[0].t)}
function autoNode(){if(!R.map){R.node='battle';return}const o=mapOptions();if(o.length===1&&isFight(o[0].t)&&!R.map.next)chooseNode(o[0].f,o[0].l,1)}
function chooseNode(f,l,quiet){const M=R.map;if(!M||R.phase!=='plan'&&!quiet)return false;
  // only a room joined to where you stand, on the current floor, can be chosen
  if(!mapOptions().some(o=>o.f===f&&o.l===l))return false;const t=M.nodes[f][l].t;
  if(!isFight(t)){if(DOM)$('ovMap').hidden=true;M.pos={f,l};trail(M,f,l);M.next=null;R.node=t;M.seen.push(t);enterRoom(t);return}
  M.next={f,l};R.node=t;R.nextQ=nodeQ(waveList(R.wave));if(!quiet)sfx('pick',.5);saveRun()}
function mapEnter(){if(!R.map)return;if(!R.map.next){const o=mapOptions().filter(q=>isFight(q.t));if(o.length){const b=o.find(q=>q.t==='battle')||o[0];R.map.next={f:b.f,l:b.l};R.node=b.t;R.nextQ=nodeQ(R.nextQ&&R.nextQ.length?R.nextQ:waveList(R.wave))}}
  if(R.map.next){R.map.pos=R.map.next;trail(R.map,R.map.pos.f,R.map.pos.l);R.map.seen.push(R.node);R.map.next=null}}
// the way walked so far: the lane taken on every floor, drawn bright on the map
function trail(M,f,l){M.tr=M.tr||[];M.tr[f]=l}
// elites bring two champions; a disturbed dragon hoard brings more
function nodeQ(q){q=q.slice();const add=(R.node==='elite'?2:0)+(R.hoard?2:0);
  for(let i=0,t=0;i<add&&t<60;t++){const e=q[(rng()*q.length)|0];if(!e.elite&&!e.thief&&!MON[e.k].boss){e.elite=1;i++}}
  return grudgeQ(q)}
// ---------- the map screen: hexagon rooms on a winding road, the act's boss at the end of it ----------
// Upright the road climbs from the bottom of the screen to the boss at the top; sideways it runs left to right, so the ten
// floors always lie along the long side.
function showMap(){if(!DOM||!R.map||!R.map.nodes)return;MAPAT=null;$('ovMap').classList.add('wide');$('ovMap').hidden=false;turn();const M=R.map,FN=M.nodes.length,box=$('mapGrid'),opts=R.phase==='plan'?mapOptions():[],cur=mapFloor(),pick=opts.length>0,B=actD(R.act).boss;
  {const o=OM(),e=$('mapT');e.textContent=R.rift?'The Rift':`Act ${ACTR[R.act]}, ${actD(R.act).n}`;const G=!R.grDone&&M.nodes.some(row=>row.some(n=>n&&n.gr))?grudge():null;
    const gh_=ghostOf(),gf=gh_?gh_.f+1-(R.wave-cur):-1;$('mapS').innerHTML='<span id="mapN">'+(pick?M.next?`Next: <b>${NODES[R.node].n}</b>. ${NODES[R.node].d} Tap another lit room to change your mind.`:'Choose your next room.':'Your road through this act.')+(G?` <b>${grudgeName(G)}</b> waits in the red one.`:'')+'</span>'+(o?`<span class="omc" style="${lit(o.col)}">${icon(o.ic)}${o.n}: ${o.s}</span>`:'')+(sealed()&&!R.endless?`<span class="omc" style="${lit('#ffd76a')}">${icon('chest')}<span>${chestFoe()} guards your chest: ${gemI}${chestNext()}</span></span>`:'')+(gf>=0&&gf<FN?`<span class="omc gh">${icon('flag')}Your best run fell on floor ${gh_.f+1}.</span>`:'');GHF=gf}
  $('mapLeg').innerHTML=Object.keys(NODES).filter(k=>k!=='boss').map(k=>`<span style="${lit(NODES[k].col)}">${hx_(NODES[k].ic)}${NODES[k].n}</span>`).join('');$('mapClose').hidden=needMap();
  // only the lanes this act really has: three of them get the whole width, instead of one half of it staying empty
  const LU=[];for(let l=0;l<MAPL;l++)if(M.nodes.some((row,f)=>f<FN-1&&row[l]))LU.push(l);const NL=Math.max(1,LU.length);
  const vert=ROT,GW=box.clientWidth||360,GH=box.clientHeight||300,
    // rooms stray a little from their lane, but never onto the room next to them
    jit=Math.max(0,Math.min(vert?9:8,(vert?1-50*NL/GW:1-48*NL/GH)/NL*100)),J=(f,l,q)=>f===FN-1?0:((hh(f*7+l,q,31)%100)/100-.5),wt=f=>f<cur-1?.62:f===cur?1.34:1,PS=[],len=f=>PS[f]/PS[FN]*100,lane=(f,l)=>f===FN-1?50:(Math.max(0,LU.indexOf(l))+.5)/NL*100,X=(f,l)=>vert?lane(f,l)+J(f,l,3)*jit:len(f)+J(f,l,5)*2.6,Y=(f,l)=>vert?100-len(f)+J(f,l,5)*2.2:lane(f,l)+J(f,l,3)*jit,HX=[];
  // floors behind you take less room, the one you choose from more; the last entry is the whole length of the road
  for(let f=0;f<FN;f++)PS[f]=f===0?vert?cur?.55:.88:.42:PS[f-1]+(f===FN-1?(vert?2:1.48):(wt(f-1)+wt(f))/2);PS[FN]=PS[FN-1]+(vert?1:1.1);
  const T_=M.tr||[],been=(f,l)=>T_[f]===l,ND=[],RD=[],AT={};let svg=`<svg class="ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">`;
  for(let f=0;f<FN-1;f++)for(let l=0;l<MAPL;l++){const n=M.nodes[f][l];if(!n)continue;for(const b of n.nx){const d=f===FN-2?2:b,x1=X(f,l),y1=Y(f,l),x2=X(f+1,d),y2=Y(f+1,d),live=pick&&(M.pos?M.pos.f===f&&M.pos.l===l:false),gone=been(f,l)&&(been(f+1,d)||M.pos&&M.pos.f===f+1&&M.pos.l===d),k=.45;
    RD.push([f*10+l,(f+1)*10+d,gone?'gone':live?'live':f<cur?'old':'']);svg+=`<path vector-effect="non-scaling-stroke" d="M${x1} ${y1}C${vert?`${x1} ${y1+(y2-y1)*k},${x2} ${y2-(y2-y1)*k}`:`${x1+(x2-x1)*k} ${y1},${x2-(x2-x1)*k} ${y2}`},${x2} ${y2}" class="${gone?'gone':live?'live':f<cur?'old':''}"/>`}}
  box.classList.toggle('vert',!!vert);box.innerHTML=svg+'</svg>';if(GHF>=0&&GHF<FN){const e=document.createElement('i');e.className='ghl';e.innerHTML=icon('flag');e.style[vert?'top':'left']=(vert?100-len(GHF):len(GHF))+'%';box.appendChild(e)}
  for(let f=0;f<FN;f++)for(let l=0;l<MAPL;l++){const n=M.nodes[f][l];if(!n)continue;const N=NODES[n.t],boss=n.t==='boss',can=pick&&opts.some(o=>o.f===f&&o.l===l),here=been(f,l)||M.pos&&M.pos.f===f&&M.pos.l===l,nx=M.next&&M.next.f===f&&M.next.l===l,gr=n.gr&&grudge()&&!R.grDone;
    const b=document.createElement('button');b.type='button';b.className='mn'+(can?' can':'')+(here?' was':'')+(M.pos&&M.pos.f===f&&M.pos.l===l?' at':'')+(nx?' nx':'')+(f<cur&&!here?' past':'')+(boss?' boss':'')+(gr?' gr':'');litEl(b,gr?'#ff5a4a':N.col);b.style.left=X(f,l)+'%';b.style.top=Y(f,l)+'%';{const x=X(f,l)*GW/100,y=Y(f,l)*GH/100,q=boss?48:can?25:21;HX.push({b,x,y,q,r:[x-q,y-q*1.1,x+q,y+q*1.1]});AT[f*10+l]=ND.length;ND.push({x,y,t:n.t,boss,can,here,at:!!(M.pos&&M.pos.f===f&&M.pos.l===l),nx,gr,past:f<cur&&!here,h:hh(f*3+l,l,(R.seed||0)+7)})}
    // the boss shows its face; so does the monster that broke the keep last time, in the room where it waits
    const nm=boss?MON[B].n:gr?grudge().n:N.n;b.innerHTML=(boss||gr?'':`<span class="hx${can||here?'':' off'}">${N.ic}</span>`)+(can||boss||gr?`<small>${nm}</small>`:'');b.setAttribute('aria-label',nm);if(boss||gr){const p=pic('m_'+(boss?B:grudge().k),boss?118:62);if(p)b.prepend(p)}
    b.addEventListener('click',()=>{if(!can){mapSay(boss?`${MON[B].n} waits at the end of the act.${MON[B].sig?` ${MON[B].sig.n}: ${MON[B].sig.d}`:''}`:gr?`${grudgeName(grudge())} waits here (${grudge().aff.map(a=>AFFIX[a].n).join(', ')}). Slay it for gems, an item and gold, or go around.`:`${N.n}: ${N.d}`);return}if(chooseNode(f,l)===false){showMap();return}$('ovMap').hidden=true;uiRefresh()});box.appendChild(b)}
  // a room's name goes to the side where it lies on no other room. Where there is no such side it stays away (until build 46 one in fourteen lay on a neighbour, on a 360-px phone one in seven): the room's sign says it, and the line above the map once it's tapped
  const LND=mapArt(box,ND,RD.map(e=>({a:AT[e[0]],b:AT[e[1]],s:e[2]})),vert,Math.min(.40,(vert?GW/NL:GW/(FN+1))*.84/226,(vert?GH/(FN+1.42)*1.22:GH/NL*1.02)/226));
  {const put=[],over=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),
      // how much of a name lies inside a room's hexagon: felt at 27 points, since the corners of its box are empty
      on=(r,o)=>{if(LND)return LND[HX.indexOf(o)].reduce((n,q)=>n+over(r,q),0);const e=o.b.querySelector('.hx');if(!e)return over(r,o.r);const W=e.offsetWidth/2+1,H=e.offsetHeight/2+1;let n=0;for(let i=0;i<9;i++)for(let j=0;j<3;j++){const x=Math.abs(r[0]+2+(r[2]-r[0]-4)*i/8-o.x),y=Math.abs(r[1]+2+j*5-o.y);if(x<W&&y<H*(1-x/W/2))n++}return n/27*(r[2]-r[0])*14};
    for(const h of HX){const t=h.b.querySelector('small');if(!t)continue;const w=t.offsetWidth,q=h.q,B_=h.b.classList.contains('boss'),S={up:[h.x-w/2,h.y-q*(B_?1:1.15)-15],dn:[h.x-w/2,h.y+q*(B_?.85:1.15)+1],rt:[h.x+q+4,h.y-7],lf:[h.x-q-4-w,h.y-7]};let best=null;
      // on the isles a name lies at the foot of its rock, or beside it
      if(LND&&!B_){const k=LND.k;S.dn[1]=h.y+Math.max(27*k+2,33);S.up[1]=h.y-50*k;S.rt=[h.x+Math.max(33*k,36),h.y+8];S.lf=[h.x-31*k-w,h.y+3]}
      for(const k of B_?['dn','rt','lf','up']:LND?['dn','rt','lf','up']:vert?['up','dn','rt','lf']:['dn','up','rt','lf']){const mv=k==='up'||k==='dn'?clamp(S[k][0],-6,GW+6-w)-S[k][0]:0,r=[S[k][0]+mv,S[k][1],S[k][0]+mv+w,S[k][1]+14];let c=(r[0]<-8||r[2]>GW+8?w*50:0)+(r[1]<-4||r[3]>GH+8?w*30:0);for(const o of HX)if(o!==h)c+=on(r,o);for(const o of put)c+=over(r,o)*2;if(!best||c<best.c-8)best={c,k,r,mv}}
      h.b.dataset.s=best.k;if(best.mv)t.style.marginLeft=best.mv+'px';if(LND&&!B_){t.style.left=S[best.k][0]+w/2-h.x+h.b.offsetWidth/2+'px';t.style.top=S[best.k][1]-h.y+h.b.offsetHeight/2+'px'}if(best.c>w*(LND?.7:1.2)&&!B_&&!h.b.classList.contains('gr'))t.hidden=true;else put.push(best.r)}}
  // the sky is painted now, since an omen hangs behind the boss, wherever that is
  {const a=box.getBoundingClientRect(),b=$('ovMap').getBoundingClientRect();MAPAT={x:a.left-b.left+X(FN-1,2)*GW/100,y:a.top-b.top+Y(FN-1,2)*GH/100};if($('scrim').classList.contains('air'))scrimSky()}
  if(!$('toast').hidden)toastSpot()}
// a room that is out of reach says what it is in the line above the map, not in a message on top of it
function mapSay(t){const e=$('mapN');if(!e)return;e.textContent=t;e.className='';void e.offsetWidth;e.className='say';sfx('click',.3)}
function bindMap(){if(!DOM)return;$('mapB').addEventListener('click',()=>{if(R&&R.map)showMap()});$('mapClose').addEventListener('click',()=>{$('ovMap').hidden=true})}
