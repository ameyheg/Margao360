"""The calmer Shigmo idols: Hanuman, Krishna, Ganapati, Shiva, Vishnu on Garuda, Matsya and Durga."""
from kit import *
from metal import Metal,solid,fixwind
from body import *
from head import face,crown,leaf,calm,BLACK,GEMS
import dress as Dr, demon as De
from shigmo import M
MARI=['#f2a31b','#f2a31b','#e4631a'];JAS=['#f7efdc','#f7efdc','#d92b4b']
def lotus_flower(G,F,size=1.,col='#e8568f',tip='#f7b3cc',n=9):
    f=F.child((0,0,0),None,size)
    for row,(t,h,r) in enumerate(((1.02,.30,.05),(.62,.32,.04),(.28,.30,.02))):
        for j in range(n-2*row):
            a=(j+.5*(row%2))*2*math.pi/(n-2*row);d=V(math.sin(a),0,math.cos(a));up=unit(d*math.sin(t)+V(0,math.cos(t),0));G.use(f.child(d*r,along(up,d*math.cos(t)-V(0,math.sin(t),0))));G.leaf(.085,h,col=col if row<1 else mix(col,tip,.35*row),d=.03,back=True)
    G.use(f);G.ell((0,.07,0),(.07,.06,.07),col='#f3c93f');G.use(WORLD)
def aureole(G,F,R=1.35,span=2.35,n=17,cols=GEMS,h=.40,inner=None):
    """Gold arch behind an idol: two rails, a beaded band and a crown of leaves."""
    G.use(F);A=np.linspace(-span,span,45);on=lambda r,z=0:[(r*math.sin(a),r*math.cos(a),z) for a in A]
    G.tube(on(R),.045,seg=6);G.tube(on(R*.84),.035,seg=5)
    if inner:G.tube(on(R*.70),.022,seg=4)
    for i,a in enumerate(np.linspace(-span,span,n*2+1)):
        G.ell((R*.92*math.sin(a),R*.92*math.cos(a),.02),(.050,.050,.035),col=cols[(i//2)%len(cols)] if i%2 else '#f3e3bd',seg=(6,3))
    for i,a in enumerate(np.linspace(-span,span,n)):
        G.use(F.child((R*1.02*math.sin(a),R*1.02*math.cos(a),0),rot(0,0,-a)));G.leaf(.105,h*(1.18 if i%2==0 else .86),cols[i%len(cols)] if i%2==0 else None,d=.035,back=True)
        G.use(F.child((R*.83*math.sin(a),R*.83*math.cos(a),0),rot(0,0,math.pi-a)));G.leaf(.055,h*.45,d=.022,back=True) if inner else None
    G.use(WORLD)
def fin(G,roots,tips,c0,c1,rib=None,thick=.022,r=.022):
    """Rayed fin: a membrane from a root line to a scalloped edge, with ribs."""
    A,B=np.asarray(roots,float),np.asarray(tips,float);n=len(A);k0,k1=lin(c0),lin(c1);P=[];C=[];rows=6
    for i in range(2*n-1):
        t=i/2;a=int(t);b=min(n-1,a+1);u=t-a;p=A[a]*(1-u)+A[b]*u;q=B[a]*(1-u)+B[b]*u;q=p+(q-p)*(1 if u==0 else .84)
        for j in range(rows):v=j/(rows-1);P.append(p+(q-p)*v);C.append(k0*(1-v)+k1*v)
    P=np.array(P);C=np.array(C);f=[]
    for i in range(2*n-2):
        for j in range(rows-1):a,b,c,d=i*rows+j,i*rows+j+1,(i+1)*rows+j,(i+1)*rows+j+1;f+=[(a,b,c),(c,b,d)]
    f=np.array(f);N=np.zeros_like(P);fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]])
    for q in range(3):np.add.at(N,f[:,q],fn)
    N/=norm(N,axis=1,keepdims=True)+1e-9
    for s in(1,-1):G._put(np.array([G.f.at(p) for p in P+N*thick*s*.5]),f,(N*s)@G.f.R.T,np.array(C))
    for i in range(n):G.tube([A[i],A[i]*.5+B[i]*.5,B[i]],[r,r*.8,.004],rib or c0,seg=4)
    mid=(A.mean(0)+B.mean(0))/2;Layer.ell(G,mid,(.12,.12,.12),k=.004)
def gear(a,hf,C,G,extra,s,bag=None):
    """Whatever the hand carries."""
    c=hf.at(0,.27,.09);ax=hf.R[:,0]*(-s if not a.get('flip') else s);F=Frame(c,along(ax,hf.R[:,1]));w=a.get('hold');sc=a.get('gs',1.)
    if a.get('roll'):F=Frame(c,F.R@rot(0,a['roll'],0))
    F=Frame(F.pos,F.R,sc)
    if w=='sword':extra+=De.weapon_sword(F,a.get('len',1.6),G=G)
    elif w=='mace':extra+=De.mace(G,F,a.get('len',1.1),.30)
    elif w=='trident':extra+=De.trident(G,F,a.get('up',1.5),a.get('down',.9))
    elif w=='axe':extra+=De.axe(G,F,a.get('up',.8),a.get('down',.45))
    elif w=='lotus':
        Q=Metal('stem','#4f8a3c','paint');Q.use(F);Q.cap((0,-.25,0),(0,.34,0),.022,.022,seg=5);Q.use(WORLD);lotus_flower(Q,F.child((0,.32,0)),1.15);extra.append(solid(Q)[0])
    elif w=='noose':
        G.use(F.child((0,.42,0),rot(math.pi/2)));G.ring((0,0,0),.26,.032,oval=1.35,n=20);G.use(F);G.cap((0,-.18,0),(0,.10,0),.035,.03);G.ell((0,-.24,0),.06,col=GEMS[0]);G.use(WORLD)
    elif w=='bow':
        Q=Metal('dbow','#8e1f1c','paint');Q.use(F);Q.curve([(0,1.05,-.20),(0,.92,-.28),(0,.55,-.05),(0,0,.03),(0,-.55,-.05),(0,-.92,-.28),(0,-1.05,-.20)],[.014,.028,.036,.042,.036,.028,.014],20,seg=6);Q.tube([(0,1.05,-.20),(0,-1.05,-.20)],.007,'#f3ead2',seg=3);Q.use(WORLD);extra.append(solid(Q)[0])
        G.use(F)
        for y in(.72,.3,-.3,-.72):G.ell((0,y,-.12 if abs(y)>.5 else .0),(.05,.035,.05))
        G.use(WORLD)
    tip=hf.at(0,.56,0)
    if w=='chakra':
        R_=along(C.dir(0,0,1),C.dir(0,1,0));G.use(Frame(tip+V(0,.18*sc,0),R_,sc));G.ring((0,0,0),.24,.035,n=20);G.ring((0,0,0),.10,.03);G.ell((0,0,0),(.06,.05,.06),col=GEMS[0])
        for j in range(12):q=j*math.pi/6;G.cap((.25*math.sin(q),0,.25*math.cos(q)),(.36*math.sin(q+.22),0,.36*math.cos(q+.22)),.036,.003);G.cap((.08*math.sin(q),0,.08*math.cos(q)),(.22*math.sin(q),0,.22*math.cos(q)),.014,.014,seg=4)
        G.use(WORLD)
    if w=='conch':
        Q=Metal('conch','#f7efe0','paint');Q.use(Frame(tip+V(0,.12*sc,0),C.R@rot(0,0,.15),sc));Q.ell((0,.05,0),(.15,.17,.14),seg=(12,7));Q.cap((0,-.05,0),(.02,-.34,0),.10,.02,seg=8)
        for j in range(4):Q.ring((0,.14+.05*j,0),.105-.024*j,.026,col='#f0d9b0')
        Q.ell((0,0,.10),(.05,.12,.06),col='#d98f86',seg=(8,5));Q.cap((0,.30,0),(0,.42,0),.03,.003,col='#d9a02c');Q.use(WORLD);extra.append(solid(Q)[0])
