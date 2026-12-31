# The tiles of a biome: a hex of ground with the cliff that hangs under it. In the game they are laid from back to front, so whatever lies at the
# rim shows its cliff by itself and whatever lies inside hides it.  python tiles.py <biome> <L|P> [only=g0,h1] [out=/tmp/land] [spp=40]
from kit import *
from stuff import *
B=sys.argv[1] if len(sys.argv)>1 else 'crypt';O=sys.argv[2] if len(sys.argv)>2 else 'P';OUT=arg('out','/tmp/land');os.makedirs(OUT,exist_ok=True)
W,H,AX,AY=304,496,152,168 # one cell of the sheet and where the middle of the tile lies in it
def sides():
    c=corners(O);r=[];k=len(c)
    for i in range(k):
        a,b=c[i],c[(i+1)%k];n=unit((a+b)/2);r.append((a,b,n))
    return [s for s in r if s[2][1]<.2] # those that can be seen: they look at the viewer or to the side
# ---- cliffs
def pillars(q,mats,depth=1.25,cnt=19,z0=-.05,taper=.35,seg=(.16,.46),R=RH,jit=.006,long=.45,cone=0.): # basalt: a bundle of columns, each broken where it likes
    g=Geo()
    for c in cells(O,cnt,q,gap=.010,R=R,relax=1):
        m=c.mean(0);r=np.linalg.norm(m)/RH;L=depth*(1-long*.5+long*q.rand())*(1.08-.22*r)*(1-cone*min(1,r)**1.3);z=z0-q.uniform(0,.04);i=q.rand()
        while z>-L:
            h=q.uniform(*seg);e=max(z-h,-L);last=e<=-L+1e-6;k=q.uniform(.95,1.0);p=m+(c-m)*k+q.normal(0,jit,2);g.add(*prism(p,e,z-.004,bev=.010,tilt=q.normal(0,.05,2) if last else (0,0),grow=-taper*q.uniform(.6,1.4) if last else 0.),id=i*.7+q.rand()*.3);z=e
    return g.put('pillars',mats)
def mass(q,mat,depth=1.25,z0=-.05,amp=.07,n=64,m=240,shelf=.045,tip=.38,strata=5.,seed=None,R=RH,start=.62): # earth or grown rock: one body, eaten by the weather
    sd=q.randint(900) if seed is None else seed;t=np.linspace(0,1,n);P=ringpts(O,m,R);z=z0-(depth+z0)*t;V=np.empty((n,m,3))
    for i in range(n):
        p3=np.concatenate([P,np.full((m,1),z[i])],1);nz=noise(p3,1.9,sd,5,.55);rd=1-abs(noise(p3*A([1,1,1.6]),2.6,sd+3,3));st=(z[i]*strata+noise(p3,1.2,sd+7,2)*.8)%1.;pr=1-.05*t[i]-(1-tip)*ss(start,1.12,t[i]+.30*noise(P*1.,2.3,sd+9,2))**1.5;V[i,:,:2]=P*(pr+amp*nz*min(1,t[i]*5)+shelf*(st-.5)*min(1,t[i]*5)+.05*(rd-.6)*min(1,t[i]*5))[:,None];V[i,:,2]=z[i]-.03*noise(p3,3.,sd+11,2)*min(1,t[i]*4)
    g=Geo().add(V.reshape(-1,3),[quads(n,m,flip=True),(np.arange(m)+(n-1)*m)[None]],id=0);return g.put('mass',mat),V
def on(V,f,t): # a place on such a body: f round it, t down it
    n,m,_=V.shape;return V[min(n-1,int(t*(n-1))),int(f*m)%m]
def bricks(q,mat,z0=-.05,rows=3,h=.115,gone=.08,out=.004,arch=None): # courses of cut stone along the visible sides
    g=Geo()
    for si,(a,b,nm) in enumerate(sides()):
        L=np.linalg.norm(b-a);d=(b-a)/L
        for r in range(rows):
            x=-q.uniform(0,.12) if r%2 else -.004;z=z0-h*r
            while x<L-.005:
                w=q.uniform(.13,.24);x2=min(L,x+w);x2=L if L-x2<.05 else x2;c=(max(x,0)+x2)/2;hw=(x2-max(x,0))/2-.005
                if hw>.012 and q.rand()>gone*(1+r) and not(arch and arch[0]==si and abs(c/L-.5)*L<arch[1]+hw*.55 and r>=arch[2]):
                    o=q.normal(out,.006);p=a+d*c+nm*(o-.045);R3=np.stack([[d[0],d[1],0],[nm[0],nm[1],0],[0,0,1.]],1)@A([[math.cos(t:=q.normal(0,.02)),0,math.sin(t)],[0,1,0],[-math.sin(t),0,math.cos(t)]]);g.add(*box([p[0],p[1],z-h/2],[hw,.05,h/2-.005],R=R3.T),id=q.rand())
                x=x2
    return g.put('bricks',mat,smooth=False,bevel=.011)
def roots(q,V,mat,cnt=9,r=(.006,.016),l=(.35,1.0),front=(.5,1.)): # they come out under the grass and feel their way down
    g=Geo();lv=[];n,m,_=V.shape
    for k in range(cnt):
        f=q.uniform(*front);t0=q.uniform(.0,.10);L=q.uniform(*l);P=[];w=q.uniform(-.05,.05)
        for t in np.linspace(0,1,12):
            p=on(V,(f+w*t+.012*math.sin(t*9+k))%1,min(.99,t0+L*t*.8));u=unit(A([p[0],p[1],0]));P.append(p+u*(.012+.02*math.sin(t*5+k*1.7)+.05*t*t*(k%3==0)))
        P=A(P);rr=q.uniform(*r);g.add(*tube(P,np.linspace(rr,rr*.25,12),6),id=q.rand());lv.append(P)
    return g.put('roots',mat),lv
