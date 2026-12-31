# The other five lands (see props.py): each function builds one thing in the middle of the ground, at most .45 to every side and 1.5 high
import numpy as np,math
from math import pi
def more(g):
    globals().update({k:v for k,v in g.items() if not k.startswith('__')});return dict(bog=bog,frost=frost,ember=ember,dunes=dunes,rift=rift)
def bog():
    bk=bark_('wet wood',L_('#5a5044'),L_('#231e1a'),hi=L_('#8a7c68'),moss=L_('#56663a'));ms=leaf_('beard',(L_('#5a6a40'),L_('#7c8a58'),L_('#98a068')),thin=.45);gr=leaf_('sedge',(L_('#3c4a1e'),L_('#66703a'),L_('#94904a')));st=rock_('idol',L_('#747a68'),L_('#3a4038'),hi=L_('#a8ae94'),moss=L_('#5c6c34'),mossy=(.40,.55),sc=1.5);cp=cap_('cap',L_('#1f6f72'),L_('#3affd8'),2.6);cp2=cap_('cap2',L_('#5a3a78'),L_('#c07aff'),1.8);sm=bone_('stem','#c8d4c0','#6a7c70');gl=glow_('will',L_('#4affc0'),1.5,L_('#a8ffe0'));C=lin('#5affd0');ir=metal_('iron',rust=(.12,.06,.03),amt=.6)
    def cap_shape(r,k=.62):t=np.linspace(0,1.95,15);return [(math.sin(a)*r,math.cos(a)*r*k+(0 if a<1.5 else -.02*r)) for a in t]+[(r*.55,-r*.05),(r*.12,r*.06),(0,r*.06)]
    def giants(q):
        c=Geo();s=Geo()
        for x,y,h,r,l in((-.08,.06,.92,.30,.05),(.24,-.04,.58,.19,-.06),(-.27,-.14,.40,.15,.05),(.06,-.24,.24,.095,.02)):
            t=np.linspace(0,1,12)[:,None];P=A([x,y,-.02])+A([l,0,h])*t+A([.03*math.sin(h*9),0,0])*np.sin(t*5);s.add(*tube(P,np.interp(t[:,0],[0,.15,.8,1],[r*.36,r*.22,r*.17,r*.2]),14),id=q.rand());V,F=lathe(cap_shape(r),44,(0,0,0),lambda V:V+A([0,0,1.])*(.018*r*np.sin(np.arctan2(V[...,1],V[...,0])*22)*(V[...,2]<r*.05))[...,None]);c.add(spin(V,q.rand()*6,(q.uniform(-.12,.12),q.uniform(-.1,.1)),P[-1]-A([0,0,r*.05])),F,id=q.rand());lamp((x+l,y-.02,h-r*.35),C,3.2*r,.05)
            t=np.linspace(0,1,2);s.add(*lathe([(r*.17,0),(r*.40,-.030),(r*.42,-.045),(r*.18,-.02)],18,(x+l*.75,y,h*.76)),id=.5)
        c.put('caps',cp);s.put('stems',sm);ring_(q,gr,300,.14,.44,h=.17,w=.012)
    def drowned(q):
        o,t=branch((0,.04,-.03),(.14,.0,1),.50,.090,3,q,up=.14,kink=.45,n=10,fork=(2,3),shrink=.72);[o.add(*tube(A([[0,.04,.16],[math.cos(a)*.14,.04+math.sin(a)*.13,.07],[math.cos(a)*.24,.04+math.sin(a)*.22,.03],[math.cos(a)*.34,.04+math.sin(a)*.30,-.04]]),[.060,.042,.030,.014],7),id=q.rand()) for a in(.2,1.2,2.4,3.4,4.3,5.4)];o.put('tree',bk);P=[]
        for p,d in t:P+=[p-d*q.uniform(0,.16)+q.normal(0,.012,3) for _ in range(13)]
        P=A(P);k=len(P);t_=np.linspace(0,1,6);L=q.uniform(.12,.36,k);c=P[:,None]-A([0,0,1.])*(L[:,None]*t_)[...,None]+A([1.,0,0])*(q.normal(0,.05,k)[:,None]*t_**2)[...,None];w=(.013*(1-t_**1.4)+1e-5)[None,:,None]*A([1.,.25,0]);V=np.stack([c-w,c+w],2).reshape(-1,3);b=np.arange(5);f=np.stack([b*2,b*2+1,b*2+3,b*2+2],1);Geo().add(V,(np.arange(k)[:,None,None]*12+f[None]).reshape(-1,4),id=np.repeat(q.rand(k),12),u=.5).put('beard',ms);ring_(q,gr,260,.16,.44,h=.17,w=.012)
    def toad(q): # an idol of somebody who sits and waits
        def f(p):
            x=np.abs(p[...,0]);p2=np.stack([x,p[...,1],p[...,2]],-1);d=ell(p2,(0,.06,.36),(.27,.27,.25));d=smin(d,ell(p2,(0,-.10,.50),(.23,.20,.15)),.09);d=smin(d,ell(p2,(.135,-.10,.635),(.070,.070,.066)),.035);d=smin(d,cap(p2,(.22,.05,.30),(.31,-.14,.16),.11,.075),.05);d=smin(d,cap(p2,(.31,-.14,.16),(.25,-.25,.12),.06,.045),.03);d=smin(d,cap(p2,(.13,-.20,.34),(.12,-.29,.14),.050,.042),.03);d=smax(d,-cap(p2,(0,-.31,.47),(.19,-.19,.50),.012),.012);return smin(d,ell(p2,(0,-.17,.33),(.15,.12,.14)),.05)
        sc_(f,(-.46,-.42,.05),(.46,.40,.76),st,.0125);g=Geo()
        for sx in(-1,1):g.add(*ell2((sx*.140,-.150,.645),(.036,.030,.034)),id=.5)
        g.put('eyes',gl);g=Geo();g.add(*box((0,-.02,.035),(.40,.37,.045)),id=.3);g.add(*box((0,-.02,.095),(.35,.32,.018)),id=.6);g.put('seat',st,smooth=False,bevel=.013);lamp((0,-.36,.62),C,1.6,.05);ring_(q,gr,260,.37,.46,h=.15,w=.012);c=Geo();s=Geo()
        for x,y,h,r in((.33,-.30,.16,.055),(.40,-.20,.10,.040),(-.36,-.30,.12,.045)):s.add(*tube(A([[x,y,-.01],[x+.01,y,h]]),[r*.25,r*.18],8),id=.5);c.add(spin(lathe(cap_shape(r),20)[0],0,(0,0),(x+.01,y,h-r*.05)),lathe(cap_shape(r),20)[1],id=.5)
        c.put('small caps',cp);s.put('small stems',sm)
    def rotten(q):
        n=64;m=30;t=np.linspace(0,1,m);a=np.linspace(0,2*pi,n,endpoint=False);X=(t-.5)*.94;R0=.155*(1+.12*np.sin(t*6+2)[:,None]+.05*np.sin(a*9+t[:,None]*5)-.25*(np.sin(a*1-1.2)>.72)*np.exp(-((t[:,None]-.55)/.13)**2));V=np.stack([np.broadcast_to(X[:,None],(m,n))+np.where((t[:,None]<.03)|(t[:,None]>.97),.07*np.sin(a*5)[None],0),np.cos(a)[None]*R0,np.sin(a)[None]*R0],-1);R_=lambda V:spin(V.reshape(-1,3),-.34,(0,.05),(0,.04,.14));Geo().add(R_(V),[quads(m,n)],id=.3).add(R_(V*A([1,.7,.7])),[quads(m,n,flip=True)],id=.9).put('log',bk);o,_=branch(R_(A([[.18,.02,.13]]))[0],(.35,-.1,1),.26,.035,1,q,n=7);o.put('stub',bk);c=Geo();s=Geo()
        for x,h,r in((-.30,.13,.060),(-.20,.20,.085),(-.08,.11,.050),(.05,.17,.070),(.30,.10,.045)):p=R_(A([[x,-.04,.14]]))[0];s.add(*tube(A([p-A([0,0,.02]),p+A([.01,-.01,h*.6]),p+A([.0,-.015,h])]),[r*.26,r*.18,r*.17],8),id=.4);V,F=lathe(cap_shape(r),26);c.add(spin(V,0,(q.uniform(-.1,.1),q.uniform(-.1,.1)),p+A([0,-.015,h-r*.05])),F,id=q.rand())
        c.put('caps',cp2);s.put('stems',sm);lamp((-.14,-.18,.30),lin('#b070ff'),1.0,.05);ring_(q,gr,340,.18,.46,h=.17,w=.012)
    def reeds(q):
        ring_(q,gr,430,.02,.38,h=.66,w=.020);ring_(q,gr,320,.10,.44,h=.34,w=.016);s=Geo();k=Geo()
        for i in range(13):a=q.uniform(0,6.28);r=.30*math.sqrt(q.rand());x,y=math.cos(a)*r,math.sin(a)*r*.9;h=q.uniform(.62,.98);l=q.normal(0,.07,2);t=np.linspace(0,1,7)[:,None];P=A([x,y,0])+A([0,0,h])*t+A([l[0],l[1],0])*t**2;s.add(*tube(P,.0075,5),id=q.rand(),u=.4);d=unit(P[-1]-P[-2]);c=P[-1];k.add(*tube(np.stack([c-d*.20,c-d*.19,c-d*.05,c-d*.035]),[.010,.026,.026,.008],9),id=q.rand())
        s.put('stalks',gr);k.put('tails',soil_('tail',L_('#6a4426'),L_('#3a2414')));heap(q,st,[((.28,-.20,0),.07),((-.30,-.12,0),.055)],n=2)
    def pole(q): # somebody hung lights here so that others would follow them
        o=Geo();t=np.linspace(0,1,14)[:,None];P=A([-.12,.04,-.04])+A([.10,0,1.24])*t+A([.07,0,0])*np.sin(t*7.5);o.add(*tube(P,.050*(1-.45*t[:,0]),9),id=.3);L=[]
        for z,dx,dy,l in((.92,.33,-.06,.13),(.74,-.26,-.08,.10),(1.10,-.17,.02,.09)):i=int(z/1.24*13);p=P[i];e=p+A([dx,dy,.10]);o.add(*tube(A([p,(p+e)/2+A([0,0,.05]),e]),[.026,.020,.011],7),id=q.rand());L.append((e,l))
        o.put('pole',bk);g=Geo()
        for i,(e,l) in enumerate(L):g.add(*tube(A([e,e-A([0,0,l])]),.004,4),id=.3);lantern(q,e-A([0,0,l+.10]),1.25,ir,gl,C,2.0)
        g.put('strings',ir);heap(q,st,[((-.16,-.05,0),.10),((-.02,.08,0),.085),((-.24,.08,0),.07)],n=2);ring_(q,gr,300,.10,.42,h=.17,w=.012)
    return [giants,drowned,toad,rotten,reeds,pole]