def idol(o):
    """Smooth-limbed god or goddess. Legs may stand, fold into a lotus seat, or be left out."""
    skin=o['skin'];m=o.get('bulk',.92);nail=o.get('nail',mix(skin,'#ffe9dc',.45));fem=o.get('fem');R0=o.get('PR');P=Frame(o['pelvis'],R0 if R0 is not None else rot(*o.get('prot',(0,0,0))),1.)
    C=Frame(P.at(o.get('spine',(0,.98,0))),P.R@rot(*o.get('crot',(0,0,0))));Hd=Frame(C.at(o.get('neck',(0,.99,.10))),C.R@rot(*o.get('hrot',(0,0,0))),.98*o.get('head',1.))
    B=Layer('body',skin,k=.07,tau=.03);N=Metal('nails',nail,'paint');G=Metal('gold');K=Layer('silk',o['silk'],k=.05,tau=.012);X=Layer('sash',o['sash'],k=.03,tau=.012);L=[];extra=[]
    mb=m*.92 if fem else m;ab=torso(B,P,C,mb,o.get('belly',0.));neck(B,C,Hd,m*.92)
    # soften the warrior's muscles into an idol's rounded modelling
    B.ell(ab.pos+ab.R@V(0,0,.035),(.415*mb,.54,.305*(.92 if fem else 1)),ab.R,k=.16);B.ell(C.at(0,.08,.10),(.44*mb,.36,.29*(.92 if fem else 1)),C.R,k=.14)
    if o.get('belly'):b=o['belly'];B.ell(ab.at(0,-.10,.16),(.52*m+.12*b,.50,.36+.20*b),ab.R,k=.16);B.ell(ab.at(0,-.16,.52+.20*b),(.030,.04,.05),op=1,k=.05,col=mix(skin,'#3a1208',.5),tau=.02)
    if fem:
        # a full bodice over the chest and shoulders, and the sari wound round the waist below it
        U=Layer('blouse',o['blouse'],k=.05,tau=.012);torso(U,P,C,m*1.075)
        U.ell(C.at(0,.10,.02),(.63*m,.36,.40),C.R,k=.08)
        for s in(1,-1):U.ell(C.at(s*.215*m,.05,.28),(.235*m,.225,.215),C.R,k=.07)
        U.box(C.at(0,-.98,0),(1.2,.72,1.2),.01,C.R,op=1,k=.02);U.ell(C.at(0,.60,.16),(.25*m,.17,.34),C.R,op=1,k=.05);U.ring(C.at(0,-.235,.02),.52*m,.034,C.R,oval=.80,k=.02,col=o['border'])
        K.cap(P.at(0,.10,.02),C.at(0,-.12,.02),.50*m,.55*m,flat=.84,k=.08,amp=.012,freq=0)
        for i in range(7):t=i/6;c0=P.pos*(1-t)+C.at(0,-.16,0)*t;K.ring(tuple(c0+V(0,.16*(1-t),0)),.490*m+.04*t,.030,rot(.10,0,.12),oval=.86,k=.03,col=o['silk'] if i%2 else mix(o['silk'],'#ff8a6a',.22))
        L.append((U,.022,2200))
    legs=[];mode=o.get('legs','stand');vein=None
    if mode=='stand':
        for s,side in((1,'L'),(-1,'R')):
            A,toe=o['foot'+side];A=np.asarray(A,float)+V(0,.20+o.get('lift'+side,0),0);H=P.at(s*.25*m,-.12,.02);KN,A=ik(H,A,1.,1.,o.get('knee'+side,(s*.5,0,1)));leg(B,H,KN,A,toe,m,N,nail,vein,o.get('pitch'+side,0.));B.cap(KN+(A-KN)*.08,A,.165*m,.105,k=.08);legs.append((H,KN,A));Dr.anklets(G,KN,A,(toe[0],0,toe[2]))
        if o.get('dress')=='tiger':tigerskin(K,X,P,legs,o)
        elif o.get('dress')!='none':Dr.dhoti(K,G,P,legs,o['silk'],o['border'],o.get('length',.95),o.get('flow',0.),short=o.get('dress')=='short')
    elif mode=='lotus':
        dark=mix(o['silk'],'#1a0510',.3)
        K.use(P);K.ell((0,.02,.02),(.56*m,.33,.44),k=.10,amp=.008,freq=22);K.ell((0,-.18,.12),(.62,.18,.52),k=.10);K.use(WORLD)
        for s in(1,-1):
            H=P.at(s*.24,-.06,.06);KN=P.at(s*.95,-.13,.42);A=P.at(-s*.12,-.17+(.13 if s>0 else 0),.80);B.cap(KN,A,.135,.095,k=.05);fd=unit(P.dir(-s,-.05,.12))
            B.cap(A,A+fd*.26,.095,.085,flat=.75,front=(0,1,0),k=.05)
            for i in range(5):q=A+fd*(.33-.012*i)+P.dir(0,.0,.085-.045*i)*s*-1;B.ell(q,.040 if i else .052,k=.018);N.ell(q+fd*.03+V(0,.018,0),(.018,.010,.018))
            K.cap(H,KN,.34,.255,k=.10,amp=.016,freq=11,twist=5);e=KN+(A-KN)*.50;K.cap(KN,e,.262,.215,k=.09,amp=.015,freq=12,twist=4);d=unit(e-KN);G.ring(e,.205,.028,along(d));K.ell(e-d*.05,(.26,.07,.26),along(d),op=2,col=o['border'],tau=.01);G.ring(A-fd*.03,.110,.022,along(fd))
        for i in range(9):
            u=(i-4)/4;K.curve([P.at(u*.14,.16,.46),P.at(u*.30,-.06,.80),P.at(u*.44,-.27,.98-.10*abs(u)),P.at(u*.52,-.40,.92-.12*abs(u))],[.03,.042,.050,.046],9,k=.022,flat=.8,col=o['silk'] if i%2 else mix(o['silk'],'#ffffff',.10))
            G.ell(P.at(u*.52,-.41,.93-.12*abs(u)),(.055,.03,.045),seg=(6,3))
    elif mode=='ride':
        K.use(P);K.ell((0,.02,0),(.55*m,.34,.46),k=.10);K.ell((0,-.18,.10),(.60,.20,.48),k=.10);K.use(WORLD);sk=o['silk'];hi_=mix(sk,'#ff8a6a',.22)
        # right leg folded in front, left leg hanging down the tiger's flank
        H=P.at(.24,-.06,.06);KN=P.at(.86,-.12,.50);A=P.at(-.10,-.16,.84);B.cap(KN,A,.130,.090,k=.05);fd=unit(P.dir(-1,-.06,.10));B.cap(A,A+fd*.24,.088,.080,flat=.75,front=(0,1,0),k=.05)
        for i in range(5):q=A+fd*(.31-.012*i)+P.dir(0,0,.08-.042*i)*-1;B.ell(q,.038 if i else .050,k=.018);N.ell(q+fd*.028+V(0,.018,0),(.018,.010,.018))
        K.cap(H,KN,.33,.250,k=.10,amp=.016,freq=11,twist=5);e=KN+(A-KN)*.58;K.cap(KN,e,.255,.200,k=.09,amp=.015,freq=12,twist=4);d=unit(e-KN);G.ring(e,.190,.026,along(d));K.ell(e-d*.05,(.245,.07,.245),along(d),op=2,col=o['border'],tau=.01);G.ring(A-fd*.03,.104,.020,along(fd))
        H=P.at(-.24,-.06,.06);KN=P.at(-.88,-.20,.52);A=P.at(-1.02,-1.36,.44);toe=V(-.30,0,1);K.cap(H,KN,.33,.265,k=.10,amp=.016,freq=11,twist=5);leg(B,H,KN,A,toe,m*.92,N,nail,None,.30);Dr.anklets(G,KN,A,toe)
        K.cap(KN,KN+(A-KN)*.80,.265,.300,k=.09,amp=.026,freq=10);d=unit(A-KN);K.ell(KN+(A-KN)*.86,(.36,.055,.36),along(d),op=2,col=o['border'],tau=.01);G.ring(KN+(A-KN)*.83,.300,.020,along(d))
        for i in range(8):
            u=(i-3.5)/3.5;K.curve([P.at(u*.12-.02,.16,.44),P.at(u*.26-.06,-.04,.76),P.at(u*.38-.10,-.26,.92-.10*abs(u)),P.at(u*.46-.12,-.44-.05*(i%2),.88-.12*abs(u))],[.03,.042,.050,.044],9,k=.022,flat=.8,col=sk if i%2 else hi_);G.ell(P.at(u*.46-.12,-.46-.05*(i%2),.89-.12*abs(u)),(.055,.03,.045),seg=(6,3))
    rx=.50*m
    if o.get('dress')!='tiger':
        if mode!='none':Dr.sash(X,P,rx,.42*m+.06*o.get('belly',0),o['sash'],o['border'],o.get('tails',((1,.42,1.0),(-1,.30,.85)) if mode=='stand' else ()),.12,trim=G)
        Dr.waistband(G,P,None,.525*m,.435*m+.05*o.get('belly',0),GEMS[0])
    W=Metal('flowers','#f0a21c','paint') if o.get('garland') else None
    q=B.arr() if not fem else np.concatenate([B.arr((0,)),U.arr((0,)),K.arr((0,))])
    if o.get('jewels',1):Dr.neckwear(G,q,C,o.get('rows',2),garland=(W,o['garland']) if W else None)
    for a in o['arms']:
        s=a['s'];loc=a.get('local',True);D=(lambda v:C.dir(v)) if loc else (lambda v:V(*v));S=C.at(s*.74*m*o.get('sw',1.),.31+a.get('dy',0),-.02+a.get('dz',0));hp=C.at(a['hand']) if loc else V(*a['hand']);am=m*a.get('m',.90);E,W_=ik(S,hp,.86*o.get('al',1.),.82*o.get('al',1.),D(a['pole']))
        f=bend(S,E,W_,D(a['pole']));A_=Layer('t',skin,k=.05,tau=.03);arm(A_,S,E,W_,D(a['pole']),am,None)
        A_.cap(S,E,.185*am,.135*am,k=.10);A_.cap(E,W_,.140*am,.088,k=.10);B.q+=A_.q
        hf,_=hand(B,W_,D(a['point']) if 'point' in a else unit(W_-E),D(a['palm']),a.get('size',1.05),a.get('grip','grip'),nail,s,N,G)
        if o.get('jewels',1):Dr.cuff(G,E,W_,.122*am/.9,.108,.70,.93,f,leafy=False);Dr.armlet(G,S,E,.50,.222*am,f)
        else:
            for t in(.86,.93):Dr.beads(Rk:=o['_beads'],[W_+(E-W_)*(1-t)*.6+along(W_-E,f)@V(.115*math.sin(j*.63),0,.115*math.cos(j*.63)) for j in range(10)],.034)
        if fem:U.ell(S,.315*am,k=.06);U.cap(S,S+(E-S)*.40,.295*am,.262*am,k=.05);G.ring(S+(E-S)*.41,.262*am,.020,along(E-S,f))
        if a.get('mark'):B.ell(hf.at(0,.15,.08),(.05,.05,.04),op=2,col='#c3222f',tau=.01)
        if a.get('hold'):gear(a,hf,C,G,extra,s)
        a['_hf']=hf
    L=[(B,.024,o.get('tb',5200)),(K,.025,o.get('tk',2600)),(X,.023,o.get('tx',1000)),(G,0,0),(N,0,0)]+L
    if W:L.append((W,0,0))
    return dict(P=P,C=C,Hd=Hd,B=B,N=N,G=G,K=K,X=X,W=W,L=L,extra=extra,ab=ab,legs=legs,arms=o['arms'],skinq=q)
def tigerskin(K,X,P,legs,o):
    K.use(P);K.ell((0,.04,0),(.52,.33,.41),k=.10);K.ell((0,-.16,-.02),(.49,.28,.41),k=.10);K.use(WORLD)
    for i,(H,KN,A) in enumerate(legs):
        e=H+(KN-H)*(.86 if i else .72);K.cap(H,e,.345,.305,k=.10,amp=.010,freq=7,twist=3)
        for j in range(6):q=j*math.pi/3+i;d=along(KN-H)@V(math.sin(q),0,math.cos(q));K.cap(e+d*.25-V(0,.02,0),e+d*.27+unit(KN-H)*(.12+.05*(j%2)),.085,.015,k=.05)
    q=K.arr();rg=np.random.default_rng(8);c=P.at(0,-.15,0)
    for j in range(74):
        a=rg.uniform(0,6.28);y=rg.uniform(-.70,.30);st=c+V(1.3*math.sin(a),y+.15,1.3*math.cos(a));p0,_=land(q,[st],V(-math.sin(a),0,-math.cos(a)));b=a+rg.uniform(.14,.30)*(1 if j%2 else -1);st2=c+V(1.3*math.sin(b),y+.15+rg.uniform(-.10,.02),1.3*math.cos(b));p1,_=land(q,[st2],V(-math.sin(b),0,-math.cos(b)))
        if norm(p0[0]-c)<1.2 and norm(p1[0]-p0[0])<.35:K.cap(p0[0],p1[0],.040,.010,op=2,col='#1f120d',tau=.012)
    X.use(P);X.ring((0,.30,0),.485,.055,rot(.05),oval=.82,k=.02,col='#c06a22')
    for i in range(3):X.curve([(-.10+.07*i,.28,.40),(-.14+.08*i,-.05,.50),(-.12+.10*i,-.46-.05*(i%2),.50)],[.06,.075,.03],8,k=.03,flat=.55,col='#d9822b')
    X.use(WORLD)
def finish(name,w,heads,H,extraL=(),more=(),moving=(),size=1.,t=1.,shade=()):
    """Shade everything together, then split the body, the head and any moving parts."""
    w['L']=[x for x in w['L'] if len(x[0].q)]
    base=[M(l,h,n*t) for l,h,n in w['L']]+w['extra']+[M(*x) for x in extraL];top=[M(*x) for x in heads];mv={k:(pv,[M(*x) for x in ls]) for k,(pv,ls) in dict(moving).items()}
    allL=[x[0] for x in w['L']]+[x[0] for x in extraL]+[x[0] for x in heads]+[x[0] for _,ls in dict(moving).values() for x in ls]+list(shade)
    ms=base+top+[m for _,l in mv.values() for m in l];occlude(ms,allL,size=size);print(name,'tris body',sum(len(m.f) for m in base),'head',sum(len(m.f) for m in top),{k:sum(len(m.f) for m in l) for k,(_,l) in mv.items()})
    lo=min(m.v[:,1].min() for m in ms);hi=max(m.v[:,1].max() for m in ms);print('  height %.2f..%.2f x %.2f z %.2f..%.2f'%(lo,hi,max(abs(m.v[:,0]).max() for m in ms),min(m.v[:,2].min() for m in ms),max(m.v[:,2].max() for m in ms)))
    r=[dict(name=name+'.body',pivot=V(0,0,0),meshes=base)]
    if top:r.append(dict(name=name+'.head',pivot=H,meshes=top))
    return r+[dict(name=name+'.'+k,pivot=pv,meshes=l) for k,(pv,l) in mv.items()]
