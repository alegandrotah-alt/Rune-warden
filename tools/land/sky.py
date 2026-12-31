# paints the skies: python3 sky.py <pixels> <out folder> [lands...]   (needs /tmp/land/sky, see sky.c; 1600 and www/gfx for the game)
#   python3 sky.py stars <folder> [lands...]   takes the stars out of finished pictures and sows new ones
import sys,subprocess,numpy as np,os
from PIL import Image
N,OUT=0 if sys.argv[1]=='stars' else int(sys.argv[1]),sys.argv[2];LANDS=sys.argv[3:] or ['crypt','bog','wood','frost','ember','dunes','rift'];os.makedirs(OUT,exist_ok=True)
def film(c,exp=1.05,sat=1.05):
    lu=(c*[.3,.59,.11]).sum(-1,keepdims=True);v=np.maximum(lu+(c-lu)*sat,0)*exp;m=v.max(-1,keepdims=True);k=np.clip((m-1)/6,0,1)*.5;v=v*(1-k)+m*k;v=np.clip(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0,1);return np.where(v<=.0031308,v*12.92,1.055*np.power(np.maximum(v,1e-9),1/2.4)-.055)
STARS=dict(crypt=1.,bog=.35,wood=.1,frost=.6,dunes=.15,rift=1.1)
def stars(a,n,seed=5):
    # round points of very unequal brightness: most of them barely there, a few that catch the eye. None where the sky is bright, none in the haze above
    # the peaks. (The first ones came out of the ray's direction: all alike and drawn out like rain, which showed as soon as a room enlarged the sky.)
    N=a.shape[0];R=np.random.RandomState(seed);m=int(1700*n);H=int(.285*N);L=np.zeros((H,N,3));u=N/1600
    x,y,b,t=R.rand(m)*N,R.rand(m)**1.15*H,.07+.93*R.rand(m)**6,R.rand(m)
    for X,Y,B,T in zip(x,y,b,t):
        r=(.62+.75*B)*u;w=int(np.ceil(r*(9 if B>.62 else 4)));i,j=int(Y),int(X);y0,y1,x0,x1=max(0,i-w),min(H,i+w+1),max(0,j-w),min(N,j+w+1);gy,gx=np.mgrid[y0:y1,x0:x1];d=(gx-X)**2+(gy-Y)**2
        v=B*np.exp(-d/(2*r*r))+(.16*(B-.62)/.38*np.exp(-np.sqrt(d)/(2.4*r)) if B>.62 else 0);L[y0:y1,x0:x1]+=v[...,None]*(np.array([.78,.88,1.])*(1-T)+np.array([1.,.90,.76])*T)
    lu=(a[:H]*[.3,.59,.11]).sum(-1,keepdims=True);f=np.clip((H-np.arange(H))/(.12*N),0,1)[:,None,None];a=a.copy();a[:H]=1-(1-a[:H])*(1-np.clip(L*f*np.clip(1.15-lu*2.1,0,1),0,1));return a
if not N:
    import cv2
    for b in LANDS:
        p=f'{OUT}/sky_{b}.webp'
        if b not in STARS:continue
        a=np.asarray(Image.open(p).convert('RGB'),np.float32)/255;H=int(.30*a.shape[0]);t=cv2.morphologyEx(a[:H],cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,13)));k=cv2.GaussianBlur((((a[:H]-t).max(-1)>.02).astype(np.float32)),(0,0),1.6)[...,None];k=np.clip(k*2.5,0,1)
        a=a.copy();a[:H]=a[:H]*(1-k)+cv2.GaussianBlur(t,(0,0),2.2)*k;Image.fromarray((np.clip(stars(a,STARS[b]),0,1)*255+.5).astype('uint8')).save(p,quality=80,method=6);print(b,os.path.getsize(p)//1024,'KB')
    sys.exit()
for b in LANDS:
    p=f'{OUT}/{b}.raw'
    if not os.path.exists(p) or 'new' in os.environ.get('SKY','new'):subprocess.run([os.environ.get('SKYBIN','/tmp/land/sky'),b,str(N*2),p],check=True)
    c=np.fromfile(p,np.float32).reshape(N,2,N,2,3).mean((1,3));q=np.random.RandomState(1).normal(0,.6/255,(N,N,1));Image.fromarray((np.clip(stars(film(c),STARS.get(b,0))+q,0,1)*255+.5).astype('uint8')).save(f'{OUT}/sky_{b}.png' if N<1000 else f'{OUT}/sky_{b}.webp',quality=72,method=6);os.remove(p);print(b,flush=True)
