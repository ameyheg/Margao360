"""Small sculpting kit: smooth solids -> mesh with painted, shaded vertices."""
import ctypes,json,gzip,math,os,struct
import numpy as np
from numpy.linalg import norm
from skimage.measure import marching_cubes
import fast_simplification as fs
import mapbox_earcut
HERE=os.path.dirname(os.path.abspath(__file__))
lib=ctypes.CDLL(os.path.join(HERE,'libsdf.so'))
PT=np.dtype([('type','i4'),('op','i4'),('shape','i4'),('axis','i4'),('k','f4'),('amp','f4'),('freq','f4'),('phase','f4'),('twist','f4'),('tau','f4'),('m','f4',12),('p','f4',8),('col','f4',3),('bound','f4')])
V=lambda *a:np.array(a,float)
def unit(v):
    v=np.asarray(v,float);n=norm(v);return v/n if n>1e-9 else V(0,1,0)
def lin(h):
    c=np.array([int(h[i:i+2],16) for i in (1,3,5)])/255.
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def mix(a,b,t):
    f=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
    c=np.clip(f(a)*(1-t)+f(b)*t,0,255).round().astype(int);return '#%02x%02x%02x'%tuple(c)
def rot(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Y@X@Z
def along(d,front=(0,0,1)):
    y=unit(d);z=np.asarray(front,float);z=z-y*(z@y)
    if norm(z)<1e-4:z=V(1,0,0)-y*y[0]
    if norm(z)<1e-4:z=V(0,0,1)-y*y[2]
    z=unit(z);x=np.cross(y,z);return np.stack([x,y,z],1)
class Frame:
    def __init__(s,pos=(0,0,0),R=None,scale=1.):s.pos=np.asarray(pos,float);s.R=np.eye(3) if R is None else np.asarray(R,float);s.scale=float(scale)
    def at(s,*p):
        p=np.asarray(p[0] if len(p)==1 else p,float);return s.pos+s.scale*(s.R@p)
    def dir(s,*p):
        p=np.asarray(p[0] if len(p)==1 else p,float);return s.R@p
    def child(s,pos=(0,0,0),R=None,scale=1.):return Frame(s.at(pos),s.R@(np.eye(3) if R is None else R),s.scale*scale)
WORLD=Frame()
class Layer:
    def __init__(s,name,col='#888888',k=.05,tau=.02):s.name,s.col,s.k,s.tau=name,col,k,tau;s.q=[];s.f=WORLD
    def use(s,f):s.f=f;return s
    def add(s,type,pos,R,p,col=None,k=None,op=0,amp=0,freq=0,phase=0,twist=0,axis=0,tau=None,paint=1):
        f=s.f;r=np.zeros((),PT);W=f.R@(np.eye(3) if R is None else R);o=f.at(pos)
        m=np.zeros((3,4));m[:,:3]=W.T;m[:,3]=-W.T@o
        r['type'],r['op'],r['axis']=type,op,axis;r['m']=m.ravel();p=list(p)+[0]*(8-len(p))
        dims={0:(0,1,2),1:(0,1,2),2:(0,1,2,3),3:(0,1),4:(0,1,2),5:(0,1,2,4)}[type]
        p=[v*f.scale if i in dims else v for i,v in enumerate(p)]
        if op==1:p[7]=paint if col else 0
        if op==2:p[7]=paint
        r['p']=p;r['k']=(s.k if k is None else k)*f.scale;r['amp']=amp*f.scale
        ang=axis==0 or type==5
        r['freq']=freq if ang else freq/f.scale;r['twist']=twist/f.scale if ang else twist;r['phase']=phase
        r['tau']=(s.tau if tau is None else tau)*f.scale;r['col']=lin(col or s.col);s.q.append(r);return s
    def ell(s,pos,r,R=None,**a):
        r=(r,)*3 if np.isscalar(r) else r;return s.add(0,pos,R,r,**a)
    def cap(s,a,b,ra,rb=None,flat=1,front=(0,0,1),**k):
        a,b=np.asarray(a,float),np.asarray(b,float);rb=ra if rb is None else rb;h=norm(b-a)
        if h<abs(ra-rb)*1.02+1e-5:return s.ell(a if ra>rb else b,max(ra,rb),**k)
        return s.add(1,a,along(b-a,front),(ra,rb,h,flat),**k)
    def chain(s,pts,rs,flat=1,front=(0,0,1),**k):
        if np.isscalar(rs):rs=[rs]*len(pts)
        for i in range(len(pts)-1):s.cap(pts[i],pts[i+1],rs[i],rs[i+1],flat,front,**k)
        return s
    def curve(s,pts,rs,n=8,**k):
        P=spline(pts,n);R=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(rs)) if not np.isscalar(rs) else [0,1],rs if not np.isscalar(rs) else [rs,rs])
        return s.chain(P,list(R),**k)
    def box(s,pos,h,r=.01,R=None,**k):return s.add(2,pos,R,(*h,r),**k)
    def ring(s,pos,R0,r,R=None,oval=1,tall=1,**k):return s.add(3,pos,R,(R0,r,oval,tall),**k)
    def drum(s,pos,r,h,rd=.02,R=None,**k):return s.add(4,pos,R,(r,h,rd),**k)
    def cloth(s,pos,r0,r1,h,oval=1,t=.02,R=None,hem=0,**k):return s.add(5,pos,R,(r0,r1,h,oval,t,hem),**k)
    def arr(s,ops=None):
        q=[x for x in s.q if ops is None or x['op'] in ops];return np.array(q,PT)
