# What hangs in the sky while an omen rules: one picture an omen, painted by numbers (no Blender needed).
#   python3 omens.py [out=/tmp/land/omens] [only=bloodmoon,...]
# Every picture is 720 px square; what hangs there has a radius of 250 px around the middle. The game lays it into the clouds
# (06c-omensky.js). No signs of real faiths or alphabets: no star inside a crescent, no eight-pointed stars, no letters.
import sys,os,math
import numpy as np,cv2
S,R,Q=720,250,2
N=S*Q
ARG=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
OUT=ARG.get('out','/tmp/land/omens')
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);X=(xx+.5-N/2)/(R*Q);Y=(yy+.5-N/2)/(R*Q);RR=np.hypot(X,Y);TH=np.arctan2(Y,X)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grid(seed,n,m=None):q=np.random.RandomState(seed);return q.rand(n,m or n).astype(np.float32)
def noise(x,y,sc,seed,octv=5,gain=.5):
    out=np.zeros_like(x);amp=1;tot=0
    for o in range(octv):
        g=grid(seed*31+o,64);f=sc*2**o;u=(x*f)%64;v=(y*f)%64;out+=amp*cv2.remap(np.pad(g,((0,3),(0,3)),mode='wrap'),(u+.5).astype(np.float32),(v+.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);tot+=amp;amp*=gain
    return out/tot
def layer():return np.zeros((N,N,3),np.float32),np.zeros((N,N),np.float32)
def over(c,a,rgb,al): # rgb with its own cover al over what is there (straight alpha)
    al=np.clip(al,0,1);A=al+a*(1-al);k=np.where(A>1e-5,al/np.maximum(A,1e-5),0)[...,None];return c*(1-k)+rgb*k,A
def glow(c,a,col,al):return over(c,a,np.broadcast_to(col,c.shape),al)
def save(k,c,a):
    im=np.dstack([np.clip(c,0,1)[...,::-1]*np.clip(a,0,1)[...,None],np.clip(a,0,1)]);im=cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA);al=im[...,3:];im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0);im=np.clip(im,0,1)
    cv2.imwrite(f'{OUT}/{k}.png',np.clip(im*255+.5,0,255).astype(np.uint8));print('done',k,flush=True)
# ---- a ball with a face of its own. L: where the light comes from
def ball(cx,cy,r,L,colour,height=None,bump=.6,amb=.04,edge=1.2,rim=None):
    x,y=(X-cx)/r,(Y-cy)/r;d=np.hypot(x,y);z=np.sqrt(np.clip(1-d*d,0,1));n=np.dstack([x,y,z]);L=np.array(L,np.float32);L/=np.linalg.norm(L)
    if height is not None:
        h=np.float32(height(x,y,z));gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*R*Q*r;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*R*Q*r;n=n-np.dstack([gx,gy,np.zeros_like(gx)])*bump*np.clip(z,.15,1)[...,None];n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-6
    lam=np.clip((n*L).sum(2),0,1);col=colour(x,y,z)*(amb+lam**.85*1.05)[...,None]
    if rim is not None:col+=np.array(rim)*(ss(.80,1.,d)*ss(-.35,.5,x*L[0]+y*L[1]))[...,None]
    return col,ss(1+edge/(R*Q*r),1-edge/(R*Q*r),d)
def craters(seed,n,smin=.012,smax=.17):
    q=np.random.RandomState(seed);C=[]
    for _ in range(n):
        a=q.uniform(0,6.28);s=math.sqrt(q.rand())*.97;C.append((math.cos(a)*s,math.sin(a)*s,smin*(smax/smin)**(q.rand()**2.4)))
    def f(x,y,z):
        h=np.zeros_like(x)
        for cx,cy,s in C:
            cz=math.sqrt(max(0,1-cx*cx-cy*cy));d=np.sqrt(np.maximum((x-cx)**2+(y-cy)**2+(z-cz)**2,0))/s;m=d<2.2;fl=.38+.30*(s<.05);v=np.where(d<1,-fl*np.minimum(1,(1-d*d)*2.1),0)+.22*np.exp(-((d-1.0)/.20)**2)+.07*np.exp(-np.maximum(d-1,0)*2.6)*(d>1)+(.16*np.exp(-(d/.20)**2) if s>.09 else 0);h+=np.where(m,v*s*.62,0)
        return h.astype(np.float32)
    return f
def moon(seed,c1,c2,c3,n=70):
    cr=craters(seed,n);k=dict()
    def hgt(x,y,z):h=cr(x,y,z)+.034*(noise(x+z*.6+3,y+z*.4+5,5.,seed+7,6,.60)-.5);k['h']=h;return h
    def col(x,y,z):
        m=noise(x*1.+z*.5+2,y+z*.35+7,1.25,seed+3,6,.58)+.30*np.clip(k['h'],-.1,.1);f=noise(x+z+4,y+z*.7+1,9.,seed+9,4,.6);c=hexc(c2)+(hexc(c1)-hexc(c2))*ss(.40,.62,m)[...,None];c=c+(hexc(c3)-c)*(ss(.52,.75,f)*.35)[...,None];return c*(1+np.clip(k['h'],-.1,.1)*1.8)[...,None]
    return hgt,col