# ---- grounds: each returns how high its top is somewhere, for what is laid on it
def slabs(q,mat,cnt=11,z=.0,gap=.020,tilt=.035,gone=0,bev=.014,up=.016,thick=.12):
    g=Geo();C=cells(O,cnt,q,gap=gap,relax=1);o=[]
    for i,c in enumerate(C):
        if i<gone:continue
        h=z+q.uniform(-up,up);g.add(*prism(c,-thick,h,bev=bev,tilt=q.normal(0,tilt,2)),id=q.rand());o.append((c,h))
    g.put('slabs',mat);return C,o
def earth(q,mat,z=-.03,amp=.03,sc=2.2,edge=.05,skirt=-.10,extra=None):
    sd=q.randint(900)
    def fn(x,y,e):
        h=z+amp*noise(np.stack([x,y],-1),sc,sd,4)-.05*(1-ss(0,edge,e));return h if extra is None else extra(x,y,e,h)
    v,f=disc(O,fn);m=228;v=np.concatenate([v,np.concatenate([v[-m:,:2],np.full((m,1),skirt)],1)]);Geo().add(v,[f,quads(2,m)+len(v)-2*m],id=0).put('earth',mat);return fn
def where(q,cnt,keep=.03,dens=None): # places on a tile
    o=[]
    while len(o)<cnt:
        p=q.uniform(-RH,RH,(cnt*3,2));p=p[inside(p,O)>keep]
        if dens is not None:p=p[q.rand(len(p))<dens(p)]
        if CLEAR[0]:p=p[mark(p)+mark(p+A([0,.03]))+mark(p-A([0,.03]))<.25]
        o+=list(p)
    return A(o[:cnt])