def frost():
    ic=ice_('ice',c=(.34,.62,.82),deep=(.03,.14,.28));sn=snow_('snow',c=(.55,.62,.72),shade=(.22,.32,.50));ro=rock_('slate',L_('#66707f'),L_('#343c4a'),hi=L_('#9aa8bc'),moss=(.58,.66,.76),mossy=(.25,.45),up=(.45,.8),crack=.7);bk=bark_('fir bark',L_('#5a4a40'),L_('#2a221e'));nd=leaf_('needles',(L_('#1f3f3a'),L_('#2f5a50'),L_('#4a7a6c')),thin=.2);bo=bone_('tusk','#e4dcc8','#9a8c74');mt=metal_('steel',c=(.42,.46,.52),amt=.15,rust=(.10,.07,.06));go=metal_('hilt',c=(.42,.26,.09),amt=.1)
    def drift(q,L):
        g=Geo()
        for x,y,rx,ry,h in L:V,F=ICO[3];V=V*(1+.10*noise(V,1.8,q.randint(99),3))[:,None]*A([rx,ry,h]);V[:,2]=np.maximum(V[:,2],-.03);g.add(V+A([x,y,0]),F,id=q.rand())
        return g.put('drift',sn)
    def spires(q):
        g=Geo()
        for i in range(15):a=q.uniform(0,6.28);r=.26*math.sqrt(q.rand());g.add(*crystal((math.cos(a)*r,math.sin(a)*r*.9,-.05),(math.cos(a)*r*1.5,math.sin(a)*r*1.1,1.),q.uniform(.30,.62)*(1.9-2.6*r/.26*.5),q.uniform(.05,.10),q,6),id=q.rand())
        g.put('spires',ic,smooth=False,bevel=.004);drift(q,[(0,0,.36,.32,.10),(.20,-.20,.18,.13,.08),(-.26,-.12,.16,.13,.07)]);lamp((0,-.1,.25),lin('#6fd0ff'),1.6,.12)
    def pine(q):
        Geo().add(*tube(A([[0,.02,-.03],[0,.02,.4],[.01,.02,1.30]]),[.065,.050,.012],9),id=.3).put('trunk',bk);V_=Geo();S=Geo()
        for i in range(9):
            z=.24+i*.122;R=.43*(1-i/9.6)**.85;n=int(13-i)
            for j in range(n):
                a=j/n*6.28+i*.7+q.uniform(-.15,.15);d=A([math.cos(a),math.sin(a),0]);t=np.linspace(0,1,12);P=A([0,.02,z+.11])+d*(R*t)[:,None]-A([0,0,1.])*(.20*R/.43*t**1.4+.02)[:,None]+q.normal(0,.004,(12,3));m=11;k=np.repeat(P[1:],m,0);sd=np.cross(d,[0,0,1.]);u=np.tile(np.linspace(-1,1,m),11)[:,None];dr=unit(sd*u*1.0+d*.75+A([0,0,-.28])+q.normal(0,.12,(len(k),3)));L=(.105*(1.15-np.repeat(t[1:],m)*.55)*R/.43+.022)[:,None];w=.0085;s=unit(np.cross(dr,[0,0,1.]))*w;V=np.stack([k-s,k+s,k+dr*L],1).reshape(-1,3);V_.add(V,np.arange(len(k)*3).reshape(-1,3),id=np.repeat(q.rand(len(k)),3),u=np.tile([.3,.3,1.],len(k)))
                if q.rand()<.82:p=P[int(q.uniform(5,9))]+A([0,0,.018]);V,F=ICO[2];b=math.atan2(d[1],d[0]);S.add(spin(V*A([R*.36,R*.15+.012,.026+.02*R]),b,(0,0),p),F,id=q.rand())
        V_.put('needles',nd);V,F=ICO[2];S.add(V*A([.05,.05,.055])+A([.01,.02,1.30]),F,id=.5);S.put('snow on it',sn);drift(q,[(0,.0,.30,.26,.07),(.20,-.18,.14,.10,.05)])
    def sword(q): # a sword for somebody very tall, frozen where he let go of it
        V,F=ICO[3];N=unit(q.normal(0,1,(12,3)));V=V.copy()
        for n,d in zip(N,q.uniform(.62,.82,12)):k=V@n-d;V-=np.where(k>0,k,0)[:,None]*n
        Geo().add(V*A([.36,.30,.40])+A([0,.02,.22]),F,id=.3).put('block',ic,smooth=False,bevel=.004);g=Geo();R_=lambda V:spin(V,.35,(.04,-.17),(0,.0,0));V,F=plank([(-.052,.0),(-.056,.62),(-.050,.92),(.050,.92),(.056,.62),(.052,.0)],.022);V[:,1]*=np.where(abs(V[:,0])>.02,.25,1);g.add(R_(V+A([0,0,.10])),F,id=.3);g.put('blade',mt,smooth=False);g=Geo();t=np.linspace(-1,1,13);g.add(R_(tube(np.stack([t*.20,t*0,1.03+.05*np.abs(t)**2.2],1),.021*(1-.35*np.abs(t)),8)[0]),tube(np.stack([t*.20,t*0,t*0],1),.02,8)[1],id=.4);V,F=lathe([(.020,1.03),(.024,1.10),(.018,1.18),(.022,1.25),(.040,1.27),(.044,1.30),(.030,1.335),(0,1.34)],16);g.add(R_(V),F,id=.6);g.put('hilt',go);drift(q,[(0,-.02,.42,.36,.08),(.26,-.18,.16,.12,.07),(-.24,.10,.18,.16,.12)]);lamp((0,-.12,.25),lin('#6fd0ff'),1.2,.1)
    def cairn(q):
        L=[((0,.02,0),(.30,.26,.17)),((-.22,-.12,0),(.15,.13,.11)),((.24,-.10,0),(.14,.12,.10)),((.02,.02,.24),(.23,.20,.13)),((-.01,.03,.44),(.175,.16,.11)),((.03,.02,.62),(.125,.115,.085)),((.0,.02,.77),(.080,.075,.06))];heap(q,ro,L,n=3,cuts=14,rough=.07);g=Geo()
        for (x,y,z),(a,b,c) in L[2:]:V,F=ICO[2];g.add(V*A([a*.78,b*.78,.030])+A([x,y+.01,z+c*1.30]),F,id=.4)
        g.put('snow on it',sn);drift(q,[(0,-.02,.40,.34,.07),(.10,-.26,.18,.10,.05)])
    def helm(q): # it belonged to somebody taller than the pines
        def f(p):
            x=np.abs(p[...,0]);p2=np.stack([x,p[...,1],p[...,2]],-1);o=smin(ell(p2,(0,.04,.36),(.285,.31,.34)),rbox(p2,(0,.02,.20),(.265,.285,.20),.11),.05);i=smin(ell(p2,(0,.05,.34),(.245,.27,.30)),rbox(p2,(0,.03,.16),(.225,.245,.24),.09),.05);d=smax(o,-i,.008);eye=rbox(p2,(.105,-.27,.375),(.078,.12,.032),.02);eye=np.minimum(eye,rbox(p2,(0,-.27,.17),(.030,.14,.175),.012));d=smax(d,-eye,.008);band=smax(smin(ell(p2,(0,.04,.36),(.302,.327,.357)),rbox(p2,(0,.02,.20),(.281,.301,.21),.11),.05),np.abs(p2[...,2]-.440)-.024,.006);band=smax(band,-i,.006);d=smin(d,band,.006);rid=smax(ell(p2,(0,.04,.37),(.03,.335,.372)),-i,.006);return smin(smin(d,rid,.012),cap(p2,(0,-.262,.42),(0,-.278,.235),.020,.028),.010)
        v,F=sculpt(f,(-.34,-.36,-.02),(.34,.40,.78),.011);R_=lambda V:spin(V,.30,(.10,.16),(.0,.03,-.05));Geo().add(R_(v),F,id=.3).put('helm',metal_('dark steel',c=(.17,.20,.26),amt=.30,rust=(.13,.07,.05),hi=(.62,.68,.78)));g=Geo()
        for s in(-1,1):t=np.linspace(0,1,20);P=np.stack([s*(.25+.20*np.sin(t*2.0)),.03-.10*t**2,.45+.05*t+.44*t**1.8],1);g.add(R_(tube(P,(.070*(1-t)**.7+.005)*(1+.05*np.sin(t*55)),14)[0]),tube(P,.05,14)[1],id=q.rand())
        g.put('horns',bo);r=Geo();t=np.linspace(0,2*pi,9)[:-1];[r.add(R_(ell2((math.cos(a)*.292,.03+math.sin(a)*.316,.440),(.014,.014,.014),1)[0]),ICO[1][1],id=.5) for a in t+.3];r.put('rivets',go);V,F=ICO[3];S=Geo();V=V*A([.17,.19,.05]);S.add(R_(V*(1+.12*noise(V,6,3,2))[:,None]+A([.03,.08,.685])),F,id=.4);S.put('snow on it',sn);drift(q,[(0,.02,.42,.36,.11),(.26,-.18,.17,.13,.09),(-.26,-.14,.18,.13,.09)])
    def needle(q):
        V,F=lathe([(.205,-.02),(.195,.30),(.165,.80),(.150,1.00),(.0,1.02)],6,(0,.02,0));V=spin(V,.32,(.03,.09));V[:,2]+=(V[:,2]>.95)*(-.24*(V[:,0]+.02)/.15);Geo().add(V,F,id=.4).put('needle',ro,smooth=False,bevel=.016);g=Geo();g.add(*box((0,.02,.045),(.27,.27,.07),.32),id=.2);g.put('foot',ro,smooth=False,bevel=.014);k=Geo()
        for i in range(16):a=q.uniform(3.2,6.2);z=q.uniform(.5,.98);r=.155+.05*(1-z);k.add(*horn((math.cos(a)*r+.09*z,.02+math.sin(a)*r,z),(0,0,-1),q.uniform(.08,.24),.016,n=5,k=6),id=q.rand())
        k.put('icicles',ic);heap(q,ro,[((.30,-.16,0),(.11,.10,.08)),((-.27,-.20,0),(.08,.07,.06))],n=2);drift(q,[(0,-.0,.38,.34,.08),(-.16,-.22,.18,.12,.07)])
    return [spires,pine,sword,cairn,helm,needle]
