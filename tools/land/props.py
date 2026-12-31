# What stands on the land and blocks the road: six things a land, each with its own shadow on the ground (tools/land/props.py <land> [only=0,3] [spp=24])
from kit import *
from stuff import *
B=sys.argv[1] if len(sys.argv)>1 else 'crypt';OUT=arg('out','/tmp/land/props')
PW,PH,PX,PY=340,470,170,384 # the thing itself
SW,SH,SX,SY=560,300,150,190 # its shadow on the ground, which the game lays down once with the land
def catch(z=0.):o=Geo().add(A([(-9,-9,z),(9,-9,z),(9,9,z),(-9,9,z)]),A([(0,1,2,3)])).put('catcher',Mat('c').end((.5,.5,.5),.9),smooth=False);o.is_shadow_catcher=True;return o
def sc_(f,lo,hi,mat,h=.014,name='s',sub=0,**at):v,F=sculpt(f,lo,hi,h);return Geo().add(v,F,id=at.pop('id',.3),**at).put(name,mat,sub=sub)
def plank(P,t,c=(0,0,0),yaw=0.,lean=(0.,0.)): # an outline (x,z) with a thickness, standing up
    P=A(P,float);k=len(P);V=np.concatenate([np.stack([P[:,0],np.full(k,s*t/2),P[:,1]],1) for s in(-1,1)]);F=[np.arange(k)[None],np.arange(k,2*k)[::-1][None],np.stack([np.arange(k),np.arange(k)+k,(np.arange(k)+1)%k+k,(np.arange(k)+1)%k],1)[:,::-1]];return spin(V,yaw,lean,c),F
def spin(V,yaw=0.,lean=(0.,0.),c=(0,0,0),k=1.):
    a,b=math.cos(yaw),math.sin(yaw);R=A([[a,-b,0],[b,a,0],[0,0,1]]);x,y=lean;Rx=A([[1,0,0],[0,math.cos(x),-math.sin(x)],[0,math.sin(x),math.cos(x)]]);Ry=A([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]]);return (A(V,float)*k)@(Ry@Rx@R).T+A(c,float)
def heap(q,mat,L,n=3,name='rocks',**k):
    g=Geo()
    for c,r in L:g.add(*rock(c,r,q,n=n,**k),id=q.rand())
    return g.put(name,mat,smooth=n>2)
def tuft(q,mat,c,cnt,r,h,w=.014,lean=.7):a=q.uniform(0,6.28,cnt);d=r*np.sqrt(q.rand(cnt));P=np.stack([c[0]+np.cos(a)*d,c[1]+np.sin(a)*d,np.zeros(cnt)],1);V,F,i,u=blades(P,h*q.uniform(.5,1.2,cnt),w,q,lean);Geo().add(V,F,id=i,u=u).put('tuft',mat)
def ring_(q,mat,cnt,r0,r1,h=.10,w=.013,c=(0,0)):a=q.uniform(0,6.28,cnt);d=q.uniform(r0,r1,cnt);P=np.stack([c[0]+np.cos(a)*d,c[1]+np.sin(a)*d,np.zeros(cnt)],1);V,F,i,u=blades(P,h*q.uniform(.4,1.2,cnt),w,q,.7);Geo().add(V,F,id=i,u=u).put('ring',mat)
def bunch(q,tips,mat,n=150,r=.17,l=.065,flat=.75,name='leaves'): # foliage round the ends of the branches
    P=[];N=[]
    for p,d in tips:u=unit(q.normal(0,1,(n,3)));s=r*q.uniform(.45,1.,(n,1))**.6;P.append(p+u*s*A([1,1,flat]));N.append(u*.7+A([0,0,.8])+q.normal(0,.35,(n,3)))
    P,N=np.concatenate(P),np.concatenate(N);V,F,i=leaves(P,N,l,.42,q);Geo().add(V,F,id=i,u=.35+.65*np.repeat(ss(P[:,2].min(),P[:,2].max(),P[:,2]),12)).put(name,mat)
