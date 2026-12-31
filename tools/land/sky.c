// The skies the islands hang in: a sea of cloud under a low sun, one a land. Clouds are a real volume, walked through in steps, lit from behind.
//   gcc -O3 -march=native -ffast-math -o sky sky.c -lm -lpthread && ./sky <land> <pixels> <out>   (square; three floats a pixel; tools/land/sky.py does it)
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float F;typedef struct{F x,y,z;}V;
static inline V v3(F x,F y,F z){return (V){x,y,z};}static inline V ad(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sc(V a,F k){return v3(a.x*k,a.y*k,a.z*k);}static inline V mu(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V nm(V a){return sc(a,1/sqrtf(dt(a,a)+1e-12f));}static inline V mx3(V a,V b,F t){return ad(sc(a,1-t),sc(b,t));}
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}static inline F ss(F a,F b,F x){F t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static uint8_t P[512];static F G[256];
static void seed(uint32_t s){for(int i=0;i<256;i++)P[i]=i;for(int i=255;i>0;i--){s=s*1664525u+1013904223u;int j=(s>>8)%(i+1);uint8_t t=P[i];P[i]=P[j];P[j]=t;}for(int i=0;i<256;i++){P[256+i]=P[i];s=s*1664525u+1013904223u;G[i]=(s>>8)/8388608.f-1;}}
static inline F vn(F x,F y,F z){F fx=floorf(x),fy=floorf(y),fz=floorf(z);int X=(int)fx&255,Y=(int)fy&255,Z=(int)fz&255;x-=fx;y-=fy;z-=fz;F u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);int A=P[X]+Y,B=P[X+1]+Y,a=P[A&511]+Z,b=P[(A+1)&511]+Z,c=P[B&511]+Z,d=P[(B+1)&511]+Z;
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(G[P[a&511]],G[P[c&511]],u),L(G[P[b&511]],G[P[d&511]],u),v),L(L(G[P[(a+1)&511]],G[P[(c+1)&511]],u),L(G[P[(b+1)&511]],G[P[(d+1)&511]],u),v),w);}
static F fbm(F x,F y,F z,int o){F s=0,a=.5f;for(int i=0;i<o;i++){s+=a*vn(x,y,z);F X=x*1.6f-z*1.2f+3.1f,Z=x*1.2f+z*1.6f+7.7f;x=X;z=Z;y=y*2.03f+1.7f;a*=.5f;}return s;}
static F bil(F x,F z,F y,int o){F s=0,a=.55f;for(int i=0;i<o;i++){s+=a*(1-2*fabsf(vn(x,y,z)));F X=x*1.6f-z*1.2f+3.1f,Z=x*1.2f+z*1.6f+7.7f;x=X;z=Z;y+=2.3f;a*=.5f;}return s;}
static V hx(const char*h){unsigned v;sscanf(h+1,"%x",&v);F c[3]={(v>>16&255)/255.f,(v>>8&255)/255.f,(v&255)/255.f};for(int i=0;i<3;i++)c[i]=c[i]<=.04045f?c[i]/12.92f:powf((c[i]+.055f)/1.055f,2.4f);return v3(c[0],c[1],c[2]);}
// zenith, middle and horizon of the sky; the sun and how strong; what lights a cloud from above and from the deep below; peaks: colour, height, roughness; stars, streaks, extra: 1 aurora 2 nebula 3 smoke
typedef struct{const char*n;const char*z,*m,*h,*sun;F sk;const char*top,*deep;const char*pk;F ph,pf;F stars,cir;int ex;F gap,sx,sy;int sd;}K;
static const K KS[]={
 {"crypt","#070d18","#14243a","#38587a","#c4dcff",.92f,"#22385a","#050b14","#121e2e",.20f,2.6f,1.f,.35f,0,.10f,.27f,.30f,3},
 {"bog",  "#070f0d","#142a27","#3a5e54","#e2f0b4",.72f,"#1f4844","#04100e","#0f221e",.12f,1.7f,.25f,.55f,0,.05f,-.25f,.24f,14},
 {"wood", "#12283c","#2c5866","#94966e","#ffdc98",.98f,"#2b6270","#0a2226","#1f3d3a",.17f,2.0f,.1f,.75f,0,.09f,.28f,.22f,25},
 {"frost","#0a1834","#244a78","#7698bc","#ffe2cc",.88f,"#2c5284","#0a1a36","#3c5a80",.34f,3.0f,.6f,.3f,1,.09f,-.27f,.18f,31},
 {"ember","#0c0708","#281214","#8a3418","#ff9450",.62f,"#3a2a30","#b8380c","#160a0a",.24f,3.4f,.0f,.6f,3,.18f,.26f,.12f,44},
 {"dunes","#26345a","#66566e","#bc8462","#ffcf9c",.98f,"#4e4a68","#3c2222","#5a3a3a",.13f,1.3f,.15f,.6f,0,.11f,.28f,.17f,52},
 {"rift", "#05030e","#160c38","#452a86","#ffa0ee",.66f,"#28307c","#9a1a88","#120826",.22f,3.8f,1.4f,.2f,2,.19f,-.26f,.26f,67}};
