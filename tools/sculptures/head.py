from kit import *
from metal import Metal,solid
BLACK='#16100f'
def arc_pts(fn,n):return [fn(t) for t in np.linspace(-1,1,n)]
def face(F,skin,opt):
    """Fierce open-mouthed head. Returns layers for the skull and the jaw."""
    o=dict(eye='#f3e7cf',iris='#c9320f',lip='#a3121d',horn=0,horncol='#2b2320',tusk=1.,nose=1.,ear=1.,hair=BLACK,brow=BLACK,beard=0.,tongue=1.,third=0,mark=None,openness=0.,wild=1.,seed=1,streak='#4d382f');o.update(opt)
    dark,light=mix(skin,'#1c0507',.55),mix(skin,'#ffd9a8',.22);rg=np.random.default_rng(o['seed'])
    S=Layer('skull',skin,k=.05,tau=.018).use(F);T=Metal('teeth','#f1e3bd','paint').use(F);H=Layer('hair',o['hair'],k=.022,tau=.02).use(F);E=Metal('eyes',o['eye'],'paint').use(F)
    S.ell((0,.12,-.05),(.40,.41,.43),k=.08).ell((0,-.06,.10),(.35,.28,.32),k=.10)
    for s in(1,-1):
        S.cap((s*.05,.145,.40),(s*.33,.265,.24),.082,.052,k=.05);S.cap((s*.045,.24,.40),(s*.27,.355,.29),.03,.02,k=.05);S.cap((s*.04,.31,.375),(s*.21,.42,.27),.022,.015,k=.045)
        S.cap((s*.034,.10,.43),(s*.05,.255,.40),.032,.018,k=.03)
        S.ell((s*.172,.06,.42),(.128,.098,.12),op=1,k=.05)
        c=V(s*.172,.062,.296);R0=.136;E.ell(c,(R0,R0*.95,R0),col=o['eye'],seg=(14,8))
        look=unit(V(-s*.06,-.05,1));f0=along(look,(0,1,0))
        E.ell(c+look*R0*.80,(.071,.041,.071),f0,col=mix(o['iris'],'#200405',.62),seg=(10,4));E.ell(c+look*R0*.835,(.060,.040,.060),f0,col=o['iris'],seg=(10,4));E.ell(c+look*R0*.90,(.028,.037,.034),f0,col='#060304',seg=(10,6));E.ell(c+look*R0*1.12+V(-.022,.030,0),.012,col='#ffffff',seg=(6,3))
        up=[(-.125,-.020),(-.075,.066),(.0,.090),(.075,.080),(.135,.045)];lo=[(-.125,-.020),(-.06,-.076),(.015,-.094),(.09,-.055),(.135,.045)]
        for pts,r,cc in((up,.030,dark),(lo,.026,dark)):
            P=[c+V(s*x,y,math.sqrt(max(.150**2-x*x-y*y,.001))) for x,y in pts];S.curve(P,[r*.8,r,r,r*.7],12,k=.016,col=mix(skin,cc,.6))
        for a in(.5,1.1,2.7,3.5,5.1,5.9):
            d=V(math.cos(a),math.sin(a),0);p0=c+unit(d*1.1+V(0,0,.75))*R0*1.0;p1=c+unit(d*.62+V(0,0,1))*R0*1.003;E.cap(p0,p1,.006,.002,col='#b31a14',seg=4)
        S.ell((s*.262,-.045,.235),(.118,.092,.125),rot(0,0,s*.35),k=.06)
        S.curve([(s*.12,-.02,.455),(s*.20,-.09,.425),(s*.275,-.20,.315)],[.03,.045,.03],6,k=.035)
        S.ell((s*.24,-.24,.20),(.10,.10,.13),k=.05)
        n=o['nose'];S.ell((s*.098*n,-.118,.462),(.066*n,.058*n,.078),k=.028);S.ell((s*.050*n,-.150,.535),(.030*n,.022,.042),op=1,k=.012,col='#2a0808',tau=.012)
        if o['ear']:
            S.ell((s*.41,.03,-.03),(.045,.135,.085),rot(0,s*.45,-s*.22),k=.03).cap((s*.42,.09,-.03),(s*.56,.30*o['ear'],-.10),.055,.010,flat=.5,k=.03);S.ell((s*.445,.03,.0),(.03,.085,.05),rot(0,s*.45,-s*.22),op=1,k=.02,col=dark)
        S.curve([(s*.30,.26,.24),(s*.36,.36,.10),(s*.30,.45,.06)],[.012,.008],6,k=.02,col=dark)
        # brows: overlapping upswept tufts
        for j in range(7):
            t=j/6;a=V(s*(.045+.27*t),.185+.105*t,.455-.145*t);d=V(s*(.10+.12*t),.075+.07*t,.02-.05*t);H.cap(a,a+d*(1.0+.25*o['wild']*t),.042-.012*t,.006,k=.012,col=o['brow'])
        # moustache in three strands
        for j in range(4):
            w=(j-1.5)*.021;H.curve([(s*.016,-.185+w*.6,.520),(s*.13,-.200+w,.498),(s*.27,-.205+w*1.2,.405),(s*.43,-.13+w,.300),(s*.53,.0+w*.6,.24),(s*.505,.10,.235),(s*.44,.075,.255)],[.030,.036,.031,.023,.016,.010,.005],16,k=.010,col=o['hair'] if j%2 else mix(o['hair'],o['streak'],.5))
    S.cap((0,.13,.405),(0,-.055,.525),.052,.072*o['nose'],k=.05).ell((0,-.095,.548),(.078*o['nose'],.070,.075),k=.03)
    for y in(.045,.01):S.cap((-.05,y,.468-(.045-y)*.4),(.05,y,.468-(.045-y)*.4),.012,k=.02)
    S.ell((0,-.205,.35),(.215,.075,.14),k=.05)
    lipU=[(-.255,-.345,.318),(-.180,-.268,.418),(-.075,-.236,.470),(0,-.250,.482),(.075,-.236,.470),(.180,-.268,.418),(.255,-.345,.318)]
    lp=Layer('lips',o['lip'],k=.012,tau=.01).use(F);lp.curve(lipU,[.026,.036,.04,.036,.04,.036,.026],18)
    S.box((0,-.62,.22),(.6,.30,.42),.02,op=1,k=.03,col='#4c0710')
    for i in range(8):
        x=(i-3.5)*.043;z=.452-2.2*x*x;big=abs(i-3.5)<1;T.ell((x,-.292-(.012 if big else 0),z),(.024,.056+(.008 if big else 0),.022),rot(.12,x*3,0),seg=(7,4))
    k=o['tusk']
    for s in(1,-1):T.curve([(s*.182,-.262,.400),(s*.200,-.37,.436),(s*.182,-.262-.235*k,.462)],[.040,.030,.004],5,seg=6)
    if o['third']:
        E.ell((0,.285,.345),(.05,.075,.05));E.ell((0,.285,.378),(.028,.040,.026),col=o['iris']).ell((0,.285,.390),(.012,.024,.022),col='#0a0506')
        for s in(1,-1):S.curve([(0,.375,.345),(s*.05,.30,.375),(0,.20,.40)],[.016,.022,.014],8,k=.012,col=dark)
    if o['mark']:
        for j in range(3):S.cap((-.19,.300+j*.036,.36-.02*j),(.19,.300+j*.036,.36-.02*j),.013,op=2,col=o['mark'],tau=.006)
        S.ell((0,.335,.40),(.030,.055,.05),op=2,col='#c11222',tau=.006)
    # maw behind the teeth
    M=Layer('maw','#5b0a12',k=.03,tau=.03).use(F);M.ell((0,-.38,.10),(.275,.29,.27));M.cap((0,-.26,.05),(0,-.24,.33),.17,.14,flat=.55,front=(0,1,0));
    # jaw --------------------------------------------------------
    J=Layer('jaw',skin,k=.05,tau=.018).use(F)
    J.ell((0,-.700,.335),(.150,.115,.120),k=.06).ell((0,-.64,.14),(.27,.11,.25),k=.08);J.ell((0,-.655,.452),(.10,.022,.03),op=1,k=.05);J.ell((0,-.745,.445),(.022,.05,.03),op=1,k=.04)
    for s in(1,-1):J.cap((s*.315,-.20,.02),(s*.21,-.62,.24),.088,.10,k=.08);J.ell((s*.068,-.725,.405),(.078,.070,.058),k=.028);J.ell((s*.315,-.30,.03),(.075,.13,.12),k=.06);J.curve([(s*.285,-.40,.245),(s*.265,-.52,.300),(s*.185,-.655,.375)],[.018,.026,.018],6,k=.035);J.cap((s*.27,-.50,.14),(s*.12,-.74,.27),.050,.045,k=.05)
    J.ell((0,-.40,.30),(.225,.195,.27),op=1,k=.03,col='#6d0b14')
    lipL=[(-.255,-.355,.318),(-.195,-.505,.390),(-.085,-.578,.452),(0,-.590,.468),(.085,-.578,.452),(.195,-.505,.390),(.255,-.355,.318)]
    jl=Layer('liplow',o['lip'],k=.012,tau=.01).use(F);jl.curve(lipL,[.026,.036,.044,.046,.044,.036,.026],18)
    TJ=Metal('teethlow','#eddcb2','paint').use(F)
    for i in range(6):
        x=(i-2.5)*.045;TJ.ell((x,-.545,.430-2.3*x*x),(.023,.052,.021),rot(-.1,x*3,0),seg=(7,4))
    for s in(1,-1):TJ.curve([(s*.172,-.535,.380),(s*.198,-.43,.428),(s*.186,-.535+.21*k,.448)],[.036,.026,.004],5,seg=6)
    if o['tongue']:
        g=o['tongue'];G=[(0,-.53,.18),(0,-.515,.36),(0,-.545,.49),(0,-.555-.12*g,.555),(.01,-.555-.27*g,.55)]
        J2=Layer('tongue','#c8283a',k=.03,tau=.02).use(F);J2.curve(G,[.10,.105,.095,.075,.03],14,flat=.42,front=(0,1,.6));J2.curve([(0,-.47,.36),(0,-.50,.50),(0,-.555-.10*g,.595)],[.012,.01],8,op=1,k=.03,col='#8d1522')
    else:J2=Layer('tongue','#c8283a').use(F).ell((0,-.47,.26),(.12,.05,.17))
    B=Layer('beard',o['hair'],k=.020,tau=.02).use(F);bl=o['beard']
    if bl:
        B.ell((0,-.73,.17),(.24,.13,.18),k=.05)
        for s in(1,-1):B.cap((s*.36,-.12,.03),(s*.28,-.63,.20),.055,.09,k=.05)
        for row,(cnt,y0,ln,out) in enumerate(((15,-.70,.58,.30),(13,-.64,.48,.42),(11,-.58,.36,.52))):
            for j in range(cnt):
                u=(j-(cnt-1)/2)/((cnt-1)/2);a=u*1.75;cx=math.sin(a);cz=math.cos(a)
                b=V(cx*(.30-.03*row),y0+.36*abs(u)**1.8,.10+cz*(.29-.05*row));ln2=bl*ln*(1-.42*abs(u)**1.5)*(1+.16*rg.uniform(-1,1))
                wv=rg.uniform(.03,.06)*(1 if j%2 else -1);dx=cx*out*.55
                P=[b,b+V(dx*.35+wv,-ln2*.30,cz*out*.22),b+V(dx*.65-wv,-ln2*.62,cz*out*.26),b+V(dx*.85+wv*.7,-ln2*.90,cz*out*.16),b+V(dx*.80+wv*1.6,-ln2,cz*out*.26)]
                B.curve(P,[.066,.066,.050,.030,.010],12,k=.011,amp=.007,freq=4,twist=30,phase=rg.uniform(0,6),col=o['hair'] if j%2 else mix(o['hair'],o['streak'],.55))
    # hair mane
    H.ell((0,.06,-.24),(.44,.46,.27),k=.05);H.ell((0,-.32,-.30),(.40,.42,.20),k=.05)
    for row,(cnt,y0,ln,spr) in enumerate(((17,.16,1.02,.62),(15,.02,.86,.50),(11,-.10,.95,.34))):
        for j in range(cnt):
            u=(j-(cnt-1)/2)/((cnt-1)/2);a=u*1.72;cx=math.sin(a);cz=-math.cos(a)
            b=V(cx*.40,y0-.05*abs(u),-.06+cz*.32);L2=o['wild']*ln*(1+.14*rg.uniform(-1,1))*(1-.18*abs(u));wv=rg.uniform(.05,.10)*(1 if (j+row)%2 else -1);out=spr*(.42+.58*abs(u))
            P=[b,b+V(cx*out*.55+wv*.3,-L2*.22,cz*.16),b+V(cx*out*.80-wv*.5,-L2*.55,cz*.15),b+V(cx*out*.86+wv*.6,-L2*.84,cz*.12-.02),b+V(cx*out*1.12+wv,-L2*.98,cz*.20)]
            H.curve(P,[.075,.088,.070,.045,.012],12,k=.014,amp=.008,freq=4,twist=22,phase=rg.uniform(0,6),col=o['hair'] if j%2 else mix(o['hair'],o['streak'],.55))
    if o['horn']:
        N=Layer('horn',o['horncol'],k=.02,tau=.03).use(F);z=o['horn']
        for s in(1,-1):
            P=z(s);N.curve(P,[.095,.088,.070,.045,.008],18,k=.02,amp=.008,freq=48,axis=1)
    else:N=None
    return dict(S=S,T=T,H=H,E=E,lp=lp,M=M,J=J,jl=jl,TJ=TJ,J2=J2,B=B if bl else None,N=N)