_SK={}
def skull(p): # a skull, chin down, looks to -y, about .2 high
    f=smin(ell(p,(0,.012,.115),(.078,.092,.078)),rbox(p,(0,-.045,.045),(.048,.040,.040),.022),.035);e=smin(ell(p,(-.032,-.078,.098),(.022,.034,.021)),ell(p,(.032,-.078,.098),(.022,.034,.021)),.003);e=smin(e,ell(p,(0,-.088,.062),(.010,.022,.014)),.003);f=smax(f,-e,.006);t=np.abs(np.sin(p[...,0]*150))*.004;return smax(f,-(cap(p,(-.030,-.086,.032),(.030,-.086,.032),.0035)),.003)+t*(p[...,2]<.045)*(p[...,1]<-.05)
def skulls(q,mat,L):
    if 'm' not in _SK:_SK['m']=sculpt(skull,(-.1,-.12,-.01),(.1,.12,.21),.0065)
    v,F=_SK['m'];g=Geo()
    for c,yaw,lean,k in L:g.add(spin(v,yaw,lean,c,k),F,id=q.rand())
    return g.put('skulls',mat)
def candles(q,L,wax,fire,k=1.):
    g=Geo();f=Geo()
    for x,y,z,h in L:r=.017*k;g.add(*lathe([(r*1.2,0),(r,h*.3),(r*.95,h),(r*.5,h-.006),(0,h-.006)],12,(x,y,z)),id=q.rand());f.add(*lathe([(0,0),(r*.50,r*.8),(r*.40,r*2.),(0,r*4.2)],8,(x,y,z+h)),id=.5,u=np.repeat([0,.25,.55,1.],8));lamp((x,y-.02,z+h+.05),lin('#ffb060'),.35*k,.02)
    g.put('wax',wax);f.put('flames',fire)
def lantern(q,c,k,iron,light,col,e=1.2): # a small cage with something bright in it
    x,y,z=c;g=Geo();g.add(*lathe([(0,.115*k),(.030*k,.105*k),(.052*k,.075*k),(.046*k,.070*k)],8,c),id=.2);g.add(*lathe([(.046*k,-.060*k),(.052*k,-.066*k),(.040*k,-.080*k),(0,-.082*k)],8,c),id=.2)
    for i in range(6):a=i*pi/3;g.add(*tube(A([[x+math.cos(a)*.044*k,y+math.sin(a)*.044*k,z-.062*k],[x+math.cos(a)*.050*k,y+math.sin(a)*.050*k,z],[x+math.cos(a)*.044*k,y+math.sin(a)*.044*k,z+.073*k]]),.0055*k,5),id=.4)
    g.put('cage',iron);Geo().add(*lathe([(0,-.045*k),(.028*k,-.03*k),(.032*k,.005*k),(.018*k,.04*k),(0,.055*k)],12,c),id=.5).put('light',light);lamp((x,y-.05*k,z),col,e,.03)