def grass(q,mat,P,fn,h=.11,w=.013,lean=.55,wind=(.10,.02)):e=inside(P,O);z=fn(P[:,0],P[:,1],e);V,F,i,u=blades(np.concatenate([P,z[:,None]-.005],1),h*q.uniform(.55,1.15,len(P)),w,q,lean,wind);Geo().add(V,F,id=i,u=u).put('grass',mat)
def fringe(q,mat,cnt=160,h=.10,w=.014,z=-.02): # it hangs over the edge
    P=[];D=[]
    for a,b,n in sides():
        for t in q.rand(max(1,cnt//(4 if not ROUND[0] else 7))):P.append([*(a+(b-a)*t+n*.004),z]);D.append(n)
    P,D=A(P),A(D);k=len(P);t=np.linspace(0,1,5);L=h*q.uniform(.5,1.4,k);dn=q.uniform(.5,1.6,k);c=P[:,None]+np.concatenate([D[:,None]*(L[:,None]*t*.55)[...,None],(-(L*dn)[:,None]*t**2+.25*L[:,None]*t)[...,None]],-1);s=np.stack([-D[:,1],D[:,0],np.zeros(k)],1)[:,None]*(w*.5*(1-t**1.6)+1e-5)[None,:,None];V=np.stack([c-s,c+s],2).reshape(-1,3);b=np.arange(4);f=np.stack([b*2,b*2+1,b*2+3,b*2+2],1);Geo().add(V,(np.arange(k)[:,None,None]*10+f[None]).reshape(-1,4),id=np.repeat(q.rand(k),10),u=np.tile(np.repeat(t,2),k)).put('fringe',mat)
def stones(q,mat,P,fn,r=(.02,.05),flat=.65):
    g=Geo()
    for p in P:s=q.uniform(*r);g.add(*rock((p[0],p[1],float(fn(*A([[p[0]],[p[1]],[inside(p,O)]]))[0])),(s*q.uniform(.8,1.3),s*q.uniform(.8,1.3),s*flat),q),id=q.rand())
    return g.put('stones',mat,smooth=False,bevel=0)
def flat(z):return lambda x,y,e:np.full(np.shape(x),float(z))
# one plate: flat in the middle, worn at its rim, the joint around it lower. fn: height; split: lines along which it broke; ring: a line cut into it
def plate(q,mat,joint=.050,deep=.055,bev=.040,rag=.022,dome=.0,wave=.010,split=0,ring=0,lift=0.,chev=0,skirt=-.10,chip=0,n=84,m=300,soft=1.,gl=1.):
    sd=q.randint(900);cut=[]
    for i in range(split):
        th=q.uniform(0,pi)+i*1.2;c=q.normal(0,.10,2);cut.append((c,A([math.cos(th),math.sin(th)]),q.randint(99),q.uniform(-.018,.018)))
    ch=[(corners(O)[q.randint(6)]*q.uniform(.80,.95),q.uniform(.07,.13)) for _ in range(chip)]
    def parts(x,y,e):
        p=np.stack([x,y],-1);w=e-joint*.5-rag*noise(p,4.2,sd,3)
        for c,r in ch:w=np.minimum(w,np.linalg.norm(p-c,axis=-1)-r*(1+.3*noise(p,7,sd+2,2)))
        off=np.zeros(len(p))
        for c,d,s_,o_ in cut:
            nrm=A([-d[1],d[0]]);k=(p-c)@nrm+.045*noise(p,3.,s_,3);w=np.minimum(w,abs(k)-.006);off+=o_*np.sign(k)
        return p,w,off
    def fn(x,y,e):
        p,w,off=parts(x,y,e);t=np.clip(w/bev,0,1);up=1-(1-t)**2.2*soft-(1-soft)*(1-t);h=lift+off+wave*noise(p,2.1,sd+5,3)+dome*(1-(np.linalg.norm(p,axis=-1)/RH)**2);z=np.where(w>0,-deep*(1-up)+h*up,-deep+.012*noise(p,9,sd+7,2))
        if ring:z=z-.012*np.exp(-((e-ring)/.009)**2)*(w>.0)
        if chev:z=z-.014*np.clip(mark(p)*1.,0,1)*(w>0)
        return z
    v,f=disc(O,fn,n,m);e=inside(v[:,:2],O);p,w,_=parts(v[:,0],v[:,1],e);j=1-ss(-.004,.012,w);rim=np.exp(-((w-bev*.35)/(bev*.45))**2);l=(np.exp(-((e-ring)/.008)**2) if ring else 0)+(np.clip(mark(p),0,1) if chev else 0)
    v=np.concatenate([v,np.concatenate([v[-m:,:2],np.full((m,1),skirt)],1)]);pad=lambda a,z:np.concatenate([np.broadcast_to(a,(len(e),)),np.full(m,z)]);Geo().add(v,[f,quads(2,m)+len(v)-2*m],j=pad(j,1),e=pad(rim*(w>0),0),l=pad(l*(w>0),0),g=pad(np.clip(j*gl,0,1),0.),d=pad(np.clip(1-(w-.01)/.13,0,1)**1.5,1.),id=q.rand()).put('plate',mat);return fn
def bars(z): # two arrowheads of cut stone
    g=Geo()
    for y0 in(-.145,.035):
        for sg in(-1,1):
            a,b=A([0,y0+.115]),A([sg*.185,y0]);d=unit(b-a);n=A([-d[1],d[0]])*.024;g.add(*prism(A([a-n*(1 if sg>0 else -1)*0-A([0,.028]),b-n,b+n,a+A([0,.028])])[::sg],z-.03,z+.016,bev=.007),id=.2)
    return g
CLEAR=[0]
def mark(p): # two arrowheads, one over the other: high ground
    o=0
    for y0 in(-.13,.03):x,y=p[...,0],p[...,1]-y0;o=o+np.exp(-((y+abs(x)*.62-.10)/.017)**2)*(abs(x)<.17)
    return o
def joints(q,cnt,w=(.0,.075),bias=None): # places in the joints, thicker at the corners
    o=[];C=corners(O)
    while len(o)<cnt:
        p=q.uniform(-RH,RH,(cnt*6,2));e=inside(p,O);k=(e>w[0])&(e<w[1]);d=np.min(np.linalg.norm(p[:,None]-C[None],axis=2),1);k&=q.rand(len(p))<(.30+.9*np.exp(-(d/.16)**2));o+=list(p[k])
    return A(o[:cnt])
# ---- the biomes. each: what it is made of, its ground, its cliff, how it does high ground, mud, thorns
def crypt():
    st=ground_('flags',L_('#7d8074'),L_('#4a4f4b'),L_('#2f3a20'),L_('#161a12'),hi=L_('#d2d2c0'),patch=L_('#56653a'),pat=(.56,.68),crack=.85,grit=.55,bump=.014,line=L_('#39424a'));rk=rock_('rock',L_('#666b6e'),L_('#30353c'),hi=L_('#99a2a4'),moss=L_('#46542c'),mossy=(.46,.6),deep=L_('#18202e'),fade=(-.5,-1.7));br=rock_('brick',L_('#7d8583'),L_('#434b4e'),hi=L_('#b4bcb6'),moss=L_('#4a5a30'),sc=1.4,crack=.7,deep=L_('#222b39'),fade=(-.4,-1.5));gr=leaf_('grass',(L_('#34441f'),L_('#5c6c34'),L_('#8a8a50')));bo=bone_();rt=bark_('root',L_('#54483a'),L_('#29211b'));lt=glow_('corpse light',L_('#6fd0ff'),7.)
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(split=[0,1,0,2,0,3][v%6],ring=[0,0,.115,0,0,0][v%6],chip=[0,1,0,1,2,1][v%6]),**k));P=joints(q,[200,340,150,380,420,300][v%6]);grass(q,gr,P,fn,h=.075,w=.013,lean=.7,wind=(.12,.0));return fn
    def cliff(q,v,depth=1.32):
        bricks(q,br,rows=[3,4,3,5,3,4][v%6],gone=.05);m,V=mass(q,rk,depth,z0=-.12,amp=.075,R=RH*.985,strata=4.);roots(q,V,rt,cnt=7,l=(.4,1.));fringe(q,gr,110,h=.09)
        if v%6 in(0,): # a niche with a light in it
            a,b,n=[s for s in sides()][1 if O=='P' else 0];p=(a+b)/2;d=unit(b-a);X=[];w,h=.085,.15
            for t in np.linspace(0,pi,9):X.append((-math.cos(t)*w,h+math.sin(t)*w))
            arc=[(-w,0)]+X+[(w,0)];g=Geo()
            for i in range(len(arc)-1):
                x=(arc[i][0]+arc[i+1][0])/2;z=(arc[i][1]+arc[i+1][1])/2;l=math.hypot(arc[i+1][0]-arc[i][0],arc[i+1][1]-arc[i][1])/2+.002;t=math.atan2(arc[i+1][1]-arc[i][1],arc[i+1][0]-arc[i][0]);e=1.18;c=A([p[0],p[1],-.36])+A([d[0],d[1],0])*x*e+A([0,0,z*1.10])+A([n[0],n[1],0])*.012;Q=np.stack([A([d[0],d[1],0])*math.cos(t)+A([0,0,math.sin(t)]),A([n[0],n[1],0.]),-A([d[0],d[1],0])*math.sin(t)+A([0,0,math.cos(t)])],0);g.add(*box(c,[l*1.05,.035,.024],R=Q.T),id=q.rand())
            g.put('arch',br,smooth=False,bevel=.007);k=Geo();pl=[A([p[0],p[1],-.36])+A([d[0],d[1],0])*x+A([0,0,z])+A([n[0],n[1],0])*.004 for x,z in arc];k.add(A(pl),[np.arange(len(pl))[None]]);k.put('dark',glow_('niche',L_('#1a4a78'),.55,L_('#0a1a30')),smooth=False);Geo().add(*rock((p[0]+n[0]*.02,p[1]+n[1]*.02,-.345),(.018,.018,.03),q),id=.5).put('flame',lt)
    return dict(ground=ground,cliff=cliff,rk=rk,under=lambda q:roots(q,mass(q,rk,3.1,z0=.1,amp=.12,R=RH*1.12,tip=.04,start=.12,strata=3.)[1],rt,cnt=10,r=(.010,.026),l=(.3,1.),front=(.45,1.05)),thorn=(L_('#4c4034'),L_('#1e1814'),L_('#a02c3c')),mud=(L_('#3a352a'),L_('#1a1814')),pool=(L_('#1a3644'),L_('#0a151e'),L_('#5a8a9c')))
