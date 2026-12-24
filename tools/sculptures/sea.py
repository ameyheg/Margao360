"""Carnival's sea and birds: a red snapper, mackerel, an olive ridley turtle, a coral reef, breaking waves with palms, and the peacock."""
from kit import *
from metal import Metal,solid,fixwind
from gods import fin,feather,fish
from shigmo import M
def strip(out,P,W,side,col0,col1,thick=.01,mat='paint'):
    """A ribbon through P, W wide, facing both ways."""
    P=np.asarray(P,float);n=len(P);W=np.broadcast_to(W,(n,));S=np.broadcast_to(np.asarray(side,float),(n,3));v=np.concatenate([P-S*W[:,None],P,P+S*W[:,None]]);k0,k1=lin(col0),lin(col1);t=np.linspace(0,1,n)[:,None];c=k0*(1-t)+k1*t;c=np.concatenate([c*.86,c*1.16,c*.86]);f=[]
    for i in range(n-1):
        for a in(0,n):f+=[(a+i,a+n+i,a+i+1),(a+n+i,a+n+i+1,a+i+1)]
    f=np.array(f);N=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for q in range(3):np.add.at(N,f[:,q],fn)
    N/=norm(N,axis=1,keepdims=True)+1e-9
    for s in(1,-1):out.append(Mesh(v+N*thick*s*.5,fixwind(v,f,N*s),N*s,c,mat))
def sheet(v,nu,nv,c,mat='paint',flip=None,both=False):
    """Smooth surface from a grid of nu by nv points."""
    v=np.asarray(v,float).reshape(-1,3);f=[]
    for i in range(nu-1):
        for j in range(nv-1):a,b,d,e=i*nv+j,i*nv+j+1,(i+1)*nv+j,(i+1)*nv+j+1;f+=[(a,b,d),(b,e,d)]
    f=np.array(f);N=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for q in range(3):np.add.at(N,f[:,q],fn)
    N/=norm(N,axis=1,keepdims=True)+1e-9
    if flip is not None and (N@np.asarray(flip,float)).mean()<0:N=-N
    r=[Mesh(v,fixwind(v,f,N),N,np.asarray(c,float).reshape(-1,3),mat)]
    if both:r.append(Mesh(v-N*.012,fixwind(v,f,-N),-N,np.asarray(c,float).reshape(-1,3)*.8,mat))
    return r
def scales(on,Lh,Fr,start,tone,rim,size,seed=4,ref=1.5,stop=.05):
    sc=[];rg=np.random.default_rng(seed);l=start;row=0
    while l<Lh-stop:
        j=int(np.clip(l/Lh*(len(Fr)-1),0,len(Fr)-1));a,b=Fr[j][2],Fr[j][3];cir=math.pi*(3*(a+b)-math.sqrt((3*a+b)*(a+3*b)));sz=size*(.45+.55*min(1,(a+b)/ref));m=max(7,int(round(cir/sz)))
        for i in range(m):
            th=2*math.pi*(i+.5*(row%2))/m;p,n_,t,x=on(l,th);h=sz*1.42;wd=sz*.60;base=p-n_*.06*sz;lift=.25*sz
            pts=[base-x*wd*.55,base+x*wd*.55,base+t*h*.42+x*wd+n_*lift*.55,base+t*h*.80+x*wd*.70+n_*lift*.9,base+t*h+n_*lift,base+t*h*.80-x*wd*.70+n_*lift*.9,base+t*h*.42-x*wd+n_*lift*.55,base+t*h*.45+n_*lift*.9]
            v=np.array(pts);f=np.array([(7,0,1),(7,1,2),(7,2,3),(7,3,4),(7,4,5),(7,5,6),(7,6,0)]);k0=tone(th,l)*(.84+.32*rg.random());r=k0*.45+lin(rim)*.62;c=np.array([k0*.5,k0*.5,k0*.85,r,r*1.1,r,k0*.85,k0*1.18])
            nn=np.repeat(unit(n_-t*.22)[None],8,0)+np.array([-x*.3,x*.3,x*.45,x*.25,t*.2,-x*.25,-x*.45,0*x]);nn/=norm(nn,axis=1,keepdims=True);sc.append(Mesh(v,fixwind(v,f,nn),nn,c,'paint'))
        l+=sz*.80;row+=1
    return fuse(sc)[0]
def mixer(*keys):
    """Colour by how far round the body: 1 along the back, -1 under the belly."""
    ks=[(a,lin(c)) for a,c in keys]
    def tone(th,l=0):
        c=math.cos(th)
        for (a,x),(b,y) in zip(ks,ks[1:]):
            if c<=b:t=np.clip((c-a)/(b-a),0,1);return x*(1-t)+y*t
        return ks[-1][1]
    return tone
def eye(Q,H,F,r,iris='#e2a12e',lid=None):
    if H is not None:H.use(F).ell((0,0,.0),(r*1.22,r*1.22,r*.55),k=r*.35,col=lid,tau=.02);H.use(WORLD)
    Q.use(F);Q.ell((0,0,r*.34),(r,r,r*.5),col='#fbf6ea',seg=(18,8));Q.ell((0,0,r*.62),(r*.66,r*.66,r*.32),col=iris,seg=(16,6));Q.ell((0,0,r*.80),(r*.40,r*.40,r*.22),col='#0a0708',seg=(12,5));Q.ell((-r*.18,r*.22,r*.99),(r*.12,r*.12,r*.07),col='#ffffff',seg=(6,3));Q.use(WORLD)
def done(name,base,layers,parts=(),size=1.):
    """parts: (key, pivot, meshes)."""
    allm=base+[m for _,_,ms in parts for m in ms];occlude(allm,[l for l in layers if len(l.q)],size=size);print(name,'tris',sum(len(m.f) for m in base),{k:sum(len(m.f) for m in ms) for k,_,ms in parts})
    return [dict(name=name+'.body',pivot=V(0,0,0),meshes=base)]+[dict(name=name+'.'+k,pivot=V(*p),meshes=ms) for k,p,ms in parts]