def calm_top(d,cr,hs=1.,extra=()):return [(d['S'],.0125*hs,2300),(d['H'],.018*hs,1500),(d['E'],0,0),(d['lp'],.008*hs,240),(cr,0,0)]+list(extra)
def peacock(G,F,L=.95,n=3):
    for j in range(n):
        f=F.child((0,0,.01*j),rot(-.10,0,-.30+.30*j));G.use(f);G.tube([(0,0,0),(.01,L*.5,.0),(0,L*.86,-.02)],[.014,.011,.008],'#8a9a35',seg=4)
        for i in range(9):
            for s in(1,-1):y=L*(.22+.075*i);G.cap((0,y,0),(s*(.055+.012*i),y+.10,0),.012,.004,col=['#2f8f4f','#1c7a5c','#4fa045'][i%3],seg=3,flat=.4)
        for r,c,z in((.150,'#1f8f5a',0),(.115,'#d9a52e',.012),(.082,'#139fb3',.022),(.046,'#1f2c74',.032)):G.ell((0,L*.90,z),(r*.82,r*1.08,.018),col=c,seg=(12,3))
    G.use(WORLD)
def krishna():
    w=idol(dict(skin='#5d8fc6',silk='#efb01c',border='#b3202c',sash='#c3271f',pelvis=(-.06,1.98,0),prot=(.02,.05,.10),crot=(-.02,.06,-.17),hrot=(.03,.16,.16),bulk=.84,head=.94,garland=['#f7efdc','#f7efdc','#2f8f4f','#f7efdc','#d92b4b'],rows=2,
        footL=((.20,0,-.02),(.45,0,1)),footR=((.40,0,.42),(.35,0,1)),kneeL=(.35,0,1),kneeR=(-.25,0,1),liftR=.10,pitchR=.62,length=.95,tails=((1,.46,1.1),(-1,.40,1.0)),
        arms=[dict(s=1,hand=(.86,.30,.56),pole=(1,-.75,-.1),palm=(-.10,.15,-1),point=(-.10,1,.10),grip='rest',size=.98),dict(s=-1,hand=(.36,.24,.70),pole=(-1,-.7,.2),palm=(-.05,.05,-1),point=(.22,1,-.02),grip='rest',size=.98)]))
    Hd=w['Hd'];d=calm(Hd,'#5d8fc6',seed=3,look=.2,young=1,lip='#a83a4c');cr=crown(Hd,'dome');peacock(cr,Hd.child((-.05,.56,.26),None,1.),.98)
    F=Metal('flute','#a8642a','paint');m0=Hd.at(-.02,-.245,.47);dr=unit(Hd.dir(1,-.10,.05));a,b=m0-dr*.16,m0+dr*1.55;F.cap(a,b,.040,.040,seg=8)
    for j in range(6):F.ell(a+(b-a)*(.36+.09*j)+Hd.dir(0,.036,.012),(.016,.010,.016),col='#2a140a',seg=(5,3))
    for t in(.04,.24,.92):w['G'].ring(a+(b-a)*t,.047,.014,along(dr))
    for j in range(7):F.ell(b-dr*.10+V(.02*math.sin(j),-.06-.055*j,.02),(.030,.034,.030),col=['#d92b4b','#f2c230'][j%2],seg=(6,3))
    G=Metal('arch');aureole(G,Frame((0,3.62,-.62)),1.50,2.30,19,h=.46,inner=1)
    # peacock plumes fanned behind the arch
    PF=Metal('plumes','#1f8f5a','paint')
    for j in range(15):
        a_=(j-7)*.30;f=Frame((0,3.62,-.70),rot(0,0,-a_));PF.use(f);PF.tube([(0,1.50,0),(0,2.02,-.03)],[.018,.010],'#7b8b2f',seg=3)
        for r,c,z in((.215,'#1f8f5a',0),(.165,'#d9a52e',.014),(.118,'#139fb3',.026),(.064,'#1f2c74',.038)):PF.ell((0,2.02,z),(r*.80,r*1.1,.02),col=c,seg=(12,3))
    PF.use(WORLD)
    return finish('krishna',w,calm_top(d,cr),Hd.at(0,-.22,-.14),[(F,0,0),(G,0,0),(PF,0,0)])
def cow():
    """A white Vrindavan cow, standing side on with her head turned."""
    hide,sh,horn='#efe6d8','#c9b49e','#6a5a48';B=Layer('cow',hide,k=.12,tau=.05);N=Metal('hoof','#3a2d28','paint');G=Metal('cowgold')
    B.ell((0,1.30,.0),(.42,.46,1.00),k=.16).ell((0,1.34,.70),(.38,.47,.46),k=.16).ell((0,1.38,-.78),(.42,.46,.46),k=.16).ell((0,1.02,.05),(.33,.30,.70),k=.15);B.ell((0,1.82,.62),(.17,.20,.26),k=.10);B.cap((0,1.58,.95),(.20,1.86,1.40),.29,.20,k=.12);B.cap((0,1.05,.95),(.14,1.45,1.40),.07,.05,flat=.5,front=(1,0,0),k=.10)
    B.ell((0,.80,-.58),(.19,.16,.22),k=.06,col='#e8b8a4')
    for x,z,b in((.22,.78,0),(-.22,.70,0),(.24,-.86,1),(-.24,-.94,1)):
        kn=(x,.66,z-(.10 if b else -.03));B.cap((x,1.10,z),kn,.17,.10,k=.09);B.cap(kn,(x,.20,z+(.02 if b else .0)),.088,.066,k=.05);B.ell(kn,(.10,.10,.10),k=.04);N.cap((x,.17,z+.02),(x,.02,z+.05),.075,.095,seg=8)
    B.curve([(0,1.66,-1.22),(.03,1.50,-1.38),(.02,1.00,-1.42),(.05,.66,-1.38)],[.06,.045,.032,.03],12,k=.05);B.curve([(.05,.70,-1.38),(.06,.52,-1.37),(.05,.36,-1.38)],[.05,.075,.012],6,k=.03,col=BLACK)
    H=Frame((.24,1.98,1.50),rot(.18,.72,0),1.);B.use(H);B.ell((0,.05,.0),(.17,.17,.20),k=.08).cap((0,.03,.08),(0,-.12,.42),.150,.105,k=.08).ell((0,-.14,.46),(.125,.095,.09),k=.04,col='#e3b3a0')
    for s in(1,-1):
        B.ell((s*.050,-.115,.545),(.022,.018,.02),op=1,k=.01,col='#3a1a16');B.cap((s*.15,.08,-.03),(s*.42,.02,-.02),.065,.045,flat=.5,front=(0,1,.3),k=.03);N.use(H);N.ell((s*.145,.055,.175),(.036,.042,.036),col='#1a100d',seg=(8,5));N.curve([(s*.10,.18,-.04),(s*.24,.32,-.04),(s*.24,.52,.02)],[.05,.038,.005],7,col=horn,seg=7);G.use(H);G.ring((s*.155,.235,-.04),.050,.012,rot(0,0,-s*.7));N.use(WORLD);G.use(WORLD)
    N.use(H);N.ell((0,.12,.185),(.026,.045,.02),col='#c3222f');N.use(WORLD);B.use(WORLD)
    # painted hoof-red spots, a cloth and a garland
    C=Layer('cowcloth','#b3202c',k=.03,tau=.012);q=B.arr()
    for i in range(11):
        a=(i-5)*.20;p,g=land(q,[(1.4*math.sin(a),1.35+1.4*math.cos(a),z) for z in np.linspace(-.42,.34,6)],V(-math.sin(a),-math.cos(a),0));C.chain([tuple(x) for x in p+g*.015],.055,k=.04,col='#b3202c' if abs(i-5)<4 else '#e6a92c')
    for i in range(22):
        a=i*2*math.pi/22;c=V(.05,1.50,1.02);d=V(math.sin(a),math.cos(a)*.94,-.35*math.cos(a));p,g=land(q,[c+d*1.0],-d);N.ell(p[0]+g[0]*.03,(.062,.062,.062),col=['#f2a31b','#e4631a','#f7efdc'][i%3],seg=(6,4))
        if i==11:G.ell(p[0]+V(0,-.10,.04),(.07,.08,.07))
    ms=[M(B,.022,3600),M(N),M(G),M(C,.03,700)];occlude(ms,[B,N,G,C]);print('cow tris',sum(len(m.f) for m in ms));return [dict(name='cow.body',pivot=V(0,0,0),meshes=ms)]
