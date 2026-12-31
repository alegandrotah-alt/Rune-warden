# What was built: the keep in four colours, the gate the monsters come through, the wells of the other gates, the plinths heroes stand on, the stones of
# runes and portals.   python works.py [only=keep_blue,...] [out=/tmp/land/works] [spp=24]
from kit import *
from stuff import *
import kit
from props import spin,plank,rock,heap,ring_,both,ell2,skulls,lantern,candles,bough
OUT=arg('out','/tmp/land/works')
def round_(g,P,n=48,c=(0,0),cnt=14,rows=9.,z0=0.,a0=0.): # a round wall with its courses. P: (radius, height)
    P=A(P,float);t=np.linspace(0,1,n+1);an=t*2*pi+pi/2+a0;V=np.stack([c[0]+P[:,0][:,None]*np.cos(an),c[1]+P[:,0][:,None]*np.sin(an),np.repeat(P[:,1][:,None],n+1,1)],-1);k=len(P);i=np.arange(k-1)[:,None]*(n+1);j=np.arange(n)[None];F=np.stack([i+j,i+j+1,i+n+1+j+1,i+n+1+j],-1).reshape(-1,4);s=np.concatenate([[0],np.cumsum(np.hypot(np.diff(P[:,0]),np.diff(P[:,1])))]);g.add(V.reshape(-1,3),F,a=np.tile(t*cnt,k),b=np.repeat((s+z0)*rows,n+1),id=.3);return s[-1]
def wall_(g,a,b,h,t=.06,rows=9.,per=5.2,z=0.): # a straight wall from a to b
    a,b=A(a,float),A(b,float);d=b-a;L=np.linalg.norm(d);d/=L;n=A([-d[1],d[0]])*t
    for s in(-1,1):p,q_=a+n*s,b+n*s;V=[(*p,z),(*q_,z),(*q_,z+h),(*p,z+h)];g.add(A(V),A([(0,1,2,3)[::s]]),a=A([0,L*per,L*per,0]),b=A([0,0,h*rows,h*rows]),id=.3)
    V=[(*(a+n),z+h),(*(b+n),z+h),(*(b-n),z+h),(*(a-n),z+h)];g.add(A(V),A([(3,2,1,0)]),a=A([0,L*per,L*per,0]),b=A([0,0,.5,.5]),id=.3)
def teeth(g,c,r,z,n,w=.030,h=.055,d=.022): # battlements round a tower
    for i in range(n):a=(i+.5)/n*2*pi;V,F=box((0,0,0),(d,w,h/2));g.add(spin(V,a,(0,0),(c[0]+math.cos(a)*r,c[1]+math.sin(a)*r,z+h/2)),F,a=A([.1,.1,.9,.9,.1,.1,.9,.9]),b=A([.1,.9]*4),id=.4)
