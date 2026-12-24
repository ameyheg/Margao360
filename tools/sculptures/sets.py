"""Stage sets behind five Narkasur effigies: a ruined fort, a palace, a serpent, a burning ground and a volcano."""
from kit import *
from metal import Metal,solid,fixwind
from shigmo import M
from sea import sheet,strip
Y=.40
def blocks(items):
    """Plain stone blocks: (centre, half sizes, rotation, colour)."""
    v=[];f=[];n=[];c=[];sg=[(a,b,d) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    for p,h,R,col in items:
        R=np.eye(3) if R is None else R;col=lin(col) if isinstance(col,str) else col
        for ax in range(3):
            for s in(-1,1):
                u=[i for i in range(3) if i!=ax];q=[];N=np.zeros(3);N[ax]=s;b=len(v)
                for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):x=np.zeros(3);x[ax]=s*h[ax];x[u[0]]=a_*h[u[0]];x[u[1]]=b_*h[u[1]];v.append(np.asarray(p,float)+R@x);n.append(R@N);c.append(col*(1 if s*N[ax]>=0 else 1))
                f+=[(b,b+1,b+2),(b,b+2,b+3)]
    v=np.array(v);f=np.array(f);n=np.array(n);return Mesh(v,fixwind(v,f,n),n,np.clip(np.array(c),0,1),'paint')
def flame(P,h,w,rg,n=5,cols=('#c81e08','#ff6a12','#ffc22e','#fff2a8')):
    """Tongues of fire, brightest inside. Unlit."""
    out=[];x0,y0,z0=P
    for layer,(k,d) in enumerate(((1,0),(.74,.03),(.50,.06),(.28,.09))):
        for j in range(n if layer<2 else max(2,n-2)):
            a=(j+.5)*2*math.pi/n+layer;r=w*.40*k;hh=h*k*rg.uniform(.72,1.12);b=V(x0+r*math.sin(a),y0,z0+r*math.cos(a)+d*w);sw=rg.uniform(-.25,.25)*w;pts=[b+V(sw*math.sin(u*3.0),hh*u,.10*w*math.sin(4*u+j)) for u in np.linspace(0,1,7)];W=[w*k*q for q in(.20,.30,.31,.25,.16,.08,.004)];strip(out,pts,W,V(math.cos(a*.5),0,math.sin(a*.5)*.4),cols[layer],cols[min(3,layer+(0 if layer>1 else 1))],thick=.006,mat='glow')
    return out
def skull(Q,F,col='#e9dfc6'):
    Q.use(F);Q.ell((0,.14,-.02),(.115,.115,.135),seg=(12,8),col=col);Q.ell((0,.045,.075),(.075,.065,.065),seg=(9,5),col=col);Q.ell((0,-.005,.075),(.062,.028,.055),seg=(8,4),col=mix(col,'#6a5a40',.25))
    for s in(1,-1):Q.ell((s*.046,.118,.098),(.034,.036,.030),col='#160d0c',seg=(8,5));Q.ell((s*.085,.075,.045),(.035,.022,.045),col=col,seg=(6,4))
    Q.ell((0,.068,.134),(.014,.022,.012),col='#160d0c',seg=(5,3))
    for i in range(6):Q.box(((i-2.5)*.018,.014,.128-.003*abs(i-2.5)),(.007,.016,.007),.002,col='#f6efdc')
    Q.use(WORLD)
def finish(name,base,layers,bright,parts=()):
    allm=base+[m for _,_,ms in parts for m in ms if m.mat!='glow'];occlude(allm,[l for l in layers if len(l.q)]);b=fuse(bright)
    print(name,'tris',sum(len(m.f) for m in base+b));return [dict(name=name+'.body',pivot=V(0,0,0),meshes=base+b)]+[dict(name=name+'.'+k,pivot=V(*p),meshes=ms) for k,p,ms in parts]