def elephant(F,skin):
    """Ganapati's head: broad skull, wide ears, curled trunk, one broken tusk."""
    S=Layer('eleph',skin,k=.07,tau=.03).use(F);E=Metal('elephbits','#f6ead2','paint').use(F);pink=mix(skin,'#f7c3a8',.55)
    S.ell((0,.10,-.04),(.46,.44,.44),k=.10)
    for s in(1,-1):
        S.ell((s*.19,.33,.10),(.24,.21,.25),k=.10);S.ell((s*.25,-.10,.22),(.20,.23,.22),k=.10);S.ell((s*.27,.045,.345),(.125,.085,.07),op=1,k=.05)
        # ear: a wide thin sheet with a rolled rim
        e=Frame(F.at(s*.42,.10,-.06),F.R@rot(0,-s*.42,0),F.scale);S.use(e)
        S.ell((s*.40,-.02,0),(.46,.52,.055),k=.05).ell((s*.34,-.38,.0),(.25,.28,.05),k=.06);S.curve([(s*.05,.40,.02),(s*.42,.53,.03),(s*.80,.28,.03),(s*.84,-.10,.02),(s*.62,-.46,.02),(s*.34,-.66,.02)],[.045,.050,.055,.050,.045,.03],14,k=.04)
        for j in range(3):S.curve([(s*(.12+.05*j),.05-.12*j,.05),(s*(.40+.05*j),.10-.18*j,.06),(s*(.66-.03*j),.04-.24*j,.04)],[.030,.022,.008],6,k=.05)
        S.ell((s*.42,-.04,.055),(.32,.38,.05),k=.03,op=2,col=pink,tau=.10);S.use(F)
        c=V(s*.262,.055,.375);E.ell(c,(.080,.056,.045),rot(0,s*.45,-s*.10),seg=(12,7));E.ell(c+V(s*.010,.0,.036),(.034,.038,.022),rot(0,s*.45,0),col='#3a1f16',seg=(9,5));E.ell(c+V(s*.013,.0,.050),(.019,.022,.014),col='#080505',seg=(8,4));E.ell(c+V(s*.013-.010,.014,.064),.007,col='#ffffff',seg=(5,3))
        S.curve([(s*.15,.115,.42),(s*.26,.140,.43),(s*.37,.06,.36)],[.026,.032,.020],8,k=.025);S.curve([(s*.17,.005,.42),(s*.27,-.012,.42),(s*.36,.04,.36)],[.018,.022,.014],8,k=.022)
        E.curve([(s*.12,.205,.440),(s*.24,.262,.430),(s*.38,.185,.350)],[.010,.022,.006],8,col='#2a1510',seg=5)
        S.cap((s*.20,-.24,.36),(s*.25,-.33,.44),.105,.085,k=.05);tip=(s*.36,-.50,.72) if s<0 else (s*.285,-.40,.53);E.curve([(s*.23,-.30,.40),(s*.28,-.40,.54),tip],[.062,.056,.012 if s<0 else .046],8,seg=9)
        if s>0:E.ring((s*.262,-.365,.48),.066,.020,along((s*.25,-.5,.7)),col='#d9a02c');E.ell(tip,(.045,.03,.045),col='#e9d6ae',seg=(8,3))
        else:E.ring((s*.265,-.375,.50),.064,.020,along((s*.25,-.5,.7)),col='#d9a02c')
    T=[(0,.08,.36),(0,-.12,.56),(.015,-.42,.66),(.05,-.76,.62),(.02,-1.06,.60),(-.16,-1.24,.68),(-.38,-1.18,.78),(-.42,-1.01,.82),(-.31,-.95,.84)];R=[.235,.215,.175,.142,.118,.100,.085,.072,.060]
    S.curve(T,R,34,k=.07,amp=.006,freq=0);P=spline(T,14)
    for i in range(6,len(P)-6,4):
        t=i/(len(P)-1);r=float(np.interp(t,np.linspace(0,1,9),R));d=unit(P[i+1]-P[i-1]);S.ring(tuple(P[i]),r*.96,.013,along(d),k=.022,tau=.02,col=mix(skin,'#8a4a34',.18))
    S.ell((0,-.36,.30),(.17,.12,.17),k=.06);S.ell((0,-.335,.40),(.11,.018,.09),op=1,k=.02,col='#a8283a')
    q=S.arr();inv=lambda P:[F.R.T@(x-F.pos)/F.scale for x in P]
    on=lambda pts,l:inv((lambda r:r[0]+r[1]*l)(land(q,np.array([F.at(x,y,1.4) for x,y in pts]),F.dir(0,0,-1))))
    for i in range(3):E.tube(on([(x,.200-.052*i,) for x in np.linspace(-.20+.02*i,.20-.02*i,9)],.006),.014,'#f6ead2',seg=4)
    E.tube(on([(0,y) for y in np.linspace(.245,.03,8)],.018),[.012,.022,.026,.028,.026,.022,.016,.006],'#c3222f',seg=6)
    E.use(WORLD);S.use(WORLD);return S,E
def ganapati():
    skin='#e59b72';w=idol(dict(skin=skin,silk='#efb01c',border='#a3162a',sash='#c3271f',pelvis=(0,.62,0),bulk=1.02,belly=.95,head=1.18,neck=(0,.98,.16),legs='lotus',garland=['#c3222f','#c3222f','#f7efdc','#3b8a3f'],rows=2,sw=1.03,
        arms=[dict(s=1,hand=(1.46,.92,-.05),pole=(1,-.7,-.3),palm=(-1,0,0),point=(0,.42,1),hold='axe',dy=.08,dz=-.14,gs=1.05),dict(s=-1,hand=(-1.46,.92,-.05),pole=(-1,-.7,-.3),palm=(1,0,0),point=(0,.42,1),hold='noose',dy=.08,dz=-.14,gs=1.2),
              dict(s=1,hand=(1.12,-.30,.92),pole=(.8,-1,-.2),palm=(.0,.10,1),point=(.12,1,.0),grip='open',mark=1,size=1.12),dict(s=-1,hand=(-.92,-.52,.84),pole=(-1,-1,-.1),palm=(.05,1,.25),point=(.62,.10,.8),grip='open',size=1.12)]))
    Hd=w['Hd'];S,E=elephant(Hd,skin);cr=crown(Frame(Hd.at(0,.13,.02),Hd.R,Hd.scale*1.06),'tall')
    Mo=Metal('modak','#f8ecd0','paint')
    a=[x for x in w['arms'] if x['s']<0 and x.get('grip')=='open'][0]['_hf'];c=a.at(0,.30,.10);w['G'].drum(tuple(c+V(0,.045,0)),.27,.035,.02);w['G'].ring(tuple(c+V(0,.08,0)),.27,.022)
    for x,y,z in((.13,.12,0),(-.10,.12,.10),(-.07,.12,-.13),(.0,.30,.0)):
        p=c+V(x,y+.03,z);Mo.ell(tuple(p),(.115,.095,.115),seg=(10,5));Mo.cap(tuple(p+V(0,.05,0)),tuple(p+V(0,.17,0)),.075,.004,seg=9)
    # his little mouse, holding a modak on the seat in front
    m=Frame((.92,.0,1.30),rot(0,-.35,0),1.15);R=Layer('mouse','#6f6258',k=.05,tau=.02).use(m);R.ell((0,.22,0),(.17,.21,.24)).ell((0,.46,.13),(.125,.12,.14)).cap((0,.45,.18),(0,.41,.33),.075,.028);R.curve([(0,.10,-.20),(.12,.06,-.42),(.30,.05,-.40),(.40,.06,-.22)],[.035,.026,.018,.008],10,col='#c08a78')
    for s in(1,-1):R.ell((s*.12,.58,.08),(.085,.10,.025),rot(0,-s*.3,0),col='#c08a78',k=.02);R.cap((s*.10,.28,.12),(s*.05,.30,.27),.04,.028);R.ell((s*.11,.03,.14),(.055,.03,.11),k=.03);Mo.use(m);Mo.ell((s*.062,.485,.232),(.018,.022,.016),col='#0a0606',seg=(6,4));Mo.use(WORLD)
    Mo.use(m);Mo.ell((0,.31,.32),(.062,.055,.06),seg=(8,4));Mo.cap((0,.34,.32),(0,.41,.32),.04,.004,seg=7);Mo.use(WORLD)
    G=Metal('arch');aureole(G,Frame((0,2.35,-.70)),1.72,2.05,21,h=.52,inner=1)
    return finish('ganapati',w,[(S,.017,4600),(E,0,0),(cr,0,0)],Hd.at(0,-.30,-.20),[(Mo,0,0),(R,.02,900),(G,0,0)])
def monkey(F,skin):
    """Hanuman's face: heavy brow, round muzzle, whiskers framing the cheeks."""
    fur='#a8431a';S=Layer('hanu',skin,k=.06,tau=.02).use(F);E=Metal('hanueyes','#fbf6ea','paint').use(F);H=Layer('hanufur',fur,k=.03,tau=.02).use(F);muz=mix(skin,'#ffd9b0',.45)
    S.ell((0,.12,-.05),(.37,.40,.40),k=.08).ell((0,-.12,.08),(.32,.33,.28),k=.12)
    S.ell((0,-.175,.30),(.225,.185,.19),k=.08,col=muz,tau=.05).ell((0,-.36,.24),(.15,.10,.14),k=.07,col=muz,tau=.05)
    for s in(1,-1):
        S.ell((s*.105,-.165,.40),(.125,.105,.095),k=.05,col=muz,tau=.05);S.cap((s*.03,.175,.36),(s*.25,.200,.25),.062,.045,k=.06);S.ell((s*.20,-.055,.26),(.12,.085,.10),k=.07);S.ell((s*.145,.060,.375),(.090,.052,.06),op=1,k=.045)
        S.cap((s*.025,.05,.385),(s*.045,-.035,.455),.036,.052,k=.03);S.ell((s*.038,-.062,.512),(.020,.015,.022),op=1,k=.012,col='#5a1a12')
        S.ell((s*.385,.02,-.02),(.045,.115,.085),rot(0,s*.45,-s*.15),k=.03)
        c=V(s*.142,.062,.285);E.ell(c,(.092,.060,.078),rot(0,s*.28,s*.08),seg=(12,7));E.ell(c+V(-s*.004,.002,.064),(.034,.037,.022),col='#5b2a12',seg=(9,5));E.ell(c+V(-s*.004,.002,.076),(.018,.021,.016),col='#080505',seg=(8,4));E.ell(c+V(-.012,.014,.091),.007,col='#ffffff',seg=(5,3))
        E.curve([(s*.050,.050,.372),(s*.10,.108,.385),(s*.17,.115,.372),(s*.245,.060,.315)],[.008,.014,.014,.005],8,col='#1b0f12',seg=5)
        H.curve([(s*.035,.205,.425),(s*.13,.265,.400),(s*.25,.245,.315),(s*.32,.17,.22)],[.030,.042,.036,.010],10,k=.015,amp=.006,freq=9,twist=20)
        for j in range(8):
            y=.20-.085*j;b=V(s*(.335-.004*j*j*.35),y,.10+.020*j);tip=b+V(s*(.21-.012*j),-.07-.018*j,-.02+.008*j);H.curve([b,b+(tip-b)*.5+V(0,.022,.03),tip],[.068,.052,.006],7,k=.02,amp=.007,freq=5,twist=22,phase=j,col=fur if j%2 else '#c65c24')
        for j in range(3):H.curve([(s*(.05+.07*j),-.43+.02*j,.27-.03*j),(s*(.07+.085*j),-.53+.03*j,.29-.03*j),(s*(.06+.10*j),-.60+.05*j,.25-.03*j)],[.045,.034,.005],6,k=.02,col='#c65c24')
    S.curve([(-.170,-.235,.420),(-.09,-.262,.475),(0,-.245,.492),(.09,-.262,.475),(.170,-.235,.420)],[.010,.014,.013,.014,.010],14,op=1,k=.014,col='#7a1f1a',tau=.012)
    S.ell((0,-.290,.420),(.105,.034,.050),k=.03,col='#c8583f',tau=.02)
    for i in(-1,0,1):E.curve([(i*.030,.30,.352),(i*.034,.20,.425 if i==0 else .418)],[.013,.010],5,col='#f6ead2' if i else '#c3222f',seg=4)
    H.ell((0,.08,-.16),(.40,.42,.30),k=.05)
    for j in range(13):
        u=(j-6)/6;a=u*1.45;b=V(.36*math.sin(a),-.02,-.10-.26*math.cos(a));H.curve([b,b+V(.12*math.sin(a),-.26,-.05),b+V(.22*math.sin(a),-.50,-.02)],[.09,.075,.010],7,k=.02,amp=.007,freq=4,twist=18,phase=j)
    return S,E,H