SK={'blue':('#2d4a86','#16284e','#7d9ad0','#4aa0ff'),'red':('#8a2430','#4a1018','#d07a7a','#ff5a4a'),'green':('#2a6a4a','#123826','#78b894','#4affa0'),'yellow':('#a8782a','#5a3c10','#ecc878','#ffc850')}
def keep(col):
    q=np.random.RandomState(4);kit.shift(q);c1,c2,c3,gl=SK[col];ma=masonry_('wall',L_('#8d9094'),L_('#4c5058'),hi=L_('#c4c8c8'),moss=L_('#5a6a44'),deep=L_('#3c4238'));dk=masonry_('dark wall',L_('#6c7078'),L_('#383c46'),hi=L_('#a4aab0'));ro=slate_('roof',L_(c1),L_(c2),L_(c3));tr=rock_('trim',L_('#9a9a96'),L_('#5c5e62'),hi=L_('#d4d2c6'),crack=.3,sc=2.);ir=metal_('iron');go=metal_('gold',c=(.55,.36,.12),amt=.12,hi=(.9,.7,.35));wi=glow_('window',L_('#ff9a38'),1.9,L_('#ffd890'));wd=bark_('door',L_('#5a4028'),L_('#2a1c12'));rk=rock_('ground rock',L_('#74756e'),L_('#3c3e40'),hi=L_('#a8aaa0'));fl=Mat('cloth');u=fl.noise(24,3);fl=fl.end(fl.mix(u,L_(c2),L_(c1)),.75,0,fl.bump(u,.006),sheen=.3,thin=.25);cr=glass_('heart',L_(gl),1.5,base=(.02,.03,.05),sc=7.)
    W_=Geo();D=Geo();T_=Geo();R=Geo();I=Geo();G_=Geo();L=Geo();Fl=Geo();Tm=Geo()
    def window(c,r,a,z,w=.030,h=.062):
        n=A([math.cos(a),math.sin(a)]);s=A([-n[1],n[0]]);p=A(c)+n*(r+.004);t=np.linspace(0,pi,8);O_=[(-w,0),(w,0),(w,h)]+[(math.cos(x)*w,h+math.sin(x)*w*1.15) for x in t[1:-1]]+[(-w,h)];V=A([[*(p+s*x),z+y] for x,y in O_]);L.add(V,[np.arange(len(V))[None]],id=q.rand());P=A([[*(p+n*.004+s*x*1.18),z+(y-h*.4)*1.10+h*.4] for x,y in O_]+[[*(p+n*.004+s*O_[0][0]*1.18),z+(O_[0][1]-h*.4)*1.10+h*.4]]);Tm.add(*tube(P,.0085,5),id=.5);I.add(*tube(A([[*(p+n*.003),z],[*(p+n*.003),z+h+w]]),.004,4),id=.3)
    def tower(c,r,h,rh,cnt,wins=(),flag=0,ov=1.24,belt=True,dark=False):
        g=D if dark else W_;round_(g,[(r*1.10,-.05),(r*1.08,.06),(r,.12),(r*.965,h*.55),(r*.97,h-.10),(r*1.13,h-.03),(r*1.15,h+.03)],cnt=cnt,c=c);round_(Tm,[(r*1.13,h+.028),(r*1.17,h+.034),(r*1.17,h+.05),(r*1.0,h+.05)],c=c)
        if belt:round_(Tm,[(r*.965,h*.56),(r*1.03,h*.565),(r*1.03,h*.59),(r*.965,h*.595)],c=c)
        for a,z in wins:window(c,r*(1.0-.03*min(1,z/h/.55)),a,z)
        if rh:
            k=np.linspace(0,1,14);P=[(r*ov*(1-t)**1.22+.004,h+.02+rh*t) for t in k];round_(R,[(r*1.0,h+.028),(r*ov*1.01,h+.012)]+P,cnt=int(cnt*1.35),rows=17.,c=c);z=h+.02+rh;I.add(*lathe([(.012,z-.02),(.010,z+.05),(.020,z+.062),(.008,z+.08),(.0,z+.17)],8,(c[0],c[1],0)),id=.3)
            if flag:
                p=A([c[0],c[1],z+.15]);x=np.linspace(0,1,10);y=np.linspace(-1,1,5);X,Y=np.meshgrid(x,y,indexing='ij');wd_=.070*(1-X*.72);V=np.stack([p[0]+X*.30*flag,p[1]-.03*np.sin(X*6)-.05*X,p[2]-.02+Y*wd_-.03*X+.014*np.sin(X*7)],-1);Fl.add(V.reshape(-1,3),A([(i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1) for i in range(9) for j in range(4)]),id=.4)
        else:teeth(D if dark else W_,c,r*1.10,h+.045,max(7,int(r*46)));round_(Tm,[(r*1.0,h+.046),(0,h+.046)],c=c)
    f=-pi/2
    tower((.02,.24),.330,1.62,.80,15,[(f-.55,1.30),(f+.05,1.30),(f+.65,1.30),(f-.25,.98),(f+.40,.98)],1);tower((-.52,.10),.215,1.12,.58,11,[(f-.4,.84),(f+.35,.84),(f,.52)],-1);tower((.56,.16),.235,.98,.60,12,[(f-.35,.70),(f+.40,.70),(f+.05,.40)],0);tower((.34,-.10),.135,1.24,.44,8,[(f,.98),(f-.1,.66)],0,belt=False);tower((-.24,.02),.120,1.40,.40,7,[(f+.1,1.14)],0,belt=False)
    for s in(-1,1):tower((s*.265,-.40),.150,.72,.0,9,[(f+s*.25,.46)],0,dark=True,belt=False)
    for a,b in(((-.72,-.20),(-.265,-.40)),((.265,-.40),(.74,-.16)),((-.72,-.20),(-.60,.14)),((.74,-.16),(.66,.18))):wall_(W_,a,b,.42);d=unit(A(b)-A(a));n=int(np.linalg.norm(A(b)-A(a))/.105);[W_.add(spin(box((0,0,0),(.032,.055,.032))[0],math.atan2(d[1],d[0]),(0,0),(*(A(a)+d*(i+.5)*np.linalg.norm(A(b)-A(a))/n),.45)),box((0,0,0),(1,1,1))[1],a=A([.1,.1,.1,.1,.9,.9,.9,.9]),b=A([.1,.9]*4),id=.3) for i in range(n)]
    for c,r in(((-.72,-.20),.105),((.74,-.16),.110)):tower(c,r,.56,.30,7,[(f,.34)],0,belt=False,ov=1.32)
    # the gatehouse: an arch, a grate, the light of the yard behind it
    wall_(D,(-.18,-.455),(.18,-.455),.60,t=.05);t=np.linspace(0,pi,14);P=[(-.105,0)]+[(-math.cos(x)*.105,.235+math.sin(x)*.125) for x in t]+[(.105,0)];L.add(A([[x,-.512,z+.005] for x,z in P]),[np.arange(len(P))[None]],id=.6);Tm.add(*tube(A([[x*1.14,-.514,z*1.03+.002] for x,z in P]),.017,6),id=.4)
    for x in np.linspace(-.080,.080,5):I.add(*tube(A([[x,-.518,.02],[x,-.518,.235+.125*math.sqrt(max(0,1-(x/.105)**2))]]),.0065,5),id=.3)
    for z in(.09,.17,.25):I.add(*tube(A([[-.10,-.519,z],[.10,-.519,z]]),.0055,5),id=.3)
    for i in range(5):D.add(*box((-.16+.08*i,-.455,.628),(.024,.052,.030)),a=A([.1,.1,.1,.1,.9,.9,.9,.9]),b=A([.1,.9]*4),id=.3)
    for i in range(4):Tm.add(*box((0,-.56-.035*i,.045-.013*i),(.13+.02*i,.022,.045-.013*i)),id=q.rand())
    for x,w,z0,l in((-.52,.066,.98,.40),(.56,.070,.80,.32),(-.012,.082,1.50,.0)): # long banners
        if l:
            u=np.linspace(0,1,9);v=np.linspace(-1,1,5);U,V_=np.meshgrid(u,v,indexing='ij');y0={-.52:.10-.222,.56:.16-.242}[x];Q=np.stack([x+V_*w,y0-.012-.012*np.sin(U*7+V_*2),z0-U*l-(U>.99)*.05*(1-np.abs(V_))],-1);Fl.add(Q.reshape(-1,3),A([(i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1) for i in range(8) for j in range(4)]),id=.6);G_.add(*tube(A([[x-w*1.15,y0-.014,z0],[x+w*1.15,y0-.014,z0]]),.009,6),id=.4)
    W_.put('walls',ma);D.put('gatehouse',dk);R.put('roofs',ro);I.put('iron',ir);G_.put('rods',go);Tm.put('trim',tr);L.put('lights',wi,smooth=False);Fl.put('flags',fl)
    H=Geo();a=np.linspace(0,2*pi,6,endpoint=False);c=A([.02,.24,2.86]);V=[c+A([0,0,.150])]+[c+A([math.cos(x)*.062,math.sin(x)*.062,.03]) for x in a]+[c-A([0,0,.115])];H.add(A(V),A([(0,1+i,1+(i+1)%6) for i in range(6)]+[(7,1+(i+1)%6,1+i) for i in range(6)]),id=.5);H.put('heart',cr,smooth=False);lamp(c-A([0,.18,0]),L_(gl),3.2,.05)
    heap(q,rk,[((x,y,-.02),r) for x,y,r in((-.86,-.28,.13),(-.70,-.42,.10),(.86,-.24,.13),(.66,-.40,.11),(-.44,-.54,.08),(.46,-.54,.09),(-.92,.02,.12),(.92,.10,.11),(.30,-.62,.05),(-.30,-.62,.05))],n=2);lamp((0,-.72,.22),L_('#ffa040'),1.6,.08)
    for s in(-1,1):lantern(q,(s*.265,-.60,.44),1.0,ir,wi,L_('#ffa850'),1.0)