def bough(p,d,l,q,n=9,droop=.35):t=np.linspace(0,1,n)[:,None];d=unit(d);return A(p,float)+d*l*t+A([0,0,-1.])*droop*l*t**2+q.normal(0,.01,(n,3))*t
# ---- the crypts
def crypt():
    st=rock_('stone',L_('#8b928c'),L_('#4a514f'),hi=L_('#c6ccbc'),moss=L_('#54663a'),mossy=(.50,.62),crack=.8,sc=1.4);dk=rock_('dark stone',L_('#6a7072'),L_('#34393e'),hi=L_('#a2aaa8'),moss=L_('#4a5a32'),sc=1.6);gr=leaf_('grass',(L_('#34441f'),L_('#5c6c34'),L_('#8a8a50')));bo=bone_();ir=metal_('iron');lt=glow_('corpse light',L_('#5fc0ff'),1.8,L_('#b0e8ff'));wx=Mat('wax').end(L_('#d8cfae'),.5,sss=.4,scale=.03);fl=fire_('flame',e=2.);bk=bark_('dead wood',L_('#6a6054'),L_('#2c2620'),hi=L_('#a09484'));C=lin('#5fc0ff')
    def stoneP(w,h,n=9,kind=0): # the outline of a headstone
        if kind==1:return [(-w,0),(-w,h*.72),(-w*.62,h*.86),(0,h),(w*.62,h*.86),(w,h*.72),(w,0)]
        a=np.linspace(pi,0,n);return [(-w,0)]+[(math.cos(t)*w,h-w*.9+math.sin(t)*w*.9) for t in a]+[(w,0)]
    def tombs(q):
        g=Geo()
        for x,y,w,h,yaw,ln,kd in((-.16,.10,.15,.62,.10,(-.10,-.13),0),(.17,.02,.135,.50,-.18,(.06,.16),1),(-.02,-.20,.115,.36,.25,(-.22,.05),0)):
            V,F=plank(stoneP(w,h,kind=kd),.075,(x,y,-.02),yaw,ln);g.add(V,F,id=q.rand());V,F=plank([(a*.72,.05+b*.80) for a,b in stoneP(w,h,kind=kd)],.086,(x,y,-.02),yaw,ln);g.add(V,F,id=q.rand());V,F=box((0,0,.02),(w*1.35,.085,.045));g.add(spin(V,yaw,(0,0),(x,y,0)),F,id=q.rand())
        g.put('stones',st,smooth=False,bevel=.010);ring_(q,gr,330,.05,.40,h=.13);candles(q,[(.05,-.02,0,.07),(.10,-.07,0,.045),(-.13,-.22,0,.05)],wx,fl,1.1)
    def column(q):
        def wob(V):
            a=np.arctan2(V[...,1],V[...,0]);r=np.linalg.norm(V[...,:2],axis=-1)+1e-9;k=1-.075*np.abs(np.sin(a*7))*(r>.05);o=V*np.stack([k,k,np.ones_like(k)],-1);top=V[...,2]>.93;o[...,2]=np.where(top,o[...,2]-.22*(np.cos(a-.6)*.5+.5)*np.minimum(1,r/.17)+.05*noise(o*A([1,1,0]),6,3,3),o[...,2]);return o
        z=np.linspace(.16,.95,22);P=[(.185-.012*t,t) for t in z]+[(.16,.965),(.11,.95),(.05,.93),(0,.93)];V,F=lathe(P,84,(-.06,.05,0),wob);g=Geo().add(V,F,id=.3);g.put('shaft',st)
        g=Geo();g.add(*box((-.06,.05,.035),(.27,.27,.05),.06),id=.6);g.put('foot',st,smooth=False,bevel=.012);Geo().add(*lathe([(.24,.08),(.262,.105),(.24,.135),(.205,.15),(.18,.17)],48,(-.06,.05,0)),id=.4).put('torus',st)
        V,F=lathe([(0,-.13),(.12,-.13),(.172,-.115),(.172,.115),(.12,.14),(0,.13)],72,(0,0,0),lambda V:V*np.stack([1-.075*np.abs(np.sin(np.arctan2(V[...,1],V[...,0])*7))]*2+[np.ones(V.shape[:-1])],-1));Geo().add(spin(V,0,(1.45,.5),(.25,-.13,.165)),F,id=.8).put('drum',st);heap(q,st,[((-.30,-.16,0),.06),((.05,-.26,0),.05),((.34,.14,0),.045),((-.22,-.24,0),.035)],n=2);ring_(q,gr,240,.24,.42,h=.12)
    def house(q): # a small house for the dead, with a light behind its door
        g=Geo();Y=.06
        for z,a_,b_,h in((.030,.40,.33,.030),(.080,.36,.29,.024)):g.add(*box((0,Y,z),(a_,b_,h)),id=q.rand())
        for r in range(7):
            z=.155+r*.095
            for sd in(-1,1):
                for i in range(3):g.add(*box((sd*.265,Y-.17+.17*i+(r%2)*.03,z),(.030,.078,.044)),id=q.rand())
            for i in range(2):sg=(-1,1)[i];g.add(*box((sg*.205,Y-.215,z),(.062,.030,.044)),id=q.rand())
        g.add(*box((0,Y-.215,.155+6*.095),(.30,.034,.050)),id=.4);g.add(*box((0,Y+.02,.835),(.345,.300,.028)),id=.6);g.put('walls',st,smooth=False,bevel=.009);V,F=plank([(-.37,0),(0,.235),(.37,0)],.60,(0,Y+.02,.862));Geo().add(V,F,id=.5).put('gable',dk,smooth=False,bevel=.012);g=Geo()
        for sd in(-1,1):
            for i in range(5):t=(i+.5)/5;V,F=box((0,0,0),(.052,.325,.013));g.add(spin(V,0,(0,sd*.565),(sd*(.40-.385*t),Y+.02,.868+.250*t)),F,id=q.rand())
        g.put('tiles',st,smooth=False,bevel=.007);g=Geo()
        for sd in(-1,1):g.add(*lathe([(.055,.10),(.055,.13),(.040,.145),(.036,.70),(.050,.73),(.060,.76),(.060,.80)],20,(sd*.30,Y-.275,0)),id=q.rand())
        g.put('columns',st);Geo().add(*box((0,Y-.200,.40),(.148,.010,.30))).put('behind',glow_('behind',L_('#1f6ea8'),1.5,L_('#58c0f0')));g=Geo()
        for i in range(5):g.add(*tube(A([[-.118+.059*i,Y-.232,.10],[-.118+.059*i,Y-.232,.68]]),.0085,6),id=.3)
        for z in(.22,.45,.62):g.add(*box((0,Y-.232,z),(.145,.007,.010)),id=.6)
        g.put('bars',ir);lamp((0,Y-.36,.34),C,2.2,.08);candles(q,[(-.21,-.31,.10,.07),(-.26,-.33,.10,.045),(.22,-.32,.10,.055)],wx,fl);ring_(q,gr,330,.36,.47,h=.13)
    def tomb(q):
        g=Geo();y=.30
        for z,a,b,h in((.045,.44,.27,.05),(.215,.36,.20,.12),(.355,.40,.235,.025)):V,F=box((0,0,z),(a,b,h));g.add(spin(V,y),F,id=q.rand())
        V,F=box((0,0,0),(.41,.245,.040));g.add(spin(V,y+.30,(.0,.10),(.13,.02,.44)),F,id=.8);V,F=box((0,0,0),(.30,.13,.02));g.add(spin(V,y+.30,(.0,.10),(.13,.02,.495)),F,id=.5);g.put('tomb',st,smooth=False,bevel=.014);V,F=box((0,0,.372),(.31,.15,.012));Geo().add(spin(V,y),F,id=.5).put('inside',glow_('inside',L_('#2f8fd0'),2.2,L_('#7fd8ff')));lamp((-.26,-.10,.55),C,4.,.08);g=Geo()
        for i in range(5):V,F=box((-.26+i*.13,-.205,.215),(.040,.012,.075));g.add(spin(V,y),F,id=q.rand())
        g.put('panels',dk,smooth=False,bevel=.01);ring_(q,gr,260,.34,.47,h=.11);candles(q,[(-.40,-.26,0,.06),(-.34,-.30,0,.04)],wx,fl)
    def tree(q):
        o,t=branch((0,.05,-.03),(-.10,.0,1),.60,.098,3,q,up=.16,kink=.50,n=10,fork=(3,3),shrink=.70);[o.add(*tube(A([[0,.05,.10],[math.cos(a)*.12,.05+math.sin(a)*.12,.03],[math.cos(a)*.30,.05+math.sin(a)*.26,-.03]]),[.055,.036,.010],7),id=q.rand()) for a in(.4,1.7,2.9,4.1,5.3)];o.put('tree',bk);p=A([.27,-.07,.66]);Geo().add(*tube(A([[.02,.04,.86],[.16,-.02,.93],[.27,-.07,.86]]),[.024,.018,.010],6),id=.3).add(*tube(A([[.27,-.07,.86],[.27,-.07,.78]]),.005,4),id=.3).put('arm',bk);lantern(q,p,1.15,ir,lt,C,2.6);ring_(q,gr,220,.10,.40,h=.12);heap(q,st,[((-.28,-.12,0),.06),((.22,.22,0),.05)],n=2)
    def bones(q):
        L=[]
        for r,n,z,k in((.25,8,.0,1.),(.13,5,.12,.98),(.02,1,.25,1.05)):
            for i in range(n):a=i/n*6.28+q.uniform(-.2,.2)+z*9;L.append(((math.cos(a)*r,math.sin(a)*r*.85,z+q.uniform(-.01,.02)),q.uniform(-.7,.7)+(a+1.57 if r>.05 else .15)*(1 if math.sin(a)<.3 else 0),(q.uniform(-.2,.2),q.uniform(-.25,.25)),k*q.uniform(.92,1.12)))
        skulls(q,bo,L);g=Geo()
        for i in range(9):a=q.uniform(0,6.28);r=q.uniform(.28,.38);c=A([math.cos(a)*r,math.sin(a)*r*.85,.02]);d=A([math.cos(a+1.3),math.sin(a+1.3),q.uniform(-.05,.1)])*.10;g.add(*tube(np.stack([c-d,c-d*.8,c+d*.8,c+d]),[.022,.012,.012,.022],7),id=q.rand())
        g.put('long bones',bo);candles(q,[(-.20,-.28,0,.09),(.16,-.30,0,.06),(.05,-.02,.40,.07),(.30,-.16,0,.11),(-.32,-.12,0,.06)],wx,fl,1.15);ring_(q,gr,160,.32,.44,h=.10)
    return [tombs,column,house,tomb,tree,bones]