def layers(q,mat,depth=1.3,z0=-.06,h=(.05,.15),amp=.05,tip=.42,m=66,pw=1.6): # sandstone: slab on slab, each of its own width
    g=Geo();z=z0;sd=q.randint(900);P=ringpts(O,m)
    while z>-depth:
        d=min(q.uniform(*h),z+depth+.02);t=-z/depth;k=(1-(1-tip)*ss(.45,1.1,t+.18*noise(P*1.,2.2,sd+9,2))**pw)*(1+q.uniform(-.035,.030));w=1+amp*noise(np.concatenate([P,np.full((m,1),z)],1),3.2,sd+int(-z*40),3);g.add(*prism(P*(k*w)[:,None],z-d,z,bev=min(.018,d*.3),grow=q.uniform(-.03,.01),seg=2),id=q.rand());z-=d-.004
    return g.put('layers',mat)
def icicles(q,mat,cnt=26,l=(.06,.30),z=-.05,r=.016):
    g=Geo()
    for a,b,n in sides():
        for t in q.rand(max(1,cnt//4)):p=a+(b-a)*t+n*q.uniform(-.01,.015);L=q.uniform(*l)*q.uniform(.4,1);g.add(*horn((p[0],p[1],z),(0,0,-1),L,r*q.uniform(.6,1.3),n=5,k=6),id=q.rand())
    return g.put('icicles',mat)
def vines(q,V,mat,leaf,cnt=6,l=(.4,1.1),lw=.045,every=.05): # they hang free in front of the cliff
    g=Geo();lp=[];ln=[]
    for k in range(cnt):
        f=q.uniform(.5,1.);p0=on(V,f,.02);u=unit(A([p0[0],p0[1],0]));L=q.uniform(*l);t=np.linspace(0,1,14);sw=q.uniform(-.06,.06);P=p0+u*(.02+.05*np.sin(t*2.2)[:,None])+A([0,0,-1.])*(L*t)[:,None]+np.cross(u,[0,0,1.])*(sw*t**2+.012*np.sin(t*11+k))[:,None];g.add(*tube(P,.008*(1-.6*t),5),id=q.rand())
        for i in range(int(L/every)):j=min(12,int(i/(L/every)*13));lp.append(P[j]+q.normal(0,.012,3)+u*.012);ln.append(u+q.normal(0,.45,3)+A([0,0,.3]))
    g.put('vine',mat);Vv,F,i=leaves(A(lp),A(ln),lw,.36,q);Geo().add(Vv,F,id=i,u=.8).put('vine leaves',leaf)
def spots(q,mat,cnt,r,fn=None,keep=.05,P=None,sit=.2,flat=.5): # small round things
    g=Geo();P=where(q,cnt,keep) if P is None else P
    for p in P:s=q.uniform(*r);z=float(fn(A([p[0]]),A([p[1]]),inside(A([p]),O))[0]) if fn else 0.;g.add(*rock((p[0],p[1],z),(s*q.uniform(.8,1.25),s*q.uniform(.8,1.25),s*flat),q),id=q.rand())
    return g.put('spots',mat,smooth=False)
def shrooms(q,cap_,stem,P,fn,h=(.05,.11),r=(.022,.045)):
    g=Geo();s=Geo()
    for p in P:
        z=float(fn(A([p[0]]),A([p[1]]),inside(A([p]),O))[0]);H=q.uniform(*h);R=q.uniform(*r);b=q.normal(0,.012,2);s.add(*tube(A([[p[0],p[1],z-.01],[p[0]+b[0]*.5,p[1]+b[1]*.5,z+H*.5],[p[0]+b[0],p[1]+b[1],z+H]]),[R*.30,R*.22,R*.2],7),id=q.rand());t=np.linspace(0,pi/2,7);g.add(*lathe(np.stack([np.sin(t)*R,np.cos(t)*R*.75],1)[::1],16,(p[0]+b[0],p[1]+b[1],z+H-.004)),id=q.rand(),u=.5)
    g.put('caps',cap_);s.put('stems',stem)
def bog():
    st=ground_('peat',L_('#4b523c'),L_('#2d3329'),L_('#142420'),L_('#070f0e'),patch=L_('#6a7340'),pat=(.56,.72),jro=.10,crack=.0,grit=.8,bump=.030,wet=1.,ro=(.7,.95),sheen=.15);rk=soil_('peat cliff',L_('#4a4030'),L_('#221d18'),deep=L_('#101c1a'),speck=L_('#5c6a3a'));gr=leaf_('sedge',(L_('#3c4a1e'),L_('#66703a'),L_('#94904a')));rt=bark_('root',L_('#4c4236'),L_('#1f1a16'),moss=L_('#4c5c28'));ms=leaf_('beard',(L_('#4c5a34'),L_('#6f7a4a'),L_('#8c945c')),thin=.45);cp=cap_('caps',L_('#2f8f86'),L_('#46ffd8'),1.5);sm=bone_('stem','#c8d0b8','#5c6a58')
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.045,bev=.075,rag=.045,dome=.020,wave=.030,chip=[1,0,2,0,3,1][v%6],soft=.7,deep=.060),**k));P=joints(q,[150,220,110,260,190,150][v%6],(.02,.10));grass(q,gr,P,fn,h=.135,w=.012,lean=.8,wind=(.08,0))
        if v%6 in(1,4):shrooms(q,cp,sm,where(q,[0,5,0,0,3,0][v%6],.07,lambda p:(p[:,1]>.02)*1.),fn)
        if v%6==2:spots(q,rk,5,(.02,.045),fn)
        return fn
    def cliff(q,v,depth=1.35):
        m,V=mass(q,rk,depth,z0=-.05,amp=.10,strata=3.);roots(q,V,rt,cnt=15,r=(.007,.024),l=(.5,1.));fringe(q,ms,260,h=.24,w=.012,z=-.05);fringe(q,gr,80,h=.10)
        if v%3==0:P=[on(V,f,t) for f,t in zip(q.uniform(.58,.92,5),q.uniform(.15,.5,5))];g=Geo();[g.add(*ell_((p*A([1.02,1.02,1])),(.032,.032,.014)),id=q.rand()) for p in P];g.put('brackets',cp)
    return dict(ground=ground,cliff=cliff,rk=rk,under=lambda q:(lambda V:(roots(q,V,rt,cnt=14,r=(.010,.03),l=(.3,1.),front=(.45,1.05)),fringe))(mass(q,rk,3.1,z0=.1,amp=.13,R=RH*1.12,tip=.04,start=.12,strata=3.)[1]),thorn=(L_('#3c3a2a'),L_('#1c1c16'),L_('#8a5aa8')),mud=(L_('#2a2a22'),L_('#101210')),pool=(L_('#1c3a30'),L_('#0a1614'),L_('#4c7a5c')))