def gate(o): # two horns of black stone that lean towards each other. what lies between them is drawn by the game
    q=np.random.RandomState(9);kit.shift(q);ob=rock_('gate stone',L_('#5c5a6c'),L_('#2c2a3a'),hi=L_('#a8a4be'),crack=.7,ro=(.35,.7),wet=.25,sc=1.3);sm=glow_('seam',L_('#a030ff'),1.15,L_('#ff70ff'));ir=metal_('iron');bo=bone_();Y={'P':0.,'L':1.12}[o];R_=lambda V:spin(V,-Y);g=Geo();e=Geo();h=Geo()
    for s in(-1,1):
        t=np.linspace(0,1,26);P=np.stack([s*(.84+.13*np.sin(t*2.5)-.50*t**2.3),.0*t,-.05+1.72*t],1);r=.185*(1-t)**.62+.018;k=5
        a=np.linspace(0,2*pi,k,endpoint=False)+.4*s;V=[]
        for i in range(26):
            T=unit(np.gradient(P,axis=0)[i]);X=unit(np.cross(T,[0,1.,0]));Z=np.cross(T,X);V.append(P[i]+(X[None]*np.cos(a)[:,None]+Z[None]*np.sin(a)[:,None])*r[i]*(1+.10*math.sin(i*2.1)))
        V=A(V).reshape(-1,3);g.add(R_(V),[quads(26,k),(np.arange(k)+25*k)[None]],id=q.rand())
        for i in range(3,22,3):d=unit(A([s,q.uniform(-.4,.2),.5]));g.add(R_(horn(P[i]+d*r[i]*.6,d,.24*(1-t[i]*.6),.055,bend=(0,0,.08),n=6,k=5)[0]),horn(P[i],d,.2,.05,n=6,k=5)[1],id=q.rand())
        u=np.linspace(0,1,40);W=np.stack([np.interp(u,t,P[:,0])-s*np.interp(u,t,r)*.86+.012*np.sin(u*31),np.interp(u,t,r)*-.42+.01*np.sin(u*23),np.interp(u,t,P[:,2])],1)[3:36];e.add(R_(tube(W,.011,5)[0]),tube(W,.011,5)[1],id=.5)
        for i in range(7):an=i/7*6.28;c=A([s*.86+math.cos(an)*.24,math.sin(an)*.20,-.02]);V,F=rock(c,(.12,.10,.10),q);h.add(R_(V),F,id=q.rand())
    for i in range(5):V,F=box((-.60+.30*i,-.02,.018+.004*(i%2)),(.140,.26,.030),q.normal(0,.03));h.add(R_(V),F,id=q.rand())
    g.put('horns',ob,smooth=False,bevel=.012);e.put('seams',sm);h.put('foot',ob,smooth=False,bevel=.010);L=[]
    for s in(-1,1):p=R_(A([[s*.62,-.30,.03]]))[0];L.append((p,.3*s,(.1,.1*s),1.05))
    skulls(q,bo,L)
    for s in(-1,1):lamp(R_(A([[s*.50,-.30,.7]]))[0],L_('#b050ff'),2.6,.1)