def leaf(G,F,pos,R,w,h,gem=None,col=None,d=.028):
    """Pointed, ribbed gold leaf used all over the crown and armour."""
    G.use(F.child(pos,R));G.leaf(w,h,gem,col,d);G.use(F)
GEMS=['#b3122b','#0d7a4d','#b3122b','#1b4fa0']
def crown(F,style='tall',gems=GEMS,tint='#d79a2b',lite=False):
    G=Metal('crown',tint);G.backs=True;C=F.child((0,.265,-.045),rot(-.17));G.use(C)
    G.ring((0,.06,0),.425,.048,oval=1.04,tall=1.1);G.ring((0,.145,0),.418,.026,oval=1.04);G.ring((0,.225,0),.405,.034,oval=1.04)
    for i in range(0 if lite else 22):
        a=i*2*math.pi/22;G.ell((.440*math.sin(a),.145,.455*math.cos(a)),.030,k=.004,col=gems[i%2] if i%2 else '#f3e3bd',tau=.004)
    G.drum((0,.17,0),.405,.17,.03)
    top={'tall':1.0,'dome':.78,'spire':1.28}[style]
    tiers=[(.30,.385,.10),(.46,.335,.09),(.61,.275,.085),(.75,.21,.075),(.87,.15,.065)]
    for i,(y,r,h) in enumerate(tiers):
        y=.24+(y-.24)*top;G.drum((0,y,0),r,h*top,.05,k=.03);G.ring((0,y+h*.72*top,0),r*.96,.022,k=.008)
        n=0 if lite else int(13-2*i)
        for j in range(n):a=(j+.5*(i%2))*2*math.pi/n;G.ell((r*1.01*math.sin(a),y,r*1.01*math.cos(a)),(.036-.003*i,.050,.030),rot(0,a,0),k=.006,col=gems[(i+1)%4] if j%4==0 else None,tau=.004)
    y=.24+(.96-.24)*top;G.ell((0,y,0),(.125,.10,.125),k=.02).ell((0,y+.115,0),.075,k=.01,col=gems[0],tau=.004).cap((0,y+.16,0),(0,y+.40,0),.05,.006,k=.01)
    pl=[(0,.80,.205),(.52,.66,.165),(-.52,.66,.165),(1.02,.55,.145),(-1.02,.55,.145),(1.55,.46,.13),(-1.55,.46,.13)]
    for i,(a,h,w) in enumerate(pl):
        R=rot(0,a,0)@rot(.10+.05*abs(a),0,0);leaf(G,C,(.435*math.sin(a),.13,.455*math.cos(a)),R,w,h*(top*.55+.45),gems[i%4])
    G.use(F)
    for s in(1,-1):
        for i in range(0 if lite else 5):
            a=.30+i*.42;leaf(G,F,(s*.455,.03,-.10),rot(0,-s*.30,0)@rot(0,0,-s*a),.075,.44-.035*abs(i-1.5),gems[(i+1)%4] if i%2==0 else None)
        G.ell((s*.475,.02,-.055),(.10,.12,.06),k=.02).ell((s*.49,.02,.0),.045,k=.004,col=gems[0],tau=.004)
        G.ring((s*.47,-.235,.0),.095,.024,rot(math.pi/2,0,0)@rot(0,0,0),k=.006);G.ell((s*.47,-.355,.0),(.04,.055,.04),k=.01).ell((s*.47,-.43,.0),(.022,.035,.022),k=.004,col='#f3e3bd',tau=.004)
    return G

