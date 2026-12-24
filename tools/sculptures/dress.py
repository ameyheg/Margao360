from kit import *
from head import leaf,GEMS
PEARL='#f0e2c0'
def beads(G,pts,r,cols=None,every=1,k=.004,flat=1.,**a):
    for i,p in enumerate(pts):
        c=None if cols is None else cols[i%len(cols)];G.ell(p,(r,r,r*flat) if flat!=1 else r,k=k,col=c,tau=.005,**a)
def resample(P,step):
    P=np.asarray(P);s=np.concatenate([[0],np.cumsum(norm(np.diff(P,axis=0),axis=1))]);n=max(2,int(round(s[-1]/step))+1);t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,P[:,i]) for i in range(3)],1)
def drape(q,C,top,w,drop,lift=.03,n=41,back=False):
    """A necklace line: hangs from the shoulders and lies on the chest."""
    t=np.linspace(-1,1,n);sx=w*np.sin(t*1.45)/math.sin(1.45);y=top-drop*np.clip(1-np.abs(t)**2.2,0,1)
    st=np.array([C.at(x,yy,1.6) for x,yy in zip(sx,y)]);p,g=land(q,st,C.dir(0,0,-1));return p+g*lift
def waistband(G,P,mid,rx,rz,gem,skirt=None,buckle='leaf'):
    G.use(P);G.ring((0,.30,0),rx,.055,rot(.06),oval=rz/rx,tall=1.5,k=.02);G.ring((0,.385,0),rx*.985,.022,rot(.06),oval=rz/rx,k=.01);G.ring((0,.215,0),rx*1.01,.022,rot(.06),oval=rz/rx,k=.01)
    n=22
    for i in range(n):
        a=(i+.5)*2*math.pi/n;x,z=rx*1.10*math.sin(a),rz*1.10*math.cos(a);G.ell((x,.30-.06*z,z),(.045,.045,.03),rot(0,a,0),k=.004,col=GEMS[i%4] if i%2 else None,tau=.005)
    f=P.child((0,.25,rz+.05),rot(-.05));G.use(f)
    G.drum((0,0,0),.20,.05,.03,rot(math.pi/2),k=.01);G.ring((0,0,.05),.175,.026,rot(math.pi/2),k=.004);G.ell((0,0,.05),(.105,.105,.055),k=.004,col=gem,tau=.006)
    for i in range(12):a=i*math.pi/6;G.ell((.175*math.sin(a),.175*math.cos(a),.075),.022,k=.003,col=PEARL,tau=.004)
    for s in(1,-1):leaf(G,f,(s*.16,-.02,-.01),rot(0,s*.35,-s*1.35),.085,.30,GEMS[1])
    G.use(P)
    # swags of beads
    for s in(1,-1):
        for j,(a0,a1,d) in enumerate(((.42,1.10,.20),(1.10,1.80,.18),(.42,1.10,.33))):
            pts=[P.at(*(lambda a,u:(s*(rx*1.10+.03+.05*u*(1-u)*4)*math.sin(a),.20-d*4*u*(1-u),(rz*1.10+.03+.10*u*(1-u)*4)*math.cos(a)))(a0+(a1-a0)*u,u)) for u in np.linspace(0,1,12)]
            G.use(WORLD);beads(G,resample(pts,.075),.031,[None,None,PEARL]);G.use(P)
    G.use(WORLD)
