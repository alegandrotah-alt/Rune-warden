// ---------- what you have earned, kept in more than one place ----------
// The page keeps it twice in the browser's storage (00-core.js). In the app there are two more copies outside the page: one with Android itself (tools/android/KeepPlugin.java:
// on disk at once, and in the phone's own backup) and a text file in Documents/Rune Warden, which stays when the app is removed. Anybody can also save a copy by hand and load it on another device.
const OWNER='alegandrotah-alt',REPO=OWNER+'/rune-warden';
var VAULT=VAULT||{p:null,t:0,due:0,doc:0,dp:-1,nw:null,s:{}};
const keepPlugin=()=>{const C=DOM&&window.Capacitor;return C&&C.Plugins&&C.Plugins.Keep||null};
const sumV=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
// how far somebody has come: only used to choose between two copies
const howFar=m=>(m.runs||0)*2+(m.best||0)+(m.wins||0)*15+(m.trueWins||0)*40+Object.keys(m.ach||{}).length*4+sumV(m.res)*5+sumV(m.gl)*4+Object.keys(m.unl||{}).length*6+Object.keys(m.bonds||{}).length*2;
// is copy m the one to go on with, rather than mine? The same game: the later one, unless it lost something. Another game: only when mine hasn't begun
const outranks=(m,mine)=>!!m&&!!m.res&&!!m.ach&&(m.born===mine.born?(m.t||0)>(mine.t||0)+1500&&howFar(m)>=howFar(mine):howFar(mine)===0&&(howFar(m)>0||(m.born||0)<(mine.born||0)));
const gameLine=m=>`${m.runs||0} run${m.runs===1?'':'s'}, best floor ${m.best||0}, ${m.wins||0} win${m.wins===1?'':'s'}, ${m.gems||0} gems`;
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const META0=()=>({gems:0,best:0,runs:0,res:{},ach:{},seen:{},wins:0,bestEndless:0,kills:0});
function takeMeta(m){META=Object.assign(META0(),m);ASCSEL=null;saveMeta();keepB()}
const waitMs=ms=>new Promise(r=>setTimeout(r,ms));
// what Android holds under a key. {v} is an answer (v null: nothing there), null means that it never answered. A late answer is not an empty one:
// until 30 December 2026 no answer within 2.5 s counted as nothing there, and a game that had just begun was written over the kept one
async function kept(K,key){for(let i=0;i<5;i++){try{const r=await soon(Promise.resolve(K.get({key})).then(r=>({v:r&&r.value||null})),8000);if(r)return r}catch(e){}await waitMs(400*(i+1))}return null}
// nothing is written to Android before it's settled which game goes on (toVault does nothing without VAULT.p)
async function openVault(){const K=keepPlugin();if(!K)return;const r=await kept(K,'game');if(!r)return;let m=null;if(r.v)try{m=JSON.parse(r.v)}catch(e){}
  if(m&&m.res&&m.ach&&(outranks(m,META)||m.born!==META.born&&howFar(m)>0)){while(!atMenu())await waitMs(600);
    if(outranks(m,META)){takeMeta(m);if(!hasSavedRun()){const q=await kept(K,'run');if(q&&q.v)try{localStorage.setItem('runewarden-run',q.v)}catch(e){}}showStart();VAULT.back=1;toast('Your progress is back')}
    else if(m.born!==META.born)await new Promise(r=>keepSheet('two',{m,done:r,by:'Kept by Android'}))}
  VAULT.p=K;saveMeta();
  try{K.put({key:'build',value:String(+BUILD_NO||0)})}catch(e){}
  setTimeout(()=>newerApp().then(n=>{if(n)updNote()}),2500)}
