import sys
from kit import *
from metal import Metal,solid
import body as Bo,head as He,dress as Dr
from body import *
from head import face,crown,leaf,BLACK,GEMS
def weapon_sword(F,L=2.0,w=.13,steel='#c9ced1',edge='#f4f6f5',curve=.42,G=None):
    G.use(F);G.cap((0,-.30,0),(0,.20,0),.042,.042,k=.01);G.ell((0,-.36,0),(.085,.06,.085),k=.01).ell((0,-.43,0),.045,k=.01)
    for y in(-.2,-.1,0,.1):G.ring((0,y,0),.045,.012,k=.004)
    G.curve([(-.26,.30,0),(-.13,.22,0),(0,.23,0),(.13,.22,0),(.26,.30,0)],[.03,.045,.06,.045,.03],10,k=.01);G.ell((0,.27,0),(.10,.10,.06),k=.02);G.use(WORLD)
    a,b=[],[]
    for t in np.linspace(0,1,22):
        c=curve*t**2.0*L*.5;ww=w*(1+.55*math.sin(math.pi*t**1.5))*(1 if t<.84 else max(0,1-((t-.84)/.16)**1.6));y=.28+t*L;a.append((c-ww,y));b.append((c+ww*.9,y))
    ol=a+b[::-1];m=[plate(ol,.036,steel,F,edge=edge,mat='gold')]
    fl=[(x*1+.02,y) for x,y in a[1:18]]+[(x-.05,y) for x,y in b[1:18][::-1]];m.append(plate([(p[0]*1.,p[1]) for p in fl],.044,'#8f979c',F,mat='gold'));return m
def mace(G,F,L=1.7,R=.36):
    G.use(F);G.cap((0,-.45,0),(0,L,0),.05,.06,k=.01)
    for y in np.arange(-.4,L-.1,.24):G.ring((0,y,0),.058,.016,k=.006)
    G.ell((0,-.50,0),.085,k=.01);G.ell((0,L+R*.6,0),(R,R*1.02,R),k=.02)
    for i in range(8):
        a=i*2*math.pi/8;P=[(R*math.sin(t)*1.02*math.sin(a),L+R*.6-R*1.04*math.cos(t),R*math.sin(t)*1.02*math.cos(a)) for t in np.linspace(.25,2.9,7)];G.chain(P,[.02,.05,.062,.068,.062,.05,.02],k=.012)
        G.ell((R*1.08*math.sin(a+.31),L+R*.6,R*1.08*math.cos(a+.31)),(.05,.06,.05),k=.004,col=GEMS[i%2],tau=.004)
    G.ring((0,L+R*.6,0),R*1.0,.032,k=.01);G.ell((0,L+R*1.72,0),(.10,.12,.10),k=.02).cap((0,L+R*1.9,0),(0,L+R*2.6,0),.045,.008,k=.01);G.use(WORLD);return []
def trident(G,F,up=1.9,down=1.3):
    G.use(F);G.cap((0,-down,0),(0,up,0),.045,.045,k=.01)
    for y in(-down+.05,-.35,.35,up-.15,up):G.ring((0,y,0),.055,.022,k=.008)
    G.ell((0,up+.05,0),(.09,.08,.06),k=.02);G.use(WORLD);m=[]
    y0=up+.05
    mid=[(-.045,y0),(-.05,y0+.45),(-.11,y0+.62),(0,y0+1.05),(.11,y0+.62),(.05,y0+.45),(.045,y0)]
    m.append(plate(mid,.05,'#d9dcd8',F,edge='#ffffff'))
    for s in(1,-1):m.append(plate([(s*x,y0+y) for x,y in((.02,.02),(.22,.06),(.34,.20),(.37,.42),(.33,.55),(.43,.86),(.50,.52),(.47,.38),(.46,.18),(.32,-.03),(.02,-.08))],.05,'#d9dcd8',F,edge='#ffffff'))
    return m