def spline(pts,n=8):
    P=np.asarray(pts,float)
    if len(P)==2:return np.array([P[0]+(P[1]-P[0])*t for t in np.linspace(0,1,n+1)])
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);out=[];m=len(P)-1;c=max(1,round(n/m))
    for i in range(m):
        a,b,c0,d=Q[i:i+4]
        for t in np.arange(c)/c:out.append(.5*((2*b)+(c0-a)*t+(2*a-5*b+4*c0-d)*t*t+(3*b-a-3*c0+d)*t**3))
    out.append(P[-1]);return np.array(out)
fp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def sdist(q,pts):
    pts=np.ascontiguousarray(pts,np.float32);o=np.zeros(len(pts),np.float32);lib.dist(fp(q),len(q),fp(pts),len(pts),fp(o));return o
def sgrad(q,pts,e):
    pts=np.ascontiguousarray(pts,np.float32);o=np.zeros((len(pts),3),np.float32);lib.grad(fp(q),len(q),fp(pts),len(pts),ctypes.c_float(e),fp(o));return o
def land(q,start,d,reach=3.):
    """Walk from start along d until the surface is met."""
    p=np.atleast_2d(np.asarray(start,float)).copy();d=np.broadcast_to(np.asarray(d,float),p.shape);d=d/norm(d,axis=1,keepdims=True);go=np.zeros(len(p))
    for _ in range(90):
        e=sdist(q,p);st=np.clip(e*.8,-.05,.3);p=p+d*st[:,None];go+=st
        if np.all(abs(e)<.0015):break
    return p,sgrad(q,p,.01)
def bounds(q):
    lo,hi=np.full(3,1e9),np.full(3,-1e9)
    for r in q:
        if r['op']!=0:continue
        m=r['m'].reshape(3,4);W=m[:,:3].T;o=-W@m[:,3];p=r['p'];t=r['type'];g=abs(r['amp'])
        if t==1:
            a,b=o,o+W[:,1]*p[2];x=max(p[0],p[1])+g;l,h=np.minimum(a,b)-x,np.maximum(a,b)+x
        else:
            if t==0:e=p[:3]
            elif t==2:e=p[:3]
            elif t==3:e=np.array([p[0]+p[1],p[1]*max(1,p[3]),(p[0]+p[1])*max(1,p[2])])
            elif t==4:e=np.array([p[0],p[1],p[0]])
            else:R=max(p[0],p[1])+p[4]+g;e=np.array([R,p[2]+.05,R*max(1,p[3])])
            x=abs(W)@(e+g);l,h=o-x,o+x
        lo,hi=np.minimum(lo,l),np.maximum(hi,h)
    return lo,hi