def well(q=None): # where an edge gate opens: a ring of broken stones round a hole
    q=np.random.RandomState(12);kit.shift(q);ob=rock_('well',L_('#666674'),L_('#34343f'),hi=L_('#a8a8b8'),crack=.7,sc=1.6);g=Geo();n=9
    for i in range(n):a=(i+.5)/n*6.28;V,F=box((0,0,0),(.050,.125,q.uniform(.045,.085)));g.add(spin(V,a,(q.normal(0,.05),q.normal(0,.08)),(math.cos(a)*.375,math.sin(a)*.375,.045)),F,id=q.rand())
    g.put('ring',ob,smooth=False,bevel=.012);h=Geo()
    for i in range(6):a=i/6*6.28+.25;h.add(*horn((math.cos(a)*.44,math.sin(a)*.44,-.02),(math.cos(a)*.35,math.sin(a)*.35,1),q.uniform(.16,.26),.036,bend=(-math.cos(a)*.13,-math.sin(a)*.13,.02),k=5),id=q.rand())
    h.put('claws',ob,smooth=False);t=np.linspace(0,2*pi,40,endpoint=False);Geo().add(np.stack([np.cos(t)*.34,np.sin(t)*.34,t*0+.012],1),[np.arange(40)[None]],id=.5).put('hole',Mat('hole').end((.002,.001,.004),.9,spec=0.),smooth=False)