def halo(c,a,col,r0,r1,al,p=2.2,cx=0,cy=0):d=np.hypot(X-cx,Y-cy);return glow(c,a,hexc(col),al*np.clip(1-(d-r0)/(r1-r0),0,1)**p*(d>=r0*.0))
# ---- the omens
def bloodmoon():
    c,a=layer();c,a=halo(c,a,'#ff2a18',.92,1.42,.72,1.8);h,k=moon(11,'#ff8a5c','#8a1410','#ffc09a',210);rgb,al=ball(0,0,1.,(-.56,-.50,.66),k,h,1.0,.05,rim=(.45,.06,.02));return over(c,a,rgb,al)
def thief():
    c,a=layer();c,a=halo(c,a,'#ffe0a0',.90,1.40,.30,1.6);h,k=moon(23,'#fff0c4','#a08a5c','#fffbe6',200);rgb,al=ball(0,0,1.,(-.86,-.30,-.40),k,h,.8,.045);sh=ss(-.05,.35,(rgb.mean(2)));return over(c,a,rgb*1.45*(np.array([.62,.80,1.18],np.float32)*(1-sh[...,None])+sh[...,None]),al*(.62+.38*sh))
def moonless():
    c,a=layer();ang=noise(np.cos(TH)*1.6+4,np.sin(TH)*1.6+9,2.2,41,5,.6);st=noise(np.cos(TH)*3+1,np.sin(TH)*3+2,5.,43,3,.6);d=np.maximum(RR-.93,0);I=np.exp(-d*(3.2+9*(1-ang)**2+3*st))*(.55+.7*ang);c,a=glow(c,a,hexc('#cfd8ff'),np.clip(I*.85,0,1)*(1-ss(1.30,1.43,RR)));c,a=glow(c,a,hexc('#ffffff'),np.exp(-(d/.022)**2)*(RR>.90)*.9);c,a=over(c,a,np.broadcast_to(hexc('#03040a'),c.shape)+(.035*ss(.55,.95,RR))[...,None]*hexc('#8a94c8'),ss(.945,.935,RR))
    bx,by=.70,-.62;d=np.hypot(X-bx,Y-by);b=np.clip(.020/(d+.012)-.045,0,1)+.7*np.exp(-(np.abs((X-bx)*.7+(Y-by)*.7)/.012)**1.2)*np.exp(-d*5.5)+.7*np.exp(-(np.abs((X-bx)*.7-(Y-by)*.7)/.012)**1.2)*np.exp(-d*5.5);return glow(c,a,hexc('#ffffff'),b)
def quiet():
    c,a=layer();c,a=halo(c,a,'#e4eaf4',0,1.35,.34,1.6);wob=.10*(noise(X+3,Y+5,2.,51,4)-.5)
    for r0,w,al,cl in((.74,.030,.34,('#f4d8c8','#f6f8ff','#c4d4f4')),(1.10,.045,.20,('#ecd8d0','#f2f6ff','#c8d6f0'))):
        d=RR-r0
        for i,cc in enumerate(cl):c,a=glow(c,a,hexc(cc),al*np.exp(-((d-(i-1)*w*.75)/w)**2)*(.65+3.2*wob+.35*np.abs(np.cos(TH))))
    for s in(-1,1):d=np.hypot((X-s*.75)*1.,Y*1.5);c,a=glow(c,a,hexc('#fff6ea'),.75*np.exp(-(d/.085)**1.5));c,a=glow(c,a,hexc('#fff0e0'),.30*np.exp(-(np.abs(Y)/.040)**1.4)*np.exp(-np.maximum((X*s-.75),0)*9)*(X*s>.75))
    c,a=halo(c,a,'#ffffff',.10,.56,.75,2.4);return glow(c,a,hexc('#ffffff'),ss(.245,.215,RR))
def spark(c,a,x,y,s,col,al=1.,spikes=1.):
    dx,dy=X-x,Y-y;d=np.hypot(dx,dy)/s;I=np.clip(.075/(d*d+.02)-.05,0,1)
    if spikes:I=np.maximum(I,spikes*np.maximum(np.exp(-np.abs(dy)/(s*.010))*np.exp(-np.abs(dx)/(s*.42)),np.exp(-np.abs(dx)/(s*.010))*np.exp(-np.abs(dy)/(s*.62))))
    c,a=glow(c,a,hexc(col),np.clip(I,0,1)*al);return glow(c,a,np.ones(3,np.float32),ss(.20,.10,d)*al)