def ell_(c,r,n=2):V,F=ICO[n];return V*A(r,float)+A(c,float),F
def wood():
    st=ground_('turf',L_('#4d5a28'),L_('#33401d'),L_('#4a3a26'),L_('#231a12'),patch=L_('#6a7434'),pat=(.55,.70),crack=0.,grit=.7,bump=.02);rk=soil_('earth',L_('#6a4c32'),L_('#38281c'),deep=L_('#1c2a24'),speck=L_('#8a8474'));ro=rock_('boulder',L_('#7c7a6c'),L_('#45463f'),hi=L_('#b0ac98'),moss=L_('#56682a'),mossy=(.42,.56));gr=leaf_('grass',(L_('#3a5a1c'),L_('#5f8428'),L_('#9aa83e')));cl=leaf_('clover',(L_('#3f6a2a'),L_('#5c8c3a'),L_('#86a84a')));lf=leaf_('litter',(L_('#7a4a1e'),L_('#a8702a'),L_('#5c3a1c')),thin=.2);rt=bark_('root',L_('#6a5238'),L_('#33261a'),moss=L_('#55682c'));fl=[leaf_('petals',(L_('#e8e2f0'),L_('#d8c8ff'),L_('#fff4d8')),thin=.3),leaf_('petals2',(L_('#ffd25a'),L_('#ffb83a'),L_('#fff0a0')),thin=.3)]
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.040,bev=.070,rag=.040,dome=.018,wave=.020,chip=[0,2,1,0,1,2][v%6],soft=.8,deep=.050),**k));P=where(q,[2300,1900,2100,2500,1700,2000][v%6],.055,lambda p:.35+.65*ss(.3,.6,.5+.5*noise(p,2.6,v+3,3)));grass(q,gr,P,fn,h=.052,w=.0125,lean=.9,wind=(.10,0));P=joints(q,150,(.0,.09));e=inside(P,O);z=fn(P[:,0],P[:,1],e);V,F,i=leaves(np.concatenate([P,z[:,None]+.010],1),A([0,0,1.])+q.normal(0,.35,(len(P),3)),.040,.42,q);Geo().add(V,F,id=i,u=.8).put('clover',cl if v%2 else lf);P=joints(q,160,(.02,.10));grass(q,gr,P,fn,h=.095,w=.014,lean=.7)
        if v%6 in(1,3):
            for n_,m_ in((9,fl[v%2]),):P=where(q,n_,.09);e=inside(P,O);z=fn(P[:,0],P[:,1],e);V,F,i=leaves(np.repeat(np.concatenate([P,z[:,None]+.050],1),5,0)+q.normal(0,.010,(5*n_,3))*A([1,1,.3]),A([0,0,1.])+q.normal(0,.3,(5*n_,3)),.026,.5,q);Geo().add(V,F,id=i,u=.9).put('flowers',m_)
        if v%6 in(2,5):stones(q,ro,where(q,3,.09),fn,r=(.03,.055))
        return fn
    def cliff(q,v,depth=1.32):
        m,V=mass(q,rk,depth,z0=-.05,amp=.09,strata=4.);g=Geo()
        for f,t in zip(q.uniform(.5,1.,9),q.uniform(.08,.75,9)):p=on(V,f,t);s=q.uniform(.05,.12);g.add(*rock(p*A([.97,.97,1]),(s,s,s*.8),q),id=q.rand())
        g.put('boulders',ro,smooth=False);roots(q,V,rt,cnt=12,r=(.008,.022),l=(.4,1.));fringe(q,gr,230,h=.115,w=.014);vines(q,V,rt,cl,cnt=[5,2,4,3,6,2][v%6])
    return dict(ground=ground,cliff=cliff,rk=ro,under=lambda q:roots(q,mass(q,rk,3.1,z0=.1,amp=.13,R=RH*1.12,tip=.04,start=.12,strata=3.)[1],rt,cnt=16,r=(.012,.034),l=(.3,1.),front=(.45,1.05)),thorn=(L_('#5a4a2c'),L_('#2a2216'),L_('#c83a4a')),mud=(L_('#6e4c30'),L_('#38261a')),pool=(L_('#1f5a68'),L_('#0c2a38'),L_('#8accd0')))
