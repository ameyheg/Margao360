"""Narsimha tearing Hiranyakashipu, ten-headed Ravana, and Durga's roaring tiger."""
from kit import *
from metal import Metal,solid
from body import *
from head import face,crown,leaf,calm,BLACK,GEMS
import dress as Dr, demon as De
def M(l,h=0,n=0,mat='paint'):
    if isinstance(l,Metal):return solid(l)[0]
    return build(l,h,int(n),mat)
def lion_head(F,skin='#e08a1e',light='#ffdf9a',mane=('#8a2f10','#d9641a','#f0a52c'),roar=1.,stripes=None,maned=True,seed=3,nose='#7a2320',scalewhisk=1.):
    """Big cat's head, mouth wide open. Unit: half the skull width is about .42."""
    rg=np.random.default_rng(seed);dark='#1d0d0a'
    S=Layer('cat',skin,k=.05,tau=.03).use(F);E=Metal('cateyes','#f7e58a','paint').use(F);T=Metal('catteeth','#f6ecd0','paint').use(F);H=Layer('mane',mane[0],k=.02,tau=.02).use(F);W=Layer('catmaw','#6d0c16',k=.03,tau=.02).use(F)
    S.ell((0,.12,-.04),(.41,.37,.42),k=.08).ell((0,.0,.18),(.30,.25,.26),k=.10)
    S.ell((0,-.02,.42),(.215,.135,.21),k=.07)                       # muzzle bridge
    S.cap((0,.20,.30),(0,.07,.56),.115,.105,k=.06)
    for s in(1,-1):
        S.ell((s*.115,-.065,.545),(.125,.105,.125),k=.05,col=light);S.ell((s*.27,-.05,.27),(.15,.14,.17),k=.07)
        S.cap((s*.065,.205,.405),(s*.31,.335,.21),.078,.052,k=.045);S.cap((s*.05,.12,.50),(s*.13,.16,.44),.032,.028,k=.035)
        for j in range(3):S.cap((s*.075,.115-.045*j,.565+.022*j),(s*.155,.075-.045*j,.505+.018*j),.020,.014,k=.022)
        S.ell((s*.185,.135,.375),(.095,.066,.09),op=1,k=.04)
        c=V(s*.182,.130,.300);E.ell(c,.098,seg=(14,8));d=unit(V(-s*.02,-.02,1));f0=along(d,(0,1,0));E.ell(c+d*.075,(.056,.028,.056),f0,col='#e8a010',seg=(10,4));E.ell(c+d*.086,(.022,.026,.036),f0,col='#0a0505',seg=(8,4));E.ell(c+d*.106+V(-.018,.026,0),.010,col='#ffffff',seg=(5,3))
        for pts,r in(([(-.105,-.045),(-.055,.022),(.02,.050),(.105,.062)],.032),([(-.105,-.045),(-.03,-.066),(.05,-.046),(.105,.062)],.026)):
            S.curve([c+V(s*x,y,math.sqrt(max(.112**2-x*x-y*y,.001))) for x,y in pts],r,9,k=.014,col=dark)
        S.curve([(s*.10,.10,.46),(s*.13,.02,.50),(s*.17,-.03,.50)],[.018,.012],5,k=.02,col=dark)
        S.ell((s*.24,.06,.33),(.07,.05,.05),op=2,col=light,tau=.02);S.ell((s*.20,.285,.36),(.075,.030,.07),rot(0,0,s*.45),op=2,col=light,tau=.012)
        ear=Frame(F.at(s*.33,.42,-.06),F.R@rot(-.1,s*.35,-s*.55),F.scale);S.use(ear);S.ell((0,.04,0),(.135,.155,.055),k=.04);S.ell((0,.05,.055),(.085,.10,.045),op=1,k=.02,col='#5a2416');S.use(F)
        for j in range(3):
            S.ell((s*(.10+.045*j),-.04-.028*j,.655-.022*j),.011,op=2,col=dark,tau=.004)
        for j in range(4):T.curve([(s*(.13+.03*j),-.045-.02*j,.62-.03*j),(s*(.34+.05*j),-.03-.045*j,.66-.05*j),(s*(.56+.04*j)*scalewhisk,-.06-.07*j,.56-.05*j)],[.007,.002],4,col='#fff6df',seg=3)
    S.ell((0,.035,.625),(.085,.052,.055),k=.02,col=nose);S.cap((0,.0,.665),(0,-.10,.660),.014,.012,op=1,k=.015,col=dark)
    for s in(1,-1):S.ell((s*.045,.018,.670),(.022,.013,.02),op=1,k=.006,col='#200808')
    S.ell((0,-.27,.38),(.185,.135,.30),op=1,k=.03,col='#7d101a')
    S.box((0,-.62,.30),(.6,.33,.50),.02,op=1,k=.03,col='#7d101a')
    W.ell((0,-.22,.16),(.215,.235,.24)).cap((0,-.155,.10),(0,-.135,.52),.13,.10,flat=.5,front=(0,1,0),col='#8a1a22')
    for i in range(6):T.ell(((i-2.5)*.038,-.165,.618-1.2*((i-2.5)*.038)**2),(.017,.034,.017),seg=(6,3))
    for s in(1,-1):
        T.curve([(s*.135,-.145,.595),(s*.150,-.27,.625),(s*.138,-.375,.605)],[.040,.028,.004],5,seg=6)
        for j in range(3):T.ell((s*(.17+.012*j),-.17,.49-.08*j),(.025,.045-.006*j,.03),seg=(6,3))
    J=Layer('catjaw',skin,k=.05,tau=.03).use(F);TJ=Metal('catlow','#f6ecd0','paint').use(F);G=Layer('cattongue','#d2394a',k=.03,tau=.02).use(F)
    J.cap((0,-.56,.12),(0,-.585,.46),.165,.115,flat=.72,front=(0,1,0),k=.07);J.ell((0,-.62,.50),(.12,.075,.095),k=.05,col=light)
    for s in(1,-1):J.cap((s*.255,-.18,.04),(s*.17,-.52,.26),.105,.10,k=.08);J.curve([(s*.215,-.24,.26),(s*.20,-.42,.36),(s*.135,-.505,.52),(0,-.525,.58)],[.030,.034,.030],10,k=.02,col='#5a1712')
    J.ell((0,-.42,.30),(.150,.125,.30),op=1,k=.03,col='#7d101a')
    for i in range(6):TJ.ell(((i-2.5)*.034,-.485,.555-1.2*((i-2.5)*.034)**2),(.015,.03,.015),seg=(6,3))
    for s in(1,-1):
        TJ.curve([(s*.115,-.50,.525),(s*.132,-.40,.560),(s*.122,-.325,.548)],[.034,.024,.004],5,seg=6)
        for j in range(2):TJ.ell((s*(.145+.01*j),-.455,.42-.09*j),(.023,.04,.028),seg=(6,3))
    G.curve([(0,-.48,.10),(0,-.465,.34),(0,-.50,.56),(0,-.58,.66),(0,-.665,.665)],[.09,.098,.085,.066,.03],12,flat=.40,front=(0,1,.6));G.curve([(0,-.425,.30),(0,-.46,.56),(0,-.56,.70)],[.012,.01],7,op=1,k=.03,col='#97202e')
    if stripes:
        Sq=S.arr();pj=lambda P_:[tuple(F.R.T@(x-F.pos)/F.scale) for x in land(Sq,np.array([F.at(V(0,.05,.02)+unit(V(*p)-V(0,.05,.02))*1.3) for p in P_]),np.array([-F.dir(unit(V(*p)-V(0,.05,.02))) for p in P_]))[0]]
        for s in(1,-1):
            for j,(a,b,c) in enumerate((((.07,.33,.36),(.16,.40,.27),(.27,.42,.12)),((.05,.42,.27),(.14,.49,.13),(.22,.49,-.02)),((.36,.17,.24),(.42,.14,.12),(.44,.08,.0)),((.33,.02,.30),(.41,-.04,.18),(.42,-.10,.04)),((.30,-.10,.27),(.37,-.18,.16),(.36,-.24,.04)))):
                S.curve(pj([(s*x,y,z) for x,y,z in(a,b,c)]),[.022,.036,.012],6,op=2,col=stripes,tau=.012)
            J.curve([(s*.29,-.30,.10),(s*.26,-.42,.18),(s*.19,-.55,.22)],[.02,.03,.01],6,op=2,col=stripes,tau=.012)
        for j in range(4):
            z_=.02-.13*j;S.curve(pj([(-.40,.10,z_),(-.24,.34,z_-.03),(0,.45,z_-.05),(.24,.34,z_-.03),(.40,.10,z_)]),[.010,.034,.040,.034,.010],10,op=2,col=stripes,tau=.012)
        S.curve(pj([(0,.34,.40),(0,.42,.30),(0,.47,.18)]),[.022,.026,.012],6,op=2,col=stripes,tau=.012)
    H.ell((0,.03,-.22),(.40,.42,.24),k=.05)
    if maned:
        for row,(cnt,r0,ln,z0,up) in enumerate(((21,.40,.40,.02,.30),(23,.40,.60,-.12,.10),(19,.36,.80,-.26,-.18))):
            for j in range(cnt):
                a=(j+.5*(row%2))/cnt*2*math.pi;cx,cy=math.sin(a),math.cos(a);b=V(cx*r0,.06+cy*r0*.95,z0);L=ln*(1+.18*rg.uniform(-1,1))*(1.0+.45*max(0,-cy));wv=rg.uniform(-.09,.09);t=V(-cy,cx,0)
                P=[b,b+V(cx,cy,up)*L*.35+t*wv*.4,b+V(cx,cy-.18,up*.3-.1)*L*.70-t*wv*.7,b+V(cx,cy-.42,-.12)*L+t*wv]
                H.curve(P,[.085,.080,.055,.010],9,k=.016,amp=.007,freq=4,twist=20,phase=rg.uniform(0,6),col=mane[(j+row)%3])
        for j in range(9):
            u=(j-4)/4;b=V(u*.24,-.52,.18+.16*(1-u*u));H_=H;L=.42*(1-.3*abs(u));J.curve([b,b+V(u*.05,-L*.5,.06),b+V(u*.12,-L,.0)],[.062,.048,.010],7,k=.016,amp=.006,freq=4,twist=20,col=mane[j%3])
    return dict(S=S,E=E,T=T,H=H if maned else None,W=W,J=J,TJ=TJ,G=G)
