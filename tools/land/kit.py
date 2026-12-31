# The land's toolbox, in Blender (as a Python module, no window): everything the island is made of is built here from numbers.
#   python3.13 -m venv v && . v/bin/activate && pip install bpy OpenEXR scikit-image scipy pillow
# One unit is a hex spacing (T in the game). x right, y away from who looks, z up. The board is seen without perspective from the height
# at which it is squashed by .62 (VY in the game), so a tile rendered here lies exactly under what the game draws.
import bpy,numpy as np,math,sys,os,time,json
from math import pi
from scipy.ndimage import map_coordinates
A=np.asarray;SE=.62;CE=math.sqrt(1-SE*SE);RH=1/math.sqrt(3);PPT=224;T0=time.time()
def say(*a):print(f'{time.time()-T0:6.1f}',*a,flush=True)
def unit(v):v=A(v,float);return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def ss(a,b,x):t=np.clip((A(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def lin(h): # '#rrggbb' as light
    c=A([int(h[i:i+2],16) for i in(1,3,5)])/255;return tuple(float(x) for x in np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
# ---- noise that never shows a grid
_L={}
def noise(P,scale,seed=0,oct=4,gain=.5):
    P=A(P,float);o=0;a=1.;s=0
    for i in range(oct):
        k=(seed,i)
        if k not in _L:_L[k]=np.random.RandomState((seed*31+i)%2**31).rand(32,32,32).astype(np.float32)*2-1
        th=.6+i*1.1;c,d=math.cos(th),math.sin(th);q=np.stack([P[...,0]*c-P[...,1]*d,P[...,0]*d+P[...,1]*c,P[...,2] if P.shape[-1]>2 else np.zeros(P.shape[:-1])],-1);q=(q*scale*2**i+seed*3.71+i*5.13).reshape(-1,3).T
        f=np.floor(q);r=q-f;q=f+r*r*(3-2*r);o=o+a*map_coordinates(_L[k],q,order=1,mode='grid-wrap').reshape(P.shape[:-1]);s+=a;a*=gain
    return o/s*1.7
# ---- a heap of geometry: many pieces, one object. every point may carry numbers for the stuff it is made of (id: one a piece, u: along it, g: glow)
class Geo:
    def __init__(s):s.v=[];s.f=[];s.n=0;s.a={}
    def add(s,v,f,**at):
        v=A(v,np.float32).reshape(-1,3);k=len(v)
        if k==0:return s
        for q in(f if isinstance(f,list) else [f]):
            q=A(q);s.f.append(q+s.n) if q.size else None
        for n in set(s.a)|set(at):
            if n not in s.a:s.a[n]=[np.zeros(s.n,np.float32)] if s.n else []
            s.a[n].append(np.broadcast_to(A(at.get(n,0),np.float32),(k,)))
        s.v.append(v);s.n+=k;return s
    def join(s,o):
        if o.n:s.add(np.concatenate(o.v),[q for q in o.f],**{k:np.concatenate(v) for k,v in o.a.items()})
        return s
    def pts(s):return np.concatenate(s.v)
    def map(s,fn):s.v=[fn(np.concatenate(s.v)).astype(np.float32)];s.a={k:[np.concatenate(v)] for k,v in s.a.items()};return s
    def put(s,name,mat,smooth=True,bevel=0,sub=0,ang=.6,shadow=True):
        if not s.n:return None
        v=np.concatenate(s.v);m=bpy.data.meshes.new(name);fl=[q.reshape(-1) for q in s.f];lt=np.concatenate([np.full(len(q),q.shape[1],np.int32) for q in s.f]);li=np.concatenate(fl).astype(np.int32)
        m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(len(li));m.loops.foreach_set('vertex_index',li);m.polygons.add(len(lt));m.polygons.foreach_set('loop_start',np.concatenate([[0],np.cumsum(lt)[:-1]]).astype(np.int32))
        try:m.polygons.foreach_set('loop_total',lt)
        except Exception:pass
        m.polygons.foreach_set('use_smooth',np.full(len(lt),bool(smooth)));m.update(calc_edges=True);m.validate()
        for k,a in s.a.items():
            q=m.attributes.new(k,'FLOAT','POINT');a=np.concatenate(a).astype(np.float32)
            if len(a)==len(q.data):q.data.foreach_set('value',a)
        o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
        for q in(mat if isinstance(mat,(list,tuple)) else [mat]):m.materials.append(q)
        if bevel:b=o.modifiers.new('bv','BEVEL');b.width=bevel;b.segments=2;b.limit_method='ANGLE';b.angle_limit=ang;b.harden_normals=False
        if sub:b=o.modifiers.new('sub','SUBSURF');b.levels=b.render_levels=sub
        o.visible_shadow=shadow;return o
# ---- hexes. L: a corner points at who looks (phone held sideways), P: a flat side does (upright)
ROUND=[0] # 1: a small round isle in place of a hex
def corners(o,R=RH):
    if ROUND[0]:a=np.linspace(0,2*pi,12,endpoint=False)+.13;return np.stack([np.cos(a),np.sin(a)],1)*(R*(.86+.07*np.sin(a*3+ROUND[0])+.05*np.sin(a*2+ROUND[0]*2.1)))[:,None]
    a=np.radians((90 if o=='L' else 0)+60*np.arange(6));return np.stack([np.cos(a)*R,np.sin(a)*R],1)
def inside(p,o):
    if ROUND[0]:p=A(p)[...,:2];a=np.arctan2(p[...,1],p[...,0]);return RH*(.86+.07*np.sin(a*3+ROUND[0])+.05*np.sin(a*2+ROUND[0]*2.1))*.985-np.linalg.norm(p,axis=-1)
    a=np.radians((0 if o=='L' else 30)+60*np.arange(6));n=np.stack([np.cos(a),np.sin(a)],1);return .5-(A(p)[...,:2]@n.T).max(-1) # how far from the edge, inwards
def ringpts(o,m,R=RH):
    if ROUND[0]:a=np.linspace(0,2*pi,m,endpoint=False);return np.stack([np.cos(a),np.sin(a)],1)*(R*(.86+.07*np.sin(a*3+ROUND[0])+.05*np.sin(a*2+ROUND[0]*2.1)))[:,None]
    c=corners(o,R);t=np.linspace(0,6,m,endpoint=False);i=t.astype(int);f=(t-i)[:,None];return c[i]*(1-f)+c[(i+1)%6]*f
def quads(n,m,close=True,flip=False): # rings of m points, n of them
    i=np.arange(n-1)[:,None]*m;j=np.arange(m if close else m-1)[None];k=(j+1)%m;q=np.stack([i+j,i+k,i+m+k,i+m+j],-1).reshape(-1,4);return q[:,::-1] if flip else q
def disc(o,fn,n=56,m=228,R=RH,z0=None): # the top of a tile: fn(x,y,e) is its height, e how far from the edge
    s=np.linspace(0,1,n)**.8;P=(s[:,None,None]*ringpts(o,m,R)[None]).reshape(-1,2);e=inside(P,o);z=fn(P[:,0],P[:,1],e);v=np.concatenate([P,z[:,None]],1);return v,quads(n,m)
def clip(poly,n,d): # keeps the side where p.n<d
    o=[];k=len(poly)
    for i in range(k):
        a,b=poly[i],poly[(i+1)%k];x,y=a@n-d,b@n-d
        if x<=0:o.append(a)
        if x*y<0:o.append(a+(b-a)*(x/(x-y)))
    return A(o)
def cells(o,cnt,q,gap=.012,R=RH,relax=2,seeds=None,poly=None): # a hex broken into plates that leave gaps
    H=corners(o,R) if poly is None else poly;S=seeds
    if S is None:
        S=[]
        while len(S)<cnt:
            p=q.uniform(-R,R,2)
            if (inside(p,o)>-.02 if poly is None else True):S.append(p)
        S=A(S)
    for r in range(relax+1):
        C=[]
        for i,p in enumerate(S):
            c=H.copy()
            for j,w in enumerate(S):
                if j==i or len(c)<3:continue
                d=w-p;l=np.linalg.norm(d);d/=l+1e-9;c=clip(c,d,(p@d+w@d)/2)
            C.append(c)
        if r<relax:S=A([c.mean(0) if len(c)>2 else p for c,p in zip(C,S)])
    o_=[]
    for c in C:
        if len(c)<3:continue
        k=len(c);ok=c
        for i in range(k):
            a,b=c[i],c[(i+1)%k];d=b-a;n=A([d[1],-d[0]])/(np.linalg.norm(d)+1e-9);ok=clip(ok,n,a@n-gap/2) if len(ok)>2 else ok
        if len(ok)>2:
            g=[ok[0]]
            for p in ok[1:]:
                if np.linalg.norm(p-g[-1])>.006:g.append(p)
            if np.linalg.norm(g[0]-g[-1])<=.006:g=g[:-1]
            if len(g)>2:o_.append(A(g))
    return o_
def prism(poly,z0,z1,bev=.012,tilt=(0,0),bot=True,grow=0.,seg=2): # a plate or a pillar: rounded at the top. tilt: how its top leans
    p=A(poly,float);c=p.mean(0);k=len(p);R=[];nb=seg if bev else 0
    def ring(s,z):return np.concatenate([c+(p-c)*s,np.full((k,1),z)],1)
    r=np.linalg.norm(p-c,axis=1).mean()+1e-9;R.append(ring(1+grow,z0))
    for i in range(nb+1):
        a=i/max(1,nb)*pi/2;R.append(ring(1-(1-math.cos(a))*bev/r,z1-bev*(1-math.sin(a))))
    V=np.stack(R);V[1:,:,2]+=(V[1:,:,0]-c[0])*tilt[0]+(V[1:,:,1]-c[1])*tilt[1];n=len(R);F=[quads(n,k),(np.arange(k)+(n-1)*k)[None]]
    if bot:F.append(np.arange(k)[::-1][None])
    return V.reshape(-1,3),F
def ico(n=2):
    t=(1+5**.5)/2;V=unit(A([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],float));F=A([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
    for _ in range(n):
        E={};V=list(V);G=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E:V.append(unit((V[a]+V[b])/2));E[k]=len(V)-1
            return E[k]
        for a,b,c in F:x,y,z=mid(a,b),mid(b,c),mid(c,a);G+=[(a,x,z),(b,y,x),(c,z,y),(x,y,z)]
        V=A(V);F=A(G)
    return V,F
ICO={n:ico(n) for n in(1,2,3)}
def rock(c,r,q,n=2,cuts=9,rough=.10,sit=.25): # a boulder: a ball with planes cut off, then weathered. r: half sizes
    V,F=ICO[n];V=V.copy();N=unit(q.normal(0,1,(cuts,3)));D=q.uniform(.55,.86,cuts)
    for a,d in zip(N,D):k=V@a-d;V-=np.where(k>0,k,0)[:,None]*a
    V=V*(1+rough*noise(V,1.7,q.randint(99),3))[:,None];th=q.uniform(0,6.28);R=A([[math.cos(th),-math.sin(th),0],[math.sin(th),math.cos(th),0],[0,0,1]]);r=np.broadcast_to(A(r,float),(3,));return (V@R.T)*r+A(c,float)+A([0,0,r[2]*(1-sit*2)*.5]),F
def tube(P,r,k=6,cap=True): # a root, a vine, a branch: along P, r thick
    P=A(P,float);n=len(P);r=np.broadcast_to(A(r,float),(n,));D=unit(np.gradient(P,axis=0));u=np.where(np.abs(D[:,2:3])<.9,A([[0,0,1.]]),A([[1.,0,0]]));X=unit(np.cross(D,u));Y=np.cross(D,X);a=np.linspace(0,2*pi,k,endpoint=False)
    V=P[:,None]+r[:,None,None]*(X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None]);F=[quads(n,k)]
    if cap:F+=[(np.arange(k)+(n-1)*k)[None],np.arange(k)[::-1][None]]
    return V.reshape(-1,3),F
def blades(P,h,w,q,lean=.5,wind=(0,0),m=5,n=None): # grass, reeds: every one a bent strip. P: where, h: how high, w: how wide
    P=A(P,float).reshape(-1,3);k=len(P);h=np.broadcast_to(A(h,float),(k,));w=np.broadcast_to(A(w,float),(k,));a=q.uniform(0,2*pi,k);t=np.linspace(0,1,m);d=np.stack([np.cos(a),np.sin(a)],1);l=q.uniform(.15,1,k)*lean;B=d*l[:,None]+A(wind)[None];s=np.stack([-d[:,1],d[:,0]],1)*(q.uniform(-1,1,k)[:,None]*.3+.0)+np.stack([np.ones(k),np.zeros(k)],1);s=unit(s)
    x=P[:,None,:2]+B[:,None]*(h[:,None]*t[None]**2)[...,None];z=P[:,None,2]+h[:,None]*(t[None]-.35*(np.linalg.norm(B,axis=1)[:,None])*t[None]**2);c=np.concatenate([x,z[...,None]],-1);W=(w[:,None]*(1-t[None]**1.6)*.5+1e-5)[...,None];S=np.concatenate([s,np.zeros((k,1))],1)[:,None]
    V=np.stack([c-S*W,c+S*W],2).reshape(-1,3);b=np.arange(m-1);f=np.stack([b*2,b*2+1,b*2+3,b*2+2],1);F=(np.arange(k)[:,None,None]*m*2+f[None]).reshape(-1,4);return V,F,np.repeat(q.rand(k),m*2),np.tile(np.repeat(t,2),k)
def leaves(P,N,l,w,q,fold=.3,curl=.3,m=4): # flat things that lie or hang: P where, N which way they look
    P=A(P,float).reshape(-1,3);k=len(P);N=unit(np.broadcast_to(A(N,float),(k,3)));l=np.broadcast_to(A(l,float),(k,))*q.uniform(.7,1.3,k);D=unit(np.cross(N,unit(q.normal(0,1,(k,3)))));X=np.cross(D,N);t=np.linspace(0,1,m);pr=np.sin(pi*np.clip(t,0,1)**.8)**.8;pr[0]=.08;pr[-1]=0
    c=P[:,None]+D[:,None]*(l[:,None]*(t-.5))[...,None]+N[:,None]*(curl*l[:,None]*(t-.5)**2)[...,None];W=(w*l[:,None]*pr)[...,None];V=np.stack([c-X[:,None]*W+N[:,None]*W*fold,c,c+X[:,None]*W+N[:,None]*W*fold],2).reshape(-1,3);b=[(i*3+j,i*3+j+1,(i+1)*3+j+1,(i+1)*3+j) for i in range(m-1) for j in range(2)];return V,(np.arange(k)[:,None,None]*m*3+A(b)[None]).reshape(-1,4),np.repeat(q.rand(k),m*3)
def horn(p,d,l,r,bend=(0,0,0),n=7,k=7):t=np.linspace(0,1,n)[:,None];return tube(A(p,float)+unit(d)*l*t+A(bend,float)*l*t*t,r*(1-t[:,0])+r*.02,k)
def crystal(p,d,l,r,q,k=6): # a pillar with a slanted point
    d=unit(d);x=unit(np.cross(d,[.3,.9,.1]));y=np.cross(d,x);a=np.linspace(0,2*pi,k,endpoint=False)+q.uniform(0,1);w=q.uniform(.72,1.15,k);c=np.stack([np.cos(a)*w,np.sin(a)*w],1);p=A(p,float);tip=p+d*l+x*r*q.uniform(-.4,.4)+y*r*q.uniform(-.4,.4);sh=l*q.uniform(.66,.82,k)
    V=[p+(x*c[i,0]+y*c[i,1])*r*.86 for i in range(k)]+[p+d*sh[i]+(x*c[i,0]+y*c[i,1])*r for i in range(k)]+[tip];F=[A([(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]),A([(k+i,k+(i+1)%k,2*k) for i in range(k)])];return A(V),F
def lathe(P,n=40,c=(0,0,0),wob=None):P=A(P,float);a=np.linspace(0,2*pi,n,endpoint=False);V=np.stack([P[:,0][:,None]*np.cos(a),P[:,0][:,None]*np.sin(a),np.repeat(P[:,1][:,None],n,1)],-1);V=V if wob is None else wob(V);return V.reshape(-1,3)+A(c,float),[quads(len(P),n)]
def box(c,h,yaw=0,R=None):V=A([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*A(h,float);a,b=math.cos(yaw),math.sin(yaw);V=V@(A([[a,b,0],[-b,a,0],[0,0,1]]) if R is None else A(R).T);return V+A(c,float),A([(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
def sculpt(f,lo,hi,h=.012): # a formula turned into a skin
    from skimage.measure import marching_cubes as mc
    lo,hi=A(lo,float),A(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1;X=np.stack(np.meshgrid(*[np.linspace(lo[i],lo[i]+h*(n[i]-1),n[i],dtype=np.float32) for i in range(3)],indexing='ij'),-1);D=np.concatenate([f(X[i:i+24]) for i in range(0,n[0],24)],0);V,F,_,_=mc(D,0.,spacing=(h,h,h));return V+lo,F[:,::-1]
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ell(p,c,r):q=p-A(c,np.float32);r=np.broadcast_to(A(r,np.float32),(3,));a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/(r*r),axis=-1);return a*(a-1)/np.maximum(b,1e-6)
def cap(p,a,b,r0,r1=None):a,b=A(a,np.float32),A(b,np.float32);r1=r0 if r1 is None else r1;h=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-h[...,None]*(b-a),axis=-1)-(r0+(r1-r0)*h)
def rbox(p,c,h,r=.01):q=p-A(c,np.float32);d=np.abs(q)-(A(h,np.float32)-r);return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-r
def branch(p,d,l,r,dep,q,up=.18,kink=.34,n=9,fork=(2,3),shrink=.72,k=8,o=None,tips=None): # wood that divides
    o=Geo() if o is None else o;tips=[] if tips is None else tips;p=A(p,float);d=unit(d);P=[p]
    for i in range(n-1):d=unit(d+q.normal(0,kink/n**.5,3)+A([0,0,up/n*2]));P.append(P[-1]+d*l/(n-1))
    P=A(P);t=np.linspace(0,1,n);o.add(*tube(P,r*(1-.42*t)*(1+.10*np.sin(t*17+q.uniform(0,6))),max(5,k)),id=q.rand())
    if dep<=0:o.add(*horn(P[-1],d,l*.35,r*.6,k=max(5,k)),id=q.rand());tips.append((P[-1],d));return o,tips
    for i in range(q.randint(fork[0],fork[1]+1)):
        x=unit(np.cross(d,q.normal(0,1,3)));branch(P[-1] if i<2 else P[int(n*.55)],unit(d+x*q.uniform(.45,.85)),l*shrink*q.uniform(.8,1.15),r*.60*q.uniform(.85,1.1),dep-1,q,up,kink,n,fork,shrink,k-1,o,tips)
    return o,tips
# ---- stuffs
OFF=A([0.,0.,0.])
def shift(q):OFF[:]=q.uniform(-40,40,3)
class Mat:
    def __init__(s,name):
        M=bpy.data.materials.new(name)
        if not M.node_tree:M.use_nodes=True
        s.m=M;s.t=M.node_tree;s.t.nodes.clear()
    def n(s,ty,out=0,**k):
        q=s.t.nodes.new(ty)
        for a,b in k.items():
            if a.startswith('i_'):s.put(q.inputs[int(a[2:]) if a[2:].isdigit() else a[2:].replace('_',' ')],b)
            else:setattr(q,a,b)
        return q if out is None else q.outputs[out]
    def put(s,i,b):
        if hasattr(b,'is_output'):s.t.links.new(b,i)
        elif isinstance(b,(tuple,list,np.ndarray)) and len(b)==3 and i.type=='RGBA':i.default_value=(*[float(x) for x in b],1)
        else:i.default_value=b
    def math(s,op,a,b=0,c=0,clamp=False):return s.n('ShaderNodeMath',operation=op,use_clamp=clamp,i_0=a,i_1=b,i_2=c)
    def add(s,a,b):return s.math('ADD',a,b)
    def mul(s,a,b):return s.math('MULTIPLY',a,b)
    def inv(s,a):return s.math('SUBTRACT',1.,a)
    def step(s,x,a,b):return s.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP',i_Value=x,i_From_Min=a,i_From_Max=b)
    def mix(s,f,a,b,mode='MIX'):
        q=s.t.nodes.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type=mode;s.put(q.inputs[0],f);s.put(q.inputs[6],a if hasattr(a,'is_output') else (*a,1));s.put(q.inputs[7],b if hasattr(b,'is_output') else (*b,1));return q.outputs[2]
    def lerp(s,f,a,b):return s.add(s.mul(a,s.inv(f)),s.mul(b,f))
    def co(s,scale=(1,1,1)):return s.n('ShaderNodeMapping',i_0=s.n('ShaderNodeTexCoord',out='Object'),i_Scale=scale,i_Location=tuple(float(x) for x in OFF)) # every tile looks at another spot of the same noise
    def z(s):return s.n('ShaderNodeSeparateXYZ',out=2,i_0=s.n('ShaderNodeTexCoord',out='Object'))
    def up(s):return s.n('ShaderNodeSeparateXYZ',out=2,i_0=s.n('ShaderNodeNewGeometry',out='Normal'))
    def noise(s,scale,detail=5,rough=.55,vec=None,dist=0.):return s.n('ShaderNodeTexNoise',i_Scale=scale,i_Detail=detail,i_Roughness=rough,i_Distortion=dist,i_Vector=vec if vec is not None else s.co())
    def cracks(s,scale,w=.03,vec=None):return s.step(s.n('ShaderNodeTexVoronoi',out='Distance',feature='DISTANCE_TO_EDGE',i_Scale=scale,i_Vector=vec if vec is not None else s.co()),w,0.)
    def attr(s,name):return s.n('ShaderNodeAttribute',out='Fac',attribute_name=name)
    def bump(s,h,dist,strength=1.,normal=None):return s.n('ShaderNodeBump',i_Height=h,i_Distance=dist,i_Strength=strength,**({'i_Normal':normal} if normal is not None else {}))
    def ao(s,d=.06):return s.n('ShaderNodeAmbientOcclusion',out='AO',i_Distance=d,samples=3)
    def edge(s,d=.012,lo=.95,hi=.62):return s.step(s.n('ShaderNodeAmbientOcclusion',out='AO',i_Distance=d,samples=2,inside=True,only_local=True),lo,hi) # where something juts out: worn, lighter
    def end(s,col,ro,me=0.,nor=None,sss=0.,sssr=(.3,.2,.12),scale=.02,coat=0.,cr=.12,sheen=0.,sheenc=(1,1,1),emit=None,es=0.,trans=0.,alpha=None,spec=.5,thin=0.,ior=1.45):
        q=s.n('ShaderNodeBsdfPrincipled',out=None);P=lambda a,b:s.put(q.inputs[a],b);P('Base Color',col);P('Roughness',ro);P('Metallic',me);P('Specular IOR Level',spec);P('IOR',ior)
        if nor is not None:P('Normal',nor)
        if sss:P('Subsurface Weight',sss);q.inputs['Subsurface Radius'].default_value=sssr;P('Subsurface Scale',scale)
        if coat:P('Coat Weight',coat);P('Coat Roughness',cr)
        if sheen:P('Sheen Weight',sheen);P('Sheen Roughness',.4);P('Sheen Tint',sheenc)
        if emit is not None:P('Emission Color',emit);P('Emission Strength',es)
        if trans:P('Transmission Weight',trans)
        if alpha is not None:P('Alpha',alpha)
        o=s.n('ShaderNodeOutputMaterial',out=None);r=q.outputs[0]
        if thin: # leaves: light comes through
            t=s.n('ShaderNodeBsdfTranslucent',i_Color=s.mix(1.,col,(1.25,1.2,.8),'MULTIPLY'));m=s.t.nodes.new('ShaderNodeMixShader');s.put(m.inputs[0],thin);s.t.links.new(r,m.inputs[1]);s.t.links.new(t,m.inputs[2]);r=m.outputs[0]
        s.t.links.new(r,o.inputs[0]);return s.m
# ---- the stage: camera, sun, sky
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=1;c.transmission_bounces=4;c.transparent_max_bounces=16;c.caustics_reflective=c.caustics_refractive=False;c.use_denoising=True;c.sample_clamp_indirect=4
    try:c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    except Exception:pass
    s.render.film_transparent=True;v=[e.identifier for e in s.view_settings.bl_rna.properties['view_transform'].enum_items];s.view_settings.view_transform='Raw' if 'Raw' in v else 'Standard';s.render.threads_mode='AUTO';return s
def sun(d,col,e,soft=3.,shadow=True):
    L=bpy.data.lights.new('sun','SUN');L.use_shadow=shadow;L.energy=e;L.color=col;L.angle=math.radians(soft);o=bpy.data.objects.new('sun',L);bpy.context.scene.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector(unit(d)).to_track_quat('Z','Y');return o
def lamp(p,col,e,r=.05):L=bpy.data.lights.new('l','POINT');L.energy=e;L.color=col;L.shadow_soft_size=r;o=bpy.data.objects.new('l',L);o.location=[float(x) for x in p];bpy.context.scene.collection.objects.link(o);return o
def sky(up,side,down,back=None,e=1.): # light from everywhere: colours from above, from the horizon, from below; back: more of it from behind
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w
    if not w.node_tree:w.use_nodes=True
    t=w.node_tree;t.nodes.clear();N=t.nodes.new;g=N('ShaderNodeNewGeometry');x=N('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Incoming'],x.inputs[0]);m=N('ShaderNodeMapRange');m.inputs[1].default_value=1;m.inputs[2].default_value=-1;t.links.new(x.outputs[2],m.inputs[0]);c=N('ShaderNodeValToRGB');r=c.color_ramp.elements;r[0].position=0;r[0].color=(*down,1);r[1].position=1;r[1].color=(*up,1);z=r.new(.5);z.color=(*side,1);z=r.new(.42);z.color=(*(A(side)*.6+A(down)*.4),1);t.links.new(m.outputs[0],c.inputs[0]);o=c.outputs[0]
    if back is not None: # incoming points to the eye: what comes from behind has y<0 there
        k=N('ShaderNodeMapRange');k.interpolation_type='SMOOTHSTEP';k.inputs[1].default_value=-.1;k.inputs[2].default_value=-.95;t.links.new(x.outputs[1],k.inputs[0]);q=N('ShaderNodeMix');q.data_type='RGBA';t.links.new(k.outputs[0],q.inputs[0]);t.links.new(o,q.inputs[6]);q.inputs[7].default_value=(*back,1);o=q.outputs[2]
    b=N('ShaderNodeBackground');b.inputs[1].default_value=e;t.links.new(o,b.inputs[0]);u=N('ShaderNodeOutputWorld');t.links.new(b.outputs[0],u.inputs[0])
def film(c,exp=1.,sat=1.08):
    m=c.max(-1,keepdims=True);k=ss(1.2,7,m)*.55;lu=(c*[.3,.59,.11]).sum(-1,keepdims=True);v=np.maximum(lu+(c-lu)*sat,0)*(1-k)+m*k;v=v*exp;v=np.clip(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0,1);return np.where(v<=.0031308,v*12.92,1.055*np.power(np.maximum(v,1e-9),1/2.4)-.055)
def shoot(path,w,h,ax,ay,ppt=PPT,ss_=2,spp=40,exp=1.,sat=1.08,raw=False): # w x h pixels; the middle of the tile lies at (ax,ay) from the upper left corner
    s=bpy.context.scene;r=s.render;r.resolution_x=int(w*ss_);r.resolution_y=int(h*ss_);r.resolution_percentage=100;s.cycles.samples=spp;c=bpy.data.cameras.new('cam');c.type='ORTHO';c.ortho_scale=max(w,h)/ppt;c.clip_end=200;o=bpy.data.objects.new('cam',c);s.collection.objects.link(o)
    from mathutils import Matrix
    u=A([0,SE,CE]);b=A([0,-CE,SE]);p=b*40+A([1.,0,0])*((w/2-ax)/ppt)+u*(-(h/2-ay)/ppt);o.matrix_world=Matrix([[1,u[0],b[0],p[0]],[0,u[1],b[1],p[1]],[0,u[2],b[2],p[2]],[0,0,0,1]]);s.camera=o;i=r.image_settings
    if hasattr(i,'media_type'):i.media_type='IMAGE'
    i.file_format='OPEN_EXR';i.color_depth='16';i.color_mode='RGBA';t=path+'.exr';r.filepath=t;bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o)
    import OpenEXR
    with OpenEXR.File(t,separate_channels=True) as f:L={k:np.array(q.pixels,np.float32) for y in f.parts for k,q in y.channels.items()}
    os.remove(t);a=np.clip(L['A'],0,1)[...,None];C=np.stack([L['R'],L['G'],L['B']],-1);k=int(ss_)
    if raw:return C,a[...,0]
    c_=film(C/np.maximum(a,1e-4)*(a>0),exp,sat)*a
    if k>1:q=lambda z:z.reshape(h,k,w,k,-1).mean((1,3));c_,a=q(c_),q(a)
    from PIL import Image
    im=np.concatenate([np.where(a>0,c_/np.maximum(a,1e-4),0),a],-1);Image.fromarray((np.clip(im,0,1)*255+.5).astype('uint8'),'RGBA').save(path);return path
def arg(k,d):
    for a in sys.argv:
        if a.startswith(k+'='):return (float if type(d) is int and '.' in a else type(d))(a[len(k)+1:])
    return d
