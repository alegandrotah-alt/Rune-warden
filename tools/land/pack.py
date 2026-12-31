# puts what was rendered into the game's sheets: www/gfx/*.webp, and where everything lies into src/assets/land.json
#   python3 pack.py [/tmp/land] [only=land_crypt_p,...]
import sys,os,json,glob
import numpy as np
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));SRC=next((a for a in sys.argv[1:] if '=' not in a),'/tmp/land');ONLY=next((a[5:].split(',') for a in sys.argv[1:] if a.startswith('only=')),None)
LANDS=['crypt','bog','wood','frost','ember','dunes','rift'];J=os.path.join(ROOT,'src/assets/land.json');F=json.load(open(J)) if os.path.exists(J) else {}
# a last touch of colour per land: gain of red, green, blue, then darker middles, then how colourful
GRADE=dict(crypt=((1.10,1.02,.92),1.04,.92),bog=((1.0,.96,.92),1.05,.86),wood=((1.02,.99,.98),1.06,.90),frost=((.96,.97,1.0),1.10,.92),ember=((1.,.98,.98),1.0,.95),dunes=((1.,.98,.97),1.08,.92),rift=((1.,1.,1.),1.0,.92))
def grade(a,b):
    if b not in GRADE:return a
    g,p,s=GRADE[b];c=a[...,:3]*np.array(g);c=np.clip(c,0,1)**p;l=(c*[.3,.59,.11]).sum(-1,keepdims=True);return np.concatenate([np.clip(l+(c-l)*s,0,1),a[...,3:]],-1)
def load(p,k=1.,b=None):
    m=Image.open(p).convert('RGBA');m=m if k==1 else m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS);a=np.asarray(m,np.float32)/255;return grade(a,b)
def shade(p,k=1.,s=.62): # a shadow: black, and only as dark as is good for whoever walks through it
    m=Image.open(p).convert('L');m=m if k==1 else m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS);a=np.asarray(m,np.float32)/255;o=np.zeros((*a.shape,4),np.float32);o[...,3]=np.where(a<.03,0,a)*s;return o
def bleed(a,n=3): # colour under the transparent rim, so that no dark line shows when a picture is made smaller
    from scipy.ndimage import uniform_filter
    c,al=a[...,:3].copy(),a[...,3:];w=(al>.02).astype(np.float32);s=c*w
    for _ in range(n):f=np.stack([uniform_filter(s[...,i],5) for i in range(3)],-1);k=uniform_filter(w[...,0],5)[...,None];n_=(w<.5)&(k>1e-4);c=np.where(n_,f/np.maximum(k,1e-4),c);s=np.where(n_,c,s);w=np.maximum(w,(k>1e-4))
    return np.concatenate([c,al],-1)
def sheet(name,L,q=80,width=2040,aq=88,ex=True): # L: key -> (picture, anchor x, anchor y)
    if ONLY and name not in ONLY:return
    I=[]
    for k,(a,ax,ay) in L.items():
        ys,xs=np.where(a[...,3]>.012)
        if not len(ys):continue
        y0,y1,x0,x1=max(0,ys.min()-1),ys.max()+2,max(0,xs.min()-1),xs.max()+2;I.append([k,bleed(a[y0:y1,x0:x1]),ax-x0,ay-y0])
    I.sort(key=lambda t:-t[1].shape[0]);x=y=h=0;W=0;P=[]
    for t in I:
        b=t[1].shape
        if x+b[1]>width:x=0;y+=h+2;h=0
        P.append((x,y));x+=b[1]+2;h=max(h,b[0]);W=max(W,x)
    o=np.zeros((y+h,W,4),np.float32);f={}
    for t,(X,Y) in zip(I,P):b=t[1];o[Y:Y+b.shape[0],X:X+b.shape[1]]=b;f[t[0]]=[X,Y,int(b.shape[1]),int(b.shape[0]),round(float(t[2]),1),round(float(t[3]),1)]
    p=os.path.join(ROOT,'www/gfx',name+'.webp');Image.fromarray((np.clip(o,0,1)*255+.5).astype('uint8'),'RGBA').save(p,quality=q,alpha_quality=aq,method=6,exact=ex);F[name]=f;print(f'{name:18s} {W}x{y+h} {len(f)} pieces {os.path.getsize(p)//1024} KB',flush=True)
T=f'{SRC}/final'
for b in LANDS:
    for o in 'PL':
        L={}
        for p in sorted(glob.glob(f'{T}/{b}_{o}_*.png')):
            k=p.split('_')[-1][:-4]
            if k[0]=='i':continue
            L[k]=(load(p,1,b),*((200,60) if k[0]=='u' else (152,168)))
        if len(L)>=19:sheet(f'land_{b}_{o.lower()}',L)
    L={}
    for k in range(6):
        p=f'{SRC}/props/{b}_{k}'
        if os.path.exists(p+'_s.png'):L[str(k)]=(load(p+'.png',1,b),170,384);L[f's{k}']=(shade(p+'_s.png'),150,190)
    if len(L)==12:sheet(f'obs_{b}',L,q=84)
L={f'{b[0] if b!="bog" else "g"}{i}':(load(f'{T}/{b}_P_i{i}.png',.9,b),152*.9,168*.9) for b in LANDS for i in range(3) if os.path.exists(f'{T}/{b}_P_i{i}.png')}
if len(L)>=9:sheet('isles',L)
W_=f'{SRC}/works'
for c in('blue','red','green','yellow'):
    p=f'{W_}/keep_{c}'
    if os.path.exists(p+'_s.png'):sheet('keep_'+c,{'k':(load(p+'.png'),320,628),**({'s':(shade(p+'_s.png'),150*640/340,190*640/340)} if c=='blue' else {})},q=84)
A_={'gate_P':(300,420),'gate_L':(230,400),'well':(140,150),'plinth_Pn':(140,130),'plinth_Pg':(140,130),'plinth_Ln':(140,130),'plinth_Lg':(140,130),'disc_rune':(116,80),'disc_port':(116,80)};L={}
for n,(x,y) in A_.items():
    if os.path.exists(f'{W_}/{n}.png'):L[n]=(load(f'{W_}/{n}.png'),x,y)
    if n[:4]=='gate' and os.path.exists(f'{W_}/{n}_s.png'):k={'P':600,'L':460}[n[-1]]/340;L[n+'_s']=(shade(f'{W_}/{n}_s.png'),150*k,190*k)
if len(L)>=9:sheet('works',L,q=84)
K=f'{SRC}/marks';L={os.path.basename(p)[2:-4]:(load(p,.8),150*.8,268*.8) for p in sorted(glob.glob(f'{K}/m_*.png'))}
if len(L)>=6:sheet('marks',L,q=84)
L={os.path.basename(p)[2:-4]:(load(p),190,372) for p in sorted(glob.glob(f'{K}/r_*.png'))}
if len(L)>=18:sheet('rooms',L,q=82)
for p in sorted(glob.glob(f'{SRC}/omens/*.png')): # what hangs in the sky while an omen rules
    k=os.path.basename(p)[:-4]
    if k[0]!='_':sheet('om_'+k,{'k':(load(p,560/720),280,280)},q=70,aq=92,ex=False)
json.dump(F,open(J,'w'),separators=(',',':'),sort_keys=True)