def heads_mesh(d,hs,t=1.):
    top=[M(d['S'],.0135*hs,3000*t),M(d['E']),M(d['T']),M(d['W'],.03*hs,160)]
    if d['H']:top.append(M(d['H'],.017*hs,4200*t))
    return top,[M(d['J'],.014*hs,1500*t),M(d['TJ']),M(d['G'],.014*hs,240)]
def warrior(o,h_fn=None):
    """Body only, reusing the effigy builder's pieces. Returns layers and frames."""
    skin=o['skin'];vein=mix(skin,o.get('veincol','#3a0f12'),o.get('vein',.22));nail=o.get('nail','#1d1210');m=o.get('bulk',1.)
    P=Frame(o['pelvis'],o['PR'] if 'PR' in o else rot(*o.get('prot',(0,0,0))));C=Frame(P.at(o.get('spine',(0,.98,0))),P.R@(o['CR'] if 'CR' in o else rot(*o['crot'])));Hd=Frame(C.at(o.get('neck',(0,.98,.12))),C.R@(o['HR'] if 'HR' in o else rot(*o['hrot'])),.98*o.get('head',1.))
    B=Layer('body',skin,k=.05,tau=.03);N=Metal('nails',nail,'paint');G=Metal('gold');K=Layer('silk',o['silk'],k=.05,tau=.012);X=Layer('sash',o['sash'],k=.03,tau=.012)
    ab=torso(B,P,C,m,o.get('belly',0.));neck(B,C,Hd,m)
    for s in(1,-1):B.ell(C.at(s*.30*m,.055,.385),(.05,.05,.03),op=2,col=mix(skin,'#2a0a08',.45),tau=.012)
    legs=[]
    for s,side in((1,'L'),(-1,'R')):
        A,toe=o['foot'+side];A=np.asarray(A,float)+V(0,.20+o.get('lift'+side,0),0);H=P.at(s*.25*m,-.12,.02);KN,A=ik(H,A,1.,1.,o.get('knee'+side,(s*.5,0,1)));leg(B,H,KN,A,toe,m,N,nail,vein,o.get('pitch'+side,0.));legs.append((H,KN,A));Dr.anklets(G,KN,A,(toe[0],0,toe[2]))
    Dr.dhoti(K,G,P,legs,o['silk'],o['border'],o.get('length',.95),o.get('flow',0.))
    Dr.sash(X,P,.50*m,.40*m,o['sash'],o['border'],o.get('tails',((1,.42,1.05),(-1,.30,.9))),.12,trim=G);Dr.waistband(G,P,None,.525*m,.425*m,GEMS[0])
    W=Metal('flowers','#f0a21c','paint') if o.get('garland') else None;Dr.neckwear(G,B.arr(),C,o.get('rows',2),garland=(W,o['garland']) if W else None)
    extra=[];move={}
    for a in o['arms']:
        s=a['s'];S=C.at(s*.74*m,.31+a.get('dy',0),-.02+a.get('dz',0));hp=C.at(a['hand']) if a.get('local',True) else V(*a['hand']);E,W_=ik(S,hp,.86,.82,C.dir(a['pole']) if a.get('local',True) else a['pole']);d=(lambda v:C.dir(v)) if a.get('local',True) else (lambda v:V(*v))
        if a.get('moves'):
            L=Layer('armskin',skin,k=.05,tau=.03);NN=Metal('armnail',nail,'paint');GG=Metal('armgold');B.ell(S-C.dir(s*.10,0,0),(.24,.26,.24),k=.08);bag=[];move[a['moves']]=(S,[L,NN,GG],bag)
        else:L,NN,GG,bag=B,N,G,extra
        f=bend(S,E,W_,d(a['pole']));arm(L,S,E,W_,d(a['pole']),m*a.get('m',1.),vein if o.get('vein',1) else None);hf,_=hand(L,W_,d(a['point']) if 'point' in a else unit(W_-E),d(a['palm']),a.get('size',1.12),a.get('grip','grip'),nail,s,NN,GG)
        Dr.cuff(GG,E,W_,.128,.112,.62,.93,f,leafy=a.get('leafy',True));Dr.armlet(GG,S,E,.52,.215*m*a.get('m',1.),f)
        if a.get('plate',False):Dr.shoulderplate(GG,S,C.dir(s,0,0),unit(C.dir(s*.25,1,0)),C.dir(0,0,1))
        if a.get('hold'):
            w=a['hold'];c=hf.at(0,.27,.09);ax=hf.R[:,0]*(-s if not a.get('flip') else s);F=Frame(c,along(ax,hf.R[:,1]))
            if a.get('roll'):F=Frame(c,F.R@rot(0,a['roll'],0))
            if w=='sword':bag+=De.weapon_sword(F,a.get('len',1.7),G=GG)
            if w=='mace':bag+=De.mace(GG,F,a.get('len',1.1),.30)
            if w=='trident':bag+=De.trident(GG,F,a.get('up',1.5),a.get('down',.9))
            if w=='axe':bag+=De.axe(GG,F,a.get('up',1.1),a.get('down',.6))
        if a.get('chakra') or a.get('conch'):
            tip=hf.at(0,.55,.0)
            if a.get('chakra'):
                R_=along(C.dir(0,0,1),C.dir(0,1,0));GG.use(Frame(tip+V(0,.18,0),R_));GG.ring((0,0,0),.24,.035,n=20);GG.ring((0,0,0),.10,.03);GG.ell((0,0,0),(.06,.05,.06),col=GEMS[0])
                for j in range(12):a_=j*math.pi/6;GG.cap((.25*math.sin(a_),0,.25*math.cos(a_)),(.36*math.sin(a_+.22),0,.36*math.cos(a_+.22)),.036,.003);GG.cap((.08*math.sin(a_),0,.08*math.cos(a_)),(.22*math.sin(a_),0,.22*math.cos(a_)),.014,.014)
                GG.use(WORLD)
            else:
                Q=Metal('conch','#f7efe0','paint');Q.use(Frame(tip+V(0,.10,0),C.R@rot(0,0,.15)));Q.ell((0,.05,0),(.15,.17,.14),seg=(12,7));Q.cap((0,-.05,0),(.02,-.34,0),.10,.02,seg=8)
                for j in range(4):Q.ring((0,.14+.05*j,0),.105-.024*j,.026,col='#f0d9b0');
                Q.ell((.0,.0,.10),(.05,.12,.06),col='#d98f86',seg=(8,5));Q.cap((0,.30,0),(0,.42,0),.03,.003,col='#d9a02c');Q.use(WORLD);extra.append(solid(Q)[0])
    return dict(P=P,C=C,Hd=Hd,B=B,N=N,G=G,K=K,X=X,W=W,extra=extra,move=move,skin=skin)