def crag(F,seed=5):
    """Faceted rock: a ring of peaks above, a broken-off root below."""
    rg=np.random.default_rng(seed);n=26;prof=[(-.62,.10),(-.46,.34),(-.26,.58),(-.04,.86),(.14,.98),(.32,.90),(.52,.72),(.74,.55),(.98,.40),(1.22,.26),(1.46,.13),(1.66,.0)];V_=[];ph=rg.uniform(0,6.28,4)
    for i,(y,r) in enumerate(prof):
        for j in range(n):
            a=(j+.5*(i%2))*2*math.pi/n;ridge=1+.16*math.sin(3*a+ph[0]+y)+.11*math.sin(5*a+ph[1]-2*y);w=rg.uniform(-.075,.075)*(1 if 0<i<len(prof)-1 else 0)
            k=max(0,y-.30);side=.42*math.exp(-((a-1.7)/.42)**2)+.34*math.exp(-((a-4.5)/.45)**2)+.22*math.exp(-((a-3.0)/.35)**2);rr=r*ridge+w+(side*.55 if .3<y<1.05 else 0);V_.append((rr*math.sin(a)*1.02,y+rg.uniform(-.05,.05)*(0<i<len(prof)-1),rr*math.cos(a)*.80))
    V_=np.array(V_);f=[]
    for i in range(len(prof)-1):
        for j in range(n):
            a,b=i*n+j,i*n+(j+1)%n;c,d=a+n,b+n;f+=[(a,b,c),(b,d,c)] if i%2==0 else [(a,b,d),(a,d,c)]
    tri=V_[np.array(f)];N=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);keep=norm(N,axis=1)>1e-6;tri=tri[keep];N=N[keep];N/=norm(N,axis=1,keepdims=True);out=tri.mean(1)-V(0,.4,0);N*=np.sign((N*out).sum(1))[:,None];c=tri.mean(1);K_=[]
    for m_,q in zip(c,N):
        base=lin('#6d5b4a')*(.86+.34*rg.random()) if m_[1]<.12 else lin('#8b7a66')*(.85+.32*rg.random());t=np.clip((q[1]-.18)/.30,0,1)*(.10<m_[1]<1.02);K_.append(base*(1-t)+lin('#4c8a3a')*(.8+.4*rg.random())*t if m_[1]<1.12 else base*.4+lin('#d9d3c6')*.6)
    p=np.array([F.at(x) for x in tri.reshape(-1,3)]);return Mesh(p,np.arange(len(p)).reshape(-1,3),np.repeat(N,3,0)@F.R.T,np.repeat(np.array(K_),3,0),'paint'),tri,N
def sanjeevani(F):
    """The herb mountain, resting on his palm: rock, pines and glowing herbs."""
    m,tri,N=crag(F);T=Metal('herbs','#2f7a3a','paint').use(F);rg=np.random.default_rng(12);c=tri.mean(1);R=Layer('hill','#7d6a55').use(F);R.cap((0,-.45,0),(0,.15,0),.40,.85).cap((0,.15,0),(0,1.5,0),.85,.10)
    ok=[i for i in range(len(c)) if N[i][1]>.22 and .08<c[i][1]<1.25];rg.shuffle(ok)
    for n_,i in enumerate(ok[:70]):
        p=c[i]-V(0,.02,0);h=rg.uniform(.17,.32)
        if n_%4<2:
            for k_ in range(3):T.cap(p+V(0,h*(.10+.30*k_),0),p+V(0,h*(.62+.32*k_),0),h*(.38-.09*k_),.004,col=['#1f5f2f','#2c7a3a','#3d9446'][k_],seg=6)
        elif n_%4==2:T.ell(p+V(0,.05,0),(.095,.075,.095),col=['#4f9a3f','#6fb04a'][n_%2],seg=(7,4));T.ell(p+V(.03,.12,.05),.028,col='#ffd23c',seg=(5,3));T.ell(p+V(-.04,.11,.04),.026,col='#ff7f3c',seg=(5,3))
        else:
            for k_ in range(3):T.cap(p,p+V(.06*(k_-1),.17,.03*(k_%2)),.016,.003,col='#8fdc5a',seg=4);T.ell(p+V(.06*(k_-1),.175,.03*(k_%2)),.026,col='#e4ff9a',seg=(5,3))
    # a silver stream down one side
    T.curve([(.10,1.30,.12),(.16,.95,.34),(.05,.62,.60),(.12,.28,.80),(.06,-.02,.82)],[.02,.035,.045,.05,.02],16,col='#cfeefa',seg=5,flat=.5);T.use(WORLD);R.use(WORLD);return m,T,R
def hanuman():
    skin='#d9652a';o=dict(skin=skin,silk='#b3182c',border='#efb01c',sash='#efb01c',vein=.10,veincol='#6e1c0c',nail='#f0c8a4',pelvis=(0,1.93,0),prot=(.02,.10,.02),crot=(-.05,.04,.03),hrot=(.04,-.06,-.02),bulk=1.10,head=1.0,garland=MARI,rows=2,length=.62,
        footL=((.66,0,-.16),(.75,0,.7)),footR=((-.60,0,.46),(-.40,0,1)),kneeL=(.7,0,.8),kneeR=(-.5,0,1),tails=((1,.44,1.0),(-1,.34,.9)),
        arms=[dict(s=1,hand=(1.30,1.36,.16),pole=(1,-.6,-.45),palm=(0,1,0),point=(-.25,.10,1),grip='open',size=1.22,m=1.08),dict(s=-1,hand=(-1.30,-.62,.46),pole=(-1,-.3,-.6),palm=(.6,-.1,.8),point=(-.25,-1,.25),grip='grip',size=1.16,m=1.08)])
    from shigmo import warrior,meshes,lays
    w=warrior(o);Hd=w['Hd'];S,E,H=monkey(Hd,skin);cr=crown(Hd,'tall');G=w['G'];C=w['C']
    a=C.at(1.30,1.36,.16)+C.dir(-.05,.20,.24);R,T,Rs=sanjeevani(Frame(a+V(.06,.43,0),rot(0,.3,0),.98));w['extra'].append(R)
    # the gada, head up, resting against the forearm
    b=C.at(-1.30,-.62,.46)+C.dir(-.05,-.30,.10)
    d=unit(V(-.30,1,.10));p0=b-d*.55;p1=b+d*1.55;G.cap(tuple(p0),tuple(p1),.055,.055,seg=8);F=Frame(p1,along(d));G.use(F);G.ell((0,.42,0),(.40,.42,.40),seg=(14,8));G.ring((0,.06,0),.17,.05);G.ring((0,.42,0),.405,.035);G.ell((0,.88,0),(.10,.12,.10));G.cap((0,.96,0),(0,1.12,0),.05,.005)
    for j in range(8):q=j*math.pi/4;G.ell((.40*math.sin(q),.42,.40*math.cos(q)),(.055,.055,.055),col=GEMS[j%2]);G.curve([(.17*math.sin(q),.08,.17*math.cos(q)),(.41*math.sin(q),.36,.41*math.cos(q)),(.30*math.sin(q),.70,.30*math.cos(q)),(.06*math.sin(q),.84,.06*math.cos(q))],.020,7,seg=4)
    G.use(Frame(p0,along(-d)));G.ell((0,.03,0),(.11,.12,.11));G.use(WORLD)
    # tail: up behind the shoulder in a long S with a tuft
    P=w['P'];Tl=Layer('tail',skin,k=.05,tau=.03);t=[P.at(0,-.05,-.36),P.at(-.10,-.55,-.86),P.at(-.55,-.80,-1.22),P.at(-1.10,-.30,-1.24),P.at(-1.18,.55,-1.02),P.at(-.92,1.35,-.92),P.at(-1.10,2.05,-.98),P.at(-1.52,2.35,-1.0),P.at(-1.86,2.10,-.95)]
    Tl.curve(t,[.15,.125,.115,.108,.10,.094,.088,.080,.07],40,k=.03);e=unit(t[-1]-t[-2]);side=unit(np.cross(e,V(0,0,1)))
    for j in range(9):q=j*.7;Tl.curve([t[-1]-e*.08,t[-1]+e*.18+side*.10*math.sin(q)+V(0,0,.10*math.cos(q)),t[-1]+e*.46+side*.14*math.sin(q)+V(0,0,.12*math.cos(q))],[.07,.075,.006],6,k=.02,col='#a8431a' if j%2 else '#c65c24')
    w['L']=[(w['B'],.024,5200),(w['K'],.025,2400),(w['X'],.023,1200),(G,0,0),(w['N'],0,0),(w['W'],0,0)]
    return finish('hanuman',w,[(S,.0125,2600),(H,.018,2200),(E,0,0),(cr,0,0)],Hd.at(0,-.22,-.14),[(T,0,0),(Tl,.026,1500)],shade=[Rs])