def axe(G,F,up=1.55,down=.75):
    G.use(F);G.cap((0,-down,0),(0,up+.25,0),.05,.05,k=.01)
    for y in(-down,-.3,.3,up-.45,up+.1):G.ring((0,y,0),.058,.022,k=.008)
    G.ell((0,up-.15,0),(.10,.22,.10),k=.02).cap((0,up+.25,0),(0,up+.62,0),.06,.006,k=.01);G.use(WORLD);m=[]
    for s in(1,-1):
        o=[(.06,-.12),(.22,-.10),(.40,-.30),(.52,-.44),(.62,-.20),(.655,.0),(.62,.20),(.52,.44),(.40,.30),(.22,.10),(.06,.12)]
        m.append(plate([(s*x,up-.15+y) for x,y in o],.06,'#c4c9cc',F,edge='#ffffff'));m.append(plate([(s*(x*.62+.04),up-.15+y*.55) for x,y in o],.085,'#b8842a',F))
    return m
def shield(F,R=.86,skin='#7a1020'):
    G=Metal('shield','#c98d2c').use(F)
    D=Layer('disc',skin,k=.02,tau=.012).use(F);D.ell((0,0,-.10),(R,R,.24),k=.02);D.ell((0,0,-.24),(R*.96,R*.96,.24),op=1,k=.01,col='#3a1a12')
    q=rot(math.pi/2)
    G.ring((0,0,-.08),R,.055,q,k=.01);G.ring((0,0,.045),R*.66,.030,q,k=.01);G.ring((0,0,.10),R*.34,.030,q,k=.01)
    for i in range(24):a=i*math.pi/12;G.ell((R*.99*math.sin(a),R*.99*math.cos(a),-.03),.038,k=.005,col=GEMS[i%2] if i%3==0 else None,tau=.004)
    for i in range(8):a=i*math.pi/4;leaf(G,F,(R*.34*math.sin(a),R*.34*math.cos(a),.10),rot(.17*0,0,0)@rot(0,0,-a)@rot(-.12),.10,R*.30,GEMS[1] if i%2 else GEMS[0],d=.03)
    # a snarling boss
    G.ell((0,.0,.13),(.20,.21,.13),k=.03)
    for s in(1,-1):G.ell((s*.078,.035,.232),(.040,.022,.022),col='#3a1408');G.ell((s*.074,.035,.250),(.016,.014,.012),col='#ffcf4a');G.cap((s*.015,.055,.255),(s*.145,.115,.195),.032,.016);G.ell((s*.095,-.035,.205),(.055,.045,.04));G.curve([(s*.10,.17,.14),(s*.22,.28,.12),(s*.20,.40,.14)],[.04,.03,.006],8,k=.01);G.cap((s*.055,-.09,.23),(s*.06,-.18,.25),.018,.003,k=.004,col='#f3e3bd',tau=.004)
    G.ell((0,-.085,.225),(.105,.04,.05),col='#5b0a12');G.ell((0,.0,.27),(.035,.03,.03),k=.01)
    return D,G