def meshes(w,t=1.):
    r=[M(w['B'],.024,5200*t),M(w['K'],.025,2600*t),M(w['X'],.023,1300*t),M(w['G']),M(w['N'])];
    if w['W']:r.append(M(w['W']))
    return r+w['extra']
def lays(w):return [w[k] for k in('B','N','G','K','X','W') if w[k] is not None]+[l for m in w['move'].values() for l in m[1]]
def movers(w,name,t=1.):
    out=[]
    for k,(S,(L,NN,GG),bag) in w['move'].items():out.append(dict(name=name+'.'+k,pivot=S,meshes=[M(L,.021,1500*t),M(NN),M(GG)]+bag))
    return out
def narsimha():
    # seated on the palace threshold, the demon king across his knees
    o=dict(skin='#d98a2b',silk='#c3271f',border='#f0c040',sash='#1a7a56',pelvis=(0,1.50,-.62),prot=(.02,0,0),crot=(.24,0,0),hrot=(-.10,0,0),bulk=1.06,vein=.15,veincol='#7a2a10',nail='#f6ead0',length=.80,
     footL=((.95,0,.42),(.45,0,1)),footR=((-.95,0,.42),(-.45,0,1)),kneeL=(.55,.9,1),kneeR=(-.55,.9,1),tails=((1,.5,.7),(-1,.5,.7)),
     arms=[dict(s=1,local=False,hand=(.36,2.42,.62),pole=(1,.35,-.2),palm=(-.1,-1,-.1),point=(-.35,-.62,.45),grip='claw',size=1.25),dict(s=-1,local=False,hand=(-.36,2.40,.62),pole=(-1,.35,-.2),palm=(.1,-1,-.1),point=(.35,-.62,.45),grip='claw',size=1.25),
      dict(s=1,dy=.12,dz=-.16,hand=(1.36,1.26,-.10),pole=(1,-.6,-.3),palm=(-.2,0,1),point=(.05,1,0),grip='open',chakra=1,m=.92),dict(s=-1,dy=.12,dz=-.16,hand=(-1.36,1.26,-.10),pole=(-1,-.6,-.3),palm=(.2,0,1),point=(-.05,1,0),grip='open',conch=1,m=.92)])
    w=warrior(o);Hd=Frame(w['C'].at(0,1.02,.20),w['C'].R@rot(-.02),1.12);d=lion_head(Hd,seed=4);cr=crown(Frame(Hd.at(0,.14,-.06),Hd.R,Hd.scale*.92),'spire')
    # Hiranyakashipu: laid across the lap, head hanging on one side
    Rv=np.stack([V(0,0,1),V(1,0,0),V(0,1,0)],1)  # his up -> +x, his front -> +y, his left -> +z
    v=dict(skin='#7b8794',silk='#5b2a86',border='#e0a431',sash='#c9780f',veincol='#20304a',vein=.25,pelvis=(-.32,1.86,.46),PR=Rv@rot(-.05),CR=rot(-.34),HR=rot(-.55),bulk=.92,length=.82,rows=1,
     footL=((-1.72,.30,.86),(-1,0,.4)),footR=((-1.62,.12,.26),(-1,0,-.1)),kneeL=(-.35,1,.3),kneeR=(-.30,1,0),tails=((1,.3,.5),),
     arms=[dict(s=1,local=False,hand=(1.02,1.26,1.18),pole=(.2,.5,1),palm=(0,-.4,1),point=(.3,-1,.3),grip='claw'),dict(s=-1,local=False,hand=(.95,2.62,-.12),pole=(1,.2,-.3),palm=(-.8,.2,.4),point=(-.25,1,.2),grip='claw')])
    u=warrior(v);uh=face(u['Hd'],v['skin'],dict(iris='#c9320f',seed=9,tongue=.7));uc=crown(u['Hd'],'dome')
    # broken pillar he burst from, and the threshold
    Q=Metal('pillar','#b9a88c','paint');GQ=Metal('pillargold')
    Q.box((0,.52,-.68),(1.02,.52,.52),col='#8a3a2c');Q.box((0,1.08,-.66),(1.10,.06,.60),col='#a5482f');Q.box((0,.09,-.30),(1.75,.09,1.12),col='#6d2c22')
    GQ.box((0,1.02,-.655),(1.13,.022,.62));GQ.box((0,.185,-.30),(1.77,.018,1.13))
    for s in(1,-1):
        for i in range(5):
            Q.drum((s*1.62,.35+.52*i,-1.52),.40,.26,.05,rot(0,i*.4,s*.03*i),col='#c4b190' if i%2 else '#b09c7c',n=12)
        top=2.90;rg=np.random.default_rng(5)
        for j in range(7):a=j*2*math.pi/7+rg.uniform(-.3,.3);h=rg.uniform(.08,.30);Q.box((s*1.62+.22*math.sin(a),top+h*.5-.10,-1.52+.22*math.cos(a)),(.15,h,.12),R=rot(rg.uniform(-.25,.25),a,rg.uniform(-.3,.3)),col='#a8946f' if j%2 else '#c4b190')
        for y in(.62,1.66,2.7):GQ.ring((s*1.62,y,-1.52),.41,.035,n=18)
        for j in range(5):Q.ell((s*(1.35+.12*(j%3)),.12+.03*j,-.55+.42*j*.6),(.18,.12,.15),rot(j,j*2,j*3),col='#b09c7c',seg=(6,3))
    A=lays(w)+lays(u)+[l for l in d.values() if l]+[l for l in uh.values() if l is not None]+[cr,uc,Q,GQ]
    top,jaw=heads_mesh(d,1.12);top.append(M(cr))
    hs=.98;vt=[M(uh['S'],.014,2000),M(uh['H'],.017,1700),M(uh['E']),M(uh['T']),M(uh['lp'],.011,200),M(uh['M'],.03,100),M(uh['J'],.015,800),M(uh['jl'],.011,180),M(uh['TJ']),M(uh['J2'],.013,180),M(uc)]
    base=meshes(w)+meshes(u,.72)+[M(Q),M(GQ)]
    occlude(base+top+jaw+vt,A)
    print('narsimha tris',sum(len(m.f) for m in base+top+jaw+vt),'head',Hd.pos)
    return [dict(name='narsimha.body',pivot=V(0,0,0),meshes=base),dict(name='narsimha.head',pivot=Hd.at(0,-.25,-.15),meshes=top),dict(name='narsimha.jaw',parent='narsimha.head',pivot=Hd.at(0,-.14,0),meshes=jaw),dict(name='narsimha.foe',pivot=u['Hd'].at(0,-.22,-.14),meshes=vt)]
