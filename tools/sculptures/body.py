from kit import *
rng=np.random.default_rng(7)
def muscle(L,a,b,t,off,r,front,**k):
    a,b=np.asarray(a,float),np.asarray(b,float);R=along(b-a,front);p=a+(b-a)*t+R@np.asarray([off[0],0,off[1]],float)
    L.ell(p,r,R,**k)
def bend(S,E,W,pole):
    u=unit(np.asarray(E)-S);w=np.asarray(W,float)-E;f=w-u*(w@u)
    return unit(f) if norm(f)>.12 else unit(np.asarray(pole,float)-u*(np.asarray(pole,float)@u))
def ik(S,W,l1,l2,pole):
    """Elbow or knee position for two bones reaching W, bulging towards pole."""
    S,W=np.asarray(S,float),np.asarray(W,float);d=W-S;n=norm(d);m=min(n,(l1+l2)*.995);u=d/n;W=S+u*m
    a=(l1*l1-l2*l2+m*m)/(2*m);h=math.sqrt(max(0,l1*l1-a*a));p=np.asarray(pole,float);p=unit(p-u*(p@u));return S+u*a+p*h,W
def arm(L,S,E,W,pole=(0,0,1),m=1.,vein=None,shoulder=True):
    S,E,W=map(lambda x:np.asarray(x,float),(S,E,W));f=bend(S,E,W,pole);l=norm(E-S)
    if shoulder:
        R=along(E-S,f)
        L.ell(S+R@V(0,.10,0)*l,(.215*m,.30,.215*m),R,k=.05)
        for x,z in((.10,.10),(-.10,.10),(0,-.11),(.13,0),(-.13,0)):muscle(L,S,E,.16,(x*m,z*m),(.115*m,.27,.12*m),f,k=.03)
    L.cap(S,E,.165*m,.128*m,k=.05)
    muscle(L,S,E,.60,(.055*m,.088*m),(.095*m,.27,.115*m),f,k=.03);muscle(L,S,E,.60,(-.055*m,.088*m),(.095*m,.27,.115*m),f,k=.03)
    muscle(L,S,E,.50,(.075*m,-.085*m),(.095*m,.32,.10*m),f,k=.03);muscle(L,S,E,.50,(-.075*m,-.085*m),(.095*m,.32,.10*m),f,k=.03)
    L.ell(E,(.125*m,.13*m,.12*m),k=.06)
    L.cap(E,W,.12*m,.085,k=.06)
    muscle(L,E,W,.24,(.085*m,.03*m),(.085*m,.27,.10*m),f,k=.035);muscle(L,E,W,.26,(-.08*m,.02*m),(.085*m,.28,.10*m),f,k=.035)
    muscle(L,E,W,.30,(0,.085*m),(.07*m,.27,.065*m),f,k=.03);muscle(L,E,W,.34,(0,-.085*m),(.06*m,.30,.06*m),f,k=.03)
    if vein:
        R=along(E-S,f);Q=along(W-E,f);g=lambda t,x,z:S+(E-S)*t+R@V(x,0,z);h=lambda t,x,z:E+(W-E)*t+Q@V(x,0,z)
        L.curve([g(.15,.05*m,.17*m),g(.42,.02*m,.215*m),g(.72,.05*m,.21*m),g(.95,.03*m,.16*m)],.017,9,k=.022,col=vein)
        L.curve([h(.05,.05*m,.13*m),h(.25,-.03*m,.165*m),h(.5,.03*m,.145*m),h(.85,0,.105)],.015,9,k=.022,col=vein)
        L.curve([h(.25,-.03*m,.165*m),h(.42,-.09*m,.12*m),h(.7,-.07,.09)],[.014,.01],7,k=.02,col=vein)