def shiva():
    skin='#86a9cc';Rk=Metal('rudraksha','#7a3a1c','paint');o=dict(skin=skin,silk='#d9822b',border='#8a3f18',sash='#d9822b',dress='tiger',jewels=0,_beads=Rk,pelvis=(-.02,1.98,0),prot=(0,.04,.05),crot=(-.03,.02,-.06),hrot=(.03,-.02,.03),bulk=.94,head=.96,
        footL=((.42,0,.14),(.55,0,1)),footR=((-.40,0,-.06),(-.45,0,1)),kneeL=(.5,0,1),kneeR=(-.4,0,1),
        arms=[dict(s=1,hand=(1.36,.10,.34),pole=(.7,-1,-.4),palm=(0,.1,1),point=(.25,1,.10),grip='grip',size=1.05),dict(s=-1,hand=(-.96,.12,.78),pole=(-.8,-1,-.2),palm=(0,.10,1),point=(-.08,1,.02),grip='open',mark=1,size=1.10)])
    w=idol(o);Hd=w['Hd'];C=w['C'];G=w['G'];d=calm(Hd,skin,seed=5,hair='#2a1a14',tilak='#c3222f',lip='#a2566a');E=d['E'].use(Hd)
    q=d['S'].arr()
    inv=lambda P:[Hd.R.T@(x-Hd.pos)/Hd.scale for x in P]
    for j in range(3):p,g=land(q,np.array([Hd.at(x,.232+.034*j,1.2) for x in np.linspace(-.20,.20,9)]),Hd.dir(0,0,-1));E.tube(inv(p+g*.008),.010,'#f4efe6',seg=4)
    p,g=land(q,[Hd.at(0,.262,1.2)],Hd.dir(0,0,-1));c=inv(p+g*.012)[0];E.ell(c,(.030,.066,.018),col='#fbf6ea',seg=(10,6));E.ell(c+V(0,0,.012),(.018,.026,.014),col='#c3222f',seg=(8,5));E.ell(c+V(0,0,.020),(.009,.012,.010),col='#080505',seg=(6,3))
    # jata: coiled locks on top, loose ones down the back and shoulders
    J=Layer('jata','#3a2318',k=.03,tau=.03).use(Hd);J.ell((0,.40,-.08),(.375,.20,.36),k=.05);J.ell((0,.18,-.16),(.40,.30,.30),k=.05)
    for i in range(5):
        y=.50+.125*i;r=.27-.030*i
        for m_ in range(2):J.curve([(r*math.sin(a),y+.045*math.sin(a*1+m_*3.1),-.08+r*math.cos(a)) for a in np.linspace(0,6.28,10)],.066-.004*i,18,k=.02,amp=.008,freq=5,twist=26,col='#3a2318' if m_ else '#5a3a24')
    J.curve([(0,1.05,-.08),(.03,1.19,-.10),(-.06,1.27,-.14)],[.13,.10,.03],8,k=.04,amp=.01,freq=6,twist=20)
    for j in range(16):
        u=(j-7.5)/7.5;a=u*1.75;b=V(.37*math.sin(a),.12,-.08-.27*math.cos(a));J.curve([b,b+V(.16*math.sin(a),-.36,.02),b+V(.30*math.sin(a),-.80,.04+.05*abs(u)),b+V(.40*math.sin(a),-1.18-.10*(j%3),.02)],[.062,.058,.050,.012],14,k=.018,amp=.008,freq=4,twist=22,phase=j,col='#3a2318' if j%2 else '#5a3a24')
    J.use(WORLD);H=d['H'];H.q=H.q[:0]
    Rk.use(Hd)
    for i in range(18):a=i*2*math.pi/18;Rk.ell((.385*math.sin(a),.395,-.055+.385*math.cos(a)),(.042,.042,.042),seg=(6,4))
    Rk.use(WORLD);Mn=Metal('moon','#f7f1dc','paint').use(Hd)
    cr_=[(.22+.185*math.cos(a),.70+.185*math.sin(a),.22) for a in np.linspace(-2.9,.35,13)];Mn.tube(cr_,[.006]+[.020+.034*math.sin(math.pi*i/12) for i in range(1,12)]+[.006],flat=.6,seg=7)
    # Ganga springing from the topknot
    Mn.curve([(-.02,1.25,-.10),(-.16,1.41,.0),(-.30,1.23,.10),(-.36,.93,.14)],[.020,.030,.024,.008],10,col='#bfe6f5',seg=5);Mn.curve([(-.02,1.25,-.10),(-.10,1.37,.06),(-.20,1.19,.18)],[.016,.022,.006],8,col='#e6f7fc',seg=5);Mn.use(WORLD)
    # bead strings on the chest, then the cobra
    qb=w['B'].arr()
    for n,(r,drop) in enumerate(((.36,.52),(.42,.86))):
        fr=[C.at(r*math.sin(a),.52-drop*math.cos(a)**1.1 if abs(a)<1.56 else .52,1.3) for a in np.linspace(-1.5,1.5,40)];p,h=land(qb,np.array(fr),C.dir(0,0,-1));Dr.beads(Rk,Dr.resample(p+h*.03,.074),.036,['#7a3a1c' if n else '#93502a'],flat=1.)
    Sn=Layer('cobra','#3d6a44',k=.03,tau=.03);nk=C.at(0,.64,.04);loop=[]
    for i in range(23):
        a=-.4+i*2*math.pi*1.55/22;r=.275+.10*i/22;loop.append(nk+C.R@V(r*math.sin(a)*1.05,-.10*math.cos(a)-.20*i/22+.08,r*math.cos(a)*1.02+.02))
    end=loop[-1];hd=C.at(.62,.98,.30);path=loop+[end+(hd-end)*.45+V(.06,-.02,.10),hd-V(.02,.16,0),hd]
    Sn.curve(path,[.022]+[.050]*20+[.054,.052,.050,.046],60,k=.02);Sn.ell(tuple(hd+V(0,.02,.0)),(.150,.19,.045),k=.04).ell(tuple(hd+V(0,.18,.06)),(.066,.050,.10),k=.03);Sn.ell(tuple(hd+V(0,.02,.05)),(.10,.14,.03),op=2,col='#d9c98a',tau=.02)
    pp=spline(path,60)
    for i in range(8,len(pp)-10,14):Sn.ring(tuple(pp[i]),.050,.013,along(unit(pp[i+1]-pp[i-1])),op=2,col='#c9b45a',tau=.01)
    for s in(1,-1):Rk.ell(tuple(hd+V(s*.035,.205,.125)),.014,col='#f2c230',seg=(5,3))
    Rk.curve([tuple(hd+V(0,.165,.15)),tuple(hd+V(0,.16,.22)),tuple(hd+V(.02,.15,.27))],[.008,.006,.002],4,col='#c3222f',seg=3)
    # trishul planted on the ground, damaru tied to it
    hf=w['arms'][0]['_hf'];t0=hf.at(0,.27,.09);T=Metal('trishul');base=V(t0[0]+.03,0,t0[2]);H_=5.35;F=Frame(base);T.use(F);T.cap((0,0,0),(0,H_-1.0,0),.045,.045,seg=8)
    y=H_-1.05;T.ell((0,y,0),(.10,.09,.10));T.ring((0,y+.10,0),.075,.03);T.use(Frame(base+V(0,y+.12,0)));T.leaf(.13,1.08,GEMS[0],d=.05,back=True);T.use(F)
    for s in(1,-1):
        T.curve([(0,y+.10,0),(s*.26,y+.14,0),(s*.36,y+.40,0),(s*.33,y+.62,0)],[.050,.055,.048,.040],10,seg=6);T.use(Frame(base+V(s*.33,y+.58,0),rot(0,0,-s*.05)));T.leaf(.085,.42,d=.035,back=True);T.use(F)
    Q=Metal('damaru','#a4301f','paint').use(Frame(base+V(.0,y-.42,.10),rot(0,0,1.35)))
    for s in(1,-1):Q.cap((0,0,0),(0,s*.20,0),.06,.17,seg=12);Q.drum((0,s*.21,0),.172,.016,.006,col='#f3e3c4');Q.ring((0,s*.19,0),.172,.014,col='#d9a02c')
    Q.ring((0,0,0),.066,.02,col='#d9a02c')
    for s in(1,-1):Q.cap((.05,0,.05),(.20,s*.10,.16),.008,.008,col='#f3e3c4',seg=3);Q.ell((.20,s*.10,.16),.030,col='#f3e3c4',seg=(5,3))
    Q.use(WORLD);T.use(WORLD);G2=Metal('sunrays');Fh=Frame(Hd.pos+V(0,.12,-.42));G2.use(Fh);G2.ring((0,0,0),.86,.035,rot(math.pi/2),n=40);G2.ring((0,0,0),.74,.020,rot(math.pi/2),n=40)
    for j in range(24):
        a=j*math.pi/12
        if abs(math.sin(a/2))>.94:continue
        G2.use(Fh.child((.88*math.sin(a),.88*math.cos(a),0),rot(0,0,-a)));G2.leaf(.075,.36 if j%2 else .24,GEMS[2] if j%2==0 else None,d=.03,back=True)
    G2.use(WORLD)
    return finish('shiva',w,[(d['S'],.0125,2300),(J,.022,4200),(d['E'],0,0),(d['lp'],.008,240),(Mn,0,0)],Hd.at(0,-.22,-.14),[(Rk,0,0),(Sn,.022,1500),(T,0,0),(Q,0,0),(G2,0,0)])
def feather(out,F,L,w,c0,c1,curl=.10,quill='#f3dfb4',bars=0):
    """One stiff feather: base at the origin, tip along +y, face to +z."""
    Y=[0,.18,.45,.72,.90,1.0];X=[.35,.80,1.0,.95,.62,.0];z=lambda y:-curl*L*y*y;v=[];f=[];c=[];a0,a1=lin(c0),lin(c1)
    for i,(y,x) in enumerate(zip(Y,X)):
        t=y**1.5;q=a0*(1-t)+a1*t
        if bars and i in(2,4):q=q*.45
        for s,zz in((-1,-.10*w),(0,.05*w),(1,-.10*w)):v.append(F.at(s*x*w,y*L,z(y)+zz));c.append(q*(1.15 if s==0 else .92))
    for i in range(5):
        for j in range(2):a,b=i*3+j,i*3+j+1;d,e=a+3,b+3;f+=[(a,b,d),(b,e,d)]
    v=np.array(v);f=np.array(f);n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for q in range(3):np.add.at(n,f[:,q],fn)
    n/=norm(n,axis=1,keepdims=True)+1e-9;sg=np.sign((n@F.R[:,2]).mean());n*=sg;c=np.array(c);k=.012
    out.append(Mesh(v,fixwind(v,f,n),n,c,'paint'));v2=v-F.R[:,2]*k;out.append(Mesh(v2,fixwind(v2,f,-n),-n,c*.72,'paint'))
VISH=dict(silk='#efb01c',border='#b3202c',sash='#d13a2a',bulk=.90,head=.96,garland=['#f7efdc','#3b8a3f','#f7efdc','#d92b4b'],rows=2)
def four(y=0,z=0):
    """Chakra and conch raised, mace and lotus below."""
    return [dict(s=1,hand=(1.22,.92,.02),pole=(1,-.8,-.3),palm=(0,0,1),point=(.05,1,.05),grip='point',hold='chakra',dy=.06,dz=-.12,gs=1.12),dict(s=-1,hand=(-1.22,.92,.02),pole=(-1,-.8,-.3),palm=(0,0,1),point=(-.05,1,.05),grip='point',hold='conch',dy=.06,dz=-.12,gs=1.12),
            dict(s=1,hand=(1.02,-.18,.78),pole=(.8,-1,-.3),palm=(0,.12,1),point=(.06,1,0),grip='open',mark=1,size=1.08),dict(s=-1,hand=(-1.02,-.30,.72),pole=(-.8,-1,-.3),palm=(1,0,0),point=(0,.35,1),grip='grip',hold='lotus',gs=1.15)]