def snapper():
    """Tamoso, the red snapper."""
    path=[(0,-.16,2.12),(0,-.06,1.60),(0,.03,.90),(0,.05,.10),(0,.03,-.70),(0,.02,-1.30),(0,.05,-1.78)];Rw=[.10,.29,.43,.51,.54,.50,.41,.28,.16,.10];Rh=[.17,.52,.82,1.0,1.05,.98,.80,.55,.33,.24]
    S,on,Lh,Fr=fish(path,Rw,Rh);tone=mixer((-1,'#f7e2d2'),(-.45,'#f6a58c'),(.25,'#ea4a3c'),(1,'#a3162a'));sc=scales(on,Lh,Fr,1.16,tone,'#ffd27a',.200)
    H=Layer('snout','#e2453b',k=.08,tau=.10);Q=Metal('snapbits','#f0a030','paint')
    for i in range(0,int(2.2/Lh*(len(Fr)-1)),2):p,R,a,b=Fr[i];H.ell(tuple(p),(a*(.985 if i<15 else .95),.24,b*(.985 if i<15 else .95)),R,k=.14)
    H.ell((0,-.62,1.36),(.46,.36,.80),op=2,col='#f7d9c6',tau=.25);H.ell((0,.62,1.30),(.40,.34,.90),op=2,col='#b01c2c',tau=.25)
    # mouth, a little open, with full lips
    H.ell((0,-.335,2.06),(.34,.060,.44),rot(.16),op=1,k=.03,col='#7c1f28',tau=.02)
    for s in(1,-1):
        H.curve([(0,-.225,2.27),(s*.12,-.235,2.19),(s*.22,-.30,1.98),(s*.27,-.40,1.74)],[.050,.052,.046,.022],10,k=.03,col='#f2a08a',tau=.02);H.curve([(0,-.40,2.22),(s*.11,-.405,2.14),(s*.20,-.41,1.95),(s*.26,-.42,1.74)],[.050,.052,.046,.022],10,k=.03,col='#f7c3ae',tau=.02)
        ep,en,et,ex=on(.86,s*1.12);eye(Q,H,Frame(ep,along(et,en)),.175,'#f0b02c','#f3a22e');H.use(WORLD)
        Q.ell((s*.12,.02,2.06),(.022,.018,.026),col='#5b1016',seg=(6,3))
        G0=[on(1.30+.17*math.cos(q),s*(1.55+q*.55)) for q in np.linspace(-1.8,1.8,15)];H.chain([tuple(x[0]+x[1]*.02) for x in G0],[.03]+[.062]*13+[.03],k=.04,col='#f3a03c',tau=.03)
        G1=[on(1.14+.12*math.cos(q),s*(1.60+q*.42)) for q in np.linspace(-1.5,1.5,11)];H.chain([tuple(x[0]+x[1]*.008) for x in G1],[.012]+[.028]*9+[.012],k=.03,col='#a3162a',tau=.03)
    c0,c1,rb='#c9242e','#ffb04a','#8f1220'
    a=[];t_=[]
    for i in range(19):
        l=1.12+i*.128;p,n_,t,x=on(l,0);h=(.42+.34*math.sin(min(1,(i+1)/5)*math.pi/2))*(1-.22*(i/18)) if i<11 else .48+.10*math.sin((i-11)/7*math.pi);a.append(p-n_*.05);t_.append(p+n_*h+t*h*(.55 if i<11 else .85))
    fin(Q,a,t_,c0,c1,rib=rb,r=.030)
    a=[];t_=[]
    for i in range(9):p,n_,t,x=on(2.55+i*.085,math.pi);h=.62-.035*i;a.append(p-n_*.05);t_.append(p+n_*h+t*h*.75)
    fin(Q,a,t_,c0,c1,rib=rb,r=.026);parts=[]
    for s,key in((1,'finL'),(-1,'finR')):
        W=Metal('pec'+key,'#f0a030','paint');a=[on(1.58+.045*i,s*(1.72+.075*i))[0] for i in range(8)];t_=[a[i]+V(s*(.74-.03*i),.10-.17*i,-.92+.055*i) for i in range(8)];fin(W,a,t_,c0,c1,rib=rb,r=.028);parts.append((key,a[2],[M(W)],W))
        a=[on(1.62+.05*i,s*(2.62+.02*i))[0] for i in range(6)];t_=[a[i]+V(s*(.34-.03*i),-.62+.05*i,-.44-.05*i) for i in range(6)];fin(Q,a,t_,c0,c1,rib=rb,r=.026)
    W=Metal('snaptail','#f0a030','paint');p,R,_,_=Fr[-1];a=[];t_=[]
    for i in range(17):u=(i-8)/8;ln=.86+.62*abs(u)**1.5;d=V(.05*math.sin(i*1.3),math.sin(u*.98),-math.cos(u*.98));a.append(p+V(0,u*.20,.10));t_.append(p+d*ln)
    fin(W,a,t_,c0,c1,rib=rb,r=.032);parts.append(('tail',p,[M(W)],W))
    return done('snapper',[sc,M(H,.028,2800),M(Q)],[S,H,Q]+[x[3] for x in parts],[x[:3] for x in parts])
