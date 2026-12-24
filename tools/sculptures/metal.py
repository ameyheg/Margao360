"""Crisp low-polygon ornaments. Same calls as Layer, but every bead, ring and leaf is a clean little mesh."""
from kit import *
_c={}
def ball(n,m):
    if (n,m) in _c:return _c[(n,m)]
    v=[(0,1,0)];f=[]
    for i in range(1,m):
        t=math.pi*i/m
        for j in range(n):a=2*math.pi*(j+.5*(i%2))/n;v.append((math.sin(t)*math.sin(a),math.cos(t),math.sin(t)*math.cos(a)))
    v.append((0,-1,0));e=len(v)-1
    for j in range(n):
        k=(j+1)%n;f.append((0,1+j,1+k));f.append((e,e-n+k,e-n+j))
        for i in range(m-2):
            a,b,c,d=1+i*n+j,1+i*n+k,1+(i+1)*n+j,1+(i+1)*n+k
            f+=[(a,c,b),(b,c,d)]
    _c[(n,m)]=(np.array(v),np.array(f));return _c[(n,m)]
def fixwind(v,f,n):
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=np.einsum('ij,ij->i',fn,n[f].mean(1))<0;f=f.copy();f[bad]=f[bad][:,::-1];return f
class Metal(Layer):
    def __init__(s,name,col='#d2932a',mat='gold',fine=1.,**k):super().__init__(name,col,**k);s.out=[];s.backs=False;s.mat=mat;s.fine=fine
    def _put(s,v,f,n,col):
        v=np.asarray(v,float);n=np.asarray(n,float);l=norm(n,axis=1,keepdims=True);n=n/np.where(l<1e-9,1,l);f=fixwind(v,np.asarray(f),n)
        c=lin(col or s.col) if not isinstance(col,np.ndarray) else col;s.out.append(Mesh(v,f,n,np.broadcast_to(c,v.shape).copy(),s.mat))
    def _seg(s,a,b,ra,rb,flat=1,front=(0,0,1)):
        a,b=np.asarray(a,float),np.asarray(b,float);h=norm(b-a)
        if h<abs(ra-rb)*1.02+1e-5:Layer.ell(s,a if ra>rb else b,max(ra,rb),k=.004)
        else:s.add(1,a,along(b-a,front),(ra,rb,h,flat),k=.004)
    def _segs(s,P,R,flat,front):
        R=[R]*len(P) if np.isscalar(R) else R
        for i in range(len(P)-1):s._seg(P[i],P[i+1],R[i],R[i+1],flat,front)
    def mark(s,kind,*a,**k):getattr(Layer,kind)(s,*a,**{x:y for x,y in k.items() if x in('col','flat','front','oval','tall','op')})
    def ell(s,pos,r,R=None,col=None,seg=None,**k):
        r=(r,)*3 if np.isscalar(r) else r;Layer.ell(s,pos,r,R,k=.004)
        f=s.f;big=max(r)*f.scale;n,m=seg or ((5,3) if big<.031 else (6,4) if big<.06 else (10,6) if big<.13 else (16,9));u,q=ball(max(5,int(n*s.fine)),max(3,int(m*s.fine)))
        W=f.R@(np.eye(3) if R is None else R);rr=np.array(r,float);s._put((u*rr*f.scale)@W.T+f.at(pos),q,(u/rr)@W.T,col);return s
    def tube(s,P,rs,col=None,flat=1,front=(0,0,1),seg=6,ends=True):
        if max(np.atleast_1d(rs))*s.f.scale<.022:seg=min(seg,4)
        P=np.asarray(P,float);rs=np.full(len(P),float(rs)) if np.isscalar(rs) else np.asarray(rs,float);T=np.gradient(P,axis=0);v=[];n=[];f=[];g=s.f;fr=np.asarray(front,float);idx=[]
        ring=[]
        if ends and rs[0]>.004:ring.append((P[0]-unit(T[0])*rs[0]*.7,T[0],rs[0]*.45,-1))
        for i in range(len(P)):ring.append((P[i],T[i],rs[i],0))
        if ends and rs[-1]>.004:ring.append((P[-1]+unit(T[-1])*rs[-1]*.7,T[-1],rs[-1]*.45,1))
        for p,t,r,e in ring:
            R=along(t,fr)
            for j in range(seg):
                a=2*math.pi*j/seg;d=V(math.sin(a),0,math.cos(a));v.append(p+R@(d*V(r,1,r*flat)));n.append(R@(d*V(1,1,1/flat))*(.6 if e else 1)+unit(t)*e*.8)
        k=len(ring)
        for i in range(k-1):
            for j in range(seg):
                a,b,c,d=i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+j,(i+1)*seg+(j+1)%seg;f+=[(a,c,b),(b,c,d)]
        for e,i in((-1,0),(1,k-1)):
            b=len(v);v.append(ring[i][0]);n.append(unit(ring[i][1])*e);f+=[(b,i*seg+j,i*seg+(j+1)%seg) for j in range(seg)]
        s._put(np.array([g.at(x) for x in v]),f,np.array(n)@g.R.T,col);return s
    def cap(s,a,b,ra,rb=None,flat=1,front=(0,0,1),col=None,seg=None,**k):
        rb=ra if rb is None else rb;s._seg(a,b,ra,max(rb,.002),flat,front);return s.tube([a,b],[ra,max(rb,.002)],col,flat,front,seg or (6 if max(ra,rb)<.05 else 10))
    def chain(s,pts,rs,flat=1,front=(0,0,1),col=None,seg=6,**k):
        s._segs(pts,rs,flat,front);return s.tube(pts,rs,col,flat,front,seg)
    def curve(s,pts,rs,n=8,col=None,flat=1,front=(0,0,1),seg=6,**k):
        P=spline(pts,n);R=rs if np.isscalar(rs) else np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(rs)),rs);s._segs(P,R if np.isscalar(R) else list(R),flat,front);return s.tube(P,R,col,flat,front,seg)
    def ring(s,pos,R0,r,R=None,oval=1,tall=1,col=None,n=None,**k):
        Layer.ring(s,pos,R0,r,R,oval,tall,k=.004);f=s.f;n=n or (9 if R0*f.scale<.08 else 12 if R0*f.scale<.16 else 18 if R0*f.scale<.3 else 26);m=4 if r*f.scale<.028 else 5;W=f.R@(np.eye(3) if R is None else R);v=[];nr=[];q=[]
        for i in range(n):
            a=2*math.pi*i/n
            for j in range(m):
                b=2*math.pi*j/m;c=R0+r*math.cos(b);v.append(f.pos+0*V(0,0,0));v[-1]=f.at(pos)+W@(V(c*math.sin(a),r*math.sin(b)*tall,c*math.cos(a)*oval)*f.scale);nr.append(W@V(math.cos(b)*math.sin(a),math.sin(b)/tall,math.cos(b)*math.cos(a)/oval))
                A,B,C,D=i*m+j,((i+1)%n)*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m;q+=[(A,B,C),(C,B,D)]
        s._put(v,q,nr,col);return s
    def drum(s,pos,r,h,rd=.02,R=None,col=None,n=None,taper=1.,**k):
        Layer.drum(s,pos,r,h,rd,R,k=.004);f=s.f;n=n or (12 if r*f.scale<.15 else 22);W=f.R@(np.eye(3) if R is None else R);pr=[(0,h),(r*taper-rd,h),(r*taper,h-rd),(r,-h+rd),(r-rd,-h),(0,-h)]
        for i in range(5):
            (a,ya),(b,yb)=pr[i],pr[i+1];d=V(ya-yb,b-a);d=d/norm(d);v=[];nr=[];q=[]
            for j in range(n):
                t=2*math.pi*j/n
                for(x,y) in((a,ya),(b,yb)):v.append(f.at(pos)+W@(V(x*math.sin(t),y,x*math.cos(t))*f.scale));nr.append(W@V(d[0]*math.sin(t),d[1],d[0]*math.cos(t)))
                A,B,C,D=2*j,2*j+1,2*((j+1)%n),2*((j+1)%n)+1;q+=[(A,B,C),(C,B,D)]
            s._put(v,q,nr,col)
        return s
    def box(s,pos,h,r=.01,R=None,col=None,**k):
        Layer.box(s,pos,h,r,R,k=.004);f=s.f;W=f.R@(np.eye(3) if R is None else R);v=[];nr=[];q=[]
        for a in range(3):
            for sg in(1,-1):
                b,c=(a+1)%3,(a+2)%3;k0=len(v)
                for x,y in((-1,-1),(1,-1),(1,1),(-1,1)):p=V(0,0,0);p[a]=sg*h[a];p[b]=x*h[b];p[c]=y*h[c];e=V(0,0,0);e[a]=sg;v.append(f.at(pos)+W@(p*f.scale));nr.append(W@e)
                q+=[(k0,k0+1,k0+2),(k0,k0+2,k0+3)]
        s._put(v,q,nr,col);return s
    def leaf(s,w,h,gem=None,col=None,d=.028,back=None):
        """At the current frame: base at the origin, tip up +y, face +z."""
        back=s.backs if back is None else back
        Layer.ell(s,(0,h*.40,0),(w*.9,h*.58,d*.6),k=.004);g=s.f;c0=lin(col or s.col)
        Y=[-.06,.12,.40,.68,1.0];X=[.50,.86,1.0,.62,.0];loops=[[(x*w*a,(y*h if y<1 else h-(1-a)*w*1.2),z*d) for x,y in zip(X,Y)] for a,z in((1.0,-.2),(.93,1.0),(.70,.30))]+[[(0,(-.06 if i==0 else y)*h if y<1 else h-.36*w,1.15*d if i<4 else .30*d) for i,y in enumerate(Y)]]
        v=[];q=[];nr=[];cc=[]
        tone=[c0,c0*1.12,c0*.62,c0*1.0]
        for sg in(1,-1):
            for a in range(3):
                for i in range(4):
                    P=[np.array(loops[a][i]),np.array(loops[a+1][i]),np.array(loops[a+1][i+1]),np.array(loops[a][i+1])];P=[p*V(sg,1,1) for p in P];N=np.cross(P[1]-P[0],P[3]-P[0]);N=N+np.cross(P[2]-P[1],P[3]-P[2])
                    if norm(N)<1e-12:continue
                    N=unit(N);N=N if N[2]>-.02 else -N;k0=len(v);v+=P;nr+=[N]*4;cc+=[tone[a],tone[a+1],tone[a+1],tone[a]];q+=[(k0,k0+1,k0+2),(k0,k0+2,k0+3)]
            if back:
                for i in range(4):
                    k0=len(v);P=[V(0,(Y[i] if Y[i]<1 else 1)*h,-.2*d),np.array(loops[0][i])*V(sg,1,1),np.array(loops[0][i+1])*V(sg,1,1),V(0,Y[i+1]*h,-.2*d)];v+=P;nr+=[V(0,0,-1)]*4;cc+=[c0*.55]*4;q+=[(k0,k0+1,k0+2),(k0,k0+2,k0+3)]
        v=np.array([g.at(p) for p in v]);n=np.array(nr)@g.R.T;f=np.array(q);a=norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1);f=f[a>1e-10];f=fixwind(v,f,n);s.out.append(Mesh(v,f,n,np.array(cc),s.mat))
        if gem:s.ell((0,h*.33,d*.75),(w*.40,h*.17,d*.9),col=gem,seg=(6,3))
        return s
def solid(layer):
    ms=fuse(layer.out);return ms