class Mesh:
    def __init__(s,v,f,n,c,mat='paint'):s.v,s.f,s.n,s.c,s.mat=v,f,n,c,mat
def build(layer,h,tris,mat='paint',cut=None):
    q=layer.arr();lo,hi=bounds(q);lo=lo-3*h;hi=hi+3*h
    N=np.ceil((hi-lo)/h).astype(np.int32)+1;out=np.empty(N,np.float32)
    lib.field(fp(q),len(q),fp(lo.astype(np.float32)),ctypes.c_float(h),fp(N),fp(out))
    v,f,_,_=marching_cubes(out,0.,gradient_direction='ascent');v=v*h+lo;f=f.astype(np.int32)
    raw=len(f)
    if len(f)>tris:v,f=fs.simplify(v.astype(np.float32),f,target_count=int(tris),agg=4)
    v=v.astype(np.float64)
    # settle on the true surface, then drop slivers
    for _ in range(2):
        d=sdist(q,v);g=sgrad(q,v,h*.5);v=v-g*np.clip(d,-h,h)[:,None]*.8
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];ar=norm(np.cross(b-a,c-a),axis=1);f=f[ar>1e-9]
    n=sgrad(q,v,h*.55);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    if (np.einsum('ij,ij->i',fn,n[f[:,0]])).mean()<0:f=f[:,::-1]
    pts=np.ascontiguousarray(v,np.float32);col=np.zeros((len(v),3),np.float32);lib.colour(fp(q),len(q),fp(pts),len(v),fp(col))
    m=Mesh(v,f,n,col.astype(float),mat);m.raw=raw;return m
def plate(outline,depth,col,frame=WORLD,bevel=.3,edge=None,mat='gold'):
    """Flat cut shape with a raised spine, for blades and shields' rims."""
    P=np.asarray(outline,float);n=len(P)
    A=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n))
    if A<0:P=P[::-1]
    t=mapbox_earcut.triangulate_float64(P,np.array([n],np.uint32)).reshape(-1,3).astype(int)
    v=[];f=[];nr=[];cc=[];c0,c1=lin(col),lin(edge or col)
    for s in (1,-1):
        b=len(v)
        for p in P:v.append([p[0],p[1],s*depth/2]);nr.append([0,0,s]);cc.append(c0)
        f+=[[b+i for i in (q if s>0 else q[::-1])] for q in t]
    for i in range(n):
        a,b=P[i],P[(i+1)%n];d=b-a;N=unit(np.array([d[1],-d[0],0]));k=len(v)
        for p in (a,b):
            for s in (1,-1):v.append([p[0],p[1],s*depth/2]);nr.append(N);cc.append(c1)
        f+=[[k,k+1,k+2],[k+2,k+1,k+3]]
    v=np.array(v);nr=np.array(nr,float);f=np.array(f)
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=np.einsum('ij,ij->i',fn,nr[f[:,0]])<0;f[bad]=f[bad][:,::-1]
    return Mesh(np.array([frame.at(p) for p in v]),f,nr@frame.R.T,np.array(cc),mat)
DIRS=[]
for i in range(40):
    y=1-2*(i+.5)/40;a=i*2.39996;r=math.sqrt(1-y*y);DIRS.append((r*math.cos(a),y,r*math.sin(a)))