static const K*k;static int N;static F*out;static V cz,cm,ch,cs,ct,cd,cp,LD;
#define HV .315f
static F top_(F x,F z,int o){return -.16f+.62f*bil(x*.33f,z*.33f,k->sd*1.7f,o)+.30f*fbm(x*.11f,3.3f,z*.11f,2)-k->gap;}
static F dens(V p,int o){F h=top_(p.x,p.z,o>3?5:3)-p.y;if(h<-.10f)return 0;F d=h*2.6f+.55f*fbm(p.x*2.1f,p.y*2.6f,p.z*2.1f,o);return cl(d*3.2f,0,5.5f)*ss(-1.35f,-.7f,p.y);}
static F ridge(F a,int l){F s=0,w=.6f,f=k->pf*(1+.35f*l);for(int i=0;i<6;i++){F n=1-fabsf(vn(a*f+l*13.7f+k->sd,i*3.1f,.5f));s+=w*n*n;f*=2.05f;w*=.5f;}return s;}
static V sky(V d,F u,F v){F h=cl(d.y*2.6f,0,1);V c=h<.38f?mx3(ch,cm,ss(0,1,h/.38f)):mx3(cm,cz,ss(0,1,(h-.38f)/.62f));F s=cl(dt(d,LD),0,1);c=ad(c,sc(cs,.16f*powf(s,7)+.12f*powf(s,46))); // the sun or moon itself is drawn by the game, because an omen hangs another one there

 F ci=ss(.02f,.42f,fbm(d.x/(d.y+.16f)*.9f,k->sd,d.z/(d.y+.16f)*2.6f,6)+.08f)*k->cir*ss(.0f,.16f,d.y);c=mx3(c,ad(sc(ch,.75f),sc(cs,.10f+.5f*powf(s,9))),ci*.55f);
 if(k->stars>0&&d.y>.02f){F X=u*230,Y=v*230;int i=(int)floorf(X),j=(int)floorf(Y);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){uint32_t q=(uint32_t)(i+a)*73856093u^(uint32_t)(j+b)*19349663u;q^=q>>13;q*=0x5bd1e995u;q^=q>>15;if((q&1023)>38*k->stars)continue;F sx=i+a+((q>>10&255)/255.f),sy=j+b+((q>>18&255)/255.f),r=(X-sx)*(X-sx)+(Y-sy)*(Y-sy),m=.25f+((q>>3&63)/63.f);c=ad(c,sc(v3(.85f,.92f,1.1f),m*m*1.1f*expf(-r*(9-5*m))*ss(.02f,.3f,d.y)*(1-ci)));}}
 if(k->ex==1){F a=0;for(int l=0;l<3;l++){F y=.30f+.10f*l+.10f*fbm(u*1.7f+l*4,9+l,.3f,4),e=(d.y-y);F cu=.55f+.45f*vn(u*26+l*9+8*fbm(u*3,2,l,2),l*2.f,4);a+=cu*(e>0?expf(-e*7):expf(e*46))*(.8f-.2f*l);}c=ad(c,sc(mx3(v3(.10f,.85f,.60f),v3(.30f,.35f,1.f),ss(.25f,.75f,d.y)),a*.30f));}
 if(k->ex==2){F n=ss(-.10f,.65f,fbm(u*1.6f,5,v*1.6f+3,7)+.25f*fbm(u*5,8,v*5,4)),m=ss(.0f,.6f,fbm(u*1.1f+9,2,v*1.3f,6));c=ad(c,ad(sc(v3(.55f,.10f,.62f),n*n*.55f),sc(v3(.10f,.18f,.75f),m*m*.42f)));}
 if(k->ex==3){F n=ss(-.05f,.6f,fbm(d.x/(d.y+.25f)*1.2f,k->sd+4,d.z/(d.y+.25f)*1.4f,7));c=mx3(c,mx3(v3(.018f,.010f,.012f),sc(cs,.20f),powf(s,5)),n*.82f);}
 // peaks far away, each row paler than the one before it
 for(int l=2;l>=0;l--){F a=u*(1.15f-.16f*l)+l*.7f,H=k->ph*(.42f+.24f*l)*(ridge(a,l)-.42f)-.028f+.012f*l;if(d.y<H&&d.y>-.2f){F e=.004f,s1=(ridge(a+e,l)-ridge(a-e,l))/(2*e)*k->ph*.3f,li=cl(.45f+s1*(k->sx>0?.8f:-.8f)*.9f+.5f*fbm(a*30,d.y*40,l,4),0,1.2f);V b=mx3(sc(cp,.55f),ad(cp,sc(cs,.055f)),li);F fg=.80f-.24f*(2-l);b=mx3(b,ad(sc(ch,.8f),sc(cs,.05f*powf(s,6))),cl(fg*(1.15f-(d.y/(H+.03f))*.6f),0,1));c=b;}}
 return c;}