def fort():
    """Laterite gateway of a ruined fort, with torches and broken shields."""
    rg=np.random.default_rng(3);it=[];L=Layer('ao','#8a4a32');tone=lambda:lin('#9a5236')*rg.uniform(.66,1.12)*np.array([1,rg.uniform(.92,1.06),rg.uniform(.88,1.1)]);Q=Metal('fortbits','#6f7a80','paint');glow=[]
    zc=-3.02
    for s in(1,-1):
        L.box((s*1.38,Y+1.7,zc),(.48,1.7,.40),.02);H=13 if s>0 else 11
        for r in range(H):
            y=Y+.13+.27*r;w=.50-.004*r
            for k in range(3):
                off=(k-1)*.335+(.08 if r%2 else -.08)
                if r>H-3 and rg.random()<.35:continue
                it.append(((s*1.38+off,y,zc+.36),(.155,.122,.07+rg.uniform(0,.035)),rot(0,rg.uniform(-.03,.03),rg.uniform(-.02,.02)),tone()))
            for q in(-1,1):
                for k in(0,1):it.append(((s*1.38+q*w,y,zc+.14-.36*k),(.05+rg.uniform(0,.02),.122,.165),None,tone()))
        it.append(((s*1.38,Y+.135*H,zc),(.45,.135*H,.33),None,lin('#3a2018')))
        for k in range(3):
            if rg.random()<.85 or k==0:it.append(((s*1.38+(k-1)*.36,Y+.27*H+.16,zc+.24),(.12,.16,.13),rot(0,rg.uniform(-.1,.1),0),tone()))
        for k in range(2):it.append(((s*1.38+(k*2-1)*.36,Y+.27*H+.14,zc-.24),(.12,.14,.13),None,tone()))
        # arrow slits, moss and a torch in an iron bracket
        it.append(((s*1.38,Y+2.35,zc+.445),(.035,.22,.02),None,lin('#120a08')))
        t=V(s*1.38,Y+1.45,zc+.66);Q.cap(tuple(t-V(0,.0,.24)),tuple(t+V(0,.02,.0)),.026,.022,col='#23262b',seg=6);Q.cap(tuple(t-V(0,.26,0)),tuple(t+V(0,.16,0)),.040,.075,col='#4a2c18',seg=8);Q.ring(tuple(t+V(0,.15,0)),.078,.022,col='#2b2f36',n=12);glow+=flame(tuple(t+V(0,.15,0)),.52,.30,rg,4)
    # the arch between, half fallen
    for i in range(13):
        a=math.pi*(i+.5)/13
        if i in(8,):continue
        R=.98;it.append(((R*math.cos(a)*.92,Y+1.85+R*math.sin(a),zc+.12),(.125,.17,.27),rot(0,0,a-math.pi/2),tone()))
    for r in range(4):
        for k in range(6):
            x=(k-2.5)*.335+(.08 if r%2 else -.08)
            if abs(x)>.95 or (r==3 and k in(0,3,4)) or (r==2 and k==4):continue
            y=Y+2.98+.26*r-.0
            if math.hypot(x,y-Y-1.85)<1.16:continue
            it.append(((x,y,zc+.12),(.158,.122,.25),rot(0,rg.uniform(-.03,.03),0),tone()))
    it.append(((0,Y+1.5,zc-.20),(.95,1.5,.03),None,lin('#0d1420')))
    for k in range(-2,3):Q.cap((k*.34,Y+.02,zc+.02),(k*.34,Y+2.72,zc+.02),.030,.030,col='#2b2f36',seg=6)
    for y in(.65,1.35,2.05):Q.cap((-.92,Y+y,zc+.04),(.92,Y+y,zc+.04),.026,.026,col='#2b2f36',seg=6)
    # fallen blocks round the back of the plinth
    for i in range(16):
        s=1 if i%2 else -1;z=-2.5+.33*i-.05*(i%3);x=s*rg.uniform(1.72,1.92);h=rg.uniform(.08,.17);it.append(((x,Y+h*.8,z),(h*1.15,h*.85,h),rot(rg.uniform(-.4,.4),rg.uniform(0,3),rg.uniform(-.3,.3)),tone()))
    # round shields and spears stacked at the front corners
    for s in(1,-1):
        for j,(x,z,r,c) in enumerate(((1.42,2.55,.44,'#a8281f'),(1.66,2.95,.34,'#1f6d70'))):
            F=Frame((s*x,Y+r*.92,z),along(unit(V(s*-.35,.42,1)),(0,1,0)));Q.use(F);Q.ell((0,0,0),(r,.09,r),col=c,seg=(22,6));Q.ring((0,.02,0),r*.96,.030,col='#d9a02c',n=26);Q.ring((0,.055,0),r*.55,.018,col='#d9a02c',n=20);Q.ell((0,.09,0),(r*.22,.08,r*.22),col='#d9a02c',seg=(12,5))
            for k in range(8):a=k*math.pi/4;Q.ell((r*.76*math.sin(a),.062,r*.76*math.cos(a)),(.030,.022,.030),col='#f0c65a',seg=(6,3))
            Q.use(WORLD)
        for j in range(3):b=V(s*(1.72-.12*j),Y,2.10-.10*j);t=V(s*(1.60-.10*j),Y+1.95+.12*j,2.45);Q.cap(tuple(b),tuple(t),.022,.018,col='#6b4326',seg=5);Q.cap(tuple(t),tuple(t+unit(t-b)*.26),.050,.002,col='#c9d2d8',seg=5,flat=.35);Q.ell(tuple(t-unit(t-b)*.05),(.045,.06,.045),col='#a8281f',seg=(6,4))
    # ferns growing from the walls
    K=[]
    for i,(x,y) in enumerate(((-1.80,2.9),(-1.02,2.2),(1.84,1.9),(1.05,3.3),(-.62,3.45))):
        for j in range(7):a=(j-3)*.42;p=V(x,Y+y,zc+.42);strip(K,[p+V(.42*math.sin(a)*u,.30*u-.62*u*u+.10*math.cos(a)*u,.24*u) for u in np.linspace(0,1,6)],[.02,.045,.048,.038,.022,.002],V(math.cos(a),math.sin(a)*-.4,0),'#2f6b2e','#7fae3c')
    return finish('fort',[blocks(it),M(Q),fuse(K)[0]],[L,Q],glow)