// called with every save; written at most every five seconds, and at once when the game goes to the background
function toVault(key,s,now){const K=VAULT&&VAULT.p;if(!K)return;if(key)VAULT.s[key]=s;const go=()=>{clearTimeout(VAULT.due);VAULT.due=0;VAULT.t=Date.now();for(const k in VAULT.s){const v=VAULT.s[k];delete VAULT.s[k];try{Promise.resolve(K.put({key:k,value:v})).catch(()=>{})}catch(e){}}toDocs(now)};if(now||Date.now()-VAULT.t>5000)go();else if(!VAULT.due)VAULT.due=setTimeout(go,5000)}
async function toDocs(now){const n=howFar(META);if(n<8||n===VAULT.dp||!now&&Date.now()-VAULT.doc<3e5)return;const was=VAULT.dp;VAULT.dp=n;VAULT.doc=Date.now();try{const r=await VAULT.p.copy({name:`Rune Warden progress ${META.born.toString(36).slice(-4)}.txt`,text:await saveText()});VAULT.file=!!(r&&r.ok)}catch(e){VAULT.dp=was;VAULT.file=false}}
// ---------- a game as text ----------
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},ub64=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const flow_=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const sumOf=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
async function packT(t){const u=new TextEncoder().encode(t);if(typeof CompressionStream!=='undefined')try{return'z'+b64u(await flow_(u,new CompressionStream('deflate')))}catch(e){}return'j'+b64u(u)}
async function unpackT(s){const u=ub64(s.slice(1));return new TextDecoder().decode(s[0]==='z'?await flow_(u,new DecompressionStream('deflate')):u)}
async function saveText(){const p=await packT(JSON.stringify(META));return`This is your progress in Rune Warden. To go on with it: open Rune Warden, go to Settings, then Keep my progress, then Load a copy, and choose this file.\n\n${gameLine(META)}, ${new Date().toISOString().slice(0,10)}\n\nRWSAVE1.${p}.${sumOf(p)}\n`}
// gives back the game in a text, or says what is wrong with it
async function readSave(t){const q=String(t||'').replace(/\s+/g,'').match(/RWSAVE1\.([zj][\w-]+)(?:\.([0-9a-z]+))?/);if(!q)return{bad:'There is no Rune Warden game in that.'};if(!q[2]||sumOf(q[1])!==q[2])return{bad:'That copy isn’t complete. A piece of it is missing.'};try{const m=JSON.parse(await unpackT(q[1]));if(m.res&&m.ach)return{m}}catch(e){}return{bad:'That copy can’t be read.'}}
async function giveFile(name,text){try{if(VAULT.p){await VAULT.p.share({name,text,title:'Rune Warden'});return}if(CLOUD.dl){try{await CLOUD.dl.save({filename:name,data:new Blob([text],{type:'text/plain'})})}catch(e){if(e&&e.code!=='declined')toast('That didn’t work here')}return}const u=URL.createObjectURL(new File([text],name,{type:'text/plain'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);toast('Saved to your downloads')}catch(e){toast('That didn’t work here')}}
// ---------- a newer app ----------
// what a release has to offer: its number, the file (only one of ours; otherwise the page it's on) and what is new
const REL=`https://github.com/${REPO}/`,offerOf=j=>{const a=(j.assets||[]).find(a=>/\.apk$/.test(a.name)),url=a&&a.browser_download_url||'';return{no:+String(j.tag_name||'').replace(/\D/g,''),url:url.toLowerCase().startsWith(`https://github.com/${OWNER}/`)?url:REL+'releases/latest'}};
async function newerApp(asked){if(!VAULT.p||!+BUILD_NO)return null;if(!asked&&Date.now()-(+localStorage.getItem('runewarden-upd')||0)<4*36e5)return null;try{const r=await soon(fetch(`https://api.github.com/repos/${REPO}/releases/latest`,{cache:'no-store'}),8000);if(!r||!r.ok)return null;const n=offerOf(await r.json());localStorage.setItem('runewarden-upd',String(Date.now()));VAULT.nw=n.no>+BUILD_NO?n:null;return VAULT.nw||0}catch(e){return null}}
function updNote(){const e=$('updB');if(e)e.hidden=!VAULT.nw}
// ---------- the page for all of it ----------
function keepSheet(v,o){if(!DOM)return;o=o||{};const app=!!VAULT.p,F=$('kpF'),T=$('kpT'),B=$('kpB'),btn=(t,f,c)=>{const b=document.createElement('button');b.type='button';b.className='btn '+(c||'');b.textContent=t;b.addEventListener('click',f);F.appendChild(b)};F.innerHTML='';
  if(v==='load'){T.textContent='Load a copy';B.innerHTML='<p>Choose the file you saved, or paste the text out of it.</p><label class="btn fil">Choose a file<input type="file" id="kpI" accept=".txt,text/plain"></label><textarea id="kpA" rows="4" aria-label="The text of a copy" placeholder="Or paste it here"></textarea>';
    const found=async t=>{const r=await readSave(t);if(r.bad)toast(r.bad);else keepSheet('ask',{m:r.m})};$('kpI').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];if(f&&f.size<3e6)found(await f.text());else if(f)toast('That file is too big to be a Rune Warden game')});btn('Read it',()=>found($('kpA').value),'pri');btn('Back',()=>keepSheet('home'))}
  else if(v==='ask'){T.textContent='Found it';B.innerHTML=`<p><b>The copy:</b> ${gameLine(o.m)}.</p><p><b>On this device:</b> ${gameLine(META)}.</p><p>The copy takes its place, and a run you have going here ends.</p>`;btn('Go on with the copy',()=>{try{localStorage.setItem('runewarden-old',JSON.stringify(META))}catch(e){}clearRun();takeMeta(o.m);$('ovKeep').hidden=true;showStart();toast('There it is. Your game goes on.')},'pri');btn('Leave it',()=>keepSheet('home'))}
  else if(v==='two'){T.textContent='Two games found';B.innerHTML=`<p><b>${o.by}:</b> ${gameLine(o.m)}.</p><p><b>Begun here:</b> ${gameLine(META)}.</p><p>Which one do you want to go on with? The other one will be gone.</p>`;btn('The kept one',()=>{clearRun();takeMeta(o.m);$('ovKeep').hidden=true;showStart();o.done()},'pri');btn('The one here',()=>{keepShut();o.done()})}
  else if(v==='new'){const n=VAULT.nw;T.textContent='A new version is ready';B.innerHTML=`<p><b>Your progress stays.</b> Open the file when it has arrived and tap Update. Don’t remove the old app first.</p><p class="q">You have build ${BUILD_NO}, this is build ${n?n.no:'?'}.</p>`;btn('Get it',()=>{saveMeta();toVault('',0,1);if(n){if(VAULT.p&&VAULT.p.open)Promise.resolve(VAULT.p.open({url:n.url})).catch(()=>window.open(n.url,'_blank'));else window.open(n.url,'_blank')}keepShut()},'pri');btn('Later',keepShut)}
  else{T.textContent='Your progress';B.innerHTML=`<p><b>${gameLine(META)}.</b></p>`+(app?`<p>A new version goes over the old app and everything stays. Never remove the old app first.</p><p>${VAULT.file===false?'':'A copy lies in the Documents folder of this phone, under Rune Warden. It stays even when the app is removed. '}If your phone makes backups, this game is in them.</p>`:CLOUD.doc?'<p>On this page your game is kept with your claude.ai account. The app keeps its own.</p>':'<p>Your game lives in this browser. If you clear the browser’s data it goes too, so save a copy now and then.</p>')+'<p>With a copy you can go on in the app, in a browser or on another phone.</p>';
    btn('Save a copy',async()=>giveFile(`rune-warden-${new Date().toISOString().slice(0,10)}.txt`,await saveText()),'pri');btn('Load a copy',()=>keepSheet('load'));btn('Back',keepShut)}
  $('ovKeep').dataset.v=v;$('ovKeep').hidden=false;turn()}
function keepShut(){$('ovKeep').hidden=true;turn()}