def ember():
    ob=glass_('obsidian',L_('#ff4a10'),1.0,base=(.012,.010,.012),sc=3.4);bs=rock_('basalt',L_('#5c5254'),L_('#2e2a2d'),hi=L_('#968480'),crack=.8,sc=1.3);ch=bark_('charcoal',L_('#3a3234'),L_('#141012'),hi=L_('#6a5c58'));lv=lava_('lava',1.05);em=glow_('embers',L_('#ff4a10'),1.25,L_('#ffa040'));bo=bone_('burnt bone','#a8907a','#3c2c26');ir=metal_('black iron',c=(.07,.068,.075),rust=(.12,.045,.02),amt=.35,hi=(.30,.28,.28));C=lin('#ff6a20');cd=soil_('ash',L_('#4a4042'),L_('#221c1e'))
    def ash(q,L):
        g=Geo()
        for x,y,rx,ry,h in L:V,F=ICO[3];V=V*(1+.16*noise(V,2.4,q.randint(99),4))[:,None]*A([rx,ry,h]);V[:,2]=np.maximum(V[:,2],-.03);g.add(V+A([x,y,0]),F,id=q.rand())
        return g.put('ash',cd)
    def shards(q):
        g=Geo()
        for i in range(12):a=q.uniform(0,6.28);r=.25*math.sqrt(q.rand());g.add(*crystal((math.cos(a)*r,math.sin(a)*r*.9,-.05),(math.cos(a)*r*2.2,math.sin(a)*r*1.6,1.),q.uniform(.42,.70)*(1.75-r/.25),q.uniform(.055,.10),q,q.randint(4,6)),id=q.rand())
        g.put('shards',ob,smooth=False,bevel=.004);ash(q,[(0,0,.38,.33,.07),(.22,-.18,.16,.12,.05)]);lamp((0,-.16,.16),C,2.4,.12)
    def burnt(q):
        o,t=branch((0,.04,-.03),(.10,.0,1),.60,.092,3,q,up=.18,kink=.48,n=10,fork=(3,3),shrink=.70);[o.add(*tube(A([[0,.04,.10],[math.cos(a)*.12,.04+math.sin(a)*.12,.03],[math.cos(a)*.29,.04+math.sin(a)*.25,-.03]]),[.058,.036,.010],7),id=q.rand()) for a in(.4,1.7,2.9,4.1,5.3)];o.put('tree',ch);g=Geo()
        for p,d in t:
            if q.rand()<.75:g.add(*ell2(p+d*q.uniform(.0,.10),(.013,.013,.016),1),id=q.rand())
        g.put('embers',em);k=Geo();s=np.linspace(0,1,12)[:,None];P=A([.012,-.055,.06])+A([.055,0,.42])*s+A([.022,.0,0])*np.sin(s*13);k.add(*tube(P,.014*np.sin(np.clip(s[:,0],.05,.95)*pi)+.003,6),id=.5);k.put('split',lv);lamp((.02,-.20,.28),C,1.5,.08);ash(q,[(0,0,.36,.32,.06),(-.22,-.16,.15,.12,.05)])
    def vent(q):
        sd=q.randint(99)
        def wob(V):a=np.arctan2(V[...,1],V[...,0]);n=noise(V,3.2,sd,4);k=1+.16*n+.05*np.sin(a*5+V[...,2]*7);o=V.copy();o[...,0]*=k;o[...,1]*=k;o[...,2]+=.035*n*(V[...,2]>.05);return o
        V,F=lathe([(.43,-.03),(.36,.07),(.285,.20),(.215,.36),(.165,.50),(.130,.585),(.105,.58),(.085,.52),(.05,.50),(0,.50)],80,(0,.03,0),wob);Geo().add(V,F,id=.3).put('cone',bs);Geo().add(*lathe([(.10,.525),(.05,.535),(0,.53)],28,(0,.03,0)),id=.5).put('mouth',lv);g=Geo()
        for a in(4.3,5.5,3.3):
            t=np.linspace(0,1,16);r=np.interp(t,[0,.25,.6,1],[.115,.19,.30,.42]);z=np.interp(t,[0,.25,.6,1],[.60,.42,.19,.02]);b=a+.16*np.sin(t*6);p=np.stack([np.cos(b)*r*1.06,.03+np.sin(b)*r*1.06,z+.012],1);k=1+.16*noise(p,3.2,sd,4)+.05*np.sin(b*5+z*7);p[:,0]*=k;p[:,1]=.03+(p[:,1]-.03)*k;g.add(*tube(p,.026+.016*np.sin(t*9+a)*t+.010*t,8),id=q.rand())
        g.put('flows',lv);lamp((0,-.02,.74),C,3.2,.08);lamp((.05,-.42,.16),C,1.2,.08);heap(q,bs,[((.33,-.20,0),.075),((-.36,-.10,0),.06)],n=2)
    def horns(q):
        def f(p):
            x=np.abs(p[...,0]);p2=np.stack([x,p[...,1],p[...,2]],-1);d=smin(ell(p2,(0,.08,.36),(.17,.18,.15)),cap(p2,(0,-.02,.30),(0,-.30,.12),.115,.070),.07);d=smin(d,cap(p2,(.08,.02,.42),(.17,-.02,.40),.045,.035),.05);d=smax(d,-ell(p2,(.098,-.075,.340),(.044,.060,.038)),.012);d=smax(d,-ell(p2,(.030,-.345,.165),(.016,.045,.022)),.008);t=.010*np.sin(p[...,1]*95)*(p[...,2]<.12);return d+t
        sc_(f,(-.27,-.42,.0),(.27,.32,.56),bo,.0115);g=Geo()
        for s in(-1,1):t=np.linspace(0,1,20);g.add(*tube(np.stack([s*(.15+.27*np.sin(t*1.9)),.03+.06*t-.16*t**3,.42+.10*t+.52*t**2.2],1),(.058*(1-t)**.75+.004)*(1+.08*np.sin(t*60)),12),id=q.rand())
        g.put('horns',ch);k=Geo();[k.add(*ell2((s*.098,-.062,.340),(.022,.020,.020)),id=.5) for s in(-1,1)];k.put('eyes',em);lamp((0,-.30,.36),C,1.4,.06);ash(q,[(0,.05,.36,.32,.09),(.24,-.16,.14,.12,.05),(-.22,-.18,.15,.11,.05)])
    def bowl(q): # an iron bowl of fire on three legs
        g=Geo()
        for i in range(3):a=i*2.094+.5;t=np.linspace(0,1,12);r=.33-.24*np.sin(t*1.9)+.17*t**3;g.add(*tube(np.stack([np.cos(a)*r,.02+np.sin(a)*r,t*.80],1),.021-.005*t,7),id=q.rand());g.add(*horn((math.cos(a)*.28,.02+math.sin(a)*.28,.78),(math.cos(a)*.5,math.sin(a)*.5,1),.20,.022,bend=(-math.cos(a)*.10,-math.sin(a)*.10,.02)),id=q.rand())
        g.add(*lathe([(0,.55),(.12,.565),(.205,.63),(.250,.72),(.262,.765),(.245,.775),(.225,.72),(.16,.66),(0,.64)],44,(0,.02,0)),id=.4);t=np.linspace(0,2*pi,40);g.add(*tube(np.stack([np.cos(t)*.15,.02+np.sin(t)*.15,t*0+.30],1),.014,6,cap=False),id=.5);g.put('iron',ir);k=Geo();[k.add(*rock((q.normal(0,.085),.02+q.normal(0,.085),.70),q.uniform(.03,.055),q,n=2),id=q.rand()) for _ in range(26)];k.put('coals',em,smooth=False);fl=Geo()
        for i in range(15):a=q.uniform(0,6.28);r=.13*math.sqrt(q.rand());h=q.uniform(.16,.40)*(1.35-r/.13*.6);p=A([math.cos(a)*r,.02+math.sin(a)*r,.72]);t=np.linspace(0,1,9);fl.add(*tube(p+np.stack([.035*np.sin(t*5+i)*t,.02*np.cos(t*4+i)*t,h*t],1),(.040*np.sin(np.clip(t*.92+.12,0,1)*pi)**.8+.002),7),id=q.rand(),u=np.repeat(t,7)[:63])
        fl.put('fire',fire_('fire'));lamp((0,-.10,1.02),C,5.,.12);ash(q,[(0,0,.30,.26,.04)])
    def organ(q):
        g=Geo();H=corners('P',.40)
        for c in cells('P',17,q,gap=.010,R=.70,relax=1):
            m=c.mean(0);r=np.linalg.norm(m)/.7
            if r>.62:continue
            L=q.uniform(.55,1.30)*(1.12-1.25*r);z=-.03;i=q.rand();c=m*.82+(c-m)*.80
            while z<L:h=min(q.uniform(.12,.34),L-z+.001);cc=c.mean(0);g.add(*prism(cc+(c-cc)*q.uniform(.95,1.)+q.normal(0,.004,2),z,z+h-.004,bev=.012,tilt=q.normal(0,.07,2) if z+h>=L else (0,0)),id=i*.6+q.rand()*.4);z+=h
        g.put('pillars',bs);k=Geo();[k.add(*rock((q.uniform(-.36,.36),-q.uniform(.22,.38),.0),(.035,.03,.02),q,n=1),id=.5) for _ in range(7)];k.put('hot',lv,smooth=False);ash(q,[(0,0,.42,.36,.05)]);lamp((0,-.38,.06),C,.9,.1)
    return [shards,burnt,vent,horns,bowl,organ]