def twins():
    c,a=layer();c,a=halo(c,a,'#6aa8ff',0,1.0,.42,2.,-.46,-.10);c,a=halo(c,a,'#ffb878',0,.95,.38,2.,.52,.14);q=np.random.RandomState(61)
    # threads of light run from one to the other
    f=noise(X*1.2+3,Y*2.2+8,2.6,63,5,.6);b=np.exp(-((Y-.02-X*.24-.10*np.sin(X*4)+(f-.5)*.55)/.10)**2)*np.exp(-(X/.62)**4);c,a=glow(c,a,hexc('#ffe8f4'),b*.35*(.4+f))
    for _ in range(46):x,y=q.uniform(-1.4,1.4,2);c,a=spark(c,a,x,y*.9,.03+.07*q.rand()**2,'#dce9ff',.8,0)
    c,a=spark(c,a,-.46,-.10,.95,'#a8ccff',1.,.9);return spark(c,a,.52,.14,.84,'#ffd0a0',1.,.9)
def locusts():
    c,a=layer();c,a=halo(c,a,'#e8ec9a',.55,1.38,.42,1.6);sun=np.broadcast_to(hexc('#f2efb4'),c.shape)*(1-.28*ss(.2,.75,RR))[...,None];c,a=over(c,a,sun,ss(.765,.745,RR));q=np.random.RandomState(71);im=np.zeros((N,N),np.float32)
    dens=noise(X*1.+5,Y*1.+2,2.4,73,4,.55)
    for i in range(9000):
        t=q.rand()**.7;an=q.uniform(0,6.28);r=.25+1.12*t;x=math.cos(an)*r*1.18+.12;y=math.sin(an)*r*.66+.10*math.sin(an*2+.5);j,k=int((y*R*Q)+N/2),int((x*R*Q)+N/2)
        if not(8<j<N-8 and 8<k<N-8) or dens[j,k]<.36+.34*q.rand():continue
        z=q.rand()**3;s=(1.6+6.6*z)*Q*.62;g=an+1.35+q.normal(0,.35);v=.35+.65*z;p=(int(k*8),int(j*8));l=lambda m,w,th:cv2.line(im,(int((k-math.cos(g+th)*s*m)*8),int((j-math.sin(g+th)*s*m)*8)),(int((k+math.cos(g+th)*s*m)*8),int((j+math.sin(g+th)*s*m)*8)),float(v),max(1,int(w)),cv2.LINE_AA,3)
        l(1.,s*.30,0)
        if z>.12:l(.95,s*.16,.75);l(.95,s*.16,-.75)
    im=np.maximum(im,cv2.GaussianBlur(im,(0,0),Q*.8));haze=np.clip(ss(.40,.80,noise(X*1.4+1,Y*2.2+4,2.2,77,5,.6))*np.exp(-((RR-.85)/.42)**2)*.34,0,1);c,a=glow(c,a,hexc('#4a4a14'),haze);return glow(c,a,hexc('#1c1e08'),np.clip(im,0,1)*.94)
def starfall():
    c,a=layer();q=np.random.RandomState(81);c,a=halo(c,a,'#ff9a5a',0,1.40,.20,1.5)
    for _ in range(60):x,y=q.uniform(-1.42,1.42,2);c,a=spark(c,a,x,y,.025+.06*q.rand()**2,'#ffe9d2',.75,0)
    for x,y,l,w in((-.42,.46,1.75,.115),(.46,.60,1.35,.085),(-1.02,.02,1.05,.062),(.10,-.12,1.05,.058),(.92,.05,.90,.050),(-.62,-.60,.70,.036),(.52,-.62,.62,.030)):
        dx,dy=.56,-.83;u=(X-x)*dx+(Y-y)*dy;v=-(X-x)*dy+(Y-y)*dx;t=np.clip(u/l,0,1);f=noise(u*1.0/ w*.10+x*9,v/w*.35+y*7,1.9,int(83+x*50),4,.62);wd=w*(1-.30*t)*(1+1.4*t*(f-.35));I=np.exp(-(np.abs(v+(f-.5)*w*2.2*t)/np.maximum(wd,1e-3))**1.7)*np.exp(-(np.clip(-u,0,9)/(w*.62))**2)*(1-t)**1.25*(.55+.9*f*t+.45*(1-t))
        c,a=glow(c,a,hexc('#ff5a1e'),np.clip(I*.85,0,1));c,a=glow(c,a,hexc('#ffb45a'),np.clip(I*1.15-.25,0,1));c,a=glow(c,a,hexc('#fff2cc'),np.clip(I*1.4-.75,0,1));d=np.hypot(u,v)/w;c,a=glow(c,a,hexc('#ff8a3a'),np.clip(.62*np.exp(-(d/3.4)**1.2),0,1));c,a=glow(c,a,hexc('#fffbe8'),ss(1.12,.55,d))
        for _ in range(16):uu,vv=q.uniform(.05,.8)*l,q.normal(0,w*.9);px,py=x+dx*uu-dy*vv,y+dy*uu+dx*vv;c,a=spark(c,a,px,py,.02+.03*q.rand(),'#ffcf8a',.8,0)
    return c,a