def calm(F,skin,seed=1,hair='#17100f',lip='#a8283a',tilak='#c3222f',look=0.,young=0.,fem=0.):
    """Serene hero's face: almond eyes, arched brows, a closed half smile."""
    S=Layer('calm',skin,k=.06,tau=.02).use(F);E=Metal('calmeyes','#fbf6ea','paint').use(F);H=Layer('calmhair',hair,k=.03,tau=.02).use(F)
    S.ell((0,.12,-.05),(.365,.40,.40),k=.08).ell((0,-.10,.10),(.305,.36,.27),k=.12).ell((0,-.40,.215),(.115,.095,.11),k=.09)
    S.cap((0,.10,.355),(0,-.10,.432),.036,.050,k=.05).ell((0,-.118,.435),(.052,.045,.05),k=.03)
    if young:S.ell((0,-.33,.16),(.20,.12,.20),k=.12)
    for s in(1,-1):
        if young:S.ell((s*.175,-.185,.215),(.135,.125,.125),k=.10)
        S.ell((s*.048,-.128,.405),(.036,.030,.04),k=.025);S.ell((s*.17,-.12,.23),(.12,.11,.12),k=.09);S.cap((s*.05,.165,.33),(s*.24,.185,.23),.045,.035,k=.07);S.ell((s*.142,.055,.36),(.095,.055,.07),op=1,k=.05)
        S.ell((s*.365,-.03,-.02),(.038,.105,.065),rot(0,s*.4,-s*.12),k=.03)
        c=V(s*.140,.052,.262);E.ell(c,(.098,.062,.080),rot(0,s*.28,s*.06),seg=(12,7));d=V(s*look*.018,0,0);E.ell(c+V(-s*.004,.004,.066)+d,(.033,.036,.022),col='#3a1f16',seg=(12,6));E.ell(c+V(-s*.004,.004,.077)+d,(.018,.021,.016),col='#080505',seg=(10,5));E.ell(c+V(-.012,.016,.092)+d,.007,col='#ffffff',seg=(5,3))
        q=S.arr();on=lambda pts,l:(lambda r:r[0]+r[1]*l)(land(q,np.array([F.at(x,y,1.2) for x,y in pts]),F.dir(0,0,-1)))
        inv=lambda P:[F.R.T@(x-F.pos)/F.scale for x in P]
        E.curve(inv(on([(s*.050,.040),(s*.095,.088),(s*.150,.104),(s*.205,.085),(s*.262,.058)],.014*F.scale)),[.010,.015,.016,.013,.005],9,col='#1b0f12',seg=5)
        E.curve(inv(on([(s*.055,.034),(s*.11,.004),(s*.165,.000),(s*.225,.045)],.006*F.scale)),[.006,.008,.008,.004],7,col='#2a1416',seg=4)
        E.curve(inv(on([(s*.042,.158),(s*.110,.202),(s*.185,.205),(s*.268,.150)],.016*F.scale)),[.016,.020,.016,.005],8,col=hair,seg=5)
    lp=Layer('calmlips',lip,k=.012,tau=.01).use(F);lp.curve([(-.092,-.222,.345),(-.045,-.214,.392),(-.012,-.206,.402),(0,-.210,.402),(.012,-.206,.402),(.045,-.214,.392),(.092,-.222,.345)],[.008,.017,.018,.016,.018,.017,.008],12);lp.curve([(-.080,-.232,.350),(0,-.252,.396),(.080,-.232,.350)],[.010,.026,.010],8)
    E.ell((0,.235,.352),(.012,.052,.016),col=tilak,seg=(6,4));E.ell((0,.170,.366),(.020,.012,.014),col='#f2d37a',seg=(6,3))
    H.ell((0,.08,-.16),(.40,.42,.30),k=.05);rg=np.random.default_rng(seed)
    for j in range(15):
        u=(j-7)/7;a=u*1.45;b=V(.36*math.sin(a),-.02,-.10-.26*math.cos(a));wv=.05*(1 if j%2 else -1);H.curve([b,b+V(.10*math.sin(a)+wv,-.30,-.02),b+V(.14*math.sin(a)-wv,-.62,.0),b+V(.20*math.sin(a)+wv,-.84,.03)],[.085,.080,.055,.010],9,k=.02,amp=.006,freq=4,twist=18,phase=j)
    return dict(S=S,E=E,H=H,lp=lp)