def dhoti(C,trim,P,legs,silk,border,length=.98,flow=0.,rg=np.random.default_rng(3),short=False):
    """Wrapped silk: full thighs, gathered at the shin, with a pleated front fall."""
    dark=mix(silk,'#0c0410',.35)
    C.use(P);C.ell((0,.02,0),(.545,.34,.425),k=.10,amp=.008,freq=22);C.ell((0,-.16,-.04),(.50,.26,.42),k=.10);C.use(WORLD)
    hems=[]
    for (H,K,A) in legs:
        H,K,A=map(np.asarray,(H,K,A));e=K+(A-K)*(length-.55 if not short else .10)
        C.cap(H,K,.375,.275,k=.10,amp=.017,freq=11,twist=5);C.cap(K,e,.272,.225,k=.09,amp=.015,freq=13,twist=3)
        d=unit(e-K);R=along(d,(0,0,1));trim.ring(e,.222,.030,R,k=.02);trim.ring(e-d*.075,.236,.018,R,k=.01);C.ell(e-d*.05,(.262,.075,.262),R,op=2,col=border,tau=.01);C.ell(e-d*.135,(.30,.018,.30),R,op=2,col=border,tau=.008)
        hems.append((e,R))
    # front pleats
    z=.44
    for i in range(9):
        u=(i-4)/4;x=u*.20;w=.012*math.sin(i*2.1)
        P0=[P.at(x*.55,.20,z-.03*abs(u)),P.at(x*.85+w,-.22,z+.10-.05*abs(u)),P.at(x*1.15-w,-.62,z+.08-.05*abs(u)+flow*.10),P.at(x*1.5+w,-1.02+.05*abs(u),z+.02-.04*abs(u)+flow*.22)]
        C.curve(P0,[.030,.040,.047,.050],10,k=.022,flat=.85,col=silk if i%2 else mix(silk,'#ffffff',.08))
    for y in(-.94,-1.0):C.ell(P.at(0,y,z+.02+flow*.2),(.36,.022,.20),op=2,col=border,tau=.008)
    return hems
def sash(C,P,rx,rz,col,edge,tails=((1,.5,1.1),(-1,.35,.95)),flow=.25,seed=2,trim=None):
    rg=np.random.default_rng(seed);C.use(P);trim is not None and trim.use(P)
    for j in range(3):C.ring((0,.10+.055*j,0),rx+.015*(1-abs(j-1)),.050,rot(.05+.03*(j-1),0,.05*(j-1)),oval=rz/rx,k=.02,col=col if j!=1 else mix(col,'#ffffff',.10))
    for s,x,l in tails:
        for i in range(6):
            u=(i-2.5)/2.5;a=(x*s+u*.10);p=[(a,.12,rz*.90),(a+s*.10+u*.03,-l*.30,rz+.16),(a+s*.20+u*.10,-l*.68,rz+.04+flow*.5),(a+s*(.30+flow*.5)+u*.17,-l,rz-.06+flow+.03*math.sin(i*2))]
            C.curve(p,[.034,.042,.048,.048],10,k=.024,flat=.7,col=mix(col,'#12030a',.25) if i%2 else col)
            if trim is not None:trim.ell(p[3],(.045,.062,.040),col=None,seg=(6,3))
    C.use(WORLD);trim is not None and trim.use(WORLD)