def palace():
    """The palace front of Pragjyotisha: cusped arches, pillars, domes and lit windows."""
    rg=np.random.default_rng(4);it=[];W=Metal('stone','#e9dcc6','paint');G=Metal('domes');Q=Metal('drapes','#7a1fa0','paint');glow=[];zc=-3.05;wall='#6a2a86'
    def lit(x,y,w,h,z):
        n=9;pts=[(-w,0),(-w,h*.62)]+[(-w*math.cos(a),h*.62+h*.38*math.sin(a)) for a in np.linspace(.2,math.pi-.2,n)]+[(w,h*.62),(w,0)];c=V(x,y+h*.45,z);v=np.array([c]+[V(x+a,y+b,z) for a,b in pts]);f=np.array([(0,i,i+1) for i in range(1,len(pts))]+[(0,len(pts),1)]);N=np.repeat(V(0,0,1)[None],len(v),0);C=np.array([lin('#ffd98a')]+[lin('#ff9a2e')*.9 for _ in pts]);glow.append(Mesh(v,fixwind(v,f,N),N,C,'glow'))
        W.tube([V(x+a*1.12,y+b*1.05,z+.02) for a,b in pts],.035,'#f3e6cc',seg=5)
    for x,w,h in((0,.86,3.05),(-1.38,.52,2.35),(1.38,.52,2.35)):
        it.append(((x,Y+h/2,zc),(w,h/2,.30),None,lin(wall)));it.append(((x,Y+h+.05,zc+.03),(w+.07,.05,.36),None,lin('#f3e6cc')));it.append(((x,Y+.09,zc+.05),(w+.05,.09,.38),None,lin('#d9c49a')));it.append(((x,Y+h-.32,zc+.02),(w+.02,.035,.32),None,lin('#d9a02c')))
        n=int(w/.11)
        for k in range(-n,n+1):W.ell((x+k*.22*w/(n*.22+1e-6)*.98,Y+h+.17,zc+.26),(.055,.075,.05),seg=(7,4));
    lit(0,Y+.18,.40,1.62,zc+.315);
    for x in(-1.38,1.38):lit(x,Y+.18,.25,1.15,zc+.315)
    for x,y in((-.55,2.18),(0,2.18),(.55,2.18),(-1.38,1.55),(1.38,1.55)):lit(x,Y+y,.13,.42,zc+.315)
    # pillars with lotus capitals
    for x,h in((-.62,2.0),(.62,2.0),(-1.80,1.52),(1.80,1.52),(-1.00,1.52),(1.00,1.52)):
        z=zc+.44;W.cap((x,Y+.10,z),(x,Y+h,z),.085,.070,seg=10);W.ell((x,Y+.12,z),(.13,.09,.13),seg=(10,4));G.ring((x,Y+.26,z),.095,.022,n=12);G.ring((x,Y+h-.16,z),.085,.020,n=12);W.ell((x,Y+h,z),(.14,.09,.13),seg=(10,4))
        for k in range(5):G.ring((x,Y+.45+.28*k*h/2.0,z),.082,.009,n=10)
    # domes on drums
    def dome(x,y,r,z=zc):
        W.cap((x,y,z),(x,y+r*.42,z),r*.86,r*.80,seg=16)
        for k in range(10):a=k*math.pi/5;W.cap((x+r*.88*math.sin(a),y,z+r*.88*math.cos(a)),(x+r*.88*math.sin(a),y+r*.42,z+r*.88*math.cos(a)),.028,.028,seg=5)
        G.ring((x,y+r*.44,z),r*.90,r*.055,n=24);pr=[(.86,.48),(1.0,.72),(1.03,.95),(.95,1.22),(.76,1.50),(.48,1.74),(.20,1.94),(.05,2.06)];n=24;vv=[];cc=[]
        for a in np.linspace(0,2*math.pi,n+1):
            rib=1+.035*math.cos(a*12)
            for q,h in pr:vv.append((x+r*q*rib*math.sin(a),y+r*h,z+r*q*rib*math.cos(a)));cc.append(lin('#d99a22')*(1.12 if math.cos(a*12)>0 else .80))
        m=sheet(vv,n+1,len(pr),np.clip(cc,0,1),mat='gold')[0];o=m.v-V(x,y+r,z)
        if (m.n*o).sum()<0:m.n=-m.n;m.f=m.f[:,::-1]
        G.out.append(m);G.cap((x,y+r*2.0,z),(x,y+r*2.52,z),.032,.006,seg=6);G.ell((x,y+r*2.12,z),(r*.13,r*.10,r*.13),seg=(8,5));G.ell((x,y+r*2.32,z),(r*.08,r*.07,r*.08),seg=(8,5))
    dome(0,Y+3.12,.56);dome(-1.38,Y+2.42,.36);dome(1.38,Y+2.42,.36)
    for x in(-.68,.68):dome(x,Y+3.12,.19,zc+.10)
    # purple drapes and gold tassels over the doors
    for x,w,y in((0,.62,1.98),(-1.38,.40,1.48),(1.38,.40,1.48)):
        for s in(1,-1):
            for j in range(5):u=j/4;Q.curve([(x+s*w*(.10+.90*u),Y+y,zc+.40),(x+s*w*(.30+.75*u),Y+y-.34*(1-.3*u),zc+.44),(x+s*w*(.86+.14*u),Y+y-.78,zc+.42),(x+s*w*(.90+.09*u),Y+y-1.25+.10*u,zc+.42)],[.045,.055,.045,.040],7,seg=5,col='#8e35bd' if j%2 else '#6b1f92')
            G.ring((x+s*w*.93,Y+y-.80,zc+.42),.085,.020,n=10)
    # brass lamps along the front corners
    for s in(1,-1):
        for z,h in((2.35,.95),(2.95,.72)):
            x=s*1.62;G.cap((x,Y,z),(x,Y+.06,z),.20,.17,seg=14);G.cap((x,Y+.05,z),(x,Y+h,z),.040,.030,seg=8)
            for k in range(3):G.ell((x,Y+.12+h*.28*k,z),(.075,.045,.075),seg=(9,4))
            G.cap((x,Y+h,z),(x,Y+h+.06,z),.05,.17,seg=14)
            for k in range(5):a=k*1.2566;glow+=flame((x+.14*math.sin(a),Y+h+.055,z+.14*math.cos(a)),.16,.07,rg,2)
    return finish('palace',[blocks(it),M(W),M(G),M(Q)],[W,G],glow)