def convergence():
    c,a=layer();c,a=halo(c,a,'#ffe6b0',0,1.40,.24,1.5);ax=np.array([.948,-.318]);t=X*ax[0]+Y*ax[1];v=-X*ax[1]+Y*ax[0];c,a=glow(c,a,hexc('#fff2cc'),.55*np.exp(-(np.abs(v)/.012)**1.2)*(1-ss(.9,1.42,np.abs(t))));L=(-.60,-.62,.50)
    def bands(seed,cs,sc=5.,tilt=.25):
        P=[hexc(k) for k in cs]
        def f(x,y,z):
            yy_=y*math.cos(tilt)+x*math.sin(tilt);w=noise(x*1.4+z,yy_*3.+3,2.2,seed,4,.55);u=(yy_*sc+w*1.5+9)%len(P);i=np.floor(u).astype(int)%len(P);k=ss(.55,1.,u-np.floor(u))[...,None];A=np.array(P);return A[i]*(1-k)+A[(i+1)%len(P)]*k
        return f
    h1,k1=moon(91,'#e0a068','#7a4424','#ffd8a8',46);h2,k2=moon(92,'#bfe4ff','#3a6ea8','#ffffff',20);h4,k4=moon(94,'#ff9ab8','#7a2850','#ffd0dc',40);h5,k5=moon(95,'#a8f0c4','#2c7a54','#e4ffee',24)
    for u,r,col,hg,b in((-1.18,.150,k1,h1,1.),(-.76,.215,k2,h2,.7),(.70,.195,k4,h4,1.),(1.13,.120,k5,h5,.8)):rgb,al=ball(ax[0]*u,ax[1]*u,r,L,col,hg,b,.06,rim=(.10,.09,.06));c,a=over(c,a,rgb*1.15,al)
    r=.44;cx,cy=-.04,.01;tl=-.30;u=(X-cx)*math.cos(tl)+(Y-cy)*math.sin(tl);w=(-(X-cx)*math.sin(tl)+(Y-cy)*math.cos(tl))/.27;d=np.hypot(u,w)/r;rg=ss(1.28,1.32,d)*ss(2.02,1.96,d)*(.45+.55*noise(d*9,d*0+2,3.,97,3,.6))*(1-.85*np.exp(-((d-1.70)/.028)**2));rc=hexc('#ffe9bc')*(.55+.6*noise(d*7,d*0+5,3.,98,2))[...,None];back=(w<0)
    c,a=over(c,a,rc*.8,rg*back);rgb,al=ball(cx,cy,r,L,bands(96,('#f4d49a','#c8904e','#ffe8c0','#a86a3a','#e8b878'),4.6,.30),None,0,.05,rim=(.20,.14,.06));shade=1-.55*np.exp(-((w*.27+.055*r-(u*.0))/(.030))**2)*(np.abs(u)<r)*(w<.9);c,a=over(c,a,rgb*1.2*shade[...,None],al);sh=1-.75*ss(.0,.10,u/r-.35)*ss(1.75,.9,np.abs(u)/r)*(w<0);return over(c,a,rc*sh[...,None],rg*~back)
