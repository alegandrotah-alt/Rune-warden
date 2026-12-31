# What the land is made of, and the light it stands in: one entry a biome (keys as in the game: act I crypt/bog, act II wood/frost, act III ember/dunes, the Rift)
from kit import *
L_=lin
LIGHT={ # sun: from the left, a little from the front, so a pillar has a bright, a middling and a dark side. rim: from behind on the right, in the colour of the place
 'crypt':dict(sun=(L_('#dfeaff'),3.3),rim=(L_('#5fa8ff'),2.2),sky=('#5a6f8c','#6a7c92','#171b26','#8aa6d0'),e=.75),
 'bog':  dict(sun=(L_('#eef2d8'),3.1),rim=(L_('#3fe0b0'),1.9),sky=('#4c6a5c','#5f7d6a','#131d1a','#7fc0a4'),e=.75),
 'wood': dict(sun=(L_('#ffe9bd'),4.0),rim=(L_('#9fe07a'),1.6),sky=('#6c8fa6','#7d9a86','#1b2618','#b8d890'),e=.80),
 'frost':dict(sun=(L_('#fff1e4'),2.6),rim=(L_('#6fc4ff'),2.2),sky=('#6f97cc','#86a2c8','#28384f','#a8d0ff'),e=.80),
 'ember':dict(sun=(L_('#ffe2c8'),3.0),rim=(L_('#ff6a2a'),2.4),sky=('#6c6068','#7c5e58','#3a1a12','#e88a5a'),e=.68),
 'dunes':dict(sun=(L_('#fff0d4'),3.5),rim=(L_('#ff9a5a'),1.8),sky=('#7f9cb8','#b89a78','#4a3018','#ffc890'),e=.75),
 'any':  dict(sun=(L_('#fff4e6'),3.3),rim=(L_('#8ab8ff'),2.2),sky=('#66788e','#7c8898','#20242c','#94a8c4'),e=.78),
 'rift': dict(sun=(L_('#ddd2ff'),3.0),rim=(L_('#ff5ad0'),2.3),sky=('#5a5690','#66588e','#1c1232','#a080f0'),e=.78)}
SUN=(-.75,-.42,.80);RIM=(.62,.86,.42)
def lit(b,k=1.,rs=True):l=LIGHT[b];sun(SUN,l['sun'][0],l['sun'][1]*k,3.5);sun(RIM,l['rim'][0],l['rim'][1]*k,6.,rs);sky(*[L_(c) for c in l['sky']],e=l['e']*k)
# ---- stone of any kind: big patches, fine grain, cracks, worn edges, dirt in the corners, and what grows on top
def rock_(name,c1,c2,hi=None,moss=None,mossy=(.52,.66),sc=1.,bump=.012,crack=.5,ro=(.55,.9),deep=None,fade=(-.25,-1.5),wet=0.,up=(.35,.75),band=None):
    M=Mat(name);a=M.noise(3.2*sc,5,.62);b=M.noise(17*sc,3,.62);cr=M.step(M.ao(.10),.15,.95);v=M.mul(M.cracks(4.6*sc,.030,M.n('ShaderNodeVectorMath',operation='ADD',i_0=M.co(),i_1=M.n('ShaderNodeVectorMath',operation='SCALE',i_0=M.n('ShaderNodeTexNoise',out='Color',i_Scale=5.*sc),i_Scale=.16))),M.step(a,.42,.56));col=M.mix(M.step(a,.34,.66),c2,c1);col=M.mix(M.mul(M.step(b,.45,.72),.45),col,tuple(A(c1)*1.45));col=M.mix(M.attr('id'),col,M.mix(1.,col,(.62,.64,.70),'MULTIPLY')) # every stone its own shade
    if band:w=M.math('SINE',M.add(M.mul(M.z(),band[0]),M.mul(a,band[1])));col=M.mix(M.step(w,-.2,.7),col,band[2])
    if hi:col=M.mix(M.mul(M.edge(.022),M.lerp(b,.25,.85)),col,hi)
    col=M.mix(M.mul(v,crack),col,tuple(A(c2)*.25));col=M.mix(cr,tuple(A(c2)*.28),col)
    if moss:col=M.mix(M.mul(M.step(M.up(),*up),M.step(M.add(a,M.mul(M.inv(cr),.25)),*mossy)),col,M.mix(M.noise(40,3),moss,tuple(A(moss)*1.8)))
    if deep:col=M.mix(M.step(M.z(),*fade),col,deep)
    return M.end(col,M.lerp(b,*ro),0,M.bump(M.math('SUBTRACT',M.add(M.mul(a,.8),M.mul(b,.55)),M.mul(v,.8*crack)),bump,.95),coat=wet,cr=.18)