def serpent():
    """A five-hooded cobra rearing out of wet rock behind the effigy."""
    rg=np.random.default_rng(6);R=Layer('cave','#2f4b4a',k=.10,tau=.12);S=Layer('naga','#1d6b52',k=.05,tau=.03);Q=Metal('nagabits','#e2c04a','paint');glow=[];zc=-2.95
    for i in range(17):x=rg.uniform(-1.75,1.75);h=rg.uniform(.35,1.0)*(1.25-.35*abs(x)/1.7);R.ell((x,Y+h*.35,zc+rg.uniform(-.30,.42)),(rg.uniform(.28,.52),h,rg.uniform(.26,.42)),rot(rg.uniform(-.3,.3),i,rg.uniform(-.3,.3)),k=.10,col=['#2f4b4a','#3d5a55','#27403f','#4a625a'][i%4])
    for s in(1,-1):
        for i in range(7):z=-2.35+.62*i;R.ell((s*rg.uniform(1.72,1.90),Y+.05,z),(rg.uniform(.16,.27),rg.uniform(.14,.30),rg.uniform(.18,.30)),rot(i,i*2,0),k=.06,col=['#3d5a55','#4a625a','#2f4b4a'][i%3])
    R.box((0,2,-4.72),(3,6,1.05),.02,op=1,k=.03);R.box((0,-.62,-1),(3,1.0,5),.01,op=1,k=.02)
    # coils
    for k,(r,y,t) in enumerate(((.95,.42,.30),(.78,.88,.27),(.60,1.30,.24))):S.curve([(r*1.18*math.sin(a),Y+y+.06*math.sin(a+k),zc+.12+r*.52*math.cos(a)) for a in np.linspace(0,2*math.pi,15)],t,48,k=.05)
    heads=[(0,3.95,0,1.0),(-.72,3.55,-.34,.82),(.72,3.55,.34,.82),(-1.30,2.95,-.66,.68),(1.30,2.95,.66,.68)]
    for i,(x,y,tilt,s) in enumerate(heads):
        F=Frame((x,Y+y,zc+.30),rot(.18,x*.10,-tilt),s);S.use(WORLD);S.curve([(x*.12,Y+1.35,zc+.02),(x*.42,Y+2.15,zc-.12),(x*.84,Y+y-.95*s,zc-.02),tuple(F.at(0,-.42,-.05))],[.24*s+.03,.20*s,.17*s,.16*s],18,k=.05)
        S.use(F);S.ell((0,-.12,-.03),(.50,.60,.115),k=.06);S.ell((0,-.12,.13),(.52,.62,.16),op=1,k=.05);S.ell((0,.30,.06),(.185,.17,.20),k=.06);S.cap((0,.30,.14),(0,.255,.36),.150,.095,k=.05)
        S.ell((0,-.18,.07),(.23,.60,.09),k=.04,col='#d9c98a',tau=.03);S.cap((-.10,.225,.40),(.10,.225,.40),.012,.012,op=1,k=.012,col='#5a1018')
        for j in range(8):S.cap((-.20,-.60+.115*j,.155),(.20,-.60+.115*j,.155),.012,.012,op=2,col='#8f7a3a',tau=.008)
        for e in(1,-1):
            S.ring((e*.255,-.02,.075),.080,.020,rot(math.pi/2),op=2,col='#f2d23c',tau=.012);S.ell((e*.255,-.02,.075),(.045,.045,.06),op=2,col='#10201c',tau=.012);S.ell((e*.105,.365,.22),(.055,.035,.09),k=.03);E=Frame(F.at(e*.125,.322,.245),F.R@rot(0,e*.75,0),s);q=Metal('e','#ffd23c','glow');q.use(E);q.ell((0,0,0),(.042,.036,.030),col='#ffd23c',seg=(10,6));q.ell((0,0,.022),(.010,.030,.014),col='#3a0a00',seg=(6,4));glow+=q.out
            Q.use(F);Q.cap((e*.052,.225,.395),(e*.052,.130,.405),.014,.002,col='#fbf6e6',seg=5);Q.use(WORLD)
        Q.use(F);Q.tube([(0,.215,.42),(0,.16,.56),(0,.13,.62)],[.012,.010,.008],'#c3182c',seg=4)
        for e in(1,-1):Q.tube([(0,.13,.62),(e*.035,.10,.70)],[.008,.002],'#c3182c',seg=4)
        Q.ell((0,.455,.13),(.060,.075,.045),col='#e0263c',seg=(9,5));Q.ring((0,.455,.125),.066,.016,rot(math.pi/2),col='#e2b23a',n=12);Q.use(WORLD)
    # scales: rows of small plates on the outer coils
    q=S.arr((0,));rows=[]
    for k in range(8):
        for i in range(36):
            a=-1.25+2.5*i/35+(.035 if k%2 else 0);y=Y+.24+.17*k;p,g=land(q,[V(2.2*math.sin(a),y,zc+.12+1.9*math.cos(a))],V(-math.sin(a),0,-math.cos(a)))
            if abs(p[0][0])>1.6 or p[0][2]<zc-.2:continue
            Q.ell(tuple(p[0]+g[0]*.006),(.040,.052,.014),along(V(0,1,0)-g[0]*g[0][1]+1e-6,g[0]),col=['#2f9a72','#1f7a5a','#48b487'][(i+k)%3],seg=(6,3))
    # glowing pools and crystals among the rocks
    G=Metal('crystal','#7affd0','glow')
    for i,(x,z,h) in enumerate(((-1.55,-2.45,.62),(1.60,-2.40,.70),(-1.70,.2,.42),(1.74,-.4,.46),(-1.60,2.60,.52),(1.62,2.50,.58))):
        for j in range(5):a=j*1.2566+i;d=unit(V(.42*math.sin(a),1,.42*math.cos(a)));b=V(x,Y,z)+V(.07*math.sin(a),0,.07*math.cos(a));L=h*(1-.13*j);G.cap(tuple(b),tuple(b+d*L*.74),.050,.060,col='#1fa882' if j%2 else '#2fd0a0',seg=5);G.cap(tuple(b+d*L*.74),tuple(b+d*L),.060,.002,col='#b8ffe8',seg=5)
    glow+=G.out;return finish('serpentset',[M(R,.045,3600),M(S,.024,9000),M(Q)],[R,S,Q],glow)