def ravana():
    o=dict(skin='#9a5a34',silk='#7a1030',border='#f0b93a',sash='#123f7a',pelvis=(0,1.92,-.05),prot=(.02,0,0),crot=(.10,0,0),hrot=(-.06,0,0),bulk=1.16,garland=None,rows=3,
     footL=((.80,0,.42),(.45,0,1)),footR=((-.80,0,-.05),(-.6,0,1)),
     arms=[dict(s=1,hand=(1.32,.92,.42),pole=(1,-.5,-.3),palm=(-1,0,.1),point=(-.05,.35,1),hold='sword',moves='arm',len=1.7,plate=True),dict(s=-1,hand=(-1.32,.62,.62),pole=(-1,-.5,-.3),palm=(1,0,.2),point=(0,.3,1),hold='trident',up=1.5,down=1.4,plate=True),
      dict(s=1,dy=-.24,dz=-.12,hand=(1.46,.02,.62),pole=(1,-.6,-.4),palm=(-1,0,.1),point=(.1,.2,1),hold='mace',m=.9,len=.9),dict(s=-1,dy=-.24,dz=-.12,hand=(-1.40,-.22,.66),pole=(-1,-.6,-.4),palm=(1,0,.1),point=(0,.1,1),hold='axe',m=.9,up=.9,down=.5,roll=1.2),
      dict(s=1,dy=-.40,dz=-.02,hand=(1.0,-.62,.80),pole=(1,-.4,-.6),palm=(-.5,-.6,.5),point=(.2,.2,1),grip='claw',m=.86),dict(s=-1,dy=-.40,dz=-.02,hand=(-.62,-.52,.98),pole=(-1,-.4,-.6),palm=(.6,-.4,.5),point=(.35,.1,1),grip='claw',m=.86)])
    w=warrior(o);Hd=w['Hd'];d=face(Hd,o['skin'],dict(iris='#b8380e',seed=12,mark='#f3e6c8',tongue=.0,tusk=.45,ear=.6));cr=crown(Hd,'spire')
    # nine more heads in a row, lighter copies: five on one side, four on the other
    others=[];H2=[]
    x0,step=.0,.78
    slots=[(1,1),(2,1),(3,1),(4,1),(5,1),(1,-1),(2,-1),(3,-1),(4,-1)]
    base=meshes(w)
    def one(F,seed,full):
        d_=face(F,o['skin'],dict(iris='#b8380e',seed=seed,mark='#f3e6c8',tongue=.0,tusk=.45,ear=.6,wild=.55 if not full else 1.));c_=crown(F,'dome',lite=True);return d_,c_
    F0=Frame((0,0,0),None,.70);d2,c2=one(F0,14,False)
    lay2=[l for l in d2.values() if l is not None]+[c2];hs=.70
    m2=[M(d2['S'],.0145*hs,900),M(d2['H'],.022*hs,620),M(d2['E']),M(d2['T']),M(d2['lp'],.012*hs,120),M(d2['M'],.035*hs,60),M(d2['J'],.017*hs,420),M(d2['jl'],.012*hs,110),M(d2['TJ']),M(c2)]
    occlude(m2,lay2,size=.8)
    top=[M(d['S'],.013,2600),M(d['H'],.015,2400),M(d['E']),M(d['T']),M(d['lp'],.010,240),M(d['M'],.03,120),M(cr)];jaw=[M(d['J'],.013,1200),M(d['jl'],.010,200),M(d['TJ']),M(d['J2'],.012,120)]
    mv=movers(w,'ravana')
    occlude(base+top+jaw+[m for p in mv for m in p['meshes']],lays(w)+[l for l in d.values() if l is not None]+[cr])
    print('ravana tris',sum(len(m.f) for m in base+top+jaw),'side head',sum(len(m.f) for m in m2),'head',Hd.pos)
    return [dict(name='ravana.body',pivot=V(0,0,0),meshes=base),dict(name='ravana.head',pivot=Hd.at(0,-.22,-.14),meshes=top),dict(name='ravana.jaw',parent='ravana.head',pivot=Hd.at(0,-.16,-.02),meshes=jaw),dict(name='ravana.side',pivot=V(0,-.15,-.10),meshes=m2)]+mv