def hand(L,W,palm_dir,normal,size=1.,mode='grip',nail='#2a1a16',side=1,N=None,ring=None):
    """palm_dir: wrist->knuckles; normal: the way the palm faces."""
    R=along(palm_dir,normal);F=Frame(W,R,size);L.use(F);N and N.use(F)
    L.cap((0,-.04,0),(0,.10,0),.088,.10,flat=.72,k=.06);L.box((0,.155,0),(.125,.115,.055),.05,k=.05)
    index=(0 if side>0 else 3) if mode=='point' else None;mode='grip' if mode=='point' else mode
    curl={'grip':(1.05,1.55,1.1),'claw':(.18,.62,.62),'open':(.03,.10,.08),'rest':(.35,.55,.4),'pinch':(.75,1.0,.7)}[mode]
    spread={'grip':.02,'claw':.24,'open':.09,'rest':.07,'pinch':.05}[mode]
    tips=[]
    for i in range(4):
        u=(i-1.5);x=u*.066;p=V(x,.25-.012*u*u,.0);a=0;ln=(.135,.105,.085);k=1-.07*abs(u-.2);sp=u*spread
        for j in range(3):
            a+=(.04 if i==index else curl[j]);d=V(math.sin(sp)*math.cos(a),math.cos(a)*math.cos(sp),math.sin(a));q=p+d*ln[j]*k
            L.cap(p,q,.044-.005*j,.040-.006*j,k=.018);L.ell(p,.045-.004*j,k=.012);p,last=q,d
        if N:N.cap(p-last*.012-V(0,0,0),p+last*(.075 if mode=='claw' else .035)+V(0,0,.012 if mode=='claw' else 0),.026,.004 if mode=='claw' else .018,flat=.6,k=.0,col=nail)
        tips.append(F.at(p))
    s=side
    t={'grip':[(-.11*s,.03,.02),(-.135*s,.12,.085),(-.06*s,.185,.155),(.02*s,.20,.165)],'claw':[(-.11*s,.02,.01),(-.21*s,.12,.05),(-.25*s,.22,.12),(-.235*s,.30,.19)],
       'open':[(-.10*s,.02,.01),(-.18*s,.11,.03),(-.215*s,.20,.045),(-.225*s,.27,.05)],'rest':[(-.10*s,.02,.02),(-.155*s,.12,.07),(-.15*s,.21,.12),(-.13*s,.27,.155)],'pinch':[(-.10*s,.03,.02),(-.13*s,.13,.09),(-.08*s,.22,.15),(-.05*s,.27,.18)]}[mode]
    L.chain(t,[.06,.050,.045,.036],k=.02)
    if N:
        d=unit(V(*t[3])-V(*t[2]));N.cap(V(*t[3]),V(*t[3])+d*(.075 if mode=='claw' else .035),.026,.004 if mode=='claw' else .02,flat=.6,k=0,col=nail)
    if ring:ring.use(F).ring((.033,.31,.045) if mode!='grip' else (.033,.27,.09),.048,.014,rot(.5 if mode!='grip' else 1.2),k=0)
    L.use(WORLD);N and N.use(WORLD);ring and ring.use(WORLD);return F,tips
def leg(L,H,K,A,toe,m=1.,N=None,nail='#2a1a16',vein=None,pitch=0.):
    H,K,A,toe=map(lambda x:np.asarray(x,float),(H,K,A,toe));f=unit(toe-V(0,toe[1],0));f=V(f[0],0,f[2]);R=along(A-K,f)
    L.cap(H,K,.27*m,.165*m,k=.08);kd=unit(K-(H+A)/2) if norm(K-(H+A)/2)>.08 else f
    L.ell(K+kd*.04,(.155*m,.17*m,.15*m),k=.05);L.ell(K+kd*.12,(.085*m,.10*m,.06*m),k=.04)
    L.cap(K,A,.142*m,.085,k=.07)
    for x in(.07,-.07):muscle(L,K,A,.30,(x*m,-.085*m),(.098*m,.29,.125*m),f,k=.04)
    muscle(L,K,A,.38,(.055*m,.07*m),(.055*m,.34,.075*m),f,k=.03);muscle(L,K,A,.48,(-.02,.082*m),(.035,.40,.05),f,k=.03)
    if vein:
        q=along(A-K,f);h=lambda t,x,z:K+(A-K)*t+q@V(x,0,z);L.curve([h(.12,.10*m,.09*m),h(.36,.13*m,.08*m),h(.62,.09*m,.10*m),h(.92,.04,.10)],.015,8,k=.02,col=vein)
    foot(L,A,f,N,nail,pitch=pitch)