def ashes():
    """A burning ground at night: crags, skulls, dying fires and a thin moon."""
    rg=np.random.default_rng(9);R=Layer('crag','#4a4658',k=.05,tau=.10);Q=Metal('bones','#e9dfc6','paint');glow=[];zc=-3.0
    for x,h,r in((-1.55,2.5,.40),(-1.05,3.4,.42),(-.55,2.3,.36),(.62,2.1,.36),(1.12,3.0,.44),(1.60,2.2,.36),(0,1.4,.44)):
        R.cap((x,Y,zc),(x*1.03+.06*math.sin(x*7),Y+h,zc-.10),r,.05,k=.08,amp=.05,freq=4,twist=2.0,phase=x*5);R.cap((x+.20,Y,zc+.22),(x+.16,Y+h*.55,zc+.10),r*.62,.05,k=.07,amp=.04,freq=4,twist=3,phase=x*9,col='#5d586c')
    for i in range(12):x=rg.uniform(-1.8,1.8);R.ell((x,Y+.05,zc+rg.uniform(.2,.62)),(rg.uniform(.18,.34),rg.uniform(.10,.24),rg.uniform(.16,.28)),rot(i,i*2,0),k=.05,col=['#4a4658','#5d586c','#38344a'][i%3])
    R.box((0,2,-4.72),(3,6,1.05),.02,op=1,k=.03);R.box((0,-.62,-1),(3,1.0,5),.01,op=1,k=.02)
    # the thin moon
    n=33;vv=[];cc=[];cx,cy=.30,Y+3.70
    for a in np.linspace(-2.05,2.05,n):
        w=.30*max(0,math.cos(a/2.05*math.pi/2))**.8
        for u in(0,.5,1):r=1.02-w*u;off=V(-.0,0,0);vv.append((cx+r*math.cos(a+.45),cy+r*math.sin(a+.45),zc-.34+.05*math.sin(u*math.pi)));cc.append(lin('#fff4cf')*(1.0-.12*u))
    glow+=sheet(vv,n,3,np.clip(cc,0,1),mat='glow',flip=(0,0,1))
    # skull cairns at the corners, a row along the crags, bones between
    spots=[(s*(1.55+.22*((k%2)*2-1)*.7),Y+.02+(.24 if k>3 else 0),2.55+(.0 if k>3 else .22*((k//2)*2-1)),s*rg.uniform(-.5,.2)) for s in(1,-1) for k in range(5)]+[(-1.30,Y+.10,-2.25,.3),(-.86,Y+.06,-2.30,-.2),(.95,Y+.08,-2.28,-.3),(1.40,Y+.12,-2.22,.2)]+[(s*1.80,Y+.02,z,s*.5) for s in(1,-1) for z in(-1.3,.3,1.6)]
    for i,(x,y,z,yaw) in enumerate(spots):skull(Q,Frame((x,y,z),rot(rg.uniform(-.12,.12),yaw,rg.uniform(-.12,.12)),1.15 if i<10 else 1.0),['#e9dfc6','#d8ccb0','#f3ead6'][i%3])
    for i in range(16):
        s=1 if i%2 else -1;p=V(s*rg.uniform(1.62,1.88),Y+.05,-2.0+.30*i);a=rg.uniform(0,3);d=V(math.sin(a),.05,math.cos(a))*rg.uniform(.13,.22);Q.cap(tuple(p-d),tuple(p+d),.022,.022,seg=5,col='#d8ccb0')
        for e in(1,-1):
            for k in(1,-1):Q.ell(tuple(p+d*e+V(.018*k,0,.012)),(.030,)*3,seg=(5,3),col='#d8ccb0')
    # three dying fires on stacked logs
    for x,z,h in((-1.52,1.62,.50),(1.55,1.70,.56),(-1.62,-1.75,.60),(1.66,-1.72,.52)):
        for j in range(5):a=j*1.2566;Q.cap((x+.24*math.sin(a),Y+.05,z+.24*math.cos(a)),(x+.03*math.sin(a),Y+.26,z+.03*math.cos(a)),.045,.035,col='#2a1c16',seg=6)
        glow+=flame((x,Y+.10,z),h,.34,rg,5,('#5a2ad0','#a85cff','#e0b0ff','#ffffff'))
    # iron chains slung across the crags
    for a,b,d in(((-1.05,3.0),(0,1.9),.30),((0,1.9),(1.12,2.7),.30)):
        for i in range(17):u=i/16;x=a[0]*(1-u)+b[0]*u;y=a[1]*(1-u)+b[1]*u-d*math.sin(u*math.pi);Q.ring((x,Y+y,zc+.34),.050,.016,rot(math.pi/2 if i%2 else 0,0,.4),oval=1.4,col='#6a7080',n=8)
    return finish('ashes',[M(R,.040,4200),M(Q)],[R,Q],glow)
def volcano():
    """A fire mountain with lava running down to the plinth."""
    rg=np.random.default_rng(11);R=Layer('cone','#3a2622',k=.08,tau=.08);Q=Metal('embers','#5a3a30','paint');glow=[];zc=-3.02;H=3.5
    R.cap((0,Y-.2,zc),(0,Y+H,zc-.05),1.42,.42,k=.10,amp=.055,freq=9,twist=.5);R.ell((0,Y+H+.10,zc+.0),(.34,.34,.34),op=1,k=.05,col='#7a1a08')
    for x,h,r in((-1.45,1.5,.42),(1.42,1.8,.44),(-1.78,.8,.30),(1.80,.9,.30)):R.cap((x,Y,zc+.05),(x*.98,Y+h,zc),r,.06,k=.08,amp=.04,freq=5,twist=2,phase=x*4,col='#4a312a')
    for i in range(20):
        s=1 if i%2 else -1;z=-2.4+.29*i;R.ell((s*rg.uniform(1.70,1.90),Y+.04,z),(rg.uniform(.14,.25),rg.uniform(.12,.28),rg.uniform(.15,.26)),rot(i,i*2,0),k=.05,col=['#3a2622','#4a312a','#2a1b1a'][i%3])
    R.box((0,2,-4.72),(3,6,1.05),.02,op=1,k=.03);R.box((0,-.62,-1),(3,1.0,5),.01,op=1,k=.02);q=R.arr()
    # lava: bright strips laid on the slope, dark crust at the edges
    for k,(a0,wob,w) in enumerate(((0,.14,.15),(-.62,.10,.10),(.66,.12,.11),(-1.20,.08,.075),(1.24,.10,.08),(.30,.10,.07),(-.30,.08,.06))):
        pts=[];nm=[]
        for u in np.linspace(0,1,22):
            a=a0*(.55+.45*u)+wob*math.sin(u*9+k*2);y=Y+H-.05-u*(H-.10);p,g=land(q,[V(2.6*math.sin(a),y,zc+2.6*math.cos(a))],V(-math.sin(a),0,-math.cos(a)))
            if norm(p[0]-V(0,y,zc))<2.2:pts.append(p[0]+g[0]*.022);nm.append(g[0])
        if len(pts)>4:
            pts=np.array(pts);T=np.gradient(pts,axis=0);sd=np.array([unit(np.cross(t,n)) for t,n in zip(T,nm)]);wd=w*(.65+.5*np.linspace(0,1,len(pts)))*(1+.25*np.sin(np.arange(len(pts))*1.7+k));strip(glow,pts,wd,sd,'#fff0a0','#ff4a0a',thick=.012,mat='glow');strip(glow,pts-np.array(nm)*.010,wd*1.45,sd,'#ff7a14','#a81404',thick=.012,mat='glow')
    glow+=flame((0,Y+H-.05,zc),1.25,.62,rg,7);
    for x,z,h in((-1.48,-2.35,.85),(1.50,-2.35,.95),(-1.66,-.9,.55),(1.68,-.6,.60),(-1.60,2.55,.70),(1.62,2.60,.78),(-1.72,1.0,.42),(1.74,1.1,.46)):
        for j in range(6):a=j*1.047;Q.ell((x+.20*math.sin(a),Y+.07,z+.20*math.cos(a)),(.105,.085,.095),rot(j,j*2,0),col=['#3a2622','#5a3a30','#2a1b1a'][j%3],seg=(7,4))
        glow+=flame((x,Y+.08,z),h,.40,rg,5)
    # flying sparks
    S=Metal('spark','#ffb42e','glow')
    for i in range(26):a=i*2.4;S.ell((.95*math.sin(a)*(.3+.7*(i%5)/4),Y+H+.4+.055*i,zc+.45*math.cos(a)),(.022+.010*(i%3),)*3,col='#ffcf5a' if i%2 else '#ff7a1e',seg=(5,3))
    glow+=S.out;return finish('volcano',[M(R,.040,4600),M(Q)],[R,Q],glow)