def bangdo():
    """A mackerel: silver, slim, dark waves across a blue-green back."""
    path=[(0,0,.98),(0,.01,.6),(0,.01,.1),(0,0,-.4),(0,0,-.86)];Rw=[.035,.115,.150,.155,.140,.105,.060,.030];Rh=[.045,.165,.225,.235,.215,.165,.095,.045]
    S,on,Lh,Fr=fish(path,Rw,Rh,n=44);B=Layer('mack','#e4edf1',k=.05,tau=.05);Q=Metal('mackbits','#7fa3b2','paint')
    for i in range(0,len(Fr)-1,1):p,R,a,b=Fr[i];B.ell(tuple(p),(a,.10,b),R,k=.05)
    B.ell((0,.24,.0),(.30,.225,1.1),op=2,col='#1c7f92',tau=.05);B.ell((0,.30,.0),(.30,.20,1.1),op=2,col='#0f4f6d',tau=.05)
    for i in range(13):
        for s in(1,-1):
            l=.44+i*.098;pts=[on(l+.03*math.sin(k*1.7+i),s*th)[0]+on(l,s*th)[1]*.004 for k,th in enumerate((.10,.45,.80,1.10,1.34))];Q.tube(pts,[.015,.0145,.013,.010,.003],'#0a2233',seg=4,flat=.5,front=(1,0,0))
    for s in(1,-1):
        ep,en,et,ex=on(.185,s*1.32);eye(Q,B,Frame(ep,along(et,en)),.048,'#e9c45a','#cfdde4');B.curve([on(.335+.035*math.cos(q),s*(1.6+q*.6))[0] for q in np.linspace(-1.5,1.5,9)],.010,10,op=2,col='#5e7f8d',tau=.008);B.cap((0,-.028,.985),(s*.055,-.050,.86),.007,.005,op=1,k=.008,col='#5b2a30')
        a=[on(.42+.02*i,s*(1.75+.06*i))[0] for i in range(5)];fin(Q,a,[a[i]+V(s*.13,.02-.05*i,-.20) for i in range(5)],'#9db9c4','#dfe9ee',rib='#6d8d9b',thick=.008,r=.007)
    for l0,n,h,t0 in((.56,7,.17,0),(1.05,5,.10,0),(1.10,5,.10,math.pi)):
        a=[];t_=[]
        for i in range(n):p,n_,t,x=on(l0+i*.05,t0);a.append(p-n_*.01);t_.append(p+n_*h*(1-.10*i)+t*h*.7)
        fin(Q,a,t_,'#4d7f90','#a9c6d0',rib='#2f6072',thick=.008,r=.007)
    p=Fr[-1][0];a=[];t_=[]
    for i in range(11):u=(i-5)/5;d=V(0,math.sin(u*1.05),-math.cos(u*1.05));a.append(p+V(0,u*.035,.03));t_.append(p+d*(.14+.26*abs(u)**1.3))
    fin(Q,a,t_,'#3f7587','#9fc0cb',rib='#2f6072',thick=.008,r=.009)
    return done('bangdo',[M(B,.011,3000),M(Q)],[B,Q],size=.5)
def turtle():
    """An olive ridley, the turtle that nests on Goa's beaches."""
    sh,sk='#6d7a45','#8d9a72';B=Layer('ridley',sk,k=.05,tau=.03);C=Layer('carapace',sh,k=.05,tau=.03);Q=Metal('ridbits','#c9b36a','paint')
    C.ell((0,.10,-.06),(.66,.30,.80),k=.06);C.ell((0,.02,-.06),(.74,.105,.88),k=.05,col='#5a6636');C.ell((0,-.22,-.06),(.80,.22,.95),op=1,k=.03);B.ell((0,-.03,-.06),(.62,.13,.76),k=.05,col='#e6d9a4')
    q=C.arr((0,));top=lambda x,z:(lambda r:r[0][0]+r[1][0]*.004)(land(q,[V(x,1.4,z)],V(0,-1,0)))
    def line(pts,r=.016):
        P=[top(*(np.array(a)*(1-u)+np.array(b)*u)) for a,b in zip(pts,pts[1:]) for u in np.linspace(0,1,5)[:-1]]+[top(*pts[-1])];Q.tube(P,r*.62,'#2f3a1c',seg=4)
    zs=[-.78,-.52,-.26,0,.26,.50,.68]
    for i,z in enumerate(zs):
        w=.20 if i%2 else .13
        line([(-w,z),(w,z)]);
        for s in(1,-1):
            x1=.60*math.sqrt(max(0,1-((z+.06)/.80)**2));line([(s*w,z),(s*max(w,x1*.97),z*1.02)])
            if i<6:line([(s*w,z),(s*(.13 if i%2 else .20),zs[i+1])])
    for i in range(26):
        a=i*2*math.pi/26;d=V(math.sin(a),0,math.cos(a));p=V(.725*math.sin(a),.045,-.06+.865*math.cos(a));Q.box(tuple(p),(.082,.026,.052),.012,along((0,1,.0),d)@rot(.0),col='#7f8b50' if i%2 else '#939f61')
    # head and neck
    B.cap((0,.06,.70),(0,.16,1.00),.17,.15,k=.07);B.ell((0,.19,1.13),(.165,.150,.215),k=.06);B.ell((0,.135,1.30),(.095,.085,.10),k=.05,col='#b7a765');B.ell((0,.27,1.10),(.12,.08,.17),op=2,col='#5f6b3b',tau=.04)
    B.chain([(-.13,.10,1.20),(-.06,.095,1.34),(0,.105,1.385),(.06,.095,1.34),(.13,.10,1.20)],.010,op=1,k=.01,col='#3a2a1a')
    parts=[]
    for s in(1,-1):
        eye(Q,B,Frame((s*.143,.205,1.205),rot(0,s*1.05,0)),.040,'#3a2a14','#6d7a45')
        W=Layer('flip%d'%s,sk,k=.05,tau=.03);sh_=V(s*.52,.02,.52);P=[sh_,V(s*.86,.08,.72),V(s*1.22,.12,.52),V(s*1.46,.08,.10)];W.curve(P,[.13,.155,.125,.03],16,k=.04,flat=.32,front=(0,1,0))
        qq=W.arr()
        for i in range(24):
            u=i/23;P_=np.array(P);k_=u*2.6;j=min(2,int(k_));c=P_[j]*(1-(k_-j))+P_[j+1]*(k_-j);w=(.09*((i%3)-1))*(1-.45*u);p,g=land(qq,[V(c[0]+w*.7*s,1,c[2]+w)],V(0,-1,0))
            if abs(p[0][1])<.6:W.ell(tuple(p[0]),(.052*(1-.4*u),.03,.044*(1-.4*u)),op=2,col='#58653a',tau=.008)
        parts.append(('flipL' if s>0 else 'flipR',sh_,[M(W,.017,900)],W))
        B.curve([(s*.40,0,-.68),(s*.62,-.01,-.92),(s*.70,.0,-1.16)],[.10,.105,.03],9,k=.04,flat=.35,front=(0,1,0))
    B.cap((0,0,-.84),(0,.02,-1.02),.06,.01,k=.04)
    return done('turtle',[M(C,.018,2600),M(B,.018,2400),M(Q)],[C,B,Q]+[x[3] for x in parts],[x[:3] for x in parts],size=.8)
