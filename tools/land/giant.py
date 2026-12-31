# The giant that walks behind the island while the omen "March of Giants" rules: sculpted, lit from behind, its feet lost in the haze.
#   python giant.py [out=/tmp/land/omens] [spp=24]
from kit import *
from stuff import *
import kit
from props import ell2
OUT=arg('out','/tmp/land/omens');a=math.asin(SE) if SE<1 else .6
def Q(V):V=A(V,float);return np.stack([V[:,0],V[:,1]*math.cos(a)+V[:,2]*math.sin(a),-V[:,1]*math.sin(a)+V[:,2]*math.cos(a)],1) # turned to look at us
os.makedirs(OUT,exist_ok=True);fresh();q=np.random.RandomState(4);kit.shift(q)
sun((-.80,.62,.75),L_('#ffb070'),7.5,5.);sun((.92,.70,.30),L_('#ff7a3a'),4.2,6.);sun((-.35,-.9,.5),L_('#c89a80'),.42,20.,False);sky(L_('#7a5240'),L_('#a06a48'),L_('#1c100c'),L_('#ffb070'),.42)
def body(p):
    P=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);d=ell(P,(0,.06,-1.16),(.92,.46,.62));d=smin(d,ell(P,(.80,.05,-.78),(.42,.38,.36)),.20);d=smin(d,cap(P,(0,.10,-.55),(.62,.08,-.62),.22,.20),.18);d=smin(d,cap(P,(0,.06,-.60),(0,.0,-.24),.30,.26),.12) # chest, shoulders, neck
    d=smin(d,cap(P,(1.02,.02,-.86),(1.20,-.06,-1.60),.27,.22),.14);h=ell(P,(0,-.02,.02),(.300,.330,.360));h=smin(h,ell(P,(0,-.16,-.20),(.205,.215,.165)),.08);h=smin(h,cap(P,(.03,-.312,.085),(.215,-.225,.120),.060,.046),.04);h=smin(h,cap(P,(0,-.31,.06),(0,-.385,-.075),.034,.056),.03);h=smin(h,ell(P,(.165,-.215,-.055),(.075,.085,.060)),.05);h=smax(h,-ell(P,(.118,-.335,.022),(.070,.070,.040)),.018);h=smax(h,-cap(P,(0,-.40,-.170),(.120,-.30,-.178),.013),.012);h=smin(h,cap(P,(.055,-.345,-.215),(.066,-.375,-.120),.020,.007),.012) # a face with tusks
    d=smin(d,h,.07);return d
v,F=sculpt(body,(-1.62,-.62,-1.78),(1.62,.62,.46),.021);skin=rock_('hide',L_('#5a463c'),L_('#2c211d'),hi=L_('#8a6e5c'),crack=.55,sc=1.1,bump=.020);Geo().add(Q(v),F,id=.4).put('giant',skin)
g=Geo()
for s in(-1,1): # horns that sweep out and up
    t=np.linspace(0,1,26);P=np.stack([s*(.235+.62*np.sin(t*1.75)*1.02),.03+.10*np.sin(t*3),.17+.10*t+.78*t**2.1],1);R=.105*(1-t)**.72+.004;V,F=tube(P,R*(1+.05*np.sin(t*70)),12);g.add(Q(V),F,id=q.rand())
g.put('horns',bone_('horn','#a8906a','#3a2c20'));m=Geo()
for i in range(120): # a mane and a beard of heavy strands
    if i<78:x=q.uniform(-.27,.27);p0=A([x,.10+.16*q.rand(),.30-.55*abs(x)+q.uniform(-.05,.02)]);e=p0+A([x*1.5+q.normal(0,.05),.30,-.62-q.rand()*.35]);r=.024
    else:x=q.uniform(-.17,.17);p0=A([x,-.30+abs(x)*.5,-.235-.05*q.rand()]);e=p0+A([x*.25+q.normal(0,.02),-.02,-.34-.30*(1-abs(x)*4)*q.uniform(.7,1.)]);r=.021
    t=np.linspace(0,1,9)[:,None];P=p0+(e-p0)*t+A([0,-.06,.05])*np.sin(t*pi);V,F=tube(P,r*(1-.8*t[:,0]**2),6);m.add(Q(V),F,id=q.rand())
m.put('mane',leaf_('mane',[L_('#4a3428'),L_('#2a1c16'),L_('#6a4a36')],thin=.1,ro=.8));e=Geo();[e.add(Q(ell2((s*.118,-.300,.024),(.042,.026,.018),2)[0]),ell2((0,0,0),(1,1,1),2)[1],id=.5) for s in(-1,1)];e.put('eyes',glow_('eyes',L_('#ff9a30'),5.,L_('#ffe6a0')))
for s in(-1,1):lamp(Q(A([[s*.118,-.44,.03]]))[0],lin('#ff8a30'),.55,.03)
k=Geo() # plates of iron on the shoulders, a chain across the chest
for s in(-1,1):
    for i in range(3):V,F=lathe([(.0,.0),(.20,-.02),(.34-.03*i,-.10),(.40-.03*i,-.22),(.37-.03*i,-.22),(.31,-.11),(0,-.03)],30);V=V@A([[math.cos(s*.55),0,-math.sin(s*.55)],[0,1,0],[math.sin(s*.55),0,math.cos(s*.55)]]).T*A([1,.95,1])+A([s*(.80+.05*i),.03,-.40-.13*i]);k.add(Q(V),F,id=q.rand())
    for i in range(3):k.add(Q(horn((s*(.72+.16*i),-.05,-.40-.05*i),(s*.35,-.1,1),.24-.03*i,.045)[0]),horn((0,0,0),(0,0,1),.2,.04)[1],id=q.rand())
k.put('iron',metal_('iron',c=(.10,.095,.10),amt=.5));p=f'{OUT}/giants.png';shoot(p,720,720,360,315,ppt=250,ss_=2,spp=arg('spp',24),sat=1.)
from PIL import Image
im=np.asarray(Image.open(p)).astype(np.float32)/255;al=im[...,3];y=np.linspace(0,1,720)[:,None];hz=lin('#8a6048');H=np.array([0x9a,0x68,0x4a],np.float32)/255;f=np.clip((y-.30)/.62,0,1)**1.2;rgb=im[...,:3]*(1-.72*f[...,None])+H*(.72*f[...,None]);rgb=rgb*(1-.16)+H*.16;al=al*(1-np.clip((y-.62)/.34,0,1)**1.4)
from scipy.ndimage import gaussian_filter as gf
gl=np.zeros((720,720),np.float32);[gl.__setitem__((slice(int(315-250*.024)-5,int(315-250*.024)+5),slice(int(360+s*29)-10,int(360+s*29)+10)),1.) for s in(-1,1)];b=np.clip(gf(gl,14)*4.2,0,.85)*(al>.02);G=np.array([1.,.62,.24],np.float32);A2=al+b*(1-al);k2=(b/np.maximum(A2,1e-4))[...,None]*.8;rgb=rgb*(1-k2)+G*k2
Image.fromarray((np.clip(np.dstack([rgb,A2]),0,1)*255+.5).astype('uint8'),'RGBA').save(p);say('done giants')