def soil_(name,c1,c2,wet=0.,sc=1.,bump=.014,ro=(.7,.95),deep=None,speck=None):
    M=Mat(name);a=M.noise(4*sc,4,.65);b=M.noise(26*sc,2,.65);cr=M.step(M.ao(.08),.15,.95);col=M.mix(M.step(a,.35,.65),c2,c1);col=M.mix(M.mul(M.step(b,.5,.7),.6),col,tuple(A(c1)*1.7))
    if speck:col=M.mix(M.step(M.noise(60*sc,2,.5),.66,.72),col,speck)
    col=M.mix(cr,tuple(A(c2)*.3),col)
    if deep:col=M.mix(M.step(M.z(),-.2,-1.2),col,deep)
    return M.end(col,M.lerp(b,*ro) if not wet else M.lerp(b,.18,.5),0,M.bump(M.add(M.mul(a,.7),M.mul(b,.6)),bump,.95),coat=wet,cr=.10)
def leaf_(name,cols,thin=.35,ro=.6,sheen=.0): # every blade its own green, darker at the foot
    M=Mat(name);i=M.attr('id');u=M.attr('u');col=M.mix(M.step(i,.0,.55),cols[0],cols[1]);col=M.mix(M.step(i,.72,1.),col,cols[2]);col=M.mix(M.step(u,.0,.55),M.mix(1.,col,(.30,.32,.30),'MULTIPLY'),col);return M.end(col,ro,0,thin=thin,sheen=sheen)