def branch(Q,p,d,L,r,col,tip,rg,depth=3,flat=None):
    """Branching coral, thinning towards pale tips."""
    e=p+d*L;m=(p+e)/2+rg.normal(0,.05*L,3)*(1 if flat is None else np.array(flat));Q.tube([p,m,e],[r,r*.90,r*.80],col=col if depth>1 else tip,seg=6 if depth>1 else 5,ends=False)
    Q.ell(tuple(e),(r*.84,)*3,col=col if depth>1 else tip,seg=(6,4))
    if depth<=1:return
    for i in range(3 if depth>2 else 2):
        a=rg.uniform(0,6.28);sp=rg.uniform(.45,.80);x=unit(np.cross(d,V(.3,1,.2)));y=np.cross(d,x);q=unit(d*math.cos(sp)+(x*math.cos(a+i*2.2)+y*math.sin(a+i*2.2))*math.sin(sp)+V(0,.28,0))
        if flat is not None:q=unit(q*np.array(flat))
        branch(Q,e,q,L*rg.uniform(.66,.82),r*.76,col,tip,rg,depth-1,flat)
def reef():
    """Rock, coral, kelp and a pearl clam. The two dancers' corners are left clear."""
    rg=np.random.default_rng(21);R=Layer('rock','#8a6f8f',k=.10,tau=.10);Q=Metal('coral','#ff6b57','paint');K=[]
    Y=.40;lumps=[(0,-.6,1.02,.52,1.10),(-1.05,-2.4,.82,.60,.92),(1.10,-2.7,.80,.52,.80),(-1.15,-.9,.66,.40,.70),(1.15,-1.1,.70,.46,.76),(-.95,.62,.62,.32,.62),(1.02,.55,.58,.30,.60),(0,2.05,.74,.26,.62),(0,-3.1,.80,.42,.58),(0,.9,.70,.30,.70),(-.75,3.2,.40,.16,.36),(.78,3.25,.42,.16,.34)]
    for i,(x,z,a,h,c) in enumerate(lumps):
        R.ell((x,Y,z),(a,h,c),k=.12)
        for j in range(5):t=j*1.257+i;R.ell((x+a*.78*math.sin(t),Y+h*.30*(1+.6*math.sin(j*2+i)),z+c*.78*math.cos(t)),(a*.34,h*.46,c*.34),rot(j,i,0),k=.08,col=['#8a6f8f','#6f7fa0','#a57f86','#7a8c86'][(i+j)%4])
    q=R.arr();ground=lambda x,z:max(.42,float(land(q,[V(x,4,z)],V(0,-1,0))[0][0][1]))
    # sand skirt with ripples
    n1,n2=30,58;xs=np.linspace(-2.02,2.02,n1);zs=np.linspace(-3.78,3.72,n2);vv=[];cc=[]
    for x in xs:
        for z in zs:e=min(1,(2.02-abs(x))/.14,(3.78+z)/.14,(3.72-z)/.14);h=.030*math.sin(6.5*z+1.8*math.sin(2.1*x))+.02*math.sin(4*x);vv.append((x,.385+(.045+h)*max(0,e),z));cc.append(lin('#ecd7a4')*(1+5.0*h)*(.80+.2*e))
    sand=sheet(vv,n1,n2,np.clip(cc,0,1),flip=(0,1,0))[0]
    # the coral column that carries the snapper
    for i,(x,z,c,t) in enumerate(((0,-.62,'#ff5a4a','#ffd0b0'),(.30,-.95,'#ff8a3c','#ffe0a8'),(-.32,-.30,'#ff4f86','#ffc4d8'))):
        for j in range(3):a=j*2.1+i;branch(Q,V(x,.75,z),unit(V(.30*math.sin(a),1,.30*math.cos(a))),.52,.125,c,t,rg,3)
    for x,z,c,t,L,r in((-1.22,-2.3,'#ff3f7d','#ffc2d6',.42,.085),(1.28,-2.75,'#ff9a2e','#ffe6a0',.44,.085),(1.30,-1.0,'#c04ad8','#f0c2ff',.36,.075),(-1.32,.60,'#ff5a4a','#ffd0b0',.32,.066),(1.24,.62,'#ffb12e','#fff0b0',.30,.062)):
        for j in range(3):a=j*2.09;branch(Q,V(x,ground(x,z)-.06,z),unit(V(.42*math.sin(a),1,.42*math.cos(a))),L,r,c,t,rg,3)
    # the stem that carries the turtle
    y=ground(0,1.62);Q.tube([V(0,y-.05,1.62),V(.10,1.0,1.72),V(-.04,1.38,1.86),V(0,1.70,1.98)],[.10,.080,.066,.055],'#ff7a4a',seg=8)
    for j in range(7):a=j*2.4;p=V(.05*math.sin(j),y+.16+.13*j,1.64+.045*j);d=unit(V(math.sin(a),.5,math.cos(a)));Q.cap(tuple(p),tuple(p+d*.20),.040,.028,col='#ff9a6a',seg=6);Q.ell(tuple(p+d*.21),(.034,)*3,col='#ffe0c0',seg=(6,4))
    # tube sponges
    for x,z,c,n in((-.62,-1.55,'#8f5ae0',6),(.70,.12,'#22b3b0',5),(.55,-3.0,'#f2c230',5)):
        for j in range(n):
            a=j*2.4;r=.075+.02*(j%3);h=.42+.16*((j*2)%3);p=V(x+.15*math.sqrt(j)*math.sin(a),ground(x,z)-.05,z+.15*math.sqrt(j)*math.cos(a));e=p+V(.10*math.sin(a),h,.10*math.cos(a));Q.cap(tuple(p),tuple(e),r*.80,r*1.12,col=c,seg=9);Q.ring(tuple(e),r*1.02,r*.30,along(unit(e-p)),col=mix(c,'#ffffff',.45),n=12);Q.ell(tuple(e+V(0,r*.35,0)),(r*.78,r*.10,r*.78),along(unit(e-p)),col='#2a1530',seg=(9,3))
    # brain corals with winding grooves
    B=Layer('brain','#f08a5a',k=.03,tau=.012)
    for x,z,r,c in((-1.42,-1.55,.34,'#e46a8e'),(1.45,-.05,.30,'#6fc06a'),(.98,-3.45,.32,'#f0a04a')):
        y=ground(x,z);B.ell((x,y+.02,z),(r,r*.82,r),col=c,k=.02)
        for j in range(9):
            a=j*.70;P=[V(x+r*1.0*math.sin(t)*math.cos(a),y+.02+r*.83*math.cos(t),z+r*1.0*math.sin(t)*math.sin(a))+V(.035*math.sin(9*t+j),0,.035*math.cos(8*t+j)) for t in np.linspace(.12,1.45,12)];B.chain([tuple(p) for p in P],.019,op=2,col=mix(c,'#3a0f28',.62),tau=.010)
    # sea fans
    for x,z,yaw,c0,c1,h in((-1.72,-3.05,.5,'#b01e6a','#ff7ab0',1.10),(1.74,-1.85,-.4,'#6a2ab0','#c98aff',.98),(-1.70,-.10,.3,'#d8561e','#ffb060',.80)):
        F=Frame((x,ground(x,z)-.02,z),rot(0,yaw,0));Q.use(F);A=np.linspace(-1.15,1.15,13);fin(Q,[(.03*a,0,.0) for a in A],[(h*.80*math.sin(a),h*(.42+.62*math.cos(a)),.05*math.sin(5*a)) for a in A],c0,c1,rib=mix(c0,'#000000',.15),thick=.02,r=.024);Q.use(WORLD)
    # kelp: long ribbons on a stalk, some of them holding up the small fish
    for i,(x,z,h,lean) in enumerate(((-1.35,1.20,1.62,.05),(1.38,.72,2.20,-.04),(-1.48,-1.25,3.05,.02),(1.46,-2.05,3.10,-.02),(-.95,-3.35,1.9,.10),(.10,-3.45,1.7,-.10),(1.75,.10,1.1,.0),(-1.78,-2.35,1.3,.04))):
        y0=ground(x,z)-.05;pts=[V(x+lean*h*u+.07*math.sin(5*u+i)*u,y0+(h-y0+.40)*u,z+.07*math.cos(4*u+i)*u) for u in np.linspace(0,1,10)];Q.tube(pts,np.linspace(.034,.018,10),'#3f7a34',seg=5)
        for j in range(int(h*6.5)):
            u=(j+.6)/(h*6.5);b=np.array([np.interp(u,np.linspace(0,1,10),np.array(pts)[:,k]) for k in range(3)]);a=j*2.4+i;d=V(math.sin(a),0,math.cos(a));L=.56*(1-.35*u);P=[b+d*L*v+V(0,.30*L*math.sin(v*2.6)-.10*v*v*L,0)+np.cross(d,V(0,1,0))*.05*math.sin(7*v+j) for v in np.linspace(0,1,7)];strip(K,P,[.022,.080,.112,.108,.086,.048,.002],np.cross(d,V(0,1,0)),'#2f7a3a','#8fbf4a')
    # anemones
    for x,z,c,t in((-.52,1.08,'#f0628a','#fff0c0'),(.92,-1.75,'#48c0b0','#eaffd8'),(-.35,-2.45,'#f2a33a','#fff3d0')):
        y=ground(x,z);Q.cap((x,y-.04,z),(x,y+.12,z),.15,.17,col=mix(c,'#4a1230',.35),seg=12)
        for j in range(26):r=.16*math.sqrt((j+.5)/26);a=j*2.4;d=V(math.sin(a),0,math.cos(a));P=[V(x,y+.12,z)+d*r,V(x,y+.26,z)+d*(r+.06),V(x,y+.36+.05*math.sin(j),z)+d*(r*1.5+.10)];Q.tube(P,[.026,.023,.020],c,seg=5);Q.ell(tuple(P[-1]),(.028,)*3,col=t,seg=(5,3))
    # giant clam with a pearl, front and centre
    cl=Frame((0,ground(0,2.35)+.06,2.42),rot(-.10,0,0),.92)
    for up in(1,0):
        n1,n2=29,9;vv=[];cc=[]
        for i in range(n1):
            a=(i/(n1-1)-.5)*2.7
            for j in range(n2):r=j/(n2-1);rib=.055*math.cos(a*7.4)*r;R0=.62*r*(1+.05*math.cos(a*7.4));dome=(.30*math.sin(r*math.pi*.62)+rib)*(1 if up else -.75);p=V(R0*math.sin(a),dome,R0*math.cos(a)-.30);p=rot(-.72 if up else .0)@(p+V(0,0,.30))-V(0,0,.30);vv.append(cl.at(*p));cc.append(lin('#f4d9c8')*(1-r*.35)+lin('#d9688c')*r*.45)
        g=sheet(vv,n1,n2,np.clip(cc,0,1),flip=(0,1,.2) if up else (0,-1,0));m=g[0];K.append(m);K.append(Mesh(m.v-m.n*.028,fixwind(m.v,m.f,-m.n),-m.n,np.clip(m.c*0+lin('#fff0ea')*.96,0,1),'paint'))
    Q.use(cl);Q.ell((0,.075,.02),(.40,.085,.34),col='#e86a94',seg=(16,6))
    for j in range(17):a=(j/16-.5)*2.6;Q.ell((.42*math.sin(a),.085,.36*math.cos(a)-.10),(.062,.045,.055),col='#b03a78' if j%2 else '#f39ab8',seg=(6,4))
    Q.use(WORLD);G=Metal('pearl','#fdf6ec','paint');G.use(cl);G.ell((0,.25,.05),(.155,.155,.155),seg=(20,12));G.use(WORLD)
    # starfish, urchins and shells on the sand
    for x,z,c,yaw in((-1.62,2.05,'#ff8a2e',.3),(1.66,1.98,'#e8455a',1.1),(.58,3.30,'#f7b52c',.0),(-.42,3.38,'#e8455a',.7)):
        for j in range(5):
            a=j*1.2566+yaw;d=V(math.sin(a),0,math.cos(a));o=V(x,.455,z);Q.cap(tuple(o),tuple(o+d*.21),.060,.020,flat=.55,front=(0,1,0),col=c,seg=7)
            for k in range(3):Q.ell(tuple(o+d*(.05+.055*k)+V(0,.034-.007*k,0)),(.012,)*3,col='#fff0cf',seg=(4,3))
    for x,z in((-1.50,1.60),(1.55,1.42),(1.70,-3.3)):
        o=V(x,.50,z);Q.ell(tuple(o),(.10,.085,.10),col='#3a1f4a',seg=(9,5))
        for j in range(30):
            y=1-1.55*(j+.5)/30;r=math.sqrt(max(0,1-y*y));a=j*2.4;d=V(r*math.sin(a),y,r*math.cos(a));Q.cap(tuple(o+d*.08),tuple(o+d*.21),.011,.002,col='#6a3a86',seg=3)
    # bubbles rising by the fish
    for i in range(20):a=i*2.4;Q.ell((1.25*math.sin(a)*(.6+.4*(i%3)/2),1.5+.17*i,1.2+1.5*math.cos(a*1.3)),(.035+.022*(i%4),)*3,col='#d8f3f8',seg=(8,5))
    k=fuse(K)[0];return done('reef',[M(R,.05,3600),M(B,.026,2200),sand,M(Q),k,M(G)],[R,B,Q])