def dunes():
    ro=rock_('sandstone',L_('#b89a76'),L_('#7e624a'),hi=L_('#e4d2b0'),crack=.6,band=(30.,4.,L_('#9a7458')),sc=1.2);st=rock_('old stone',L_('#c4ae8c'),L_('#8a7358'),hi=L_('#ece0c4'),crack=.8,sc=1.4);sd=sand_('sand',L_('#c4a57c'),L_('#94744e'));gn=Mat('cactus');gn=gn.end(gn.mix(gn.step(gn.noise(8,3),.4,.6),L_('#4f6a38'),L_('#7a8c4c')),.5,sss=.1);pk=leaf_('bloom',(L_('#ff7a9a'),L_('#ffa0b0'),L_('#ffd0a0')),thin=.4);bo=bone_('bleached','#efe6d0','#b09a78');bk=bark_('palm',L_('#a08660'),L_('#5c4830'));pl=leaf_('palm leaf',(L_('#5a7030'),L_('#84904a'),L_('#b0a45a')),thin=.35);dr=leaf_('scrub',(L_('#7a6a34'),L_('#a08c4a'),L_('#5c5a2c')),thin=.2);cl=rock_('clay',L_('#b06a42'),L_('#6e3a22'),hi=L_('#e0a878'),crack=.4,sc=2.)
    def drift(q,L):
        g=Geo()
        for x,y,rx,ry,h in L:V,F=ICO[3];V=V*(1+.07*noise(V,1.8,q.randint(99),3))[:,None]*A([rx,ry,h]);V[:,2]=np.maximum(V[:,2],-.03);g.add(V+A([x,y,0]),F,id=q.rand())
        return g.put('drift',sd)
    def cactus(q):
        g=Geo();s=Geo();b=[]
        def limb(P,r):
            P=A(P,float);n=len(P);k=60;r_=np.broadcast_to(r,(n,)).copy();V,F=tube(P,r_,k,cap=False);V=V.reshape(n,k,3);a=np.linspace(0,2*pi,k,endpoint=False);V=P[:,None]+(V-P[:,None])*(1+.11*np.cos(a*11))[None,:,None];g.add(V.reshape(-1,3),[quads(n,k)],id=q.rand())
            for i in range(1,n-1):
                for j in range(11):
                    if q.rand()<.8:t=int(j/11*k);p=V[i,t];u=unit(p-P[i]);[s.add(*horn(p,u+q.normal(0,.35,3),.034,.0028,n=2,k=3),id=.5) for _ in range(2)]
        t=np.linspace(0,1,16);R=lambda r:r*np.minimum(1,np.sqrt(np.clip((1-t)*7.,0,1)))+.002;limb(np.stack([.01*np.sin(t*4),.03+t*0,-.03+1.18*t],1),R(.115));u=lambda x,z,h:A([[0,.03,z],[x*.55,.02,z+.0],[x*.9,.02,z+.05],[x,.02,z+.16],[x,.02,z+h]])
        from scipy.interpolate import make_interp_spline as sp
        for x,z,h in((.27,.42,.46),(-.24,.58,.36)):P=u(x,z,h);limb(sp(np.linspace(0,1,5),P,k=2)(t),R(.072));b.append(P[-1])
        g.put('cactus',gn);s.put('needles',bo);b.append(A([0,.03,1.15]));P=np.repeat(A(b),14,0);d=unit(q.normal(0,1,(len(P),3))*A([1,1,.4])+A([0,0,.7]));V,F,i=leaves(P+d*.035,d+A([0,0,.6]),.062,.36,q);Geo().add(V,F,id=i,u=.9).put('blooms',pk);drift(q,[(0,0,.32,.28,.06)]);heap(q,ro,[((.25,-.20,0),.055),((-.22,-.22,0),.04)],n=2);tuft(q,dr,(-.28,.05),40,.08,.14)
    def hoodoo(q):
        z=-.03;g=Geo();sdn=q.randint(99);a=np.linspace(0,2*pi,54,endpoint=False)
        while z<1.10:h=q.uniform(.035,.085);r=np.interp(z,[-.03,.12,.45,.72,.80,.95,1.10],[.36,.27,.165,.145,.27,.31,.20]);P=np.stack([np.cos(a),np.sin(a)],1)*(r*(1+.13*noise(np.stack([np.cos(a),np.sin(a),np.full(54,z*2.)],1),1.6,sdn,3))*q.uniform(.96,1.04))[:,None]+A([.05*z,.03]);g.add(*prism(P,z,z+h,bev=.016),id=q.rand());z+=h-.003
        g.put('hoodoo',ro);drift(q,[(0,0,.42,.36,.07),(.18,-.22,.18,.12,.05)]);heap(q,ro,[((-.30,-.18,0),.065),((.32,.10,0),.05)],n=2)
    def king(q): # the head of somebody who was important
        def f(p):
            x=np.abs(p[...,0]);p2=np.stack([x,p[...,1],p[...,2]],-1);d=ell(p2,(0,.04,.40),(.245,.27,.36));d=smin(d,rbox(p2,(0,-.10,.17),(.125,.13,.12),.07),.10);d=smin(d,cap(p2,(0,-.215,.53),(0,-.295,.40),.024,.046),.040);d=smin(d,cap(p2,(.045,-.215,.570),(.185,-.150,.560),.022,.018),.05);d=smax(d,-ell(p2,(.098,-.268,.495),(.062,.060,.034)),.02);d=smin(d,ell(p2,(.098,-.205,.492),(.045,.032,.024)),.010);d=smin(d,smin(cap(p2,(0,-.245,.318),(.070,-.215,.312),.024,.014),cap(p2,(0,-.238,.278),(.060,-.212,.280),.026,.014),.004),.012);d=smin(d,ell(p2,(0,-.200,.185),(.070,.060,.050)),.05);d=smin(d,rbox(p2,(.262,.03,.42),(.022,.055,.085),.02),.02);band=smax(ell(p2,(0,.04,.40),(.272,.297,.40)),np.abs(p2[...,2]-.655)-.045,.012);band=smin(band,rbox(p2,(0,-.215,.735),(.034,.030,.060),.018),.02);return smin(d,band,.008)
        v,F=sculpt(f,(-.32,-.36,.04),(.32,.36,.86),.0125);Geo().add(spin(v,.38,(.10,-.24),(.0,.05,-.06)),F,id=.3).put('king',st);drift(q,[(0,.05,.44,.38,.13),(.26,-.14,.18,.16,.10),(-.24,-.16,.18,.13,.06)]);heap(q,st,[((.33,-.24,0),.05),((-.34,.06,0),.06)],n=2)
    def ribs(q):
        g=Geo();S=[];Y=lambda V:spin(V,.72,(0,0),(0,.03,0))
        for i in range(7):
            t=i/6;x=-.40+.80*t;k=math.sin((t*.78+.17)*pi)**.7;c=A([x,.0,.12+.46*k]);S.append(c)
            for s in(-1,1):a=np.linspace(0,1,16);an=a*2.55;w=.27*k;h=(c[2]+.05)/2;P=np.stack([x+.05*np.sin(a*3),s*w*np.sin(an),c[2]-h+h*np.cos(an*1.18)],1);g.add(Y(tube(P,.024*k*(1-.6*a)+.004,8)[0]),tube(P,.02,8)[1],id=q.rand())
        S=A(S);t=np.linspace(0,1,44);from scipy.interpolate import make_interp_spline as sp;P=sp(np.linspace(0,1,7),S,k=3)(t);V,F=tube(P,.032*(1+.38*np.sin(t*8*2*pi)),9);g.add(Y(V),F,id=.4);[g.add(Y(horn(p+A([0,0,.02]),(.25,0,1),.10,.016)[0]),horn(p,(0,0,1),.1,.016)[1],id=q.rand()) for p in S];g.put('ribs',bo);skulls(q,bo,[((-.27,-.27,.0),.5,(.12,.2),1.25)]);drift(q,[(0,.05,.42,.34,.07),(.28,-.12,.18,.14,.05)]);tuft(q,dr,(.28,.20),50,.09,.15)
    def pots(q):
        def pot(c,r,h,yaw=0,lean=(0,0),n=36):P=[(0,0),(r*.42,0),(r*.50,h*.03),(r*.80,h*.22),(r,h*.46),(r*.92,h*.64),(r*.52,h*.80),(r*.40,h*.88),(r*.44,h*.95),(r*.56,h),(r*.46,h*.985),(r*.33,h*.88),(r*.3,h*.8)];V,F=lathe(P,n);return spin(V,yaw,lean,c),F
        g=Geo()
        for c,r,h,l in(((-.10,.10,0),.165,.62,(0,.02)),((.17,.06,0),.125,.44,(.0,.0)),((.0,-.17,0),.105,.32,(.0,.0)),((.30,-.20,.09),.10,.36,(1.35,.55))):g.add(*pot(c,r,h,0,l),id=q.rand())
        g.put('pots',cl);b=Geo()
        for c,r,h in(((-.10,.10,0),.165,.62),((.17,.06,0),.125,.44)):
            for z in(.30,.36,.60):R=np.interp(z,[.22,.46,.64],[.80,1.,.92])*r+.003;t=np.linspace(0,2*pi,40);b.add(*tube(np.stack([c[0]+np.cos(t)*R,c[1]+np.sin(t)*R,t*0+z*h],1),.006,5,cap=False),id=.4)
        b.put('bands',st);V,F=lathe([(.13,0),(.135,.03),(.105,.06),(.10,.30),(.095,.42),(0,.44)],40,(-.32,-.14,0),lambda V:V*np.stack([1-.07*np.abs(np.sin(np.arctan2(V[...,1],V[...,0])*7))]*2+[np.ones(V.shape[:-1])],-1)+A([0,0,1.])*(.09*np.sin(np.arctan2(V[...,1],V[...,0])-1)*(V[...,2]>.4))[...,None]);Geo().add(V,F,id=.3).put('stump',st);drift(q,[(0,0,.42,.34,.05),(.12,.24,.2,.14,.08)])
    def palm(q):
        t=np.linspace(0,1,30);P=np.stack([-.12+.20*np.sin(t*1.5),.03+0*t,-.03+1.10*t],1);Geo().add(*tube(P,(.070-.028*t)*(1+.10*np.abs(np.sin(t*44))),12),id=.3).put('trunk',bk);g=Geo();c=P[-1]
        for i in range(12):
            a=i/12*6.28+q.uniform(-.2,.2);up=[.75,.25,1.3][i%3];B_=bough(c,(math.cos(a),math.sin(a),up),q.uniform(.42,.56),q,14,[.95,.80,1.0][i%3]);T=unit(np.gradient(B_,axis=0));g.add(*tube(B_,np.linspace(.010,.002,14),4),id=.4,u=.4);s=unit(np.cross(T,[0,0,1.]))
            for j in range(1,14):
                for sg in(-1,1):L=.17*math.sin(pi*(j/14*.86+.12))**.8;u=np.linspace(0,1,4);d=unit(s[j]*sg+T[j]*.75);m=B_[j]+d*(L*u)[:,None]-A([0,0,1.])*(.38*L*u**2)[:,None];W=(.012*(1-u**2)+1e-4)[:,None];V=np.stack([m-T[j]*W,m+T[j]*W],1).reshape(-1,3);b=np.arange(3);g.add(V,np.stack([b*2,b*2+1,b*2+3,b*2+2],1),id=q.rand(),u=.4+.6*j/14)
        g.put('leaves',pl);k=Geo();[k.add(*ell2(c+A([math.cos(a)*.055,math.sin(a)*.055,-.045]),(.034,.034,.040)),id=q.rand()) for a in(0.6,2.2,3.9,5.2)];k.put('nuts',bk);drift(q,[(-.08,0,.32,.28,.06),(.20,-.16,.16,.12,.05)]);tuft(q,dr,(.12,-.12),70,.12,.15);tuft(q,dr,(-.26,-.10),50,.09,.13)
    return [cactus,hoodoo,king,ribs,pots,palm]