def ell2(c,r,n=2):V,F=ICO[n];return V*A(r,float)+A(c,float),F
# ---- the wildwood
def wood():
    bk=bark_('bark',L_('#7a624a'),L_('#36291e'),hi=L_('#a8906c'),moss=L_('#5d702e'));lf=leaf_('leaves',(L_('#2f5a24'),L_('#5c8a2c'),L_('#a0a83a')),thin=.4);ro=rock_('boulder',L_('#8a887a'),L_('#4c4d45'),hi=L_('#bab6a2'),moss=L_('#5f742e'),mossy=(.40,.54));gr=leaf_('grass',(L_('#3a5a1c'),L_('#5f8428'),L_('#9aa83e')));fe=leaf_('fern',(L_('#3c6a28'),L_('#63923a'),L_('#94b04a')),thin=.4);rc=Mat('red cap');rc=rc.end(rc.mix(rc.step(rc.noise(9,2),.60,.63),L_('#b8351e'),L_('#f0e4cc')),.35,coat=.6,sss=.2);sm=bone_('stem','#e4d8bc','#9a8a6a');wo=bark_('cut wood',L_('#c09a68'),L_('#7a5a38'))
    def fern(q,c,n=9,l=.36,g=None):
        V_=Geo()
        for i in range(n):
            a=i/n*6.28+q.uniform(-.3,.3);d=A([math.cos(a),math.sin(a),1.15]);P=bough(c,d,l*q.uniform(.75,1.2),q,10,.75);T=unit(np.gradient(P,axis=0));V_.add(*tube(P,np.linspace(.008,.002,10),4),id=.3,u=.4);s=unit(np.cross(T,[0,0,1.]));p=[];n_=[];
            for j in range(1,10):
                for sg in(-1,1):
                    L=.115*math.sin(pi*(j/10)**.75)+.02;t=np.linspace(0,1,4);c0=P[j];dr=unit(s[j]*sg+T[j]*.45);W=(.016*np.sin(pi*np.clip(t,.12,1))**.7)[:,None];m=c0+dr*(L*t)[:,None]-A([0,0,1.])*(.25*L*t**2)[:,None];V=np.stack([m-T[j]*W,m+T[j]*W],1).reshape(-1,3);b=np.arange(3);V_.add(V,np.stack([b*2,b*2+1,b*2+3,b*2+2],1),id=q.rand(),u=.45+.5*j/10)
        return V_.put('fern',fe)
    def oak(q):
        o,t=branch((0,.02,-.03),(.03,.0,1),.46,.105,0,q,up=.10,kink=.25,n=9);t=[]
        for i in range(17):
            z=[.80,.98,1.16][i%3 if i<15 else 2];a=i*2.4+.4;r=[.31,.25,.08][i%3 if i<15 else 2]*q.uniform(.85,1.1);c=A([math.cos(a)*r,.02+math.sin(a)*r*.95,z+q.uniform(-.04,.04)]);k=np.linspace(0,1,7)[:,None];o.add(*tube(A([.01,.02,.38])*(1-k)+c*k+A([0,0,.06])*np.sin(k*3.1),.034*(1-.8*k[:,0]),6),id=q.rand());t.append((c,A([0,0,1.])))
        [o.add(*tube(A([[0,.02,.13],[math.cos(a)*.14,.02+math.sin(a)*.13,.035],[math.cos(a)*.33,.02+math.sin(a)*.28,-.03]]),[.066,.044,.012],7),id=q.rand()) for a in(.2,1.4,2.6,3.7,4.6,5.6)];o.put('oak',bk);bunch(q,t,lf,n=210,r=.170,l=.066);ring_(q,gr,320,.10,.40,h=.13);fern(q,(-.26,-.16,0),7,.20)
    def boulders(q):heap(q,ro,[((-.10,.08,0),(.30,.26,.36)),((.20,-.02,0),(.22,.20,.24)),((-.02,-.21,0),(.17,.14,.13)),((.02,.10,.42),(.17,.16,.13)),((-.33,-.14,0),(.09,.09,.08))],n=3,cuts=12,rough=.08);ring_(q,gr,380,.26,.44,h=.14);fern(q,(.30,-.20,0),8,.22);fern(q,(-.28,.14,0),7,.22)
    def stump(q):
        def wob(V):a=np.arctan2(V[...,1],V[...,0]);z=V[...,2];k=1+.55*np.exp(-np.maximum(z,0)*9)*(.5+.5*np.sin(a*5+.6))**2+.035*np.sin(a*17+z*3)+.06*np.sin(a*3);o=V.copy();o[...,0]*=k;o[...,1]*=k;o[...,2]+=np.where(z>.36,.05*np.sin(a*2+1)+.03*np.abs(np.sin(a*9)),0)*(np.hypot(V[...,0],V[...,1])>.17);return o
        V,F=lathe([(.245,-.02),(.235,.04),(.215,.12),(.205,.22),(.205,.33),(.205,.40),(.192,.415),(.175,.40)],90,(-.03,.04,0),wob);Geo().add(V,F,id=.3).put('stump',bk);a=np.linspace(0,1,14);V,F=lathe([(.185*x,.395+.004*math.sin(x*60)) for x in a[::-1]],60,(-.03,.04,0));Geo().add(V,F,id=.4).put('rings',wo);cp=Geo();s=Geo()
        for x,y,h,r in((.23,-.16,.20,.095),(.31,-.06,.13,.065),(.12,-.25,.11,.055),(-.27,-.16,.12,.060)):s.add(*tube(A([[x,y,-.01],[x+.01,y,h*.6],[x+.02,y,h]]),[r*.28,r*.2,r*.17],9),id=q.rand());t=np.linspace(0,1.72,9);cp.add(*lathe([(math.sin(k)*r,math.cos(k)*r*.72) for k in t]+[(r*.5,-r*.05),(0,0)],22,(x+.02,y,h-.01)),id=q.rand())
        cp.put('caps',rc);s.put('stems',sm);ring_(q,gr,380,.26,.44,h=.13);fern(q,(-.05,.30,0),8,.24)
    def log(q):
        n=70;m=30;t=np.linspace(0,1,m);a=np.linspace(0,2*pi,n,endpoint=False);X=(t-.5)*.92;ro_=.17*(1+.10*np.sin(t*5+1)[:,None]+.04*np.sin(a*13)[None]+.06*np.sin(a*2+t[:,None]*4));V=np.stack([np.broadcast_to(X[:,None],(m,n))+np.where((t[:,None]<.03)|(t[:,None]>.97),.05*np.sin(a*7)[None],0),np.cos(a)[None]*ro_,np.sin(a)[None]*ro_],-1);I=V*A([1.,.74,.74]);R=lambda V:spin(V.reshape(-1,3),.42,(0,0),(0,.0,.155));g=Geo();g.add(R(V),[quads(m,n)],id=.3);g.put('log',bk);g=Geo();g.add(R(I),[quads(m,n,flip=True)],id=.5);g.put('inside',wo);k=Geo()
        for e in(0,m-1):k.add(np.concatenate([R(V[e]),R(I[e])]),[quads(2,n,flip=e==0)],id=.4)
        k.put('rim',wo);cp=Geo()
        for i in range(8):x=q.uniform(-.34,.34);p=spin(A([[x,-.165,.05+q.uniform(-.03,.08)]]),.42,(0,0),(0,0,.155))[0];r=q.uniform(.045,.08);cp.add(*ell2(p,(r,r,r*.32)),id=q.rand())
        cp.put('brackets',Mat('bracket').end(L_('#c8842e'),.5,sss=.3));ring_(q,gr,360,.20,.46,h=.14);fern(q,(.30,.24,0),8,.26);fern(q,(-.34,-.12,0),7,.20)
    def menhir(q):
        V,F=ICO[3];N=unit(q.normal(0,1,(14,3))*A([1,1,.35]));V=V.copy()
        for n,d in zip(N,q.uniform(.6,.85,14)):k=V@n-d;V-=np.where(k>0,k,0)[:,None]*n
        V*=(1+.07*noise(V,2.2,5,4))[:,None];V=V*A([.27,.20,.74]);V[:,0]*=1-.25*ss(.0,.7,V[:,2]);Geo().add(spin(V,.2,(-.05,.10),(0,.03,.60)),F,id=.3).put('menhir',ro);g=Geo();lp=[];ln=[]
        for j in range(3):
            s=np.linspace(0,1,34);an=s*7+j*2.1;z=.04+s*(1.02-.14*j);r=.24*(1-.28*s)+.012;P=np.stack([np.cos(an)*r*1.08+.12*(z-.5)*.8,.03+np.sin(an)*r*.86,z],1);g.add(*tube(P,.011*(1-.6*s),6),id=q.rand());[lp.append(P[i]+q.normal(0,.014,3)) or ln.append(unit(P[i]-A([0,.03,P[i][2]]))+q.normal(0,.4,3)) for i in range(2,34) for _ in range(2)]
        g.put('ivy',bk);V,F,i=leaves(A(lp),A(ln),.062,.46,q);Geo().add(V,F,id=i,u=.8).put('ivy leaves',lf);heap(q,ro,[((.30,-.14,0),.09),((-.28,-.16,0),.07),((.14,-.26,0),.05)],n=2);ring_(q,gr,320,.20,.42,h=.14)
    def thicket(q):
        fern(q,(0,.04,0),16,.56);fern(q,(-.20,-.12,0),12,.40);fern(q,(.22,-.10,0),12,.42);o=Geo();P=[]
        for i in range(7):a=q.uniform(0,6.28);c=A([math.cos(a)*.16,math.sin(a)*.14,0]);B_=bough(c,(q.uniform(-.3,.3),q.uniform(-.4,.1),1.),q.uniform(.5,.85),q,8,.06);o.add(*tube(B_,.009,5),id=.4,u=.5);P.append(B_[-1])
        o.put('stalks',fe);P=A(P);k=np.repeat(P,9,0)+q.normal(0,.030,(63,3));V,F,i=leaves(k,unit(k-np.repeat(P,9,0)+A([0,0,.02]))+A([0,-.2,.3]),.075,.36,q);Geo().add(V,F,id=i,u=.95).put('blossoms',leaf_('blossom',(L_('#b48cff'),L_('#d8b8ff'),L_('#8a6ae0')),thin=.35));ring_(q,gr,320,.2,.44,h=.15)
    return [oak,boulders,stump,log,menhir,thicket]