def neckwear(G,q,C,rows=3,plaque='#b3122b',garland=None):
    """q: the body the pieces rest on."""
    for i in range(rows):
        p=drape(q,C,.50-.02*i,.36+.055*i,.12+.115*i,.025);r=.032+.003*(i==0)
        if i%2==0:
            pts=resample(p,.070);beads(G,pts,.038,[None])
        else:beads(G,resample(p,.058),.029,[PEARL,PEARL,None])
    p=drape(q,C,.50-.02*rows,.40+.055*rows,.20+.125*rows,.03);P=resample(p,.115);n=len(P)
    G.chain(list(P),.018,k=.01)
    for i,x in enumerate(P):
        if 0<i<n-1:
            t=unit(P[min(n-1,i+1)]-P[max(0,i-1)]);f=C.dir(0,0,1);dn=np.cross(t,f);dn=dn if dn@C.dir(0,-1,0)>0 else -dn
            leaf(G,WORLD,x,along(dn,f),.042,.15+.05*(1-abs(2*i/(n-1)-1)),GEMS[i%2] if i%2==0 else None,d=.018)
    m=p[len(p)//2];f=Frame(m+C.dir(0,-.06,.03),C.R);G.use(f)
    G.ell((0,-.03,0),(.145,.165,.045),k=.01);G.ell((0,-.03,.03),(.075,.09,.035),k=.004,col=plaque,tau=.005);
    for i in range(12):a=i*math.pi/6;G.ell((.125*math.sin(a),-.03+.145*math.cos(a),.03),.022,k=.004,col=PEARL,tau=.004)
    G.ell((0,-.24,0),(.03,.06,.03),k=.01);G.use(WORLD)
    if garland:
        t=np.linspace(-1,1,45);st=np.array([C.at(.50*math.sin(x*1.5)/math.sin(1.5),.50-1.32*max(0,1-abs(x)**2.4),1.8) for x in t]);p,g=land(q,st,C.dir(0,0,-1))
        L,cols=garland;rg=np.random.default_rng(5)
        for i,x in enumerate(resample(p+g*.05,.088)):
            c=cols[i%len(cols)];L.ell(x+rg.normal(0,.006,3),(.064,.050,.060),rot(*rg.uniform(-1,1,3)),col=c,seg=(7,4));L.ell(x+rg.normal(0,.004,3)+(p[len(p)//2]*0),(.050,.064,.050),rot(*rg.uniform(-1,1,3)),col=mix(c,'#5a1400',.22),seg=(6,4))
def cuff(G,a,b,r0,r1,t0,t1,front,gem=GEMS[0],leafy=True):
    """Bracer between two fractions of a bone."""
    a,b=np.asarray(a,float),np.asarray(b,float);d=b-a;R=along(d,front);p0,p1=a+d*t0,a+d*t1;G.cap(p0,p1,r0,r1,k=.01)
    n=3
    for i in range(n+1):
        t=i/n;G.ring(p0+(p1-p0)*t,(r0+(r1-r0)*t)*1.03,.020 if i in(0,n) else .013,R,k=.008)
    for i in range(10):
        q=i*math.pi/5;m=(r0+r1)/2;G.ell((p0+p1)/2+R@V(m*1.03*math.sin(q),0,m*1.03*math.cos(q)),(.024,.034,.024),R@rot(0,q,0),k=.004,col=GEMS[i%4] if i%2 else None,tau=.004)
    if leafy:
        for q in(0,.75,-.75):
            Q=R@rot(0,q,0)@rot(.10);leaf(G,WORLD,p0+Q@V(0,0,r0*1.02),Q@np.diag([1,-1,-1])@rot(0,math.pi,0) if False else Q@rot(0,0,math.pi),.062,.17,gem,d=.02)
def armlet(G,S,E,t,r,front):
    S,E=np.asarray(S,float),np.asarray(E,float);d=E-S;R=along(d,front);p=S+d*t
    G.ring(p,r,.034,R,k=.01);G.ring(p+unit(d)*.055,r*.99,.016,R,k=.006);G.ring(p-unit(d)*.055,r*1.01,.016,R,k=.006)
    for i in range(12):q=i*math.pi/6;G.ell(p+R@V(r*1.12*math.sin(q),0,r*1.12*math.cos(q)),.026,k=.003,col=GEMS[i%2] if i%2 else PEARL,tau=.004)
def shoulderplate(G,S,out,up,front,scale=1.):
    """Overlapping scales standing up over the shoulder."""
    S=np.asarray(S,float);R=along(up,front)
    y=unit(up);x=unit(np.asarray(out,float)-y*(np.asarray(out,float)@y));z=np.cross(x,y);B=np.stack([x,y,z],1)
    for row,(tilt,r,h,w,n) in enumerate(((1.02,.30,.31,.115,6),(.62,.285,.31,.11,5),(.22,.25,.27,.10,3))):
        for i in range(n):
            q=(i-(n-1)/2)*(.62+.05*row);d=B@V(math.cos(q)*math.sin(tilt),math.cos(tilt),math.sin(q)*math.sin(tilt));tdir=B@V(math.cos(q)*math.cos(tilt),-math.sin(tilt),math.sin(q)*math.cos(tilt))
            leaf(G,WORLD,S+d*r*scale-tdir*.10*scale,along(unit(tdir+d*.10),d),w*scale,h*scale,GEMS[(row+i)%4] if (i+row)%2==0 else None,d=.022)
    G.ell(S+B@V(.02,.27,0)*scale,(.10*scale,.07*scale,.10*scale),B,k=.02);G.ell(S+B@V(.02,.33,0)*scale,.05*scale,k=.004,col=GEMS[0],tau=.004)
def anklets(G,K,A,f):
    K,A=np.asarray(K,float),np.asarray(A,float);R=along(A-K,f)
    for t,r in((.86,.125),(.93,.125)):G.ring(K+(A-K)*t,r,.034,R,k=.01)
    for i in range(12):q=i*math.pi/6;G.ell(K+(A-K)*.985+R@V(.145*math.sin(q),0,.145*math.cos(q)),.032,k=.004)