DIRS=np.array(DIRS,np.float32);STEPS=np.array([.05,.13,.3,.62],np.float32)
def occlude(meshes,layers,strength=.92,floor=.16,warm='#5a1c10',size=1.):
    q=np.concatenate([l.arr((0,1)) for l in layers if l.q]);big=np.array([ (max(r['p'][:3]) if r['type'] in(0,2,4) else max(r['p'][0],r['p'][1])) if r['type']!=3 else r['p'][1]*1.6 for r in q]);q=np.ascontiguousarray(q[(big>.034)|(q['op']==1)])
    for m in meshes:
        p=np.ascontiguousarray(m.v,np.float32);n=np.ascontiguousarray(m.n,np.float32);o=np.zeros(len(p),np.float32)
        st=(STEPS*size).astype(np.float32);lib.shade(fp(q),len(q),fp(p),fp(n),len(p),fp(DIRS),len(DIRS),fp(st),len(st),fp(o))
        a=np.clip(o,0,1)**.8;a=1-strength*(1-a);a=np.clip(a,floor,1)[:,None]
        tint=a**np.array([.82,1.05,1.1])  # creases go warm-dark, as in airbrushed effigies
        m.c=m.c*tint*(.93+.07*m.n[:,1:2])
def fuse(meshes):
    out={}
    for m in meshes:out.setdefault(m.mat,[]).append(m)
    r=[]
    for mat,ms in out.items():
        b=0;f=[]
        for m in ms:f.append(m.f+b);b+=len(m.v)
        r.append(Mesh(np.vstack([m.v for m in ms]),np.vstack(f),np.vstack([m.n for m in ms]),np.vstack([m.c for m in ms]),mat))
    return r
def order(m):
    c=m.v[m.f].mean(1);lo,hi=m.v.min(0),m.v.max(0);g=((c-lo)/(hi-lo+1e-9)*31).astype(int);key=np.zeros(len(c),int)
    for b in range(5):
        for a in range(3):key|=((g[:,a]>>b)&1)<<(3*b+a)
    f=m.f[np.argsort(key,kind='stable')];seen=np.full(len(m.v),-1);flat=f.ravel();u,first=np.unique(flat,return_index=True);od=u[np.argsort(first)]
    seen[od]=np.arange(len(od));return Mesh(m.v[od],seen[f],m.n[od],m.c[od],m.mat)
def pack(parts,path):
    """parts: list of dict(name, parent, pivot, meshes). Delta-coded and gzipped."""
    head=[];blobs=[]
    for p in parts:
        e={'name':p['name'],'parent':p.get('parent'),'pivot':[round(float(x),4) for x in p['pivot']],'mesh':[]}
        for m in fuse([order(x) if hasattr(x,'raw') else x for x in p['meshes']]):
            m=m;v=m.v-p['pivot'];lo=v.min(0);sc=max(.0011,(v.max(0)-lo).max()/65000)
            q=np.round((v-lo)/sc).astype(np.int64);n=np.round(np.clip(m.n,-1,1)*31).astype(np.int64)*4
            c=np.clip(np.round(np.sqrt(np.clip(m.c,0,1))*85),0,85).astype(np.int64)*3;nv,nf=len(v),len(m.f)
            if nv>65535:raise ValueError('split '+p['name'])
            d=lambda a:np.diff(a,axis=0,prepend=0)
            zz=lambda a:np.where(a<0,-2*a-1,2*a).astype(np.int64);pl=lambda a:np.concatenate([a&255,a>>8]).astype('u1')
            blobs+=[pl(zz(d(q).T.ravel())),pl(zz(d(m.f.ravel()[:,None]).ravel())),(d(n).T.ravel()&0xff).astype('u1'),(d(c).T.ravel()&0xff).astype('u1')]
            e['mesh'].append([m.mat,nv,nf,[round(float(x),5) for x in lo],float('%.7g'%sc)])
        head.append(e)
    H=json.dumps(head,separators=(',',':')).encode();H+=b' '*((-len(H)-4)%4)
    raw=struct.pack('<I',len(H))+H+b''.join(b.tobytes() for b in blobs)
    z=gzip.compress(raw,9,mtime=0);open(path,'wb').write(z)
    print(os.path.basename(path),'raw',len(raw)//1024,'KB, packed',len(z)//1024,'KB, tris',sum(m[2] for e in head for m in e['mesh']))