def frost():
    st=ground_('snow',(.40,.47,.57),(.25,.33,.46),L_('#4a86b4'),L_('#1a406a'),patch=(.50,.56,.64),pat=(.5,.7),jro=.10,crack=0.,grit=.12,bump=.012,wet=.7,ro=(.55,.7),sss=.25,sheen=.1);sl=rock_('slate',L_('#5a6474'),L_('#2c3442'),hi=L_('#93a2b8'),moss=(.72,.80,.90),mossy=(.30,.50),up=(.45,.8),deep=L_('#1c3050'),fade=(-.5,-1.6),crack=.7);ic=ice_('ice');sn=snow_('snow cap')
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.034,bev=.085,rag=.034,dome=.012,wave=.022,chip=[0,1,0,2,0,1][v%6],soft=.75,deep=.060),**k))
        if v%6 in(1,3,5):stones(q,sl,where(q,[0,3,0,5,0,2][v%6],.08),fn,r=(.03,.065),flat=.55)
        return fn
    def cliff(q,v,depth=1.30):pillars(q,sl,depth,cnt=[17,22,14,19,24,16][v%6],z0=-.055,long=.55);icicles(q,ic,44,l=(.08,.36));g=Geo();P=ringpts(O,240);e=1+.030*noise(P*1.,5,v+3,3)+.012;V=np.stack([np.concatenate([P*(e*k)[:,None],np.full((240,1),z)],1) for k,z in((.96,-.028),(1.0,-.040),(1.005,-.066),(.97,-.088))]);g.add(V.reshape(-1,3),[quads(4,240,flip=True)],id=0);g.put('snow lip',sn)
    return dict(ground=ground,cliff=cliff,rk=sl,under=lambda q:pillars(q,sl,3.0,cnt=26,z0=.1,long=.9,taper=.8,R=RH*1.12,cone=.62),thorn=(L_('#5c7088'),L_('#2c3a50'),L_('#a8dcff')),mud=(L_('#5c6c80'),L_('#36465c')),pool=(L_('#4a8ab0'),L_('#1c4668'),L_('#d0ecfa')))
def ember():
    st=ground_('crust',L_('#584e4c'),L_('#332d30'),L_('#4a1a0c'),L_('#1c0b08'),hi=L_('#94837c'),patch=L_('#3c3638'),pat=(.55,.7),crack=.9,grit=.6,bump=.018,glow=(L_('#ff3408'),L_('#ff8420')),ge=2.4,ro=(.6,.9));bs=rock_('basalt',L_('#544a4a'),L_('#2a2427'),hi=L_('#917e78'),crack=.8,deep=L_('#3a120a'),fade=(-.6,-1.5));lv=glow_('lava',L_('#e82a04'),1.15,L_('#ff7a1c'));cn=soil_('cinder',L_('#3c3232'),L_('#1a1516'))
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.030,bev=.034,rag=.026,wave=.012,split=[0,2,0,1,3,0][v%6],chip=[1,0,0,1,0,2][v%6],deep=.055,gl=1.),**k));spots(q,cn,[8,5,12,6,4,14][v%6],(.010,.030),fn,.07);return fn
    def cliff(q,v,depth=1.32):
        pillars(q,bs,depth,cnt=[18,23,15,20,25,17][v%6],z0=-.05,long=.6,jit=.008);g=Geo() # lava finds its way down between them
        for a,b,n in sides():
            for t in q.rand([2,1,1,2,1,2][v%6]):
                p=a+(b-a)*(.1+.8*t)+n*.002;L=q.uniform(.12,.55);s=np.linspace(0,1,9);g.add(*tube(np.stack([p[0]+n[0]*.012*s+.008*np.sin(s*8),p[1]+n[1]*.012*s,-.05-L*s],1),(.013+.012*np.abs(np.sin(s*7+t*9)))*(1-.5*s)*(1+.6*(s>.93)),7),id=q.rand())
        g.put('drips',lv)
    return dict(ground=ground,cliff=cliff,rk=bs,under=lambda q:pillars(q,bs,3.0,cnt=28,z0=.1,long=.9,taper=.7,R=RH*1.12,cone=.62),thorn=(L_('#3a2c2a'),L_('#181214'),L_('#ff6a24')),mud=(L_('#2c2626'),L_('#121012')),pool=(L_('#2c3a40'),L_('#10181c'),L_('#7a8a90')))