def bark_(name,c1,c2,hi=None,moss=None,sc=1.):M=Mat(name);k=M.noise(16*sc,4,.62,vec=M.co((1,1,.22)));cr=M.step(M.ao(.06),.2,.95);col=M.mix(M.step(k,.35,.68),c2,c1);col=M.mix(M.mul(M.edge(.014),.6),col,hi) if hi else col;col=M.mix(M.mul(M.step(M.up(),.1,.7),M.step(M.noise(7,4),.46,.6)),col,moss) if moss else col;return M.end(M.mix(cr,tuple(A(c2)*.25),col),M.lerp(k,.5,.85),0,M.bump(k,.012,.95))
def glow_(name,c,e,c2=None):M=Mat(name);return M.end((0,0,0),.8,0,emit=c if c2 is None else M.mix(M.noise(6,4,.6),c,c2),es=e)
def bone_(name='bone',c1='#d8ccae',c2='#6a5a42'):M=Mat(name);k=M.noise(14,6,.62);cr=M.step(M.ao(.05),.2,.95);return M.end(M.mix(cr,tuple(A(L_(c2))*.35),M.mix(M.step(k,.36,.7),L_(c2),L_(c1))),M.lerp(k,.35,.7),0,M.bump(k,.006),sss=.15,sssr=(.5,.4,.25),scale=.03)
def metal_(name,c=(.18,.18,.20),rust=(.16,.055,.02),amt=.45,ro=(.32,.75),hi=(.55,.55,.58)):M=Mat(name);a=M.noise(9,7,.65);r=M.step(a,1-amt-.12,1-amt+.12);cr=M.step(M.ao(.05),.2,.95);col=M.mix(r,c,rust);col=M.mix(M.mul(M.edge(.012),M.inv(r)),col,hi);return M.end(M.mix(cr,(.01,.008,.008),col),M.lerp(r,*ro),M.inv(r),M.bump(M.add(a,M.mul(r,.6)),.006))
def ice_(name,c=(.30,.58,.78),deep=(.02,.10,.20),e=0.):M=Mat(name);a=M.noise(4,6,.6);v=M.cracks(5,.02);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.45);col=M.mix(M.step(a,.35,.7),deep,c);col=M.mix(M.mul(v,.6),col,(.85,.93,1.));return M.end(M.mix(M.mul(f,.7),col,(.75,.9,1.)),M.lerp(a,.06,.30),0,M.bump(M.add(a,M.mul(v,.4)),.008),sss=.5,sssr=(.1,.4,.6),scale=.08,coat=.8,cr=.05,emit=c,es=e)
def snow_(name,c=(.80,.87,.96),shade=(.42,.56,.78)):M=Mat(name);a=M.noise(5,7,.6);b=M.noise(55,3,.6);cr=M.step(M.ao(.12),.1,.95);return M.end(M.mix(cr,shade,M.mix(M.mul(M.step(a,.3,.6),.35),c,shade)),.62,0,M.bump(M.add(a,M.mul(b,.25)),.012),sss=.35,sssr=(.25,.4,.6),scale=.05,sheen=.15)
def sand_(name,c1,c2,rip=26):M=Mat(name);w=M.noise(2.2,4,.5);r=M.math('SINE',M.add(M.mul(M.n('ShaderNodeSeparateXYZ',out=1,i_0=M.n('ShaderNodeTexCoord',out='Object')),rip),M.add(M.mul(M.n('ShaderNodeSeparateXYZ',out=0,i_0=M.n('ShaderNodeTexCoord',out='Object')),rip*.35),M.mul(w,9.))));b=M.noise(70,3,.6);cr=M.step(M.ao(.10),.15,.95);col=M.mix(M.step(w,.35,.65),c2,c1);col=M.mix(M.mul(M.step(r,-.3,.9),.28),col,tuple(A(c1)*1.35));return M.end(M.mix(cr,tuple(A(c2)*.35),col),.85,0,M.bump(M.add(M.mul(r,.35),M.mul(b,.18)),.012),sheen=.1)
def glass_(name,c,e,base=(.02,.01,.05),sc=5.): # crystal: dark body, light that lives inside it
    M=Mat(name);a=M.noise(sc,5,.6,dist=.6);f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.35);v=M.cracks(sc*1.1,.05);return M.end(M.mix(M.step(a,.4,.7),base,tuple(A(c)*.35)),M.lerp(a,.05,.28),0,M.bump(a,.006),coat=1.,cr=.04,emit=c,es=M.mul(M.add(M.mul(f,.9),M.add(M.mul(v,.8),M.mul(M.step(a,.52,.75),.6))),e))
def water_(name,c,deep,ro=.07):M=Mat(name);a=M.noise(5,4,.5);return M.end(M.mix(M.step(a,.3,.7),deep,c),ro,0,M.bump(M.add(a,M.mul(M.noise(18,3),.4)),.006),coat=1.,cr=.03,spec=.8)

