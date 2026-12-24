// Shape evaluator for the festival sculptures: smooth-blended solids with painted colour.
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct { int type,op,shape,axis; float k,amp,freq,phase,twist,tau; float m[12]; float p[8]; float col[3]; float bound; } Prim;
// op 0 add, 1 cut, 2 paint only
static inline float mn(float a,float b){return a<b?a:b;}
static inline float mx(float a,float b){return a>b?a:b;}
static inline float raw(const Prim*q,float X,float Y,float Z){
  const float*m=q->m;
  float x=m[0]*X+m[1]*Y+m[2]*Z+m[3],y=m[4]*X+m[5]*Y+m[6]*Z+m[7],z=m[8]*X+m[9]*Y+m[10]*Z+m[11],d=1e9f;
  const float*p=q->p;
  switch(q->type){
    case 0:{ // ellipsoid
      float a=x/p[0],b=y/p[1],c=z/p[2],k0=sqrtf(a*a+b*b+c*c);
      float a2=a/p[0],b2=b/p[1],c2=c/p[2],k1=sqrtf(a2*a2+b2*b2+c2*c2);
      d=k1<1e-6f?-mn(p[0],mn(p[1],p[2])):k0*(k0-1.f)/k1;break;}
    case 1:{ // tapered capsule along y, optionally flattened in z by p[3]
      float zz=z/p[3],r=sqrtf(x*x+zz*zz),h=p[2],b=(p[0]-p[1])/h;
      if(b>.999f)b=.999f; if(b<-.999f)b=-.999f;
      float a=sqrtf(1.f-b*b),k=-b*r+a*y;
      d=k<0?sqrtf(r*r+y*y)-p[0]:k>a*h?sqrtf(r*r+(y-h)*(y-h))-p[1]:r*a+y*b-p[0];
      if(p[3]<1.f)d*=p[3]+(1.f-p[3])*fabsf(x)/(r+1e-6f);
      break;}
    case 2:{ // rounded box
      float a=fabsf(x)-p[0]+p[3],b=fabsf(y)-p[1]+p[3],c=fabsf(z)-p[2]+p[3];
      float A=mx(a,0),B=mx(b,0),C=mx(c,0);
      d=sqrtf(A*A+B*B+C*C)+mn(mx(a,mx(b,c)),0)-p[3];break;}
    case 3:{ // ring around y, elliptical by p[2]
      float zz=z/p[2],r=sqrtf(x*x+zz*zz)-p[0];
      float s=p[2]<1?p[2]+(1-p[2])*fabsf(x)/(sqrtf(x*x+zz*zz)+1e-6f):1;
      r*=s;float yy=y/p[3];d=(sqrtf(r*r+yy*yy)-p[1])*mn(1.f,p[3]);break;}
    case 4:{ // drum along y
      float r=sqrtf(x*x+z*z)-p[0]+p[2],h=fabsf(y)-p[1]+p[2],A=mx(r,0),B=mx(h,0);
      d=sqrtf(A*A+B*B)+mn(mx(r,h),0)-p[2];break;}
    case 5:{ // hollow cone cloth: radius p[0] at y=0 to p[1] at y=-h, z flattened p[3], shell p[4]
      float h=p[2],t=mx(0,mn(1,-y/h)),zz=z/p[3],r=sqrtf(x*x+zz*zz);
      float a=atan2f(x,zz),R=p[0]+(p[1]-p[0])*t+q->amp*t*sinf(q->freq*a+q->phase+q->twist*y);
      float e=(r-R)*mn(1,p[3]*1.1f);
      float s=fabsf(e)-p[4],b=mx(y,-y-h-q->amp*.6f*sinf(p[5]*a));
      d=mx(s*.8f,b);return d;}
  }
  if(q->amp!=0){
    float u=q->axis==0?atan2f(x,z)*q->freq+y*q->twist:q->axis==1?y*q->freq+q->twist*sinf(x*3.f):q->axis==2?x*q->freq+y*q->twist:0;
    if(q->axis==3)d+=q->amp*(sinf(x*q->freq+1.3f*sinf(y*q->freq*.7f))*sinf(y*q->freq*1.1f+z*q->freq)*sinf(z*q->freq*.9f));
    else if(d<q->amp*8)d+=q->amp*sinf(u+q->phase);
  }
  return d;
}
static inline float sm(float a,float b,float k){ if(k<=0)return mn(a,b); float h=mx(k-fabsf(a-b),0)/k; return mn(a,b)-h*h*k*.25f; }
static inline float sd(const Prim*P,const int*id,int n,float x,float y,float z){
  float d=1e9f;
  for(int i=0;i<n;i++){const Prim*q=P+(id?id[i]:i);
    if(q->op==2)continue;
    float e=raw(q,x,y,z);
    if(q->op==0)d=sm(d,e,q->k); else d=-sm(-d,e,q->k);
  }
  return d;
}
void field(const Prim*P,int n,const float*o,float h,const int*N,float*out){
  const int B=8;int bx=(N[0]+B-1)/B,by=(N[1]+B-1)/B,bz=(N[2]+B-1)/B;
  #pragma omp parallel for schedule(dynamic,4) collapse(2)
  for(int a=0;a<bx;a++)for(int b=0;b<by;b++){
    int*id=malloc(n*sizeof(int));float*e=malloc(n*sizeof(float));
    for(int c=0;c<bz;c++){
      float R=B*h*.5f*1.7321f*1.25f,cx=o[0]+(a*B+B*.5f)*h,cy=o[1]+(b*B+B*.5f)*h,cz=o[2]+(c*B+B*.5f)*h,best=1e9f;
      for(int i=0;i<n;i++){e[i]=P[i].op==2?1e9f:raw(P+i,cx,cy,cz);if(P[i].op==0)best=mn(best,e[i]);}
      int m=0;
      for(int i=0;i<n;i++){ if(P[i].op==0&&e[i]<best+2*R+P[i].k+.05f)id[m++]=i; else if(P[i].op==1&&e[i]<R+P[i].k+.05f)id[m++]=i; }
      int far=best>R+.25f;
      for(int i=a*B;i<(a+1)*B&&i<N[0];i++)for(int j=b*B;j<(b+1)*B&&j<N[1];j++)for(int k=c*B;k<(c+1)*B&&k<N[2];k++)
        out[((size_t)i*N[1]+j)*N[2]+k]=far?best:sd(P,id,m,o[0]+i*h,o[1]+j*h,o[2]+k*h);
    }
    free(id);free(e);
  }
}
void dist(const Prim*P,int n,const float*pt,int m,float*out){
  #pragma omp parallel for schedule(static)
  for(int i=0;i<m;i++)out[i]=sd(P,0,n,pt[3*i],pt[3*i+1],pt[3*i+2]);
}
void grad(const Prim*P,int n,const float*pt,int m,float e,float*out){
  #pragma omp parallel for schedule(static)
  for(int i=0;i<m;i++){float x=pt[3*i],y=pt[3*i+1],z=pt[3*i+2];
    float a=sd(P,0,n,x+e,y-e,z-e),b=sd(P,0,n,x-e,y-e,z+e),c=sd(P,0,n,x-e,y+e,z-e),d=sd(P,0,n,x+e,y+e,z+e);
    float gx=a-b-c+d,gy=-a-b+c+d,gz=-a+b-c+d,l=sqrtf(gx*gx+gy*gy+gz*gz)+1e-12f;
    out[3*i]=gx/l;out[3*i+1]=gy/l;out[3*i+2]=gz/l;}
}
void colour(const Prim*P,int n,const float*pt,int m,float*out){
  #pragma omp parallel for schedule(static)
  for(int i=0;i<m;i++){float x=pt[3*i],y=pt[3*i+1],z=pt[3*i+2],w=0,c[3]={0,0,0};
    float best=1e9f;float*e=malloc(n*sizeof(float));
    for(int j=0;j<n;j++){e[j]=raw(P+j,x,y,z);if(P[j].op==0)best=mn(best,e[j]);}
    for(int j=0;j<n;j++)if(P[j].op==0){float t=P[j].tau;float v=expf(-(e[j]-best)/t);w+=v;for(int k=0;k<3;k++)c[k]+=v*P[j].col[k];}
    for(int k=0;k<3;k++)c[k]/=w;
    for(int j=0;j<n;j++)if(P[j].op==2||(P[j].op==1&&P[j].p[7]>0)){float t=P[j].tau,u=mx(0,mn(1,.5f-e[j]/(2*t)))*P[j].p[7];u=u*u*(3-2*u);for(int k=0;k<3;k++)c[k]+=u*(P[j].col[k]-c[k]);}
    free(e);out[3*i]=c[0];out[3*i+1]=c[1];out[3*i+2]=c[2];}
}
// sky visibility: cone samples around the normal
void shade(const Prim*P,int n,const float*pt,const float*nr,int m,const float*dirs,int nd,const float*steps,int ns,float*out){
  #pragma omp parallel for schedule(dynamic,64)
  for(int i=0;i<m;i++){const float*N=nr+3*i;float s=0,W=0;
    for(int j=0;j<nd;j++){const float*D=dirs+3*j;float c=D[0]*N[0]+D[1]*N[1]+D[2]*N[2];if(c<.08f)continue;
      float v=1;
      for(int k=0;k<ns;k++){float t=steps[k];float d=sd(P,0,n,pt[3*i]+N[0]*.012f+D[0]*t,pt[3*i+1]+N[1]*.012f+D[1]*t,pt[3*i+2]+N[2]*.012f+D[2]*t);v=mn(v,mx(0,d/(t*.42f)));}
      s+=c*v;W+=c;}
    out[i]=W>0?s/W:1;}
}
