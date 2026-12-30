// ---------- the private page on claude.ai: there the game is kept with the person's account, and a copy is saved through the viewer. Everywhere else none of this exists ----------
const CLOUD={doc:null,busy:0,was:'',dl:null};
async function openCloud(){const C=DOM&&window.claude;if(!C||!C.use)return;C.use('downloads').then(d=>{CLOUD.dl=d}).catch(()=>{});
  try{const[db,user]=await Promise.all([C.use('db'),C.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const doc=db.doc('data/users/'+id+'/game');let s=null;
    // only an answer from the store itself counts: an old copy or a timeout says nothing
    for(let i=0;i<4;i++){try{s=await doc.get();if(!(s.metadata&&s.metadata.fromCache))break;s=null}catch(e){s=null}await new Promise(r=>setTimeout(r,2500*(i+1)))}
    if(!s)return;let m=null;if(s.exists)try{m=JSON.parse(s.data().m)}catch(e){m=null}
    if(m&&m.res&&m.ach){while(!atMenu())await new Promise(r=>setTimeout(r,800));if(outranks(m,META)){takeMeta(m);showStart();toast('Your game from before is back')}else if(m.born!==META.born&&howFar(m)>0)await new Promise(r=>keepSheet('two',{m,done:r,by:'Kept with your account'}))}
    CLOUD.doc=doc;setInterval(pushCloud,12000)}catch(e){}}
async function pushCloud(){if(!CLOUD.doc||CLOUD.busy||howFar(META)<=0)return;const m=JSON.stringify(META);if(m===CLOUD.was||m.length>200000)return;CLOUD.busy=1;try{await CLOUD.doc.set({v:1,t:META.t||0,m});CLOUD.was=m}catch(e){if(e&&/invalid|not_granted|disabled|removed|revoked|quota/.test(e.code||''))CLOUD.doc=null}CLOUD.busy=0}