def dunes():
    st=ground_('sandstone',L_('#ab9474'),L_('#7f6a50'),L_('#b89a70'),L_('#86694a'),hi=L_('#dccdb0'),patch=L_('#bda684'),pat=(.5,.66),crack=.75,grit=.45,bump=.014,ro=(.75,.95),jro=.95,line=L_('#7a5430'));rk=rock_('strata',L_('#a88868'),L_('#6e543e'),hi=L_('#dcc8a4'),crack=.6,band=(34.,5.,L_('#8a6048')),deep=L_('#54382a'),fade=(-.6,-1.7));sd=sand_('sand',L_('#d8b47a'),L_('#a87e4c'));dr=leaf_('scrub',(L_('#7a6a34'),L_('#a08c4a'),L_('#5c5a2c')),thin=.2);bo=bone_()
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.050,bev=.030,rag=.030,wave=.014,split=[0,1,0,2,0,1][v%6],ring=[0,0,0,0,.115,0][v%6],chip=[1,0,2,1,0,3][v%6],deep=.032),**k));P=joints(q,[40,70,25,60,30,80][v%6],(.0,.06));grass(q,dr,P,fn,h=.10,w=.010,lean=.9);spots(q,rk,[6,3,8,5,2,7][v%6],(.012,.030),fn,.05);return fn
    def cliff(q,v,depth=1.32):layers(q,rk,depth)
    return dict(ground=ground,cliff=cliff,rk=rk,under=lambda q:layers(q,rk,3.0,z0=.1,h=(.08,.22),amp=.07,tip=.12,pw=1.1),thorn=(L_('#7a6a44'),L_('#3c3220'),L_('#e8d8a8')),mud=(L_('#7a5c3c'),L_('#4c3622')),pool=(L_('#2a8a88'),L_('#0e4a54'),L_('#b8ecd8')))
def rift():
    st=ground_('obsidian',L_('#514b66'),L_('#2e2a42'),L_('#3e2266'),L_('#160a2c'),hi=L_('#a39ac8'),patch=L_('#3a3454'),pat=(.55,.7),crack=.7,grit=.35,bump=.012,glow=(L_('#8a20f0'),L_('#e04ad8')),ge=1.7,ro=(.18,.5),jro=.5);ob=rock_('void stone',L_('#4c4668'),L_('#262040'),hi=L_('#8f84bc'),crack=.7,ro=(.2,.55),deep=L_('#1a0c34'),fade=(-.5,-1.5),wet=.5);cr=glass_('crystal',L_('#9a5aff'),.9);sh=glass_('shard',L_('#ff5ad8'),.9)
    def tufts(q,fn,n):
        g=Geo();C=corners(O)
        for i in range(n):c=C[q.randint(6)]*q.uniform(.86,.97);[g.add(*crystal((c[0]+q.normal(0,.02),c[1]+q.normal(0,.02),-.06),q.normal(0,.35,3)+A([0,0,1.]),q.uniform(.07,.17),q.uniform(.012,.024),q),id=q.rand()) for _ in range(4)]
        g.put('tufts',cr if q.rand()<.6 else sh,smooth=False)
    def ground(q,v,**k):
        fn=plate(q,st,**dict(dict(joint=.030,bev=.026,rag=.020,wave=.008,split=[0,1,2,0,3,1][v%6],chip=[0,1,0,2,0,1][v%6],deep=.055),**k));tufts(q,fn,[1,0,2,1,0,1][v%6]);return fn
    def cliff(q,v,depth=1.32):
        pillars(q,ob,depth,cnt=[13,17,11,15,19,12][v%6],z0=-.05,long=.65,taper=.85,seg=(.3,.7),jit=.010);g=Geo()
        for a,b,n in sides():
            for t in q.rand(2):p=a+(b-a)*t+n*.0;g.add(*crystal((p[0]*.96,p[1]*.96,-q.uniform(.1,.6)),A([n[0],n[1],q.uniform(-.9,.1)]),q.uniform(.12,.26),q.uniform(.022,.042),q),id=q.rand())
        g.put('grown',cr,smooth=False);g=Geo() # pieces that forgot to fall
        for _ in range(5):p=q.uniform(-.4,.4,2);g.add(*rock((p[0],min(p[1],-.05),-depth*q.uniform(.95,1.35)),q.uniform(.02,.06,3),q),id=q.rand())
        g.put('loose',ob,smooth=False)
    return dict(ground=ground,cliff=cliff,rk=ob,under=lambda q:pillars(q,ob,3.1,cnt=20,z0=.1,long=1.,taper=.95,seg=(.4,1.),R=RH*1.12,cone=.62),thorn=(L_('#3a2c58'),L_('#150e28'),L_('#ff5ad8')),mud=(L_('#4a2a70'),L_('#1e1036')),pool=(L_('#3a2a80'),L_('#0c0824'),L_('#c89aff')))
R_=dict(crypt=crypt,bog=bog,wood=wood,frost=frost,ember=ember,dunes=dunes,rift=rift)
# ---- what a hex can be besides ground
def lattice(p,seed,n=16,top=5): # waves that are the same at every edge of the tile
    q=np.random.RandomState(seed);x,y=(p[...,0],p[...,1]) if O=='L' else (p[...,1],p[...,0]);o=0;s=0
    for _ in range(n):m,k=q.randint(-top,top+1,2);fx,fy=m,(2*k-m)/math.sqrt(3);l=math.hypot(fx,fy);a=1/(1+l*.55) if l else 0;o=o+a*np.cos(2*pi*(fx*x+fy*y)+q.uniform(0,6.28));s+=a*a
    return o/math.sqrt(s+1e-9)
def pool(q,v,cols,z=-.078,glow=None,e=0.):
    f=lambda x,y,e_:z+.0035*lattice(np.stack([x,y],-1),7,22,6);v_,F=disc(O,f,60,240,R=RH*1.012);p=v_[:,:2];w=1-abs(lattice(p,3,18,4))*.9;w=np.clip(w,0,1)**2*.5;d=.5+.35*lattice(p,5,8,2);Geo().add(v_,F,c=w,d=np.clip(d,0,1)).put('pool',pool_('water',*cols,gl=glow,e=e))