def make(o):
    """Assemble one effigy from its pose and colouring."""
    skin,silk,border=o['skin'],o['silk'],o['border'];vein=mix(skin,o.get('veincol','#3a0f12'),.32);nail=o.get('nail','#1d1210')
    P=Frame(o['pelvis'],rot(*o.get('prot',(0,0,0))));C=Frame(P.at(o.get('spine',(0,.98,.0))),P.R@rot(*o['crot']));m=o.get('bulk',1.08)
    Hd=Frame(C.at(o.get('neck',(0,.98,.12))),C.R@rot(*o['hrot']),.98*o.get('head',1.))
    B=Layer('body',skin,k=.05,tau=.03);N=Metal('nails',nail,'paint');G=Metal('gold');K=Layer('silk',silk,k=.05,tau=.012);X=Layer('sash',o['sash'],k=.03,tau=.012)
    ab=torso(B,P,C,m,o.get('belly',0.));neck(B,C,Hd,m)
    for s in(1,-1):B.ell(C.at(s*.30*m,.055,.385),(.052,.052,.03),op=2,col=mix(skin,'#2a0a08',.55),tau=.012)
    B.ell(ab.at(0,-.13,.33+o.get('belly',0)*.25),(.028,.036,.05),op=1,k=.03,col=mix(skin,'#1c0507',.7),tau=.02)
    if o.get('chesthair'):
        for i in range(26):
            a=rng.uniform(-1,1);y=rng.uniform(-.25,.32);B.ell(C.at(a*.20*(1-abs(y)),y,.42),(.05,.06,.08),op=2,col=mix(skin,BLACK,.45),tau=.03,paint=.55)
    meshes=[];legs=[];parts=[]
    for s,side in((1,'L'),(-1,'R')):
        foot_,toe=o['foot'+side];A=np.asarray(foot_,float)+V(0,.20,0);H=P.at(s*.25*m,-.12,.02);kp=o.get('knee'+side,(s*.5,0,1));A=A+V(0,o.get('lift'+side,0),0);KN,A=ik(H,A,1.0,1.0,kp)
        leg(B,H,KN,A,toe,1.0*m,N,nail,vein,o.get('pitch'+side,0.));legs.append((H,KN,A));Dr.anklets(G,KN,A,(toe[0],0,toe[2]))
    hems=Dr.dhoti(K,G,P,legs,silk,border,o.get('length',.98),o.get('flow',0.))
    Dr.sash(X,P,.50*m,.40*m,o['sash'],border,o.get('tails',((1,.42,1.15),(-1,.30,.95))),o.get('flow',0.)+.12,trim=G)
    Dr.waistband(G,P,None,.525*m,.425*m,GEMS[0])
    q=B.arr();gar=None
    if o.get('garland'):W=Metal('flowers','#f0a21c','paint');gar=(W,o['garland'])
    Dr.neckwear(G,q,C,o.get('rows',3),garland=gar)
    snakes=[]
    if o.get('skulls'):
        t_=np.linspace(-1,1,45);st=np.array([C.at(.50*math.sin(x*1.5)/math.sin(1.5),.46-1.28*max(0,1-abs(x)**2.4),1.8) for x in t_]);p_,g_=land(q,st,C.dir(0,0,-1));W=Metal('flowers','#e6d6ae','paint');gar=(W,);Q=Dr.resample(p_+g_*.06,.165)
        for x in Q:
            f_=Frame(x,C.R,1.25);W.use(f_);W.ell((0,.01,0),(.060,.064,.055),seg=(9,6));W.box((0,-.058,.018),(.030,.024,.026))
            for ss in(1,-1):W.ell((ss*.024,.002,.045),(.017,.020,.016),col='#1a0f0d',seg=(6,3))
        W.use(WORLD)
    static=[B,N,G,K,X]+([W] if gar else []);move=[];extra=[];emove=[]
    for i,a in enumerate(o['arms']):
        s=a['s'];S=C.at(s*.74*m,.31+a.get('dy',0),-.02+a.get('dz',0));hp=C.at(a['hand']) if a.get('local',True) else V(*a['hand']);E,W_=ik(S,hp,.86,.82,C.dir(a['pole']))
        if a.get('moves'):
            L=Layer('armskin',skin,k=.05,tau=.03);NN=Metal('armnail',nail,'paint');GG=Metal('armgold');B.ell(S-C.dir(s*.10,0,0),(.24,.26,.24),k=.08);move+=[L,NN,GG];bag=emove;piv=S
        else:L,NN,GG,bag=B,N,G,extra
        f=bend(S,E,W_,C.dir(a['pole']));arm(L,S,E,W_,C.dir(a['pole']),m*a.get('m',1.),vein)
        hd=C.dir(a['point']) if 'point' in a else unit(W_-E);nm=C.dir(a['palm']);hf,tips=hand(L,W_,hd,nm,1.12,a.get('grip','grip'),nail,s,NN,GG)
        Dr.cuff(GG,E,W_,.128,.112,.60,.93,f);Dr.armlet(GG,S,E,.52,.215*m,f)
        if a.get('plate',True):Dr.shoulderplate(GG,S,C.dir(s,0,0),unit(C.dir(s*.25,1,0)),C.dir(0,0,1),o.get('plates',1.))
        if a.get('hold'):
            w=a['hold'];c=hf.at(0,.27,.09);ax=hf.R[:,0]*(-s if not a.get('flip') else s);blade=hf.R[:,1]
            F=Frame(c,along(ax,np.cross(blade,ax) if w in('sword','axe') else blade))
            if a.get('roll'):F=Frame(c,F.R@rot(0,a['roll'],0))
            if w=='sword':bag+=weapon_sword(F,a.get('len',2.0),G=GG,curve=a.get('curve',.42))
            if w=='mace':bag+=mace(GG,F,a.get('len',1.5))
            if w=='trident':bag+=trident(GG,F,a.get('up',1.9),a.get('down',1.3))
            if w=='axe':bag+=axe(GG,F,a.get('up',1.4),a.get('down',.7))
        if a.get('shield'):
            F=Frame(W_+C.dir(a.get('soff',(0,0,.22))),along(C.dir(a.get('sup',(0,1,0))),C.dir(a['shield'])));D,G2=shield(F,skin=o.get('shieldcol','#7a1020'));static+=[D,G2]
    if o.get('cobras'):
        SN=Layer('snakes','#1f5e49',k=.03,tau=.02);SM=Metal('snakeeyes','#f2d21a','paint');snakes=[SN,SM]
        def cobra(path,sz,face_):
            n_=len(path);SN.curve(path,list(np.linspace(.13,.095,n_)*sz),22,k=.02,amp=.006,freq=34,axis=1,flat=.95);top_=np.asarray(path[-1],float);fw=unit(face_);R_=along((0,1,0),fw);f_=Frame(top_,R_,sz);SN.use(f_);SM.use(f_)
            SN.ell((0,.05,-.02),(.30,.40,.075),k=.05);SN.ell((0,-.18,-.02),(.20,.28,.07),k=.05);SN.ell((0,.03,.05),(.17,.36,.05),k=.02,col='#ecc558')
            for i_ in range(8):SN.cap((-.13,.30-.075*i_,.085),(.13,.30-.075*i_,.085),.012,op=2,col='#7a4d17',tau=.012)
            SN.cap((0,.30,.0),(0,.36,.24),.125,.085,flat=.78,front=(0,1,0),k=.05);SN.cap((0,.24,.03),(0,.25,.20),.08,.05,flat=.6,front=(0,1,0),k=.02,col='#cfa73a')
            for s_ in(1,-1):
                SN.ell((s_*.17,.12,-.10),(.075,.10,.03),op=2,col='#e0b63e',tau=.01);SM.ell((s_*.088,.375,.150),(.030,.034,.034));SM.ell((s_*.104,.378,.158),(.018,.028,.022),col='#120808');SM.curve([(s_*.03,.30,.29),(s_*.034,.22,.31)],[.013,.002],3,col='#f7f0dc')
            SM.curve([(0,.31,.30),(0,.30,.42),(.03,.27,.50)],[.010,.003],4,col='#c4142a');SM.curve([(0,.30,.42),(-.035,.27,.50)],[.007,.003],2,col='#c4142a');SN.use(WORLD);SM.use(WORLD)
        for u_,h_,sz_ in((-1.02,.62,.92),(-.52,1.12,1.04),(0,1.42,1.16),(.52,1.12,1.04),(1.02,.62,.92)):
            b_=C.at(u_*.30,-.10,-.42);m_=C.at(u_*.75,.62+h_*.22,-.66);e_=C.at(u_*1.30,.62+h_,-.44);cobra([b_,m_,(m_+e_)/2+V(0,0,-.10),e_],sz_,(u_*.55,-.12,1))
        # one more around the waist and one in the fist
        for a_ in o['arms']:
            if a_.get('snake'):
                h_=C.at(a_['hand']);cobra([h_+V(-.30,-.95,.10),h_+V(-.12,-.45,.22),h_+V(.02,.06,.10),h_+V(-.12,.52,.02),h_+V(-.05,.92,.12)],.80,(.25,-.1,1))
    headextra=[]
    hd=face(Hd,skin,o['face']);cr=crown(Hd,o.get('crown','tall'))
    fine=o.get('voxel',.021);t=o.get('budget',1.0)
    allL=static+move+snakes+[l for l in hd.values() if l is not None]+[cr]
    def M(l,h=0,n=0,mat='paint'):
        if isinstance(l,Metal):
            ms=solid(l);r=ms[0]
            assert len(ms)==1;return r
        return build(l,h,int(n*t),mat)
    base=[M(B,fine*1.15,5200),M(K,fine*1.2,3000),M(X,fine*1.1,1500),M(G)]
    if N.q:base.append(M(N))
    if gar:base.append(M(W))
    for l in static[5+(1 if gar else 0):]:base.append(M(l,.022 if l.name=='disc' else .016,500 if l.name=='disc' else 1500,'paint' if l.name=='disc' else 'gold'))
    base+=extra
    if o.get('throne'):
        TH=Metal('throne','#7a1226','paint');TG=Metal('thronegold')
        TH.box((0,.62,-.62),(.86,.34,.62));TH.box((0,1.00,-.60),(.78,.07,.58),col='#a51c34');TH.box((0,.14,-.30),(1.15,.14,1.05),col='#5a0f20');TH.box((0,2.05,-1.24),(.80,1.05,.07),col='#a51c34')
        for y_ in(.29,.95):TG.box((0,y_,-.62),(.90,.035,.66))
        TG.box((0,.29,-.30),(1.18,.03,1.08))
        for s_ in(1,-1):
            TG.cap((s_*.86,.28,-1.24),(s_*.86,3.10,-1.24),.075,.06,seg=8);TG.ell((s_*.86,3.22,-1.24),(.12,.14,.12));TG.cap((s_*.86,.28,-.06),(s_*.86,1.42,-.06),.07,.055,seg=8);TG.cap((s_*.86,1.42,-1.20),(s_*.86,1.42,.02),.075,.075,seg=8);TG.ell((s_*.86,1.42,.04),(.12,.12,.10))
            for j_ in range(4):TG.use(Frame((s_*(.72-.17*j_),3.02+.13*j_,-1.20),rot(0,0,-s_*(.62-.18*j_))));TG.leaf(.10,.52,GEMS[j_]);TG.use(WORLD)
        TG.use(Frame((0,3.12,-1.18)));TG.leaf(.15,.82,GEMS[0]);TG.use(WORLD)
        for j_ in range(-4,5):
            TG.use(Frame((j_*.19,.93,.04),rot(0,0,math.pi)));TG.leaf(.075,.26,GEMS[j_%4]);TG.use(WORLD)
        base+=[M(TH),M(TG)];allL=allL+[TH,TG]
    if o.get('flames'):
        rg_=np.random.default_rng(3)
        for j in range(-6,7):
            a_=j*.235;R_=Hd.R@rot(-.10,0,0)@rot(0,0,-a_);f_=Frame(Hd.at(.50*math.sin(a_),.30+.36*math.cos(a_),-.24-.015*abs(j)),R_,Hd.scale);h_=1.02+.22*math.cos(j*2.6)-.045*abs(j)
            for k_,(c_,w_,l_) in enumerate((('#a3121a',1,1),('#ee5a12',.70,.78),('#ffc22e',.40,.52))):
                o_=[(-.13,0),(-.155,.26),(-.075,.44),(-.095,.62),(0,1.0),(.045,.70),(.12,.80),(.10,.50),(.155,.28),(.13,0)];base_=plate([(x*w_*1.25,y*h_*l_) for x,y in o_],.022,c_,Frame(f_.at(0,0,.018*k_),R_,Hd.scale),mat='paint');headextra.append(base_)
    if snakes:
        sn=[M(SN,.020,4200),M(SM)]
    hs=Hd.scale;top=[M(hd['S'],.013*hs,2600),M(hd['H'],.015*hs,3000),M(hd['E'],.010*hs,420),M(hd['T'],.007*hs,420),M(hd['lp'],.010*hs,260),M(hd['M'],.03*hs,120),M(cr,.0115*hs,4300,'gold')]
    top+=headextra
    if hd['N']:top.append(M(hd['N'],.014*hs,420))
    jaw=[M(hd['J'],.013*hs,1300),M(hd['jl'],.010*hs,220),M(hd['TJ'],.007*hs,240),M(hd['J2'],.012*hs,260)]
    mv=[]
    if move:mv=[M(move[0],fine,1700),M(move[1],.012,120),M(move[2],fine*.62,1700,'gold')]+emove
    occlude(base+top+jaw+mv+(sn if snakes else []),allL)
    nk=Hd.at(0,-.22,-.14);jp=Hd.at(0,-.16,-.02)
    parts=[dict(name='body',pivot=V(0,0,0),meshes=base),dict(name='head',pivot=nk,meshes=top),dict(name='jaw',parent='head',pivot=jp,meshes=jaw)]
    if snakes:parts.append(dict(name='snakes',pivot=C.at(0,0,-.42),meshes=sn))
    if move:parts.append(dict(name='arm',pivot=piv,meshes=mv))
    lo=min(m.v[:,1].min() for p in parts for m in p['meshes']);hi=max(m.v[:,1].max() for p in parts for m in p['meshes']);cnt={p['name']:[len(m.f) for m in p['meshes']] for p in parts};print(cnt);print(o['id'],'height %.2f..%.2f'%(lo,hi),'head at',np.round(Hd.pos,2))
    return parts