def rift():
    ob=rock_('void stone',L_('#5a5478'),L_('#2c2648'),hi=L_('#a89ccc'),crack=.7,ro=(.25,.6),wet=.4,sc=1.3);cr=glass_('crystal',L_('#9a5aff'),1.25);mg=glass_('magenta',L_('#ff4ad0'),1.25);gl=glow_('seam',L_('#b030ff'),1.35,L_('#ff70f0'));C=lin('#b050ff');M_=lin('#ff50d0');fl=Mat('flesh');k=fl.noise(7,5,.6);fl=fl.end(fl.mix(fl.step(k,.38,.66),L_('#1c1430'),L_('#4a3468')),.28,0,fl.bump(k,.012),coat=.8,cr=.12,sss=.15)
    def bits(q,n=8,r=.40,z=(.0,.5)):
        g=Geo()
        for _ in range(n):a=q.uniform(0,6.28);d=q.uniform(.25,r);g.add(*rock((math.cos(a)*d,math.sin(a)*d*.9,q.uniform(*z)),q.uniform(.015,.045,3),q,n=1),id=q.rand())
        return g.put('bits',ob,smooth=False)
    def cluster(q):
        g=Geo();h=Geo()
        for i in range(16):a=q.uniform(0,6.28);r=.25*math.sqrt(q.rand());(g if i%4 else h).add(*crystal((math.cos(a)*r,math.sin(a)*r*.9,-.05),(math.cos(a)*r*2.3,math.sin(a)*r*1.7,1.),q.uniform(.40,.70)*(1.80-r/.25),q.uniform(.045,.090),q,6),id=q.rand())
        g.put('crystals',cr,smooth=False,bevel=.003);h.put('others',mg,smooth=False,bevel=.003);bits(q,7,.42,(0,.02));lamp((0,-.20,.30),C,3.2,.12)
    def arch(q): # a gate that broke and stayed in the air
        g=Geo();n=11
        for i in range(n):
            a=pi*(i+.5)/n;rr=.34;c=A([math.cos(a)*rr,.03,.34+math.sin(a)*rr*1.35]);t=a-pi/2;off=0 if i<3 or i>8 else q.uniform(.02,.13);c+=A([math.cos(a)*off*.6,q.uniform(-.03,.03),math.sin(a)*off]);R=A([[math.cos(t),0,math.sin(t)],[0,1,0],[-math.sin(t),0,math.cos(t)]]);j=q.uniform(-.12,.12)*(off>0);J=A([[math.cos(j),0,math.sin(j)],[0,1,0],[-math.sin(j),0,math.cos(j)]]);V,F=box((0,0,0),(.058,.085,.072));g.add(V@(J@R).T*A([1,1,1])@A([[0,0,1],[0,1,0],[-1,0,0]]).T*A([1,1,1])*0+V@J.T@A([[math.cos(-t),0,math.sin(-t)],[0,1,0],[-math.sin(-t),0,math.cos(-t)]]).T+c,F,id=q.rand())
        for sx in(-1,1):
            for z in(.05,.17,.29):g.add(*box((sx*.345,.03,z),(.068,.090,.056)),id=q.rand())
            g.add(*box((sx*.345,.03,.0),(.105,.13,.022)),id=q.rand())
        g.put('stones',ob,smooth=False,bevel=.010);a=np.linspace(.12,pi-.12,30);Geo().add(*tube(np.stack([np.cos(a)*.34,.03+0*a,.34+np.sin(a)*.34*1.35],1),.013+.008*np.sin(a*9),6),id=.5).put('light in it',gl);lamp((0,-.12,.62),C,3.0,.15);bits(q,9,.40,(.0,.03));bits(q,5,.30,(.3,.95))
    def tentacle(q): # it came through and stayed
        def arm(c,L,r,s,curl,n=60,suck=True):
            t=np.linspace(0,1,n);th=pi/2-.42*s+s*(1.25*np.sin(t*2.6)*.55+curl*np.clip(t-.50,0,1)**1.7);d=np.stack([np.cos(th),.22*np.sin(t*4),np.sin(th)],1);P=A(c,float)+np.cumsum(d,0)*L/n;R=r*(1-t)**.75+.007;Geo().add(*tube(P,R*(1+.045*np.sin(t*95)),18),id=.4).put('arm',fl);T=unit(np.gradient(P,axis=0));N=np.stack([-T[:,2],T[:,1]*0,T[:,0]],1)*s;g=Geo()
            if suck:
                for i in range(2,n-3,1):
                    for sg in(-1,1):
                        if (i+(sg>0))%2:continue
                        k=unit(N[i]*.72+A([0,-1.,0])*.62+T[i]*0+A([0,0,0]));k=unit(k+np.cross(T[i],k)*sg*.45);p=P[i]+k*R[i]*.93;g.add(*ell2(p,np.full(3,R[i]*.24+.003),1),id=q.rand())
                g.put('suckers',cap_('sucker',L_('#6a3a86'),L_('#ff70e8'),.9))
        arm((-.06,.06,-.06),1.62,.135,1.,15.);arm((.27,-.08,-.04),.66,.066,-1.,22.,34);arm((-.29,-.12,-.04),.52,.052,1.,20.,30);g=Geo()
        for i in range(9):a=i/9*6.28+.2;r=.24;g.add(*rock((-.05+math.cos(a)*r,.04+math.sin(a)*r*.85,-.01),(.085,.075,.055),q,n=2),id=q.rand())
        g.put('broken ground',ob,smooth=False);lamp((0,-.30,.50),M_,1.5,.1);lamp((-.05,.05,.03),M_,1.2,.05);bits(q,9,.44,(0,.02))
    def watcher(q): # a stone that looks back
        P=A([(-.155,-.12),(.145,-.12),(.255,.05),(.12,.23),(-.13,.23),(-.255,.04)]);g=Geo();g.add(*prism(P*1.10,-.04,.10,bev=.02),id=.2).add(*prism(P,.05,1.02,bev=.020,tilt=(.30,.55)),id=.5);g.put('stone',ob,smooth=False);g=Geo();g.add(*prism(P*A([.72,.72])+A([.0,.02]),.98,1.20,bev=.016,tilt=(-.35,.3)),id=.8);g.put('crown',ob,smooth=False);a=np.linspace(0,2*pi,30,endpoint=False);g=Geo();g.add(np.stack([np.cos(a)*.115*np.abs(np.cos(a))**.25,np.full(30,-.122),.78+np.sin(a)*.052],1),[np.arange(30)[None]],id=.5);g.put('eye',glow_('eye',L_('#d040e0'),1.7,L_('#ff9af0')),smooth=False);Geo().add(np.stack([np.cos(a)*.013,np.full(30,-.127),.78+np.sin(a)*.047],1),[np.arange(30)[None]],id=.5).put('slit',Mat('slit').end((.004,.0,.01),.5),smooth=False);k=Geo()
        for s in(-1,1):t=np.linspace(0,1,12);k.add(*tube(np.stack([s*(.03+.05*np.sin(t*7)*(1-t)),np.full(12,-.118),.70-.58*t],1),.007*(1-.6*t),5),id=.5)
        k.put('cracks',gl);lamp((0,-.32,.78),M_,2.0,.06);bits(q,9,.42,(0,.02));bits(q,5,.36,(.5,1.1))
    def stairs(q): # they led somewhere once
        g=Geo();e=Geo()
        for i in range(8):x=-.34+i*.092;z=.045+i*.128+(q.uniform(0,.05) if i>3 else 0);j=(q.uniform(-.12,.12),q.uniform(-.10,.10)) if i>3 else (0,0);V,F=box((0,0,0),(.082,.20-.008*i,.030));g.add(spin(V,j[0]*.8,(j[1],j[0]*.6),(x,.03,z)),F,id=q.rand());e.add(spin(box((0,0,-.034),(.060,.15-.008*i,.006))[0],j[0]*.8,(j[1],j[0]*.6),(x,.03,z)),F,id=q.rand())
        for i in range(4):x=-.34+i*.092;h=.015+i*.128;g.add(*box((x,.03,h/2),(.076,.185,max(.006,h/2))),id=q.rand())
        g.put('steps',ob,smooth=False,bevel=.010);e.put('light below',gl);k=Geo();[k.add(*crystal((q.uniform(-.1,.36),.03+q.uniform(-.2,.15),-.03),q.normal(0,.35,3)+A([0,0,1.]),q.uniform(.12,.30),q.uniform(.02,.04),q),id=q.rand()) for _ in range(9)];k.put('grown',cr,smooth=False);lamp((.18,-.16,.42),C,2.2,.1);bits(q,7,.42,(0,.02));bits(q,6,.40,(.3,1.0))
    def orb(q):
        c=A([0,.03,.70]);Geo().add(*ell2(c,(.17,.17,.17),3),id=.4).put('orb',glass_('heart',L_('#ff4ad8'),2.2,base=(.05,.0,.06),sc=4.));g=Geo()
        for k_,(tl,n) in enumerate(((.5,11),(-.7,9))):
            for i in range(n):
                a=i/n*6.28+k_;r=.31+.03*k_;d=A([math.cos(a),math.sin(a),0]);ct,sn=math.cos(tl),math.sin(tl);R=A([[ct,0,sn],[0,1,0],[-sn,0,ct]]);p=c+R@(d*r);V,F=box((0,0,0),(.022,.062,.030));V=V@A([[math.cos(a),math.sin(a),0],[-math.sin(a),math.cos(a),0],[0,0,1]]);g.add(V@R.T+p,F,id=q.rand())
        for i in range(5):a=i/5*6.28+.3;g.add(*horn((math.cos(a)*.27,.03+math.sin(a)*.24,-.03),(math.cos(a)*.1,math.sin(a)*.1,1),q.uniform(.30,.46),.050,bend=(-math.cos(a)*.22,-math.sin(a)*.18,.05)),id=q.rand())
        g.put('ring',ob,smooth=False,bevel=.008);lamp(c-A([0,.28,0]),M_,3.2,.1);bits(q,8,.42,(0,.02))
    return [cluster,arch,tentacle,watcher,stairs,orb]