def cane(q,mat,tipm,cnt=9,h=(.11,.27),r=.0155,fn=None): # brambles: canes that bow over each other
    g=Geo();s=Geo();b=[]
    for i in range(cnt):
        a,c=where(q,2,.045);d=c-a;L=np.linalg.norm(d)
        if L<.28:c=a+d/(L+1e-6)*.34;c=c if inside(c,O)>.0 else a-d/(L+1e-6)*.34
        t=np.linspace(0,1,13);H=q.uniform(*h);P=np.concatenate([a+(c-a)*t[:,None]+(np.stack([-(c-a)[1]*np.ones(13),(c-a)[0]*np.ones(13)],1)*(q.uniform(-.3,.3)*np.sin(pi*t))[:,None]),(H*np.sin(pi*t)**.8-.03+.012*np.sin(t*15+i))[:,None]],1);rr=r*q.uniform(.7,1.3);g.add(*tube(P,rr*(1-.35*t),7),id=q.rand())
        for j in range(1,12):u=unit(q.normal(0,1,3)+A([0,0,.35]));s.add(*horn(P[j]+u*rr*.6,u,q.uniform(.038,.066),.0105,n=4,k=5),id=q.rand())
        b.append(P[q.randint(4,9)])
    g.put('canes',mat);s.put('spikes',tipm);return A(b)
def build(k):
    sd=int.from_bytes(f'{B}{k}'.encode(),'little')%(2**31-1);q=np.random.RandomState(sd);shift(q);fresh();lit(B);r=R_[B]();v=int(k[1:]);t=k[0]
    if t=='g':r['ground'](q,v);r['cliff'](q,v)
    if t=='h': # high ground: a step up, and two arrowheads of stone on it
        CLEAR[0]=1;fn=r['ground'](q,0,lift=.155,joint=.105,bev=.050,rag=.034,chev=0,dome=0.,split=0,ring=0,chip=0,wave=.008);P=[]
        for a,b,n in sides():P+=[a+(b-a)*x-n*q.uniform(.030,.055) for x in q.rand(4)]
        stones(q,r['rk'],A(P),flat(-.05),r=(.028,.062),flat=.8);r['cliff'](q,v+1);CLEAR[0]=0;c=dict(crypt='#b4b8a8',bog='#9aa08a',wood='#a8a590',frost='#4a5a70',ember='#a0908a',dunes='#7a5c40',rift='#a89ad0')[B];bars(.160).put('mark',rock_('mark',L_(c),tuple(A(L_(c))*.55),hi=tuple(np.minimum(1,A(L_(c))*1.5)),crack=.2),smooth=False)
    if t=='m':
        m=soil_('mud',*r['mud'],wet=.55,bump=.03);sd2=q.randint(99);f=lambda x,y,e:-.040+.022*noise(np.stack([x,y],-1),3.4,sd2,3)-.03*(1-ss(0,.05,e));V,F=disc(O,f,60,240);V=np.concatenate([V,np.concatenate([V[-240:,:2],np.full((240,1),-.12)],1)]);Geo().add(V,[F,quads(2,240)+len(V)-480]).put('mud',m)
        w=Geo();[w.add(*ell_((p[0],p[1],-.040),(s:=q.uniform(.012,.030),s,s*.75)),id=q.rand()) for p in where(q,7,.08)];w.put('bubbles',m);stones(q,r['rk'],where(q,6,.05),f,r=(.018,.042));r['cliff'](q,v+2)
    if t=='t':r['ground'](q,v*2);c=r['thorn'];b=cane(q,bark_('cane',c[0],c[1]),glow_('spike',c[2],1.4) if B in('ember','rift') else rock_('spike',c[2],tuple(A(c[2])*.5),crack=0.),cnt=[12,14][v%2]);r['cliff'](q,v+3)
    if t=='w':
        r['cliff'](q,v+2)
        for o in bpy.context.scene.objects:
            if o.type=='MESH':o.location.z=-.062
        pool(q,v,r['pool'],glow=r['pool'][2] if B in('rift','bog') else None,e=.35)
    if t=='k': # the keep's own rock: cut and inlaid
        c=dict(crypt='#6a6e70',bog='#5c6458',wood='#74705e',frost='#6c7888',ember='#5a5052',dunes='#9a8464',rift='#585070')[B];st=ground_('paving',L_(c),tuple(A(L_(c))*.55),tuple(A(L_(c))*.25),tuple(A(L_(c))*.12),hi=tuple(np.minimum(1,A(L_(c))*2.2)),crack=.35,grit=.4,line=L_('#b8925a'));plate(q,st,joint=.026,bev=.020,rag=.006,ring=[.085,.12][v%2],split=0,deep=.045,wave=.004);r['cliff'](q,v+1)
    if t=='u':r['under'](q)
    if t=='i':
        ROUND[0]=1+v*1.9;r['ground'](q,[0,3,4][v%3],joint=.02,deep=.03);r['cliff'](q,v+1,depth=.95)
SIZE={'u':(400,860,200,60)};SAT=dict(crypt=.96,bog=.92,wood=.94,frost=.84,ember=.94,dunes=.82,rift=.90)
KINDS=[f'{a}{i}' for a,n in(('g',6),('h',2),('m',2),('t',2),('w',1),('k',2),('u',4)) for i in range(n)]
if __name__=='__main__':
    only=[x for x in arg('only','').split(',') if x] or KINDS
    for k in only:
        w,h,ax,ay=SIZE.get(k[0],(W,H,AX,AY));p=f'{OUT}/{B}_{O}_{k}.png'
        if arg('new',0) and os.path.exists(p):continue
        ROUND[0]=0;build(k);say('built',k);shoot(p,w,h,ax,ay,spp=arg('spp',40),ss_=arg('ss',2),exp=arg('exp',1.),sat=SAT[B]);say('done',k)