horn_up=lambda s:[(s*.27,.42,.12),(s*.50,.56,.10),(s*.70,.82,.10),(s*.66,1.12,.20),(s*.50,1.30,.30)]
horn_out=lambda s:[(s*.30,.38,.10),(s*.60,.46,.05),(s*.92,.66,.08),(s*1.02,.98,.18),(s*.90,1.22,.28)]
DEMONS=[
 dict(id='narakasura',skin='#8a4a26',silk='#4b1a6e',border='#e0a431',sash='#b3202c',pelvis=(0,1.93,-.05),prot=(.10,-.10,0),crot=(.24,-.10,.03),hrot=(-.26,.10,0),
  footL=((.72,0,.52),(.35,0,1)),footR=((-.72,0,-.42),(-.55,0,1)),kneeL=(.45,0,1),kneeR=(-.55,0,1),
  arms=[dict(s=1,hand=(1.34,1.16,.34),pole=(1,-.3,-.2),palm=(-1,-.1,.15),point=(-.25,.85,.55),hold='sword',len=2.1,moves=1),dict(s=-1,hand=(-1.02,.10,1.22),pole=(-1,-.6,-.1),palm=(.35,-.45,.6),point=(.18,.55,.85),grip='claw')],
  face=dict(iris='#c9320f',horn=0,mark='#e9d9b4',seed=1),crown='tall',garland=['#f2a31b','#f2a31b','#e4631a','#f7d9a0']),
 dict(id='shield',skin='#716a64',silk='#0b5666',border='#e0a431',sash='#d0561a',shieldcol='#8c1424',pelvis=(0,1.74,-.10),prot=(.16,.22,0),crot=(.26,.16,-.04),hrot=(-.34,-.30,.06),bulk=1.14,
  footL=((.84,0,.10),(.75,0,1)),footR=((-.62,0,.62),(-.25,0,1)),kneeL=(.9,0,.8),kneeR=(-.35,0,1),
  arms=[dict(s=1,hand=(1.20,-.42,-.30),pole=(.8,.2,-1),palm=(-1,.1,.3),point=(.35,-.55,.75),hold='sword',flip=1,len=1.9,moves=1),dict(s=-1,hand=(-.86,.16,.92),pole=(-1,-.5,-.1),palm=(.9,0,.35),point=(.1,1,.25),grip='grip',shield=(-.42,.16,1),soff=(-.10,-.02,.26))],
  face=dict(iris='#e0a015',horn=horn_out,horncol='#d8c39a',nose=1.12,seed=2),crown='dome'),
 dict(id='lord',skin='#7a2c1c',silk='#0d5c38',border='#e7b03a',sash='#6a1650',pelvis=(0,1.42,-.46),prot=(-.04,0,0),crot=(.20,.05,.02),hrot=(-.20,-.06,-.05),bulk=1.16,belly=.75,
  footL=((.62,0,.66),(.35,0,1)),footR=((-.66,0,.56),(-.45,0,1)),kneeL=(.45,.9,1),kneeR=(-.55,.9,1),length=.86,
  arms=[dict(s=1,hand=(1.24,1.86,.72),local=False,pole=(1,-.4,-.4),palm=(-1,0,.1),point=(-.1,.15,1),hold='mace',len=1.5,moves=1),dict(s=-1,hand=(-.80,1.46,.74),local=False,pole=(-1,.2,-.4),palm=(0,-1,.1),point=(.1,-.15,1),grip='rest')],
  face=dict(iris='#b8380e',horn=0,mark='#f0c23a',nose=1.1,tusk=.85,seed=3,wild=1.1),crown='spire',garland=['#c4183a','#f4e6c8','#c4183a','#f2a31b'],throne=1),
 dict(id='stand',skin='#a14a1b',silk='#1a2f80',border='#e0a431',sash='#b01a2c',pelvis=(0,1.32,-.18),prot=(-.06,0,0),crot=(.02,-.14,-.06),hrot=(-.30,.05,.05),
  footL=((.56,0,.72),(.2,0,1)),footR=((-.52,0,-.80),(-.1,0,1)),liftR=.26,pitchR=1.05,kneeL=(.4,.7,1),kneeR=(-.2,-1,.9),length=.80,
  arms=[dict(s=1,hand=(.98,1.42,.30),pole=(1,0,-.4),palm=(-1,0,.1),point=(-.05,.42,1),hold='sword',len=2.0,moves=1,roll=0),dict(s=-1,hand=(-1.16,-.30,.70),pole=(-1,.2,-.5),palm=(.3,-.8,.4),point=(-.25,-.1,1),grip='claw')],
  face=dict(iris='#d2280c',horn=horn_up,horncol='#3a2a24',seed=4,wild=1.12),crown='dome'),
 dict(id='serpent',skin='#2f5846',silk='#5a1440',border='#d9a02c',sash='#c98a17',pelvis=(0,1.96,-.02),prot=(.02,-.14,.05),crot=(.10,-.10,-.10),hrot=(-.16,.16,.06),
  footL=((.62,0,.34),(.4,0,1)),footR=((-.60,0,-.12),(-.7,0,1)),
  arms=[dict(s=1,hand=(1.30,.10,.52),pole=(1,-.6,-.4),palm=(-1,0,.2),point=(-.05,.35,1),hold='trident',up=1.95,down=1.7,moves=1),dict(s=-1,hand=(-1.18,.72,.62),pole=(-1,-.7,-.2),palm=(.7,.2,.6),point=(-.2,1,.2),grip='grip',snake=1)],
  face=dict(iris='#d9d118',eye='#f1efc0',horn=0,mark='#e6cf4a',tongue=1.35,ear=1.25,seed=5,hair='#0f1714',streak='#2f4a40'),crown='tall',cobras=1),
 dict(id='ashen',skin='#8d8780',silk='#2b1c2c',border='#c9962c',sash='#9a1420',veincol='#2c3a52',pelvis=(0,1.80,.0),prot=(.20,.10,0),crot=(.34,.06,.04),hrot=(-.52,-.08,.04),bulk=1.10,flow=.1,
  footL=((.60,0,.80),(.15,0,1)),footR=((-.62,0,-.78),(-.4,0,1)),liftR=.12,pitchR=.45,
  arms=[dict(s=1,hand=(1.12,1.12,-.10),pole=(1,-.2,-.5),palm=(-1,-.05,.05),point=(-.05,.30,1),hold='axe',up=1.2,down=.7,moves=1,roll=1.1),dict(s=-1,hand=(-1.12,1.02,.42),pole=(-1,-.2,-.5),palm=(.3,-.3,1),point=(-.1,1,.35),grip='claw'),
   dict(s=1,dy=-.30,dz=-.02,hand=(1.10,-.40,.95),pole=(1,-.4,-.6),palm=(-.6,-.5,.5),point=(.05,.15,1),grip='claw',plate=False,m=.92),dict(s=-1,dy=-.30,dz=-.02,hand=(-1.06,-.46,.80),pole=(-1,-.3,-.6),palm=(1,0,.2),point=(0,.1,1),hold='mace',flip=1,len=1.0,plate=False,m=.92)],
  face=dict(iris='#b01010',third=1,horn=horn_out,horncol='#2a2024',hair='#3b3634',streak='#8a8078',brow='#2a2523',seed=6,wild=1.18),crown='dome',skulls=1),
 dict(id='fire',skin='#8e2116',silk='#c9780f',border='#7a1020',sash='#4b1a6e',pelvis=(0,1.92,-.12),prot=(.02,.10,0),crot=(.12,.08,.06),hrot=(-.14,-.10,-.05),bulk=1.12,
  footL=((.60,.62,.62),(.3,0,1)),footR=((-.56,0,-.22),(-.6,0,1)),kneeL=(.4,.6,1),
  arms=[dict(s=1,hand=(1.14,1.16,.16),pole=(1,-.1,-.3),palm=(-1,0,.1),point=(.0,.42,1),hold='axe',up=1.45,down=.9,moves=1,roll=1.1),dict(s=-1,hand=(-.62,-.46,.96),pole=(-1,-.1,-.4),palm=(.3,-1,.1),point=(.55,-.1,.9),grip='grip')],
  face=dict(iris='#e4a80e',horn=horn_up,horncol='#e6d3a4',mark='#f0c23a',nose=1.05,seed=7,hair='#1c0d0a',streak='#6a2a16'),crown='spire',flames=1),
]
def named(o):
    parts=make(o)
    for p in parts:
        p['name']=o['id']+'.'+p['name']
        if p.get('parent'):p['parent']=o['id']+'.'+p['parent']
    return parts