def tiger():
    """Durga's mount, striding and roaring. Back height about 2.3 m."""
    fur,light,ink='#e27a1b','#fbe3b4','#1c0f0c';B=Layer('tiger',fur,k=.12,tau=.05);N=Metal('claws','#efe3c6','paint')
    B.ell((0,1.62,.62),(.60,.66,.72),k=.2).ell((0,1.60,-.30),(.50,.52,.90),k=.2).ell((0,1.58,-1.10),(.53,.60,.62),k=.2).cap((0,1.90,.95),(0,2.36,1.46),.50,.47,k=.2)
    B.ell((0,1.22,.10),(.36,.30,1.05),op=2,col=light,tau=.14);B.ell((0,1.45,1.35),(.34,.44,.34),op=2,col=light,tau=.12)
    legs=[((.36,1.50,.86),(.40,1.02,1.18),(.40,.55,1.02),(.42,.16,1.18),1),((-.36,1.50,.72),(-.40,1.00,.58),(-.40,.52,.42),(-.42,.16,.40),1),((.33,1.42,-1.16),(.38,.98,-.88),(.38,.60,-1.32),(.40,.16,-1.16),0),((-.33,1.42,-1.24),(-.38,1.00,-1.10),(-.38,.62,-1.68),(-.40,.16,-1.74),0)]
    for H,K,A,F_,fr in legs:
        H,K,A,F_=map(np.array,(H,K,A,F_));B.ell(H+V(0,.05,0),(.27,.46,.36),k=.14);B.cap(H,K,.27,.175,k=.10);B.cap(K,A,.165,.120,k=.07);B.cap(A,F_+V(0,.05,-.02),.122,.125,k=.06);B.ell(F_+V(0,-.02,.10),(.17,.125,.22),k=.06)
        for i in range(4):
            x=(i-1.5)*.088;p=F_+V(x,-.055,.27-.03*abs(i-1.5));B.ell(p,(.055,.070,.085),k=.02,col=mix(fur,light,.35));N.cap(p+V(0,-.005,.06),p+V(0,-.055,.135),.022,.003)
    # tail
    B.curve([(0,1.78,-1.62),(.10,1.62,-2.10),(.34,1.40,-2.42),(.66,1.52,-2.60),(.82,1.90,-2.58),(.74,2.22,-2.44)],[.125,.10,.088,.085,.088,.075],26,k=.05)
    # stripes wrap the body; drawn as paint
    coat=B.arr()
    for i in range(13):
        z=-1.62+.225*i;w=.046+.014*(i%3)
        for s in(1,-1):
            ph=.10*math.sin(i*2.1);st=[];dr=[]
            for a in np.linspace(.06,2.00+.25*(i%2),9):st.append((s*1.5*math.sin(a),1.60+1.5*math.cos(a),z+ph*math.sin(a*2.2)+.08*a));dr.append((-s*math.sin(a),-math.cos(a),0))
            pts=[tuple(p_) for p_ in land(coat,st,np.array(dr))[0]]
            B.curve(pts,[.014,w,w*1.15,w,.012],16,op=2,col=ink,tau=.022)
            if i%2:B.curve([(x_*1.0,y_-.03,z_+.10) for x_,y_,z_ in pts[3:7]],[.01,w*.7,w*.7,.01],7,op=2,col=ink,tau=.02)
    for H,K,A,F_,fr in legs:
        s=1 if H[0]>0 else -1
        for j,t in enumerate((.10,.36,.62,.88)):
            c=np.array(H)*(1-t)+np.array(K)*t;an=np.linspace(-1.25,1.25,7);dd=np.array([(s*math.cos(a),.10*math.sin(3*a+j),math.sin(a)) for a in an]);p_,_g=land(coat,c+dd*.9,-dd)
            B.curve([tuple(x) for x in p_],[.010,.042,.040,.010],9,op=2,col=ink,tau=.02)
        for t in(.30,.62):
            c=np.array(K)*(1-t)+np.array(A)*t;dd=np.array([(s*math.cos(a),0,math.sin(a)) for a in np.linspace(-1.7,1.7,7)]);p_,_g=land(coat,c+dd*.5,-dd);B.curve([tuple(x) for x in p_],[.008,.032,.008],9,op=2,col=ink,tau=.018)
    P_=spline([(0,1.78,-1.62),(.10,1.62,-2.10),(.34,1.40,-2.42),(.66,1.52,-2.60),(.82,1.90,-2.58),(.74,2.22,-2.44)],30)
    for j in range(3,30,4):B.ell(P_[j],(.13,.13,.13),op=2,col=ink,tau=.02,paint=1)
    B.ell(P_[-1],(.14,.17,.14),op=2,col=ink,tau=.02)
    Hd=Frame((0,2.44,1.72),rot(-.12,.0,0),1.28);d=lion_head(Hd,fur,light,stripes=ink,maned=False,seed=6,nose='#a8483f');
    # cheek ruff
    R=Layer('ruff',light,k=.03,tau=.03).use(Hd)
    for s in(1,-1):
        for j in range(20):
            back=j%2;a=.95+(j//2)*.165+.08*back;b=V(s*.36*math.sin(a),.05+.40*math.cos(a),.03-.15*back);R.curve([b,b+V(s*.13*math.sin(a),.13*math.cos(a)-.03,.0),b+V(s*.20*math.sin(a),.20*math.cos(a)-.10,-.03)],[.085,.065,.010],6,k=.02,amp=.005,freq=4,twist=20,col=(light if j%4 else ink) if not back else (fur if j%3 else ink))
    G=Metal('tigergold');q=B.arr()
    # collar with bells
    for i in range(22):
        a=i*2*math.pi/22;st=V(1.1*math.sin(a),2.02+.95*math.cos(a)*.75,1.18-.28*math.cos(a));c0=V(0,2.02,1.14);p,g=land(q,[st],c0-st);G.ell(p[0]+g[0]*.02,.05,col=GEMS[i%2] if i%2 else None)
        if math.cos(a)<.2:G.ell(p[0]+g[0]*.05+V(0,-.10,0),(.045,.055,.045))
    # saddle cloth
    C=Layer('saddle','#0b6b5a',k=.03,tau=.012)
    zs=np.linspace(-.74,.40,9)
    for i in range(19):
        a=(i-9)*.142;st=[(1.5*math.sin(a),1.60+1.5*math.cos(a),z) for z in zs];p_,g_=land(q,st,V(-math.sin(a),-math.cos(a),0));C.chain([tuple(x) for x in p_+g_*.02],.055,k=.05,col='#0b6b5a' if abs(i-9)<7 else '#e0a431')
        if i%2==0:
            for m_ in(0,-1):G.ell(p_[m_]+g_[m_]*.075,.036,col=GEMS[i%4] if i%4==0 else None)
        if abs(i-9)==9:
            for m_ in range(0,9):G.ell(p_[m_]+V(0,-.09,0)+g_[m_]*.05,(.032,.062,.032))
    top,jaw=heads_mesh(d,1.28,.95);top.append(M(R,.02,900));base=[M(B,.026,7500),M(N),M(G),M(C,.03,900)]
    occlude(base+top+jaw,[B,N,G,C,R]+[l for l in d.values() if l]);print('tiger tris',sum(len(m.f) for m in base+top+jaw))
    return [dict(name='tiger.body',pivot=V(0,0,0),meshes=base),dict(name='tiger.head',pivot=Hd.at(0,-.10,-.35),meshes=top),dict(name='tiger.jaw',parent='tiger.head',pivot=Hd.at(0,-.14,0),meshes=jaw)]
def ram():
    """Ram with the drawn bow. Chest to +z, aiming along +x."""
    o=dict(skin='#6fa3c4',silk='#e8a51c',border='#b3202c',sash='#c3271f',vein=0,nail='#e8c9b8',pelvis=(0,1.95,0),prot=(0,.12,0),crot=(-.02,.10,.06),hrot=(.0,1.02,.05),bulk=.86,head=.90,garland=['#f7efdc','#f7efdc','#d92b4b'],rows=2,
     footL=((.72,0,.18),(.9,0,.5)),footR=((-.62,0,-.10),(-.25,0,1)),kneeL=(.5,0,.7),
     arms=[dict(s=1,hand=(2.05,.50,.30),pole=(0,-1,-.2),palm=(0,0,1),point=(1,.12,.05),grip='grip'),dict(s=-1,hand=(-.18,.60,.52),pole=(-1,.12,-.35),palm=(.1,0,-1),point=(1,.05,.12),grip='pinch')])
    w=warrior(o);Hd=w['Hd'];d=calm(Hd,o['skin'],look=.6);cr=crown(Hd,'spire');G=w['G']
    b0=w['C'].at(2.05,.50,.30)+w['C'].dir(.30,.03,.09);s0=w['C'].at(-.18,.60,.52)+w['C'].dir(.28,.02,-.12);ax=unit(b0-s0);up=unit(V(0,1,0)-ax*ax[1])
    L=lambda u,v:tuple(b0+up*u+ax*v)
    Bw=Metal('bow','#8e1f1c','paint');Bw.curve([L(1.62,-.42),L(1.46,-.50),L(1.0,-.18),L(.42,.02),L(0,.04),L(-.42,.02),L(-1.0,-.18),L(-1.46,-.50),L(-1.62,-.42)],[.018,.034,.046,.052,.056,.052,.046,.034,.018],26,seg=7)
    for u,v in((1.24,-.34),(.72,-.06),(.24,.035),(-.24,.035),(-.72,-.06),(-1.24,-.34)):G.ell(L(u,v),(.066,.05,.066))
    for u in(1.62,-1.62):G.ell(L(u,-.42),.05);Bw.tube([L(u,-.42),tuple(s0)],.009,'#f3ead2',seg=3)
    Bw.tube([tuple(s0),tuple(b0+ax*.42)],.018,'#c89a4c',seg=5);G.cap(tuple(b0+ax*.40),tuple(b0+ax*.66),.055,.004)
    for j in range(3):Bw.box(tuple(s0+ax*.14),(.004,.05,.13),R=along(ax,up)@rot(0,j*2.1,0)@rot(math.pi/2),col='#c3222f')
    # quiver
    q0=w['C'].at(-.34,.30,-.46);qd=w['C'].dir(-.28,1,-.05);Bw.cap(tuple(q0-qd*.55),tuple(q0+qd*.42),.13,.16,col='#7a1f2a',seg=10);G.ring(tuple(q0+qd*.40),.165,.03,along(qd));G.ring(tuple(q0-qd*.3),.142,.02,along(qd))
    for j in range(5):e=V(math.sin(j*1.3)*.07,0,math.cos(j*1.3)*.07);Bw.cap(tuple(q0+qd*.4+e),tuple(q0+qd*.80+e*1.5),.012,.012,col='#c89a4c',seg=4);Bw.box(tuple(q0+qd*.74+e*1.4),(.045,.09,.006),R=rot(0,j,0),col='#f1e6d2' if j%2 else '#c3222f')
    base=meshes(w)+[M(Bw)];top=[M(d['S'],.012,2800),M(d['H'],.018,1500),M(d['E']),M(d['lp'],.008,260),M(cr)]
    occlude(base+top,lays(w)+list(d.values())+[cr,Bw]);print('ram tris',sum(len(m.f) for m in base+top),'head',Hd.pos)
    return [dict(name='ram.body',pivot=V(0,0,0),meshes=base+top)]
def prahlad():
    """The boy devotee, kneeling with folded hands."""
    o=dict(skin='#d79a68',silk='#e8a51c',border='#b3202c',sash='#c3271f',vein=0,nail='#e8c9b8',pelvis=(0,.95,-.10),prot=(.02,0,0),crot=(.02,0,0),hrot=(-.22,0,0),bulk=.72,head=1.06,spine=(0,.90,0),neck=(0,.92,.10),garland=['#f7efdc','#f29a1f'],rows=1,length=.75,
     footL=((.30,0,-.92),(.1,0,1)),footR=((-.30,0,-.92),(-.1,0,1)),liftL=.26,liftR=.26,pitchL=1.05,pitchR=1.05,kneeL=(.25,-1,.9),kneeR=(-.25,-1,.9),tails=((1,.4,.7),),
     arms=[dict(s=1,hand=(.10,.02,.66),pole=(1,-.7,-.2),palm=(-1,0,0),point=(-.10,1,.12),grip='open',leafy=False),dict(s=-1,hand=(-.10,.02,.66),pole=(-1,-.7,-.2),palm=(1,0,0),point=(.10,1,.12),grip='open',leafy=False)])
    w=warrior(o);Hd=w['Hd'];d=calm(Hd,o['skin'],seed=4);G=w['G'];G.use(Hd)
    G.ring((0,.29,-.03),.375,.035,rot(-.16),oval=1.06);G.use(Hd.child((0,.30,.36),rot(-.2)));G.leaf(.10,.30,GEMS[0],back=True);G.use(WORLD);d['H'].use(Hd).ell((0,.56,-.10),(.15,.15,.15),k=.05)
    base=meshes(w,.7)+[M(d['S'],.014,1800),M(d['H'],.022,900),M(d['E']),M(d['lp'],.010,160)];occlude(base,lays(w)+list(d.values()));print('prahlad tris',sum(len(m.f) for m in base));return [dict(name='prahlad.body',pivot=V(0,0,0),meshes=base)]
def momo():
    """Full-face Carnival mask for the prow, about 1.9 m tall."""
    F=Frame((0,0,0),None,1.);w,gd='#fbf3e6','#d9992a';S=Layer('mask',w,k=.05,tau=.012);G=Metal('maskgold');P=Metal('maskpaint','#c2163c','paint')
    S.ell((0,.10,-.10),(.66,.78,.52),k=.1).ell((0,-.30,.02),(.52,.56,.44),k=.16).ell((0,-.74,.22),(.18,.15,.16),k=.14)
    S.cap((0,.18,.42),(0,-.16,.585),.055,.085,k=.07).ell((0,-.19,.60),(.090,.075,.085),k=.045)
    for s in(1,-1):
        S.ell((s*.082,-.205,.545),(.062,.050,.065),k=.04);S.ell((s*.050,-.245,.590),(.026,.018,.03),op=1,k=.012,col='#5a1a22')
        S.ell((s*.31,-.18,.29),(.20,.18,.18),k=.13);S.curve([(s*.07,.235,.42),(s*.22,.32,.41),(s*.42,.27,.27)],[.055,.065,.04],8,k=.07)
        S.ell((s*.255,.085,.40),(.165,.092,.30),rot(0,s*.35,s*.10),op=1,k=.035,col='#14090f')
        S.ell((s*.34,-.20,.44),(.135,.115,.10),op=2,col='#f08a94',tau=.10)
    lp=Layer('masklips','#c10f2f',k=.02,tau=.01);lp.curve([(-.245,-.455,.395),(-.135,-.425,.492),(-.045,-.398,.530),(0,-.412,.533),(.045,-.398,.530),(.135,-.425,.492),(.245,-.455,.395)],[.020,.045,.052,.045,.052,.045,.020],18);lp.curve([(-.215,-.470,.400),(-.10,-.505,.490),(0,-.520,.512),(.10,-.505,.490),(.215,-.470,.400)],[.024,.058,.070,.058,.024],14);lp.curve([(-.225,-.458,.425),(0,-.455,.562),(.225,-.458,.425)],[.004,.007,.004],10,op=2,col='#5d0716',tau=.006)
    q=S.arr();fr=lambda pts,l=.012:(lambda r:[tuple(x) for x in r[0]+r[1]*l])(land(q,np.array([(x,y,2.) for x,y in pts]),V(0,0,-1)))
    # harlequin forehead and a coloured half
    for i in range(-4,5):
        for j in range(4):
            x=i*.135+(.0675 if j%2 else 0);y=.44+j*.105
            if x*x/.40+(y-.10)**2/.56>.93:continue
            c=['#c2163c','#0f8f9b','#f0b32a','#5b2a86'][(i+j*3)%4]
            pt,gr=land(q,np.array([(x,y,2.)]),V(0,0,-1));N_=unit(gr[0]);R_=along(V(0,1,0)-N_*N_[1],N_);P.box(tuple(pt[0]),(.046,.046,.012),R=R_@rot(0,0,math.pi/4),col=c)
            G.ell(tuple(fr([(x,y+.105)],.004)[0]),.012)
    for s in(1,-1):
        e=[(s*(.255+.205*math.cos(a)),.085+.128*math.sin(a)+s*0+.03*math.cos(a)) for a in np.linspace(0,2*math.pi,21)]
        G.tube(fr(e,.010),.020,seg=5,ends=False);P.curve(fr([(s*.09,.275),(s*.17,.335),(s*.26,.368),(s*.37,.352),(s*.48,.300)],.020),[.030,.040,.008],9,col='#1b0f1c',seg=6)
        P.curve(fr([(s*.44,.13),(s*.50,.16),(s*.55,.21),(s*.58,.30)],.016),[.022,.016,.005],6,col='#1b0f1c',seg=5)
        for j in range(5):P.ell(fr([(s*(.45+.028*j),-.02-.055*j)],.008)[0],.021-.002*j,col='#0f8f9b' if j%2 else '#f0b32a',seg=(6,3))
        for j in range(3):P.ell(fr([(s*(.12+.09*j),-.035-.012*j)],.008)[0],(.016,.030,.012),col='#1f6fb0',seg=(6,3))
        G.curve(fr([(s*.30,-.33),(s*.42,-.36),(s*.47,-.27),(s*.40,-.22),(s*.35,-.27)],.012),[.018,.020,.018,.015,.012],12,seg=5)
    P.ell(fr([(.30,-.62)],.0)[0],.026,col='#1b0f1c',seg=(7,4))
    G.curve(fr([(0,.36),(0,.20)],.012),[.030,.012],4,seg=5)
    # rim: jewelled band, scrolls and leaves
    a_=np.linspace(-math.pi*.80,math.pi*.80,41);rim=[(.70*math.sin(a),.06+.84*math.cos(a)*(1 if math.cos(a)>0 else .92),-.06) for a in a_];G.tube(rim,.052,seg=7);G.tube([(x*1.05,y*1.045,z-.05) for x,y,z in rim],.034,seg=6)
    for i in range(0,41,2):x,y,z=rim[i];P.ell((x*1.0,y,z+.052),.030,col=['#c2163c','#f7f2e2','#0f8f9b','#f7f2e2'][i//2%4],seg=(7,4))
    for i in range(-8,9):
        a=i*.225;x,y=.74*math.sin(a),.06+.90*math.cos(a);G.use(Frame((x,y,-.12-.01*abs(i)),rot(-.12,0,0)@rot(0,0,-a)));G.leaf(.105,.46-.012*abs(i)+.09*(i%2==0),['#c2163c','#0f8f9b','#5b2a86'][i%3],d=.04,back=True);G.use(WORLD)
    G.use(Frame((0,.80,.12),rot(-.35)));G.leaf(.17,.62,'#c2163c',d=.05,back=True);G.use(WORLD)
    ms=[M(S,.012,6500),M(lp,.010,700),M(G),M(P)];occlude(ms,[S,G,P,lp],size=.9)
    B=Metal('back','#14090f','paint');B.ell((0,-.05,-.02),(.55,.62,.22),seg=(14,8));ms.append(M(B))
    print('mask tris',sum(len(m.f) for m in ms));return [dict(name='momo.mask',pivot=V(0,0,0),meshes=ms)]