def garuda():
    """Vishnu seated on Garuda, a brahminy kite with raised wings."""
    skin='#5d90cc';w=idol(dict(VISH,skin=skin,pelvis=(0,2.36,-.42),legs='lotus',arms=four(),crot=(.03,0,0)))
    Hd=w['Hd'];d=calm(Hd,skin,seed=6,young=.6,lip='#a5485a');cr=crown(Hd,'spire')
    rust,dark,cream='#a8481c','#6e2a12','#fbf1dc';B=Layer('kite',rust,k=.10,tau=.06);Q=Metal('kitebits','#e2a02a','paint');fe=[]
    # leaning body, white breast, thick thighs and talons gripping the plinth
    B.cap((0,1.30,-.55),(0,1.62,.52),.62,.56,k=.12);B.ell((0,1.50,.10),(.70,.56,.86),rot(-.28),k=.12);B.cap((0,1.70,.62),(0,2.36,1.18),.44,.29,k=.14,col=cream,tau=.16);B.ell((0,1.58,.66),(.50,.48,.34),k=.10,col=cream,tau=.18)
    hd=Frame((0,2.52,1.30),rot(.10,0,0),1.);B.use(hd).ell((0,0,0),(.285,.27,.33),k=.10,col=cream).ell((0,.05,.20),(.20,.16,.22),k=.08,col=cream)
    for s in(1,-1):
        B.cap((s*.05,.13,.33),(s*.23,.15,.08),.062,.05,k=.05,col=cream);Q.use(hd);Q.ell((s*.185,.045,.235),(.050,.072,.072),col='#f0b323',seg=(12,7));Q.ell((s*.213,.045,.250),(.032,.046,.046),col='#120a08',seg=(9,5));Q.ell((s*.236,.066,.268),.012,col='#ffffff',seg=(5,3));Q.use(WORLD)
    Q.use(hd);Q.curve([(0,.055,.32),(0,.045,.50),(0,-.03,.66),(0,-.17,.735),(0,-.265,.70)],[.150,.135,.105,.062,.006],18,col='#e9a62b',seg=10);Q.curve([(0,-.075,.28),(0,-.10,.44),(0,-.12,.56)],[.11,.085,.02],8,col='#c98a22',seg=8);Q.curve([(0,-.045,.36),(.0,-.055,.56)],[.142,.05],5,col='#5b2414',seg=8)
    for s in(1,-1):Q.ell((s*.085,.075,.46),(.018,.022,.03),col='#5b2414',seg=(6,3))
    Q.use(WORLD);B.use(WORLD)
    for s in(1,-1):
        h=V(s*.34,1.22,.16);k_=V(s*.42,.72,.36);a=V(s*.44,.20,.26);B.cap(h,k_,.34,.19,k=.10);Q.cap(k_-V(0,.02,0),a,.100,.085,seg=10,col='#e2a02a')
        for j in range(4):Q.ring(k_+(a-k_)*(.18+.22*j),.098,.016,along(a-k_),col='#b87a1c')
        for j,(dx,dz,l) in enumerate(((-.55,1,.46),(0,1,.54),(.55,1,.46),(0,-1,.34))):
            e=unit(V(dx,0,dz));m0=a+e*l*.55+V(0,.03,0);t0=a+e*l+V(0,-.10,0);Q.curve([a,m0,t0],[.085,.072,.055],8,seg=8,col='#e2a02a');Q.curve([t0,t0+e*.13+V(0,.035,0),t0+e*.22+V(0,-.07,0)],[.052,.036,.003],7,seg=7,col='#1b1210')
        for j in range(15):
            u=(j%5-2)/2;r=j//5;b=h+(k_-h)*(.10+.32*r);dr=unit(V(s*.9*math.cos(u*1.3),0,.2+math.sin(u*1.3)*1.0));F=Frame(b+dr*(.32-.055*r),along(unit(V(0,-1,0)+dr*.22),dr));feather(fe,F,.36,.115,rust,dark,-.05)
    qb=B.arr()
    # breast and back plumage laid over the body in overlapping rows
    for r in range(11):
        t=r/10;c=V(0,2.20-.88*t,1.12-1.0*t) ;n=9
        for j in range(n):
            a=(j+.5*(r%2)-4)*.30
            if abs(a)>1.42:continue
            dr=unit(V(math.sin(a),-.18,math.cos(a)*1.0));p,g=land(qb,[c+dr*1.3],-dr);p=p[0];g=unit(g[0]);dn=unit(V(0,-1,-.55)-g*float(V(0,-1,-.55)@g));cc=mix(cream,'#e9b98a',.18*(r%2)) if r<7 else mix(cream,rust,.25*(r-6))
            feather(fe,Frame(p+g*.018-dn*.05,along(unit(dn+g*.12),g)),.235,.105,cc,mix(cc,'#b9793f',.35),-.03)
    # wings: shoulder, arm and hand bones swept up and out, three tiers of feathers
    for s in(1,-1):
        P0,P1,P2,P3=V(s*.50,1.86,.24),V(s*1.18,2.62,.02),V(s*1.62,3.30,.10),V(s*1.98,4.02,.02);bone=spline([P0,P1,P2,P3],9);B.chain(bone,list(np.linspace(.215,.07,len(bone))),k=.08);nrm=unit(V(-s*.36,.08,1));L_=np.linspace(0,1,len(bone));at=lambda t:V(*[np.interp(t,L_,bone[:,i]) for i in range(3)])
        # the feather direction fans from down-and-out near the body to straight up at the tip
        def ang(t):return -.55+2.15*t**1.05
        for tier,(n,l0,l1,wd,ca,cb,off) in enumerate(((21,1.30,1.75,.135,rust,'#2b130d',-.055),(17,.82,.98,.125,'#c8642a',dark,.0),(14,.46,.54,.115,'#e08a3c','#a8481c',.055))):
            for j in range(n):
                t=(j+.5)/n;a=ang(t);d_=V(s*math.cos(a*.92-.0),math.sin(a*.92),-.10);l=l0+(l1-l0)*math.sin(min(1,t*1.15)*math.pi/2);l*=1-.10*(t>.9);b=at(t)+nrm*off;back=unit(nrm-unit(d_)*float(nrm@unit(d_)));feather(fe,Frame(b-unit(d_)*.05,along(unit(d_),back)),l,wd*(1.0+.15*(tier==0)),ca,cb,.05,bars=0)
        for j in range(12):
            t=(j+.5)/12;b=at(t)+nrm*(.14-.06*t);feather(fe,Frame(b,along(unit(V(s*.8,.35+t*1.2,-.05)),nrm)),.27,.10,'#f0b05a','#c8642a',.02)
    # tail fan behind, trailing down to the deck
    for r,(n,l) in enumerate(((11,1.45),(9,1.0))):
        for j in range(n):u=(j-(n-1)/2)/((n-1)/2);d_=unit(V(u*.72,-.42+.06*r,-1));feather(fe,Frame(V(u*.20,1.22+.07*r,-1.02),along(d_,V(0,1,-.4))),l,.15,rust,'#f3e2c4' if r==0 else dark,.06)
    G=w['G'];
    # his necklace and headband
    for i in range(15):a=(i-7)*.24;p,g=land(B.arr(),[V(1.2*math.sin(a),1.92-.20*math.cos(a),.80+1.1*math.cos(a))],V(-math.sin(a),0,-math.cos(a)));G.ell(tuple(p[0]+g[0]*.05),(.062,.062,.062),col=GEMS[i%2] if i%2 else None)
    G.use(hd);G.ring((0,.115,.0),.275,.030,rot(-.12),oval=1.12);G.use(hd.child((0,.13,.26),rot(-.35)));G.leaf(.085,.30,GEMS[0],back=True)
    for s in(1,-1):G.use(hd.child((s*.13,.15,.20),rot(-.3,s*.5,-s*.25)));G.leaf(.065,.22,GEMS[1],back=True)
    G.use(WORLD);A=Metal('arch');aureole(A,Frame((0,4.42,-1.10)),1.10,2.1,15,h=.36)
    K2=Layer('saddle','#b3162a',k=.05,tau=.015);K2.ell((0,1.98,-.42),(.62,.16,.58),k=.06);K2.ring((0,1.93,-.42),.60,.045,oval=.94,k=.02,col='#e2a52a')
    ms=fuse(fe)[0];w['extra'].append(ms);print('feathers',len(fe)//2,len(ms.f))
    return finish('garuda',w,calm_top(d,cr),Hd.at(0,-.22,-.14),[(B,.030,3600),(Q,0,0),(A,0,0),(K2,.03,500)])
def fish(path,Rw,Rh,name='fish',n=60):
    """Scaled fish body along a spine. Returns meshes, a shading layer and the frames along it."""
    P=spline(path,n);N_=len(P);T=np.gradient(P,axis=0);T/=norm(T,axis=1,keepdims=True);u=np.linspace(0,1,N_);ww=np.interp(u,np.linspace(0,1,len(Rw)),Rw);hh=np.interp(u,np.linspace(0,1,len(Rh)),Rh);S=Layer(name,'#1b8f9c');side=V(1,0,0);out=[];Fr=[]
    for p,t,a,b in zip(P,T,ww,hh):x=unit(side-t*float(side@t));Fr.append((p,np.stack([x,t,np.cross(x,t)],1),a,b))
    for i in range(0,N_-1,2):p,R,a,b=Fr[i];S.ell(tuple(p),(a*.97,max(a,b)*.55,b*.97),R,k=.10)
    L=np.concatenate([[0],np.cumsum(norm(np.diff(P,axis=0),axis=1))])
    def on(l,th):
        p=np.array([np.interp(l,L,P[:,i]) for i in range(3)]);j=int(np.clip(np.searchsorted(L,l),0,N_-1));_,R,_,_=Fr[j];a=np.interp(l,L,ww);b=np.interp(l,L,hh);n_=unit(V(math.sin(th)/a,0,math.cos(th)/b));return p+R@V(a*math.sin(th),0,b*math.cos(th)),R@n_,R[:,1],R@unit(V(a*math.cos(th),0,-b*math.sin(th)))
    return S,on,L[-1],Fr
def matsya():
    """Vishnu rising from the open mouth of a great golden-finned fish."""
    skin='#5d90cc';w=idol(dict(VISH,skin=skin,pelvis=(0,2.42,.62),prot=(.02,0,0),crot=(-.02,0,0),legs='none',arms=four(),tails=()))
    Hd=w['Hd'];d=calm(Hd,skin,seed=6,young=.6,lip='#a5485a');cr=crown(Hd,'spire')
    path=[(0,2.52,.78),(0,1.98,.76),(0,1.36,.42),(0,1.04,-.38),(0,1.02,-1.28),(0,1.34,-2.12),(0,2.02,-2.70),(0,2.86,-2.92)];Rw=[.76,.82,.92,.90,.76,.55,.33,.17];Rh=[.70,.82,1.00,1.02,.86,.62,.38,.24]
    S,on,Lh,Fr=fish(path,Rw,Rh);sc=[];rg=np.random.default_rng(4)
    # smooth head in front, overlapping scales from the gills back; th=0 is the belly side in front/below
    back,mid,belly,gold=lin('#0d5f78'),lin('#17a3a6'),lin('#f4cf72'),lin('#e8a52c')
    def tone(th,l):
        c=-math.cos(th);t=np.clip((c+.18)/1.18,0,1);k=back*(1-min(1,t*1.8))+mid*min(1,t*1.8) if t<.555 else mid*(1-(t-.555)/.445)+belly*((t-.555)/.445);return k
    l=.42;row=0
    while l<Lh-.05:
        p0,_,_,_=on(l,0);j=int(np.clip(l/Lh*(len(Fr)-1),0,len(Fr)-1));a,b=Fr[j][2],Fr[j][3];cir=math.pi*(3*(a+b)-math.sqrt((3*a+b)*(a+3*b)));size=.205*(.45+.55*min(1,(a+b)/1.5));m=max(7,int(round(cir/size)))
        for i in range(m):
            th=2*math.pi*(i+.5*(row%2))/m
            if l<1.10+.10*math.cos(2*th) and math.cos(th)>-.55-.25*(l<.75):continue
            p,n_,t,x=on(l,th);h=size*1.42;wd=size*.60;base=p-n_*.012;lift=.050*size/.2
            pts=[base-x*wd*.55,base+x*wd*.55,base+t*h*.42+x*wd+n_*lift*.55,base+t*h*.80+x*wd*.70+n_*lift*.9,base+t*h+n_*lift,base+t*h*.80-x*wd*.70+n_*lift*.9,base+t*h*.42-x*wd+n_*lift*.55,base+t*h*.45+n_*(lift*.9)]
            v=np.array(pts);f=np.array([(7,0,1),(7,1,2),(7,2,3),(7,3,4),(7,4,5),(7,5,6),(7,6,0)]);k0=tone(th,l)*(.84+.32*rg.random());rim=k0*.45+gold*.62;c=np.array([k0*.5,k0*.5,k0*.85,rim,rim*1.1,rim,k0*.85,k0*1.18])
            nn=np.repeat(unit(n_-t*.22)[None],8,0)+np.array([-x*.3,x*.3,x*.45,x*.25,t*.2,-x*.25,-x*.45,0*x]);nn/=norm(nn,axis=1,keepdims=True);sc.append(Mesh(v,fixwind(v,f,nn),nn,c,'paint'))
        l+=size*.80;row+=1
    print('scales',len(sc));H=Layer('fishhead','#14808e',k=.08,tau=.08);Q=Metal('fishbits','#e8a92f','paint')
    # head skin with thick lips opened round his waist
    for i in range(0,int(2.7/Lh*(len(Fr)-1)),2):
        p,R,a,b=Fr[i];H.ell(tuple(p),(a*(.985 if i<16 else .955),.30,b*(.985 if i<16 else .955)),R,k=.16)
    p,R,a,b=Fr[0];H.ell(tuple(p+R@V(0,1.10,-b*1.05)),(a*.74,.60,b*.50),R,op=2,col='#f0c566',tau=.26)
    H.ring(tuple(p-R@V(0,.07,0)),(a*.94),.125,R,oval=b/a*1.03,tall=.95,k=.05,col='#e0683c',tau=.03);H.ring(tuple(p-R@V(0,.15,0)),(a*.80),.075,R,oval=b/a,k=.03,col='#b8323a',tau=.03);H.ell(tuple(p-R@V(0,.10,0)),(a*.72,.34,b*.72),R,op=1,k=.04,col='#7c1f28',tau=.02)
    H.ring(tuple(p-R@V(0,.07,0)),(a*.94),.135,R,oval=b/a*1.03,tall=.95,op=2,col='#e0683c',tau=.03)
    for s in(1,-1):
        ep,en,et,ex=on(.62,s*1.80);E_=Frame(ep,along(et,en));H.use(E_).ell((0,0,.02),(.25,.25,.10),k=.07,col='#e8b23a',tau=.02);H.use(WORLD);Q.use(E_);Q.ell((0,0,.07),(.205,.205,.10),col='#fbf6ea',seg=(18,8));Q.ell((0,0,.125),(.130,.130,.065),col='#e2831e',seg=(16,6));Q.ell((0,0,.158),(.078,.078,.045),col='#0a0708',seg=(12,5));Q.ell((-.035,-.045,.196),(.024,.024,.014),col='#ffffff',seg=(6,3));Q.use(WORLD)
        # gill cover
        G0=[on(1.16+.10*math.cos(q)-.02,s*(1.72+q*.50)) for q in np.linspace(-1.9,1.9,15)];H.chain([tuple(x[0]+x[1]*.02) for x in G0],[.03]+[.075]*13+[.03],k=.05,col='#d9a23a',tau=.03)
        for q_ in(.13,.24):G1=[on(1.16-q_+.10*math.cos(q)-.02,s*(1.72+q*.42)) for q in np.linspace(-1.6,1.6,11)];H.chain([tuple(x[0]+x[1]*.01) for x in G1],[.012]+[.030]*9+[.012],k=.03,col='#0f6a7a',tau=.03)
        # barbels
        bp,bn,bt,bx=on(.10,s*2.45);Q.curve([bp+bn*.05,bp+bn*.26+V(s*.06,-.10,0),bp+bn*.32+V(s*.20,-.44,.02),bp+bn*.18+V(s*.26,-.70,.06)],[.045,.036,.026,.004],12,seg=6,col='#e58a5a')
    # fins: pectorals spread wide, pelvic pair, dorsal along the back, twin-lobed tail
    fc0,fc1='#e58a2a','#ffd36a'
    for s in(1,-1):
        a=[on(1.42+.065*i,s*(1.86+.055*i))[0] for i in range(8)];tip=[a[i]+V(s*(1.10-.085*i),.42-.20*i,-.16-.135*i)*(1.10 if i<5 else .92) for i in range(8)];fin(Q,a,tip,fc0,fc1,rib='#b3521a',r=.034)
        a=[on(2.75+.07*i,s*(2.45+.03*i))[0] for i in range(6)];tip=[a[i]+V(s*(.66-.05*i),-.10-.055*i,-.10-.13*i) for i in range(6)];fin(Q,a,tip,fc0,fc1,rib='#b3521a',r=.026)
    a=[];tip=[]
    for i in range(17):
        l=1.75+i*.155;p,n_,t,x=on(l,0);h=.30+.62*math.sin(min(1,(i+1.5)/7)*math.pi/2)*(1-.50*max(0,(i-5)/11));a.append(p-n_*.05);tip.append(p+n_*h+t*h*.55)
    fin(Q,a,tip,'#d9542a','#ffc94f',rib='#a8321a',r=.030)
    p,R,_,_=Fr[-1];t=R[:,1];b=R[:,2];a=[];tip=[]
    for i in range(17):
        u=(i-8)/8;ln=1.12+.62*abs(u)**1.4;d_=unit(t*math.cos(u*1.02)+b*0+V(1,0,0)*math.sin(u*1.02)*1.0);a.append(p-t*.10+V(1,0,0)*u*.14);tip.append(p+d_*ln+V(0,0,-.10*abs(u)-.10*math.cos(u*6)))
    fin(Q,a,tip,'#d9542a','#ffc94f',rib='#a8321a',r=.034)

    ms=fuse(sc)[0];w['extra'].append(ms);A=Metal('arch');aureole(A,Frame((0,4.55,.02)),1.18,2.05,15,h=.38)
    w['L']=[x for x in w['L']];return finish('matsya',w,calm_top(d,cr),Hd.at(0,-.22,-.14),[(H,.030,3000),(Q,0,0),(A,0,0)],shade=[S])
def durga():
    """The goddess herself, one foot folded and one hanging, eight arms with the gods' weapons."""
    skin='#eba974';o=dict(skin=skin,silk='#c2142f',blouse='#0f7a52',border='#eeb02c',sash='#eeb02c',fem=1,legs='ride',pelvis=(0,2.30,0),bulk=.80,head=.98,crot=(-.03,0,0),hrot=(.03,-.05,0),neck=(0,1.02,.10),garland=['#c3222f','#f7efdc','#f29a1f'],rows=2,sw=.98,nail='#c3222f',tb=5600,
        arms=[dict(s=1,hand=(1.02,1.18,-.10),pole=(1,-.7,-.3),palm=(-1,0,0),point=(0,.42,1),hold='sword',len=1.55,dy=.10,dz=-.16),dict(s=-1,hand=(-1.02,1.18,-.10),pole=(-1,-.7,-.3),palm=(0,0,1),point=(-.05,1,.05),grip='point',hold='chakra',dy=.10,dz=-.16,gs=1.05),
              dict(s=1,hand=(1.46,.50,.10),pole=(.7,-1,-.4),palm=(0,.1,1),point=(.25,1,.10),grip='point',hold='conch',dy=.03,dz=-.08,gs=1.0),dict(s=-1,hand=(-1.52,.60,.0),pole=(-.7,-1,-.4),palm=(0,0,1),point=(-1,.05,.15),hold='bow',dy=.03,dz=-.08),
              dict(s=1,hand=(1.36,-.26,.42),pole=(.6,-1,-.5),palm=(-.3,0,1),point=(1,.12,.30),grip='grip',dy=-.03,dz=.0),dict(s=-1,hand=(-1.34,-.26,.40),pole=(-.6,-1,-.5),palm=(0,0,1),point=(-.86,-.52,.15),hold='mace',len=.80,gs=.86,dy=-.03,dz=.0),
              dict(s=1,hand=(.72,-.20,.86),pole=(.8,-1,-.2),palm=(0,.12,1),point=(.08,1,0),grip='open',mark=1,size=1.02,dy=-.06,dz=.08),dict(s=-1,hand=(-.78,-.44,.80),pole=(-.8,-1,-.2),palm=(1,0,0),point=(0,.40,1),hold='lotus',gs=1.0,dy=-.06,dz=.08)])
    w=idol(o);Hd=w['Hd'];C=w['C'];G=w['G'];d=calm(Hd,skin,seed=9,young=1,lip='#c3202f');cr=crown(Hd,'spire')
    # nose ring and a red parting under the crown
    G.use(Hd);G.ring((-.075,-.165,.425),.050,.010,rot(math.pi/2,0,0),n=12);G.use(WORLD)
    # trident: a long shaft across her body, held in the lower right hand
    t=w['arms'][4]['_hf'].at(0,.27,.09);ax=unit(V(.12,1,.10));T=Metal('trishul');lo,hi=t-ax*1.55,t+ax*1.95;T.cap(tuple(lo),tuple(hi),.040,.040,seg=8);F=Frame(hi,along(ax));T.use(F);T.ell((0,0,0),(.09,.08,.09));T.ring((0,.08,0),.07,.028);T.use(F.child((0,.10,0)));T.leaf(.11,.86,GEMS[0],d=.045,back=True);T.use(F)
    for s in(1,-1):T.curve([(0,.08,0),(s*.22,.12,0),(s*.31,.34,0),(s*.28,.52,0)],[.044,.048,.042,.034],9,seg=6);T.use(F.child((s*.28,.49,0),rot(0,0,-s*.05)));T.leaf(.072,.34,d=.03,back=True);T.use(F)
    T.use(WORLD)
    # long hair and the sari's end falling from her left shoulder
    X=w['X'];q=np.concatenate([w['skinq'],w['K'].arr((0,))])
    for i in range(9):
        k=(i-4)*.070;st=[C.at(-.44+k*.45,.50,-.10),C.at(-.42+k*.55,.62,.9),C.at(-.16+k*.95,.16,1.3),C.at(.10+k*1.2,-.22,1.3),C.at(.30+k*1.1,-.56,1.2),C.at(.62+k*.6,-.70,.6)];pts=spline(st,18);dr=np.array([unit(V(0,-.55,-1)) if j<5 else C.dir(0,0,-1) for j in range(len(pts))]);pp,h=land(q,pts,dr);ok=(norm(pp-C.pos,axis=1)<1.05);pp=pp[ok];h=h[ok];X.chain([tuple(x) for x in pp+h*.026],.050,k=.03,col=(o['silk'] if i%2 else mix(o['silk'],'#ff8a6a',.22)) if abs(i-4)<4 else o['border'])
    for i in range(6):
        k=(i-2.5)*.075;X.curve([C.at(-.42+k*.5,.48,-.04),C.at(-.50+k,.30,-.44),C.at(-.54+k*1.4,-.45,-.56),C.at(-.60+k*1.8,-1.25-.05*(i%2),-.66)],[.035,.045,.050,.048],16,k=.03,flat=.7,col=o['silk'] if 0<i<5 else o['border'])
    H=d['H']
    for j in range(13):
        a=(j-6)/6*1.35;b=Hd.at(.34*math.sin(a),-.10,-.12-.25*math.cos(a));H.use(WORLD).curve([b,C.at(.46*math.sin(a),.22,-.30-.14*math.cos(a)),C.at(.56*math.sin(a),-.42,-.34-.16*math.cos(a)),C.at(.50*math.sin(a),-1.02-.06*(j%3),-.36-.16*math.cos(a))],[.085,.095,.085,.015],16,k=.025,amp=.010,freq=4,twist=16,phase=j)
    A=Metal('arch');aureole(A,Frame((0,4.35,-.62)),1.36,2.15,19,h=.46,inner=1)
    return finish('durga',w,calm_top(d,cr),Hd.at(0,-.22,-.14),[(T,0,0),(A,0,0)])