# ---- metal: a coin is a height map in a room of its own
def coin(cols,rays):
    c,a=layer();hx=lambda x,y,r:np.maximum(np.abs(x)*.866+np.abs(y)*.5,np.abs(y))/r
    x,y=X,Y/.985;d=np.hypot(x,y);h=ss(1.0,.975,d)*.030;h+=.045*ss(1.,.985,d)*ss(.835,.850,d);h+=.018*ss(.79,.775,d)*ss(.735,.750,d);hh=hx(x,y,.235);h+=.045*ss(1.32,1.24,hh)*ss(.98,1.06,hh)-.10*ss(1.0,.96,hh)
    for i in range(6):
        t=i*math.pi/3+math.pi/6;cx,cy=math.cos(t)*.535,math.sin(t)*.535;q=hx((x-cx),(y-cy),.115);h+=.036*ss(1.,.88,q)-.020*ss(.55,.45,q)
        t=i*math.pi/3;u=(x*math.cos(t)+y*math.sin(t));v=np.abs(-x*math.sin(t)+y*math.cos(t));h+=.026*ss(.036,.022,v)*ss(.33,.36,u)*ss(.70,.67,u)
    n0=noise(x*1.1+3,y*1.1+4,3.,101,6,.62);h=h*(.93+.14*n0)+.010*(n0-.5)+.0035*(noise(x+1,y+6,34.,103,3,.6)-.5);h=cv2.GaussianBlur(h.astype(np.float32),(0,0),Q*1.0);gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*R*Q;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*R*Q;n=np.dstack([-gx*1.25,-gy*1.25,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    # what the metal mirrors: a bright sky from the upper left, a dark ground, a warm line between them
    rx,ry=2*n[...,2]*n[...,0]+X*.42,2*n[...,2]*n[...,1]+Y*.42;e=-(rx*.62+ry*.78);env=.20+.62*ss(-.25,.75,e)+.75*np.exp(-((e-.34)/.13)**2)+.20*np.exp(-((e+.55)/.18)**2);D,M,H=[hexc(k) for k in cols];v=np.clip(env,0,1.6)[...,None];rgb=np.where(v<.55,D+(M-D)*(v/.55),M+(H-M)*np.clip((v-.55)/.75,0,1));ao=np.clip(1+(h-cv2.GaussianBlur(h,(0,0),Q*9))*13,.35,1.25)[...,None];rgb=rgb*ao*(1-.18*(n0<.42))[...,None];hole=ss(.97,.93,hh)
    if rays:
        f=noise(np.cos(TH)*2+4,np.sin(TH)*2+6,3.4,107,4,.6);c,a=glow(c,a,hexc(cols[2]),np.clip(1-(RR-.96)/.46,0,1)**1.7*(.25+.95*f**2)*.95);c,a=glow(c,a,hexc('#fff4c8'),.55*np.exp(-np.maximum(RR-.98,0)*16))
    else:c,a=halo(c,a,cols[2],.94,1.36,.30,1.7)
    return over(c,a,rgb,ss(1.002,.994,d)*(1-hole))
def goldrush():return coin(('#4a2606','#e09a1c','#fff0b0'),1)
def debt():return coin(('#0c2416','#4c9a5c','#e2ffd8'),0)
def wither():
    c,a=layer();c,a=halo(c,a,'#f2e4b8',.30,1.40,.50,1.5);c,a=over(c,a,np.broadcast_to(hexc('#fdf3d0'),c.shape)*(1-.16*ss(.1,.6,RR))[...,None],ss(.645,.60,RR)*.95)
    for i in range(7):
        s=noise(X*.55+i*3.1,Y*(2.6+i*.4)+i*1.7+.25*np.sin(X*2+i),2.2,111+i,6,.60);m=ss(.50,.74,s)*np.exp(-((Y-(-.72+i*.25))/.23)**2)*(1-ss(1.05,1.42,np.abs(X)));c,a=glow(c,a,hexc(['#8a7a58','#b8a67c','#6e6044'][i%3]),m*.62)
    q=np.random.RandomState(117);im=np.zeros((N,N),np.float32)
    for _ in range(420):x,y=q.uniform(-1.4,1.4),q.normal(0,.62);l=q.uniform(.02,.10);p=lambda u,v:(int(((u*R*Q)+N/2)*8),int(((v*R*Q)+N/2)*8));cv2.line(im,p(x,y),p(x+l,y-l*.10),float(q.uniform(.25,.9)),1+int(q.rand()<.25)*Q//2,cv2.LINE_AA,3)
    return glow(c,a,hexc('#efe0b4'),im*.6*(1-ss(1.1,1.4,RR)))
def ancestors(): # the fallen, made of light and mist (sculpted in ghost.py: run that first)
    c,a=layer();c,a=halo(c,a,'#6affd8',0,1.38,.30,1.5);G=[cv2.imread(f'{OUT}/_ghost{i}.png',-1).astype(np.float32)/255 for i in(0,1)];EY=(((197,176),(238,176)),((179,177),(221,177)));W=[(-.98,.06,.60,0),(-.50,-.42,.46,1),(.04,.20,.86,0),(.56,-.40,.50,0),(1.02,.10,.64,1),(-1.20,-.52,.30,1),(1.20,-.56,.32,0),(.04,-.62,.34,1)]
    for i,(x0,y0,s,k) in enumerate(sorted(W,key=lambda w:w[2])):
        im=G[k];al=.40+.60*min(1,s/.85);z=s*R*Q/300.;M=np.array([[1/z,0,205-(x0*R*Q+N/2)/z],[0,1/z,300-(y0*R*Q+N/2)/z]],np.float32);w=cv2.warpAffine(im,M,(N,N),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_CONSTANT,borderValue=0);m=w[...,3];v=((Y-y0)*R*Q/z+300)/620;f=noise(X/s*.9+i*7,Y/s*.6+i*3,1.7,123+i,5,.6)
        low=1-ss(.45,.74,v+(f-.5)*.50);c,a=glow(c,a,hexc('#22cfa8'),al*.62*np.exp(-(np.hypot((X-x0)/s*1.5,(Y-y0+.12*s)/s*1.05)/.95)**2.2));rgb=w[...,2::-1]*1.55+np.array([.03,.16,.13],np.float32);c,a=over(c,a,rgb,m*low*al*.94)
        mist=np.clip(ss(.42,.70,f)*np.exp(-(((X-x0)/s)/.62)**4)*ss(.38,.58,v)*(1-ss(.74,1.05,v)),0,1);c,a=glow(c,a,hexc('#7affdc'),mist*.55*al)
        for ex,ey in EY[k]:px_,py_=x0+(ex-205)*z/(R*Q),y0+(ey-300)*z/(R*Q);e=np.hypot((X-px_)/(.040*s),(Y-py_)/(.017*s));c,a=glow(c,a,hexc('#f6fff2'),ss(1.25,.6,e)*min(1,al+.2));c,a=glow(c,a,hexc('#8affe0'),.62*np.exp(-(e/3.4)**1.3)*al)
    return c,a
def ringline(tx,ty,r,n=720): # a circle tilted in space: points and how near they are
    t=np.linspace(0,2*math.pi,n);p=np.stack([np.cos(t)*r,np.sin(t)*r,0*t]);cx,sx,cy,sy=math.cos(tx),math.sin(tx),math.cos(ty),math.sin(ty);p=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@p;p=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@p;return p
def runes():
    c,a=layer();c,a=halo(c,a,'#a880ff',0,1.35,.36,1.6);im=np.zeros((N,N),np.float32);fr=np.zeros((N,N),np.float32);px=lambda p:(int((p[0]*R*Q+N/2)*8),int((p[1]*R*Q+N/2)*8))
    for tx,ty,r,w in((1.12,.22,1.18,3.4),(.30,.95,1.02,3.0),(-.85,-.55,.86,2.6),(.12,-.10,.60,2.2)):
        for k,ww in((1.,w),(.90,w*.6)):
            p=ringline(tx,ty,r*k)
            for i in range(len(p[0])-1):v=.40+.60*(p[2,i]/r*.5+.5);cv2.line(im if p[2,i]<0 else fr,px(p[:,i]),px(p[:,i+1]),float(v),max(1,int(ww*Q*.62*v)),cv2.LINE_AA,3)
        for i in range(36):
            e=ringline(tx,ty,r*1.,37)[:,i];g=ringline(tx,ty,r*(.90 if i%3 else .84),37)[:,i];v=.40+.60*(e[2]/r*.5+.5);cv2.line(im if e[2]<0 else fr,px(e),px(g),float(v),max(1,int(w*Q*.42)),cv2.LINE_AA,3)
        for i in range(0,6):# six-sided beads of light
            e=ringline(tx,ty,r*.95,7)[:,i];v=.5+.5*(e[2]/r*.5+.5);s=.050*v;pts=np.array([[int((e[0]+math.cos(j*math.pi/3)*s)*R*Q*8+N*4),int((e[1]+math.sin(j*math.pi/3)*s)*R*Q*8+N*4)] for j in range(6)]);cv2.fillPoly(im if e[2]<0 else fr,[pts],float(v),cv2.LINE_AA,3)
    for m,k in((im,.60),(fr,1.)):
        for b,g_ in((Q*16,2.2),(Q*5,1.3)):c,a=glow(c,a,hexc('#9a62ff'),np.clip(cv2.GaussianBlur(m,(0,0),b)*g_,0,.75)*k)
        c,a=glow(c,a,hexc('#efe2ff'),np.clip(m,0,1)*k)
        if m is im:c,a=halo(c,a,'#c9a8ff',0,.55,.8,2.2);c,a=glow(c,a,np.ones(3,np.float32),ss(.135,.10,RR))
    return c,a
def skysplit():
    c,a=layer();q=np.random.RandomState(133);im=np.zeros((N,N),np.float32);px=lambda p:(int((p[0]*R*Q+N/2)*8),int((p[1]*R*Q+N/2)*8));tone=np.zeros((N,N),np.float32)
    def crack(p,g,l,w,d):
        if d>2 or l<.05:return
        n=9;P=[p]
        for i in range(n):
            g+=q.normal(0,.10)+(.62 if i%2 else -.62)*q.uniform(.35,1.);p=(p[0]+math.cos(g)*l/n,p[1]+math.sin(g)*l/n);P.append(p)
            if i in(2,4,6) and q.rand()<.8:crack(p,g+q.choice([-1,1])*q.uniform(.6,1.1),l*q.uniform(.28,.46),w*.50,d+1)
        for i in range(n):cv2.line(im,px(P[i]),px(P[i+1]),1.,max(1,int(w*(1-i/n*.75)*Q)),cv2.LINE_AA,3)
        if d<2:s=q.choice([-1,1]);k=np.array([px(z) for z in P]+[px((P[-1][0]-math.sin(g)*.30*s,P[-1][1]+math.cos(g)*.30*s)),px((P[0][0]-math.sin(g)*.16*s,P[0][1]+math.cos(g)*.16*s))]);t=np.zeros((N,N),np.float32);cv2.fillPoly(t,[k],1.,cv2.LINE_AA,3);tone[...]=np.maximum(tone,t*q.uniform(.4,1.))
    for i in range(8):crack((0,0),i/8*6.283+.35+q.normal(0,.16),1.45*q.uniform(.70,1.10),8.5 if i%2 else 5.5,0)
    fade=1-ss(1.0,1.42,RR);c,a=halo(c,a,'#a040ff',0,1.38,.42,1.7);edge=np.clip(cv2.GaussianBlur(tone,(0,0),Q*3)-cv2.GaussianBlur(tone,(0,0),Q*26),0,1);c,a=glow(c,a,hexc('#e8d0ff'),edge*.42*fade);c,a=glow(c,a,hexc('#12041f'),tone*.30*fade)
    for b,g_,col in((Q*22,3.2,'#8a2aff'),(Q*7,1.7,'#c070ff')):c,a=glow(c,a,hexc(col),np.clip(cv2.GaussianBlur(im,(0,0),b)*g_,0,.85)*fade)
    c,a=glow(c,a,hexc('#fff4ff'),im*fade);return glow(c,a,np.ones(3,np.float32),np.clip(np.exp(-(RR/.10)**1.6),0,1))
def draft():
    c,a=layer();q=np.random.RandomState(141);c,a=halo(c,a,'#ffb098',0,1.35,.26,1.5);hz=hexc('#a4606a')
    for i,(x0,w,h,z) in enumerate(((-1.12,.17,1.55,.30),(-.58,.17,1.35,.28),(.60,.17,1.45,.30),(1.14,.17,1.30,.26),(.02,.19,1.75,.45),(-.86,.25,2.05,.72),(.88,.25,1.95,.72),(-.30,.31,2.35,1.),(.42,.31,2.20,.95))):
        top=-1.44;v=(Y-top)/h;sway=.05*np.sin(v*3.1+i*1.7)*v;u=(X-x0-sway)/w;fold=.52*np.sin(u*5.2+i*2+v*1.6)+.34*np.sin(u*9.4+i-v*2.3)+1.1*(noise(u*.5+i*5,v*1.1+i,2.2,143+i,4,.55)-.5);wd=1.+.055*np.sin(v*11+i)+.05*(noise(v*2+i,v*0+1,3.,145+i,3)-.5);gx=cv2.Sobel(fold.astype(np.float32),cv2.CV_32F,1,0,ksize=3)/8*R*Q*w
        tear=.96+.045*np.abs(np.sin(u*4.7+i))-.05*(noise(u*2+i*3,u*0+i,3.4,147+i,4,.7))-.11*(1-np.abs(u))*0-.13*np.abs(np.abs(u)-.0)*-1*0;notch=.10*(1-np.clip(np.abs(u),0,1));m=ss(1.02,.97,np.abs(u)/wd)*ss(tear+.004,tear-.004,v+notch*0+.0)*(v>=0);li=np.clip(.70-.105*gx+.16*np.cos(u*1.2),.34,1.25);base=hexc(['#8a2c38','#6a2230','#a0483c'][i%3]);col=np.broadcast_to(base,c.shape)*li[...,None]
        hem=np.exp(-((np.abs(u)-.86)/.035)**2)*(v<tear-.03)+np.exp(-((v-tear+.045)/.008)**2);col=col+(hexc('#e8b060')*li[...,None]*1.05-col)*np.clip(hem,0,1)[...,None]*.85
        # its sign: a shut door of planks inside a six-sided frame
        cy=.60;hx_=np.maximum(np.abs(u*w)*.866+np.abs((v-cy)*h)*.5,np.abs((v-cy)*h))/(w*.52);s=np.clip(ss(1.04,.99,hx_)*ss(.84,.89,hx_)+ss(.72,.68,hx_)*(np.abs(((v-cy)*h/(w*.52)*2.2)%1-.5)<.33),0,1);col=col+(hexc('#f2c27a')*li[...,None]-col)*s[...,None]*.80
        weave=.94+.12*noise(u*22+i,v*h/w*22,1.2,149,2);dirt=1-.35*ss(.45,.75,noise(u*1.3+i*2,v*3+i,2.4,151+i,5,.6))*v;col=col*(weave*dirt)[...,None];col=col*(z*.55+.45)+hz*(1-z)*.62;c,a=over(c,a,col,m*(.55+.45*z)*(1-.0*v))
    return c,a
def nightmarket():
    c,a=layer();c,a=halo(c,a,'#ff9a78',0,1.35,.20,1.5);px=lambda x,y:(int((x*R*Q+N/2)*8),int((y*R*Q+N/2)*8));cols=[('#ff4a3a','#ffb45a','#fff0c0'),('#ff8a1e','#ffd070','#fff8d8'),('#ff3a88','#ffa0b8','#fff0f0'),('#8a4aff','#d8a8ff','#fbf0ff')];q=np.random.RandomState(161)
    for row,(y0,s,n,al) in enumerate(((-.98,.105,9,.62),(-.50,.150,7,.82),(.12,.215,5,1.))):
        rope=lambda x:y0+.16*np.cos(x*2.6+row*1.3)+.05*np.sin(x*5+row);im=np.zeros((N,N),np.float32);t=np.linspace(-1.44,1.44,120);[cv2.line(im,px(t[i],rope(t[i])),px(t[i+1],rope(t[i+1])),1.,max(1,int(Q*(1+row*.8))),cv2.LINE_AA,3) for i in range(119)];c,a=glow(c,a,hexc('#140a18'),im*.85*al)
        for i in range(n):
            x0=(i+.5)/n*2.7-1.35+q.normal(0,.03);yr=float(rope(np.float64(x0)));A,B,C=[hexc(k) for k in cols[int(q.randint(0,4))]];sz=s*q.uniform(.85,1.12);tl=q.normal(0,.07);cx,cy=x0,yr+sz*1.45;xr,yr_=(X-cx)*math.cos(tl)+(Y-cy)*math.sin(tl),-(X-cx)*math.sin(tl)+(Y-cy)*math.cos(tl);x,y=xr/sz,yr_/sz
            c,a=glow(c,a,A,al*.62*np.exp(-(np.hypot(x,y)/2.0)**1.7));body=np.hypot(x/.92,np.abs(y)**1.25*np.sign(y)/1.02);rib=.5+.5*np.cos(y*17);z=np.sqrt(np.clip(1-body**2,0,1));I=.30+.70*z**.7;fl=np.exp(-(np.hypot(x*1.15,(y-.18))/.52)**2);col=A*(.42+.58*I)[...,None]+(B-A)*(.75*I*(.75+.25*rib))[...,None]+(C-B)*fl[...,None];col*=(.80+.20*rib)[...,None]*(1-.22*(np.abs(np.sin(np.arcsin(np.clip(x/np.maximum(.92*np.sqrt(np.clip(1-(y/1.02)**2,.02,1)),.05),-1,1))*4))<.10))[...,None];c,a=over(c,a,np.clip(col,0,1.2),ss(1.01,.965,body)*al)
            cap=(ss(.44,.41,np.abs(x))*ss(.10,.08,np.abs(y+1.0)))+(ss(.40,.37,np.abs(x))*ss(.09,.07,np.abs(y-1.0)));c,a=over(c,a,np.broadcast_to(hexc('#2a1420'),c.shape)*(1.5-.8*np.abs(x))[...,None],np.clip(cap,0,1)*al);st=ss(.035,.015,np.abs(x))*(y>-1.5)*(y<-1.05)+ss(.05,.02,np.abs(x+.03*np.sin(y*5)))*(y>1.05)*(y<1.55)+ss(.14,.09,np.abs(x))*ss(.16,.12,np.abs(y-1.68));c,a=over(c,a,np.broadcast_to(A*.62,c.shape),np.clip(st,0,1)*al)
    return c,a
def tide(): # curtains of light
    c,a=layer()
    for b,(y0,col,am,sd) in enumerate(((-.05,'#3aa8ff',.9,171),(.22,'#46f0d8',1.,173),(.50,'#8a7aff',.75,175),(.78,'#52d8ff',.85,177))):
        f=y0+.26*np.sin(X*2.1+b*1.9)+.12*np.sin(X*4.7+b)+.20*(noise(X*.8+b*3,X*0+b,1.8,sd,4)-.5);t=(f-Y);str_=noise(X*4.+b*9,Y*.16+b,3.2,sd+1,5,.62)**1.6*2.4;I=np.where(t>0,np.exp(-t/(.42+.30*noise(X*1.2+b,X*0,1.6,sd+2,3))),np.exp(-(t/.045)**2))*str_*(1-ss(.95,1.42,np.abs(X)))*(1-ss(1.05,1.42,np.abs(Y)));c,a=glow(c,a,hexc(col),np.clip(I*am*.72,0,.92));c,a=glow(c,a,hexc('#eafffb'),np.clip(I*am*np.exp(-np.abs(t)/.10)*.30,0,.5))
    return c,a
def giants(): # painted by tools/land/giant.py (Blender)
    return None
ALL=dict(goldrush=goldrush,nightmarket=nightmarket,twins=twins,locusts=locusts,starfall=starfall,thief=thief,bloodmoon=bloodmoon,quiet=quiet,tide=tide,moonless=moonless,ancestors=ancestors,runes=runes,skysplit=skysplit,convergence=convergence,debt=debt,wither=wither,draft=draft)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k in [x for x in ARG.get('only','').split(',') if x] or ALL:c,a=ALL[k]();save(k,c,a)