def breaker(path,side,H,phase,rg,foam,step=1.28,reach=1.,lift=.46):
    """A long wave beside the hull. Its crest rises and falls, leans forward and curls outward."""
    pr=[(-.62,0),(-.46,.22),(-.30,.50),(-.12,.78),(.10,.97),(.32,1.03),(.52,.95),(.62,.79),(.585,.68),(.47,.76),(.28,.79),(.12,.66),(.05,.42),(.09,.18),(.22,0)];P=spline(path,96);nu,nv=len(P),len(pr);T=np.gradient(P,axis=0);T/=norm(T,axis=1,keepdims=True);L=np.concatenate([[0],np.cumsum(norm(np.diff(P,axis=0),axis=1))])
    dp,md,lt,wh=lin('#0b4f86'),lin('#1a8fb5'),lin('#63cbd6'),lin('#f6fcfc');vv=[];cc=[];hs=[]
    for i in range(nu):
        u=L[i]/L[-1];k=(.5+.5*math.sin(2*math.pi*L[i]/step+phase))**1.25;h=H*(.50+.50*k)*min(1,u/.05,(1-u)/.07)**.6;hs.append(h);o=unit(np.cross(V(0,1,0),T[i])*side)
        for j,(z,y) in enumerate(pr):
            vv.append(P[i]+o*z*h*reach*(.80+.20*k)+V(0,y*h,0)+T[i]*(.34*y*y*h*k));cr=.90-.13*k
            if j<7:t=min(1,y);c=dp*(1-t)+md*t;f=np.clip((y-cr)/.10,0,1);c=c*(1-f)+wh*f
            elif j<9:c=wh
            else:t=y/.8;c=md*(1-t)+lt*t;c=c*(1.05 if (i//2+j)%2 else .86);c=c*(1-(.30 if i%5==0 else 0))+wh*(.30 if i%5==0 else 0)
            cc.append(c)
    m=sheet(vv,nu,nv,np.clip(cc,0,1))[0];i0=nu//2;o=unit(np.cross(V(0,1,0),T[i0])*side)
    if float(m.n[i0*nv+5]@V(0,1,0))<0:m.n=-m.n;m.f=m.f[:,::-1]
    for i in range(1,nu-1):
        h=hs[i]
        if h<.12:continue
        o=unit(np.cross(V(0,1,0),T[i])*side);k=(.5+.5*math.sin(2*math.pi*L[i]/step+phase))**1.25
        for z,y,r in((.60,.74,.090),(.44,.98,.062)):
            rr=h*r*(.62+.55*k)*rg.uniform(.75,1.3);foam.ell(tuple(P[i]+o*(z*h*reach*(.80+.20*k)+rg.uniform(-.02,.03)*h)+V(0,y*h+rg.uniform(-.02,.03)*h,0)+T[i]*(.34*y*y*h*k+rg.uniform(-.02,.02))),(rr*1.15,rr*.86,rr*1.15),col='#ffffff' if i%3 else '#dff3f6',seg=(6,3))
        if k>.82 and i%2:
            rr=rg.uniform(.012,.028);foam.ell(tuple(P[i]+o*h*rg.uniform(.45,.85)+V(0,h*rg.uniform(1.10,1.42),0)+T[i]*h*.34),(rr,)*3,col='#f4fbfb',seg=(5,3))
    return m
def palm(Q,K,base,top,h,seed,n=11):
    rg=np.random.default_rng(seed);b,t=V(*base),V(*top);mid=(b+t)/2+V((t[0]-b[0])*-.25,0,.12);P=spline([b,mid,t],14);Q.tube(P,np.linspace(.125,.080,len(P)),'#8d6a47',seg=9)
    for i in range(1,len(P)-1):Q.ring(tuple(P[i]),np.interp(i,[0,len(P)],[.128,.084]),.016,along(unit(P[i+1]-P[i-1])),col='#6b4c30' if i%2 else '#a88560',n=10)
    Q.ell(tuple(b+V(0,.03,0)),(.20,.10,.20),col='#7a5a3a',seg=(10,4))
    for j in range(6):a=j*1.047;Q.ell(tuple(t+V(.14*math.sin(a),-.10-.03*(j%2),.14*math.cos(a))),(.090,.105,.090),col=['#6f9a34','#8fae3a','#b8782c'][j%3],seg=(8,5))
    for i in range(n):
        a=i*2*math.pi/n+rg.uniform(-.12,.12);d=V(math.sin(a),0,math.cos(a));L=h*rg.uniform(.92,1.08);rise=.46 if i%2 else .20;U=np.linspace(0,1,9);R_=np.array([t+d*L*u*(1-.12*u*u)+V(0,L*(rise*u-.92*u**2.3),0) for u in U]);Q.tube(R_,np.linspace(.026,.006,9),'#9db04a',seg=4);side=np.cross(d,V(0,1,0))
        for j in range(1,15):
            u=.10+.88*j/15;p=np.array([np.interp(u,U,R_[:,k]) for k in range(3)]);p2=np.array([np.interp(min(1,u+.04),U,R_[:,k]) for k in range(3)]);tn=unit(p2-p+1e-6*d);l=.44*h/1.45*math.sin(min(1,.28+u*1.05)*math.pi*.86)+.08
            for s in(1,-1):
                q=unit(side*s*.86+tn*.52+V(0,-.34,0));P_=[p,p+q*l*.45+V(0,.02,0),p+q*l+V(0,-.10*l,0)];strip(K,P_,[.012,.024,.002],unit(np.cross(q,V(0,1,0))+1e-9),'#2f7f36' if j%2 else '#3f9440','#a6c94c',thick=.004)
def coast():
    """Sea breaking round the canoe, a strip of beach in front, two coconut palms behind."""
    rg=np.random.default_rng(5);n1,n2=46,76;xs=np.linspace(-2.03,2.03,n1);zs=np.linspace(-3.86,3.86,n2);vv=[];cc=[];hull=lambda z:1.49*max(0,math.sin(math.pi*np.clip((z-.2+3.72)/7.44,0,1)))**.69*.80
    dp,md,lt,wh,sd,ws=lin('#0c5a90'),lin('#1c93b6'),lin('#62cbd3'),lin('#f6fcfc'),lin('#ecd09a'),lin('#c9a874')
    for x in xs:
        for z in zs:
            hw=hull(z);d=abs(x)-hw;sw=.055*math.sin(2.6*z+1.1*x)+.035*math.sin(5.1*z-2.3*x)+.03*math.sin(3.7*x+1.3*z);h=.66+sw+.20*math.exp(-(d/.20)**2);shore=2.72+.16*math.sin(3.1*x)+.10*math.sin(7.3*x+1);e=min(1,(2.03-abs(x))/.10,(3.86+z)/.10)
            if d<-.10:h=.52
            t=np.clip((h-.56)/.34,0,1);c=dp*(1-t)+md*t if t<.6 else md*(1-(t-.6)/.4)+lt*(t-.6)/.4
            f=max(0,1-abs(d-.05)/.10)*.8+max(0,math.sin(8.2*z+3.0*math.sin(3.1*x+z))-.80)*2.2*(d>.2)
            c=c*(1-min(1,f))+wh*min(1,f);k=np.clip((z-(shore-.95))/.95,0,1);h=h*(1-k)+.455*k;c=c*(1-.55*k)+lt*.55*k
            if z>shore-.10:g=np.clip((z-shore+.10)/.16,0,1);c=c*(1-g)+wh*g
            if z>shore+.10:g=np.clip((z-shore-.10)/.10,0,1);h=h*(1-g)+(.44+.02*math.sin(4*x))*g;c=wh*(1-g)+(ws if z<shore+.42 else sd)*(1+.10*math.sin(9*x+4*z))*g
            h=.385+(h-.385)*max(0,min(1,e if z<3.7 else min(e,(3.86-z)/.12)));vv.append((x,h,z));cc.append(c)
    sea=sheet(vv,n1,n2,np.clip(cc,0,1),flip=(0,1,0))[0];Fo=[Metal('foam%d'%i,'#ffffff','paint') for i in(0,1)];cr=[[],[]]
    for s in(1,-1):
        cr[0].append(breaker([(s*1.42,.50,-3.72),(s*1.50,.50,-1.6),(s*1.50,.50,.5),(s*1.40,.49,1.75),(s*1.06,.47,2.62)],s,.90,.6 if s>0 else 2.2,rg,Fo[0]))
        cr[1].append(breaker([(s*1.14,.60,-3.40),(s*1.32,.60,-1.7),(s*1.34,.60,.4),(s*1.22,.58,1.45),(s*.88,.54,2.35)],s,.78,3.4 if s>0 else 5.0,rg,Fo[1],reach=.7))
    Q=Metal('shore','#8d6a47','paint');K=[]
    for x,z,c,yaw in((-1.45,3.50,'#ff8a2e',.3),(.12,3.52,'#e8455a',1.0)):
        for j in range(5):a=j*1.2566+yaw;d=V(math.sin(a),0,math.cos(a));o=V(x,.475,z);Q.cap(tuple(o),tuple(o+d*.17),.050,.017,flat=.55,front=(0,1,0),col=c,seg=7)
    for i,(x,z) in enumerate(((-.62,3.60),(-1.05,3.30),(.55,3.66),(1.72,3.40),(-.20,3.28))):
        F=Frame((x,.475,z),rot(-1.2,i*1.3,0));Q.use(F)
        for j in range(7):a=(j-3)*.30;Q.cap((0,0,0),(.13*math.sin(a),.13*math.cos(a),.012),.012,.026,col=['#f7d9c8','#f2b8a4','#fff2e2'][i%3],seg=5)
        Q.use(WORLD)
    palm(Q,K,(-1.28,.44,-3.30),(-1.62,3.05,-3.22),1.36,3);palm(Q,K,(1.22,.44,-3.36),(1.52,3.50,-3.30),1.42,8)
    base=[sea,M(Q),fuse(K)[0]];parts=[('swellA',(0,0,0),[fuse(cr[0])[0],M(Fo[0])],Fo[0]),('swellB',(0,0,0),[fuse(cr[1])[0],M(Fo[1])],Fo[1])]
    return done('coast',base,[Q,*Fo],[x[:3] for x in parts])
def peacock():
    """The bird itself: scaled neck, barred wings, fan crest. The great train stays as it is."""
    path=[(-.13,3.24,1.16),(-.17,2.98,1.17),(-.10,2.62,1.17),(0,2.26,1.05),(0,1.95,.72),(0,1.84,.22),(0,1.92,-.30),(0,2.06,-.66)];Rw=[.150,.150,.175,.27,.47,.60,.50,.26];Rh=[.150,.155,.19,.30,.50,.60,.46,.22]
    S,on,Lh,Fr=fish(path,Rw,Rh,'bird');blue,teal,green,gold=lin('#0a3fb0'),lin('#0a86b8'),lin('#0f8f5f'),lin('#c9a02c')
    def tone(th,l):
        u=l/Lh;c=math.cos(th)
        if u<.45:return blue*(1-u*.8)+teal*u*.8
        k=min(1,(u-.45)/.2);b=green*.75+gold*.35 if c>0 else blue*.8;return (blue*.64+teal*.36)*(1-k)+b*k
    sc=scales(on,Lh,Fr,.10,tone,'#4fd0d8',.150,seed=7,ref=.9);B=Layer('peabody','#0b3f9e',k=.06,tau=.05);Q=Metal('peabits','#d9a92e','paint');fe=[]
    for i in range(0,len(Fr)-1):p,R,a,b=Fr[i];B.ell(tuple(p),(a*.86,min(.15,max(a,b)*.45),b*.86),R,k=.03)
    hd=Frame((-.13,3.34,1.22),rot(.02,-.10,0),1.);B.use(hd).ell((0,0,0),(.185,.180,.225),k=.08)
    for s in(1,-1):
        B.ell((s*.13,.075,.10),(.085,.035,.10),op=2,col='#f7f5ee',tau=.012);B.ell((s*.14,-.055,.08),(.085,.050,.10),op=2,col='#f7f5ee',tau=.012);B.cap((s*.13,.02,.21),(s*.17,.012,-.06),.026,.016,op=2,col='#101018',tau=.01)
    B.use(WORLD);Q.use(hd);Q.curve([(0,.0,.19),(0,-.004,.30),(0,-.045,.40)],[.070,.052,.006],9,col='#b9a888',seg=8);Q.curve([(0,-.04,.18),(0,-.05,.31)],[.052,.012],5,col='#8f7f64',seg=7)
    for s in(1,-1):Q.ell((s*.160,.018,.105),(.030,.046,.046),col='#3a1c0c',seg=(10,6));Q.ell((s*.178,.018,.110),(.018,.026,.026),col='#050303',seg=(8,4));Q.ell((s*.192,.030,.118),(.007,)*3,col='#ffffff',seg=(4,3))
    for j in range(11):
        a=(j-5)*.155;d=V(math.sin(a)*.55,1,-.34+.05*math.cos(a));e=unit(d)*(.52-.012*abs(j-5));Q.tube([V(0,.14,-.04),V(0,.14,-.04)+e*.6,V(0,.14,-.04)+e],[.009,.008,.006],'#1d2f5a',seg=4);Q.ell(tuple(V(0,.14,-.04)+e*1.06),(.044,.066,.020),along(unit(e)),col='#0fa0a8',seg=(8,4));Q.ell(tuple(V(0,.14,-.04)+e*1.06+V(0,0,.014)),(.022,.034,.014),along(unit(e)),col='#1c2f9a',seg=(6,3))
    Q.use(WORLD);q=S.arr()
    for s in(1,-1):
        # wing folded along the flank: three tiers, buff barred with brown, navy, then chestnut
        for tier,(n,l0,wd,ca,cb,x0,y0) in enumerate(((9,1.10,.125,'#c4682a','#7a3514',.40,1.62),(9,.86,.125,'#1b4a96','#0f2a5e',.47,1.76),(10,.50,.110,'#f0e2c0','#8a5a2c',.52,1.90),(8,.34,.10,'#f7ecd0','#a8743a',.52,2.02))):
            for j in range(n):
                u=j/(n-1);b=V(s*(x0+.10*math.sin(u*math.pi)),y0+.24*u-.05*tier*0,.74-.62*(1-u)*.6-.10*tier*0-.30*(1-u));b=V(s*(x0+.13*math.sin(u*2.6)),y0-.10+.34*u,.62-.20*u);d=unit(V(s*.10,-.42+.62*u,-1));nm=unit(V(s*1,.25,0)-d*float(V(s*1,.25,0)@d));feather(fe,Frame(b+nm*(.03+.030*tier)-V(0,0,.05*j),along(d,nm)),l0*(.82+.26*math.sin(u*math.pi)),wd,ca,cb,-.10,bars=1 if tier>1 else 0)
        h=V(s*.21,1.48,.30);k_=V(s*.23,1.20,.20);a=V(s*.24,.955,.40);B.cap(h+V(0,.20,0),k_+V(0,.10,0),.20,.10,k=.08,col='#d9c49a',tau=.06);Q.cap(tuple(k_+V(0,.10,0)),tuple(a),.046,.038,seg=8,col='#a89a80')
        for dx,dz,L in((-.5,1,.24),(0,1,.29),(.5,1,.24),(0,-1,.15)):e=unit(V(dx,0,dz));Q.curve([a,a+e*L*.6+V(0,.02,0),a+e*L+V(0,-.03,0)],[.034,.028,.016],6,seg=6,col='#a89a80');Q.cap(tuple(a+e*L+V(0,-.03,0)),tuple(a+e*(L+.07)+V(0,-.05,0)),.015,.002,seg=5,col='#2a2018')
    # rump: small golden-green feathers running up into the train
    for r in range(5):
        for j in range(9):th=(j-4)*.34;p,n_,t,x=on(Lh-.95+r*.20,th);feather(fe,Frame(p+n_*.02,along(unit(t+n_*.10),n_)),.40,.105,'#c9a02c' if r%2 else '#2f9a52','#0f7f5a',-.05)
    return done('peacock',[sc,M(B,.024,2200),M(Q),fuse(fe)[0]],[S,B,Q])
