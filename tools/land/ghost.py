# Two of the fallen, for the omen "Night of Ancestors": one lifts a spear, one leans on an axe; below the belt only mist. No swords: a hilt is a cross.
#   python ghost.py [out=/tmp/land/omens] [spp=16]
from kit import *
from stuff import *
import kit
from marks import sheet_
from props import plank as plank_
OUT=arg('out','/tmp/land/omens');a=math.asin(SE)*.80
def Q(V):V=A(V,float);return np.stack([V[:,0],V[:,1]*math.cos(a)+V[:,2]*math.sin(a),-V[:,1]*math.sin(a)+V[:,2]*math.cos(a)],1)
def spirit(name,k=1.):
    M=Mat(name);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.42);n=M.noise(7,5,.6);c=M.step(M.ao(.09),.25,1.);return M.end((.004,.035,.030),.55,0,M.bump(n,.010),emit=M.mix(M.step(f,.25,.95),(.02,.30,.24),(.62,1.,.90)),es=M.mul(M.add(M.mul(M.step(f,.10,1.),1.25),M.mul(c,.16)),k))
os.makedirs(OUT,exist_ok=True)
for i,(tw,raised) in enumerate(((.18,1),(-.22,0))):
    fresh();q=np.random.RandomState(7+i);kit.shift(q);sun((-.7,-.5,.8),L_('#c8fff0'),1.2,8.);sky(L_('#2a7a68'),L_('#1e5a4e'),L_('#04120f'),L_('#6affd8'),.5);T_=lambda V:Q(A(V,float)@A([[math.cos(tw),math.sin(tw),0],[-math.sin(tw),math.cos(tw),0],[0,0,1]]))
    def helm(p):
        x=np.abs(p[...,0]);P=np.stack([x,p[...,1],p[...,2]],-1);d=smin(ell(P,(0,.02,.20),(.205,.235,.235)),rbox(P,(0,-.005,.04),(.175,.205,.150),.11),.06);d=smax(d,-(p[...,2]+.115),.01);d=smax(d,-(ell(P,(0,.03,.14),(.165,.185,.260))),.008) # a shell
        d=smax(d,-cap(P,(.052,-.225,.088),(.132,-.185,.118),.034,.022),.008)
        for j in range(3):d=smax(d,-cap(P,(.022+.030*j,-.215,-.030),(.030+.034*j,-.195,-.085),.0085,.0085),.004)
        d=smin(d,smax(ell(P,(0,.02,.33),(.030,.235,.150)),-(p[...,2]-.30),.01),.015);d=smin(d,smax(ell(P,(.0,.02,.150),(.226,.258,.060)),-ell(P,(0,.02,.15),(.196,.226,.08)),.01),.012);return d
    v,F=sculpt(helm,(-.27,-.30,-.16),(.27,.32,.48),.0095);g=Geo();g.add(T_(v+A([0,0,.55])),F,id=.5)
    def trunk(p):
        x=np.abs(p[...,0]);P=np.stack([x,p[...,1],p[...,2]],-1);d=ell(P,(0,.03,.10),(.31,.20,.36));d=smin(d,cap(P,(0,.05,.38),(.33,.05,.30),.10,.12),.10);d=smin(d,ell(P,(0,.02,-.35),(.26,.18,.40)),.12);return smin(d,cap(P,(0,.03,.35),(0,.02,.52),.09,.09),.05)
    v,F=sculpt(trunk,(-.55,-.28,-.80),(.55,.34,.60),.018);g.add(T_(v),F,id=.5)
    for s in(-1,1): # shoulder plates in three layers
        for j in range(3):V=ICO[3][0]*A([.175-.012*j,.180,.115]);V=V[:]*1.;V[:,2]=np.maximum(V[:,2],-.03);c=math.cos(s*.45);n=math.sin(s*.45);V=V@A([[c,0,-n],[0,1,0],[n,0,c]]).T+A([s*(.40+.045*j),.04,.36-.075*j]);g.add(T_(V),ICO[3][1],id=.4)
    arm=lambda P,r:g.add(T_(tube(A(P),A(r),12)[0]),tube(A(P),A(r),12)[1],id=.5)
    if raised:
        arm([(.44,.03,.28),(.62,-.10,.20),(.62,-.26,.38),(.58,-.30,.50)],[.085,.080,.070,.062]);arm([(-.44,.03,.28),(-.56,-.08,.02),(-.44,-.24,-.12),(-.36,-.30,-.10)],[.085,.075,.062,.050])
        g.add(T_(ICO[3][0]*A([.075,.075,.065])+A([.575,-.31,.52])),ICO[3][1],id=.5);t=np.linspace(0,1,12)[:,None];P=A([.63,-.30,-.95])+A([-.13,-.02,2.05])*t;g.add(T_(tube(P,.021,8)[0]),tube(P,.021,8)[1],id=.5);V,F=plank_([(0,0),(.050,.07),(.062,.13),(.030,.27),(0,.40),(-.030,.27),(-.062,.13),(-.050,.07)],.016);g.add(T_(V+A([.498,-.32,1.08])),F,id=.5)
    else:
        arm([(-.44,.03,.28),(-.56,-.10,.06),(-.30,-.30,.10),(-.18,-.33,.12)],[.085,.075,.062,.052]);arm([(.44,.03,.28),(.56,-.10,.04),(.24,-.31,-.02),(.10,-.34,-.04)],[.085,.075,.062,.052]);t=np.linspace(0,1,12)[:,None];P=A([-.36,-.37,.52])+A([.62,.02,-1.10])*t;g.add(T_(tube(P,.024,8)[0]),tube(P,.024,8)[1],id=.5)
        V,F=plank_([(-.05,-.10),(.05,-.12),(.20,-.21),(.27,-.10),(.29,.03),(.27,.15),(.18,.24),(.05,.12),(-.05,.10),(-.13,.05),(-.13,-.05)],.022);c,n=math.cos(.52),math.sin(.52);V=V@A([[c,0,-n],[0,1,0],[n,0,c]]).T;g.add(T_(V+A([-.33,-.38,.46])),F,id=.5)
    g.put('spirit',spirit('spirit'))
    V,F,u,v=sheet_(lambda u,v:np.stack([(.44+.18*v)*np.sin((u-.5)*3.9)+.03*np.sin(u*31+v*3),.10+.24*np.cos((u-.5)*3.9)*(1+.5*v)+.03*np.sin(u*24),.40-1.35*v-.05*np.sin(u*17)*v],-1),70,40);Geo().add(T_(V),F,a=u,id=.4).put('cloak',spirit('cloak',.62))
    e=Geo();[e.add(T_(ICO[2][0]*A([.036,.018,.015])+A([s*.094,-.150,.655])),ICO[2][1],id=.5) for s in(-1,1)];e.put('eyes',glow_('eyes',L_('#eafff4'),6.));V=ICO[3][0]*A([.165,.165,.225])+A([0,.035,.66]);Geo().add(T_(V),ICO[3][1],id=.5).put('dark',Mat('dark').end((.001,.006,.005),1.));shoot(f'{OUT}/_ghost{i}.png',420,620,210,330,ppt=250,ss_=2,spp=arg('spp',16),sat=1.05);say('done ghost',i)