static V shade(F u,F v){V o=v3(0,1.02f,0),d=nm(v3(u*1.25f,(HV-v)*1.9f,1));V bg=d.y>-.012f?sky(d,u,v):mx3(sky(v3(d.x,.001f,d.z),u,HV),cd,ss(-.02f,-.5f,d.y));F T=1;V c=v3(0,0,0);
 if(d.y<.05f){F t=d.y<0?(.62f-o.y)/d.y:0;if(t<.4f)t=.4f;F tm=d.y<-.001f?(-1.35f-o.y)/d.y:90;if(tm>90)tm=90;uint32_t q=(uint32_t)(u*9999+77777)*73856093u^(uint32_t)(v*9999)*19349663u;q^=q>>13;q*=0x5bd1e995u;t+=((q>>8&255)/255.f)*.03f*(1+t*.5f);
  F mu_=dt(d,LD),g=.62f,ph=(1-g*g)/powf(1+g*g-2*g*mu_,1.5f)*.30f+.22f;V hz=ad(sc(ch,.95f),sc(cs,.10f*powf(cl(mu_,0,1),7)+.35f*powf(cl(mu_,0,1),46)));
  for(int i=0;i<300&&t<tm&&T>.012f;i++){V p=ad(o,sc(d,t));F st=.020f+.013f*t;if(p.y>.62f){t+=st;continue;}F D=dens(p,t<9?5:3);if(D>.01f){F a=1-expf(-D*st*7.5f),tau=0,s=.05f;V q3=p;for(int j=0;j<5;j++){q3=ad(q3,sc(LD,s));tau+=dens(q3,3)*s;s*=1.7f;}
     F lt=expf(-tau*5.2f)*.80f+expf(-tau*1.1f)*.20f,po=1-expf(-D*1.6f),hh=ss(-1.1f,.45f,p.y);V S=ad(sc(cs,k->sk*ph*lt*(.35f+.65f*po)),ad(sc(ct,.62f*(.25f+.75f*hh)),sc(cd,.55f*(1-hh)*(1-hh))));F f=1-expf(-powf(t*.045f,1.35f));S=mx3(S,hz,f);c=ad(c,sc(S,T*a));T*=1-a;}
   t+=D>.01f?st:st*1.35f;}}
 return sc(ad(c,sc(bg,T)),1-.50f*ss(.42f,1.f,v));} // the foot of the picture lies behind the bench and the shop: darker
static volatile int line_;static void*run(void*a){(void)a;for(;;){int y=__sync_fetch_and_add(&line_,1);if(y>=N)return 0;for(int x=0;x<N;x++){V c=shade((x+.5f)/N*2-1,(y+.5f)/N);F*o=out+((size_t)y*N+x)*3;o[0]=c.x;o[1]=c.y;o[2]=c.z;}}}
int main(int c,char**v){if(c<4)return 1;for(unsigned i=0;i<sizeof KS/sizeof*KS;i++)if(!strcmp(KS[i].n,v[1]))k=KS+i;if(!k)return 2;N=atoi(v[2]);seed(k->sd*7919+11);cz=hx(k->z);cm=hx(k->m);ch=hx(k->h);cs=hx(k->sun);ct=hx(k->top);cd=hx(k->deep);cp=hx(k->pk);LD=nm(v3(k->sx,k->sy,1));out=malloc((size_t)N*N*12);pthread_t t[2];for(int i=0;i<2;i++)pthread_create(t+i,0,run,0);for(int i=0;i<2;i++)pthread_join(t[i],0);FILE*f=fopen(v[3],"wb");fwrite(out,12,(size_t)N*N,f);fclose(f);return 0;}