def plinth(o,kind): # one step of cut stone. on the screen it is .17 high, as the game reckons with
    q=np.random.RandomState(21);kit.shift(q);h=.17/CE;c={'n':('#8c8880','#55534e','#c8c4b4'),'g':('#9a7a3c','#5a4218','#f0d48a')}[kind];st=ground_('plinth',L_(c[0]),L_(c[1]),tuple(A(L_(c[1]))*.3),tuple(A(L_(c[1]))*.15),hi=L_(c[2]),crack=.45,grit=.4,line=tuple(A(L_(c[1]))*.45) if kind=='n' else L_('#fff0b0'),ro=(.5,.85) if kind=='n' else (.28,.6));sd=rock_('plinth side',L_(c[0]),L_(c[1]),hi=L_(c[2]),crack=.4,sc=1.8);H=corners(o,RH*.93)
    def fn(x,y,e):w=e-.052;t=np.clip(w/.026,0,1);return h-.030*(1-t)**2-.010*np.exp(-((e-.125)/.008)**2)-.010*np.exp(-((e-.165)/.005)**2)
    v,f=disc(o,fn,60,240,R=RH*.93);e=inside(v[:,:2],o);l=np.exp(-((e-.125)/.007)**2)+np.exp(-((e-.165)/.005)**2);Geo().add(v,f,j=0.,e=np.exp(-((e-.055)/.012)**2),l=np.clip(l,0,1),d=.0,g=0.,id=.2).put('top',st)
    g=Geo();R=lambda k,z:np.concatenate([ringpts(o,240,RH*.93*k),np.full((240,1),z)],1);z=[(1.,h-.030),(1.,h-.055),(.955,h-.066),(.955,.050),(1.01,.040),(1.02,-.01)];g.add(np.concatenate([R(k,y) for k,y in z]),[quads(len(z),240,flip=True)],id=.3);g.put('sides',sd,smooth=False)
def disc_(kind): # a round stone let into the ground, for a rune or a portal: our own signs only
    q=np.random.RandomState(31);kit.shift(q);st=ground_('stone',L_('#77777f'),L_('#46464e'),L_('#26262c'),L_('#141418'),hi=L_('#c0c0c8'),crack=.4,grit=.4,line=L_('#1c1c24'));t=np.linspace(0,1,56);m=240;a=np.linspace(0,2*pi,m,endpoint=False);P=(t[:,None,None]*np.stack([np.cos(a),np.sin(a)],1)[None]*.43).reshape(-1,2);r=np.linalg.norm(P,axis=1);an=np.arctan2(P[:,1],P[:,0]);l=np.exp(-((r-.385)/.006)**2)+np.exp(-((r-.275)/.005)**2)
    if kind=='rune':
        k=6;b=(an/(2*pi)*k)%1-.5;y=r-.330;l+=np.exp(-((y-.028+abs(b)*.17)/.0065)**2)*(abs(b)<.24);l+=np.exp(-((b)/.018)**2)*(abs(y)<.030)*.0
    else:
        for s in range(3):w=(an+s*2.094+r*9.)%(2*pi);w=np.minimum(w,2*pi-w)*r;l+=np.exp(-(w/.007)**2)*(r<.25)*(r>.05)
    l=np.clip(l,0,1);z=.030-.018*l-.045*ss(.405,.43,r);Geo().add(np.concatenate([P,z[:,None]],1),quads(56,m),j=0.,e=np.exp(-((r-.405)/.010)**2),l=l,d=.0,g=0.,id=.3).put('disc',st)
def build(n):
    if n.startswith('keep_'):return lambda:keep(n[5:]),(640,800,320,628)
    if n.startswith('gate_'):return lambda:gate(n[5:]),((600,520,300,420) if n[5:]=='P' else (460,620,230,400))
    if n=='well':return lambda:well(),(280,260,140,150)
    if n.startswith('plinth_'):return lambda:plinth(n[7],n[8]),(280,230,140,130)
    return lambda:disc_(n[5:]),(232,160,116,80)
ALL=['keep_blue','keep_red','keep_green','keep_yellow','gate_P','gate_L','well','plinth_Pn','plinth_Pg','plinth_Ln','plinth_Lg','disc_rune','disc_port']
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for n in [x for x in arg('only','').split(',') if x] or ALL:
        if arg('new',0) and os.path.exists(f'{OUT}/{n}.png'):continue
        f,c=build(n);both(f'{OUT}/{n}',f,'any',arg('spp',24),arg('ss',2),.98,cell=c,shade=n[:4] in('keep','gate','well') or n[:6]=='plinth');say('done',n)