def both(path,make,b,spp=24,ss_=2,sat=1.,cell=None,shade=True): # the thing without the ground, then the ground without the thing
    w,h,ax,ay=cell or (PW,PH,PX,PY);fresh();lit(b,rs=False);make();shoot(path+'.png',w,h,ax,ay,spp=spp,ss_=ss_,sat=sat)
    if not shade:return
    for o in bpy.context.scene.objects:
        if o.type=='MESH':o.visible_camera=False
        if o.type=='LIGHT' and o.data.type=='POINT':o.hide_render=True
    catch();s=bpy.context.scene;s.cycles.max_bounces=0;k=max(1.,w/PW);C,al=shoot(path+'_s',int(SW*k),int(SH*k),int(SX*k),int(SY*k),spp=16,ss_=1,raw=True);from PIL import Image;Image.fromarray((np.clip(al,0,1)*255).astype('uint8')).save(path+'_s.png')
if __name__=='__main__':
    from props2 import more
    S_=dict(crypt=crypt,wood=wood,**more(globals()));os.makedirs(OUT,exist_ok=True);only=[int(x) for x in arg('only','').split(',') if x] or range(6)
    for k in only:
        p=f'{OUT}/{B}_{k}'
        if arg('new',0) and os.path.exists(p+'_s.png'):continue
        sd=(sum(ord(c)*(i*31+7) for i,c in enumerate(B))+k*977)%99991;q=np.random.RandomState(arg('seed',sd));shift(q);_SK.clear();both(p,lambda:S_[B]()[k](q),B,arg('spp',24),arg('ss',2),dict(crypt=.96,bog=.92,wood=.94,frost=.84,ember=.94,dunes=.82,rift=.90)[B]);say('done',B,k)