# ---- the ground: one plate a hex, and between two plates a joint where the place shows what it is (grass, lava, ice, light). attribute j: 0 plate, 1 joint
def ground_(name,c1,c2,j1,j2,hi=None,ro=(.55,.88),jro=.9,crack=.5,patch=None,pat=(.52,.64),glow=None,ge=0.,bump=.010,wet=0.,sc=1.,line=None,sheen=0.,sss=0.,grit=.35):
    M=Mat(name);j=M.attr('j');a=M.noise(2.6*sc,5,.6);b=M.noise(19*sc,3,.6);cr=M.step(M.ao(.09),.10,.95);v=M.mul(M.cracks(3.2*sc,.022,M.n('ShaderNodeVectorMath',operation='ADD',i_0=M.co(),i_1=M.n('ShaderNodeVectorMath',operation='SCALE',i_0=M.n('ShaderNodeTexNoise',out='Color',i_Scale=6.*sc),i_Scale=.14))),M.step(a,.44,.56));f=M.noise(1.3,2,.5)
    col=M.mix(M.step(a,.36,.64),c2,c1);col=M.mix(M.mul(M.step(b,.42,.74),grit),col,tuple(A(c1)*1.35));col=M.mix(M.attr('id'),col,M.mix(1.,col,(.70,.73,.80),'MULTIPLY'));col=M.mix(M.mul(M.attr('d'),M.lerp(a,.35,1.)),col,M.mix(1.,col,(.42,.42,.40),'MULTIPLY'))
    if patch:col=M.mix(M.mul(M.step(M.add(a,M.mul(b,.18)),*pat),.85),col,M.mix(M.step(b,.35,.7),tuple(A(patch)*.7),tuple(A(patch)*1.35)))
    if hi:col=M.mix(M.mul(M.attr('e'),M.mul(M.step(b,.40,.72),.55)),col,hi) # the worn rim of the plate
    col=M.mix(M.mul(v,crack),col,tuple(A(c2)*.22))
    if line is not None:col=M.mix(M.mul(M.attr('l'),.8),col,line)
    J=M.mix(M.step(b,.3,.7),j2,j1);col=M.mix(j,col,J);col=M.mix(cr,M.mix(j,tuple(A(c2)*.35),tuple(A(j2)*.4)),col);k={}
    if glow:k=dict(emit=M.mix(M.step(b,.3,.75),glow[0],glow[1]),es=M.mul(M.math('POWER',M.attr('g'),2.2),M.mul(M.lerp(b,.55,1.25),M.mul(M.lerp(M.step(f,.44,.62),.10,1.),ge)))) # not everywhere the same: some stretches have gone cold
    return M.end(col,M.lerp(j,M.lerp(b,*ro),jro),0,M.bump(M.math('SUBTRACT',M.add(M.mul(a,.5),M.mul(b,.5)),M.mul(v,.9*crack)),bump,.9),coat=wet if not wet else M.lerp(j,wet*.35,wet),cr=.08,sheen=sheen,sss=sss,sssr=(.3,.45,.6),scale=.05,**k)

def pool_(name,c,deep,vein,ro=.06,e=0.,gl=None): # still water: dark below, light that wanders over it (attribute c, the same at every edge of the tile, so lakes have no joints)
    M=Mat(name);w=M.attr('c');k={}
    if gl:k=dict(emit=gl,es=M.mul(M.math('POWER',w,2.),e))
    return M.end(M.mix(M.mul(M.math('POWER',w,2.),.55),M.mix(M.attr('d'),deep,c),vein),ro,0,coat=1.,cr=.03,spec=.8,**k)
def cap_(name,c,g,e): # a mushroom that shines from below
    M=Mat(name);a=M.noise(30,3);u=M.up();return M.end(M.mix(M.step(a,.4,.65),c,tuple(A(c)*1.6)),.35,0,sss=.4,scale=.05,coat=.5,emit=g,es=M.mul(M.step(u,.75,-.1),e))

def fire_(name,c=((1.,.62,.16),(1.,.20,.02),(.55,.03,.004)),e=1.5): # u: 0 at the foot, 1 at the tip; the middle of a tongue is hotter than its rim
    M=Mat(name);u=M.attr('u');f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.5);h=M.add(M.mul(u,.75),M.mul(f,.55));col=M.mix(M.step(h,.15,.55),c[0],c[1]);col=M.mix(M.step(h,.55,1.05),col,c[2]);return M.end((0,0,0),.9,0,emit=col,es=M.mul(M.lerp(M.step(h,.2,1.1),1.,.45),e))
