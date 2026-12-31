# paints the skies: python3 sky.py <pixels> <out folder> [lands...]   (needs /tmp/land/sky, see sky.c)
import sys,subprocess,numpy as np,os
from PIL import Image
N,OUT=int(sys.argv[1]),sys.argv[2];LANDS=sys.argv[3:] or ['crypt','bog','wood','frost','ember','dunes','rift'];os.makedirs(OUT,exist_ok=True)
def film(c,exp=1.05,sat=1.05):
    lu=(c*[.3,.59,.11]).sum(-1,keepdims=True);v=np.maximum(lu+(c-lu)*sat,0)*exp;m=v.max(-1,keepdims=True);k=np.clip((m-1)/6,0,1)*.5;v=v*(1-k)+m*k;v=np.clip(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0,1);return np.where(v<=.0031308,v*12.92,1.055*np.power(np.maximum(v,1e-9),1/2.4)-.055)
for b in LANDS:
    p=f'{OUT}/{b}.raw'
    if not os.path.exists(p) or 'new' in os.environ.get('SKY','new'):subprocess.run([os.environ.get('SKYBIN','/tmp/land/sky'),b,str(N*2),p],check=True)
    c=np.fromfile(p,np.float32).reshape(N,2,N,2,3).mean((1,3));q=np.random.RandomState(1).normal(0,.6/255,(N,N,1));Image.fromarray((np.clip(film(c)+q,0,1)*255+.5).astype('uint8')).save(f'{OUT}/sky_{b}.png' if N<1000 else f'{OUT}/sky_{b}.webp',quality=72,method=6);os.remove(p);print(b,flush=True)