def foot(L,A,f,N=None,nail='#2a1a16',drop=.20,pitch=0.):
    F=Frame(A,rot(0,math.atan2(f[0],f[2]),0)@rot(pitch));L.use(F);N and N.use(F);y=-drop
    L.ell((0,y+.08,-.07),(.115,.115,.13),k=.06);L.cap((0,-.02,.0),(0,y+.09,.20),.105,.095,flat=.95,k=.08)
    L.cap((0,y+.075,.02),(0,y+.065,.34),.115,.135,flat=.55,front=(0,1,0),k=.06)
    for i in range(5):
        x=(i-2)*.066;z=.42-.018*(i-1.4)**2;w=.058 if i==0 else .044
        L.cap((x*.9,y+.075,z-.10),(x*1.12,y+.055,z+.05),w,w*.9,k=.02);L.ell((x*1.12,y+.055,z+.055),w,k=.012)
        if N:N.cap((x*1.12,y+.085,z+.07),(x*1.18,y+.045,z+.155),.032,.006,flat=.6,front=(0,1,0),k=0,col=nail)
    L.use(WORLD);N and N.use(WORLD)
def torso(L,P,C,m=1.,belly=0.):
    """P pelvis frame, C chest frame."""
    L.use(P);L.ell((0,.02,0),(.46*m,.33,.335),k=.12)
    for s in(1,-1):L.ell((s*.21,-.10,-.15),(.25,.27,.23),k=.08)
    L.use(C);L.ell((0,.0,-.03),(.545*m,.56,.375),k=.12)
    for s in(1,-1):
        L.ell((s*.265*m,.135,.235),(.285*m,.215,.165),rot(.10,s*.28,s*.10),k=.028)
        L.ell((s*.44*m,-.10,-.12),(.235*m,.47,.275),rot(0,0,-s*.12),k=.08)
        L.cap((0,.60,-.10),(s*.60*m,.41,-.06),.19,.155,k=.12)
        L.cap((s*.07,.455,.25),(s*.58*m,.47,.09),.045,.05,k=.05)
        L.ell((s*.27,.12,-.30),(.22,.27,.12),rot(0,0,s*.25),k=.07)
        for i in range(4):L.ell((s*(.455-.022*i)*m,-.10-.125*i,.20-.012*i),(.105,.056,.10),rot(0,s*.75,-s*.42),k=.026)
    L.use(WORLD)
    a,b=C.at(0,-.40,0),P.at(0,.20,0);mid=(a+b)/2;R=along(a-b,C.dir(0,0,1)+P.dir(0,0,1));H=norm(a-b)
    L.ell(mid,(.415*m,.36+H*.42,.30+belly*.10),R,k=.12)
    if belly:L.ell(mid+R@V(0,-.10,.10),(.40*m+.08*belly,.36,.32+.12*belly),R,k=.12)
    F=Frame(mid,R)
    for s in(1,-1):
        for i in range(4):
            y=(1.5-i)*(H+.44)/4;z=.262+belly*.23-.035*abs(1.2-i)**1.5+(0.02 if i in(1,2)else 0);L.ell(F.at(s*.118,y,z),(.118,.088,.072),R,k=.022)
        L.ell(F.at(s*.335*m,-.02,.10),(.13,.32,.18),R@rot(0,0,-s*.12),k=.06);L.ell(F.at(s*.09,-.02,-.27),(.095,.42,.09),R,k=.05)
    return F
def neck(L,C,N,m=1.):
    a=C.at(0,.44,-.07);b=N.at(0,-.16,-.12);L.cap(a,b,.265*m,.235*m,k=.12)
    for s in(1,-1):L.cap(C.at(s*.06,.46,.17),N.at(s*.28,-.12,-.04),.05,.055,k=.04);L.cap(C.at(s*.30,.44,-.08),N.at(s*.18,-.14,-.14),.13,.10,k=.08)