def lava_(name,e=1.):M=Mat(name);a=M.noise(9,4,.6,dist=.8);k=M.step(a,.38,.66);return M.end((.02,.008,.006),.7,0,M.bump(a,.008),emit=M.mix(k,(.62,.035,.004),(1.,.34,.03)),es=M.mul(M.lerp(k,.55,1.5),e))

def masonry_(name,c1,c2,mort=.10,hi=None,moss=None,ro=(.6,.92),bump=.012,vary=.45,asp=2.1,deep=None,round_=0.): # cut stone in courses. attributes: a along the wall in stones, b up it in courses
    M=Mat(name);a,b=M.attr('a'),M.attr('b');row=M.math('FLOOR',b);x=M.add(a,M.mul(M.math('FLOORED_MODULO',row,2.),.5));fx=M.math('FRACT',x);fy=M.math('FRACT',b);ex=M.mul(M.math('MINIMUM',fx,M.inv(fx)),asp);ey=M.math('MINIMUM',fy,M.inv(fy));e=M.math('MINIMUM',ex,ey);n=M.noise(7,4,.6);f=M.noise(38,3,.6);e=M.add(e,M.mul(M.math('SUBTRACT',f,.5),.09));w=M.step(e,.0,mort)
    h=M.n('ShaderNodeTexWhiteNoise',out='Value',noise_dimensions='2D',i_Vector=M.n('ShaderNodeCombineXYZ',i_0=M.math('FLOOR',x),i_1=row,i_2=0.));cr=M.step(M.ao(.10),.12,.95);col=M.mix(M.step(n,.35,.65),c2,c1);col=M.mix(M.mul(h,vary),col,M.mix(1.,col,(.50,.52,.58),'MULTIPLY'));col=M.mix(M.mul(M.step(h,.8,1.),.35),col,tuple(A(c1)*1.5))
    if hi:col=M.mix(M.mul(M.mul(M.step(e,mort*2.6,mort*.9),w),.35),col,hi)
    col=M.mix(w,tuple(A(c2)*.30),col);col=M.mix(cr,tuple(A(c2)*.30),col)
    if moss:col=M.mix(M.mul(M.step(M.add(n,M.mul(M.up(),.18)),.56,.68),.8),col,moss)
    if deep:col=M.mix(M.step(M.z(),.55,-.05),col,deep)
    return M.end(col,M.lerp(f,*ro),0,M.bump(M.add(M.mul(w,.7),M.add(M.mul(n,.25),M.mul(f,.25))),bump,.95))
def slate_(name,c1,c2,hi): # roof slates, attributes as above
    M=Mat(name);a,b=M.attr('a'),M.attr('b');row=M.math('FLOOR',b);x=M.add(a,M.mul(M.math('FLOORED_MODULO',row,2.),.5));fx=M.math('FRACT',x);fy=M.math('FRACT',b);h=M.n('ShaderNodeTexWhiteNoise',out='Value',noise_dimensions='2D',i_Vector=M.n('ShaderNodeCombineXYZ',i_0=M.math('FLOOR',x),i_1=row,i_2=0.));n=M.noise(9,4,.6);g=M.math('MINIMUM',M.mul(M.math('MINIMUM',fx,M.inv(fx)),5.),1.);col=M.mix(h,c2,c1);col=M.mix(M.mul(M.step(n,.5,.72),.5),col,hi);col=M.mix(M.mul(M.step(fy,.16,.0),.8),col,tuple(A(c2)*.25));col=M.mix(M.step(g,.35,.0),col,tuple(A(c2)*.3));return M.end(col,M.lerp(h,.35,.6),0,M.bump(M.add(M.mul(M.inv(fy),.9),M.mul(g,.35)),.022,.95),coat=.25,cr=.3)
