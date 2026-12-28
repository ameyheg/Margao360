"""Needs: pip install numpy scipy pretty_midi, pip install --no-deps tinysoundfont, and ffmpeg.
python3 music.py carnival,ganesh,visarjan,lanterns,bustle   then copy the mp3 files to scene/assets/audio.
shigmo.mp3 and narkasur.mp3 are now the owner's own drum recordings: do not overwrite them with the shigmo() and narkasur() tunes below.
Longer festival tunes: the site's own eight-bar themes, now with new layers, a break and a second melody."""
import sys,subprocess,os,re
import tinysoundfont,pretty_midi
from synth import *
from themes import load
SF=os.path.join(os.path.dirname(pretty_midi.__file__),'TimGM6mb.sf2')
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def midi(n):m=re.match(r'([A-G])([#b]?)(-?\d)',n);return PC[m[1]]+(m[2]=='#')-(m[2]=='b')+12*(int(m[3])+1)
class Song:
    def __init__(s,bpm,beats,bars=32,seed=1):s.spb=60/bpm;s.bar=beats;s.n=int(round(bars*beats*s.spb*SR));s.ev=[];s.out=np.zeros((s.n,2));s.rg=np.random.default_rng(seed);s.ch={}
    def at(s,bar,beat=0):return (bar*s.bar+beat)*s.spb
    def note(s,prog,n,bar,beat,dur,vel=.7,bank=0):
        k=(bank,prog)
        if k not in s.ch:s.ch[k]=9 if bank==128 else [c for c in range(16) if c!=9][sum(1 for q in s.ch if q[0]!=128)]
        n=midi(n) if isinstance(n,str) else n;t=s.at(bar,beat)+s.rg.normal(0,.0035);v=int(np.clip(vel*127*s.rg.uniform(.93,1.05),1,127));s.ev+=[(t,1,s.ch[k],n,v),(t+dur*s.spb*.96,0,s.ch[k],n,0)]
    def line(s,prog,bar,text,vel=.7,octave=0):
        """'A4:1 B4:.5 -:1 A4+C5:2' notes and lengths in beats."""
        b=0
        for w in text.split():
            n,d=w.split(':');d=float(d)
            if n!='-':
                for q in n.split('+'):s.note(prog,midi(q)+12*octave,bar,b,d,vel)
            b+=d
    def hit(s,x,bar,beat,g=1.,pan=.5,jit=.003):
        x=x if x.ndim==2 else np.stack([x*np.cos(pan*np.pi/2),x*np.sin(pan*np.pi/2)],1)*1.2;i=int((s.at(bar,beat)+s.rg.normal(0,jit))*SR)%s.n;k=np.arange(i,i+len(x))%s.n;np.add.at(s.out,k,x*g)
    def drum(s,n,bar,beat,vel=.7):s.note(0,n,bar,beat,.2,vel,128)
    def check(s,name):
        # Long notes that rub a semitone against the theme beneath them.
        x=load(name).mean(1);from_=N8=8;f=np.fft.rfftfreq(16384,1/SR);bad={}
        for t,on,c,n,v in s.ev:
            if not on or c==9 or n<45:continue
            bar=t/(s.bar*s.spb);sec=int(bar//8);
            if s.levels[min(sec,3)]<.5:continue
            i=int((t%(8*s.bar*s.spb))*SR);w=x[i:i+16384]
            if len(w)<16384:continue
            p=np.abs(np.fft.rfft(w*np.hanning(16384)))**2;k=(f>200)&(f<1800);pc=np.zeros(12);np.add.at(pc,(np.round(12*np.log2(f[k]/440)+69)%12).astype(int),p[k]);pc/=pc.max();q=n%12
            if pc[q]<.10 and (pc[(q+1)%12]>.45 or pc[(q-1)%12]>.45):bad.setdefault(round(bar%32,2),[]).append(pretty_midi.note_number_to_name(n))
        print(' ',name,'rubbing notes',len(bad),dict(list(bad.items())[:14]))
    def render(s,gain=1.,wet=.12):
        if not s.ev:return
        y=tinysoundfont.Synth(gain=0,samplerate=SR);f=y.sfload(SF)
        for (bank,prog),c in s.ch.items():y.program_select(c,f,bank,prog)
        tail=3*SR;b=np.zeros((s.n+tail,2),np.float32);p=0
        for t,on,c,n,v in sorted(s.ev,key=lambda e:(e[0],e[1])):
            i=int(np.clip(t*SR,0,s.n+tail))
            if i>p:b[p:i]=np.frombuffer(y.generate(i-p),np.float32).reshape(-1,2);p=i
            (y.noteon(c,n,v) if on else y.noteoff(c,n))
        b[p:]=np.frombuffer(y.generate(len(b)-p),np.float32).reshape(-1,2);w=room(b.astype(float),s.rg,1.3,wet);s.melodic=np.zeros_like(s.out);
        for i in range(0,len(w),s.n):q=w[i:i+s.n];s.melodic[:len(q)]+=q
        s.out+=s.melodic*gain
    def theme(s,name,levels):
        """The original loop under every section. levels: one gain per eight bars."""
        x=load(name).astype(float);L=len(x);m=len(levels);g=np.zeros(s.n)
        for i,v in enumerate(levels):g[int(i*s.n/m):int((i+1)*s.n/m)]=v
        k=int(.05*SR);g=np.convolve(np.concatenate([g[-k:],g,g[:k]]),np.ones(k)/k,'same')[k:-k];reps=s.n//L+2;y=np.tile(x,(reps,1))[:s.n];s.bed=y*g[:,None]*float(1/np.sqrt((x**2).mean())*.10);s.levels=levels;return s
    def balance(s,under=.46,lead=1.0,full=.64):
        # Each section's new layers are set against the loudness of the theme.
        m=len(s.levels);want=[under,under,max(.25,(1.06**2-s.levels[2]**2))**.5*lead,full];g=np.zeros(s.n);cut=[int(i*s.n/m) for i in range(m+1)];r=[np.sqrt((s.out[a:b]**2).mean()) for a,b in zip(cut,cut[1:])]
        for i in range(m):g[cut[i]:cut[i+1]]=want[i]*.10/max(r[i],1e-6) if i else want[1]*.10/max(r[1],1e-6)
        k=int(.04*SR);g=np.convolve(np.concatenate([g[-k:],g,g[:k]]),np.ones(k)/k,'same')[k:-k];return s.bed+s.out*g[:,None]
    def save(s,name,rms,kb=80,**k):
        s.check(name);y=s.balance(**k);y=np.stack([hp(np.concatenate([y[-SR:,c],y[:,c]]),32)[SR:] for c in(0,1)],1);y*=rms/np.sqrt((y**2).mean());lv=np.sqrt(np.convolve((y**2).mean(1),np.ones(1200)/1200,'same'));y=y/np.maximum(1,(lv/(rms*2.1))**.5)[:,None];y=np.tanh(y*1.05)/1.05;y=y/max(1,np.abs(y).max()/.89);y.astype(np.float32).tofile(name+'.raw')
        subprocess.run(f'ffmpeg -y -v error -f f32le -ar 48000 -ac 2 -i {name}.raw -c:a libmp3lame -b:a {kb}k -joint_stereo 1 {name}.mp3',shell=True,check=True);sec=[round(float(np.sqrt((y[int(i*len(y)/8):int((i+1)*len(y)/8)]**2).mean())),3) for i in range(8)];print(name,'%.2fs'%(len(y)/SR),'rms',round(float(np.sqrt((y**2).mean())),3),'peak %.2f'%np.abs(y).max(),'by eighth',sec,'%dKB'%(os.path.getsize(name+'.mp3')//1024))
def shigmo():
    s=Song(138,4,seed=3).theme('shigmo',[1,.95,.30,.95]);r=s.rg
    for b in range(8,32):
        if b<16 or b>=24:
            for q in(1,3):s.hit(taal(r,.55),b,q,pan=.68)
            for q in(.5,1.5,2.5,3.5):s.hit(taal(r,.28,.12),b,q,pan=.70)
        if b%4==3 and b<24:[s.hit(tasha(r,.28+.05*k),b,2+k*.25,pan=.3) for k in range(8)]
    # the break: dhols call, the whole troupe answers
    call=[(0,1),(.75,.7),(1.5,.9),(2,.6),(2.5,1),(3,.8)];ans=[(0,1),(.5,.5),(1,1),(1.5,.5),(2,1),(2.25,.5),(2.5,.7),(2.75,.5),(3,1),(3.5,.7)]
    for b in range(16,24):
        for q,v in(call if b%2==0 else ans):s.hit(dhol(r,v),b,q,.95,.40);s.hit(dhol(r,v*.7,1.12),b,q+.01,.8,.62)
        for k in range(16):s.hit(tasha(r,(.42 if k%4==0 else .20)*(1 if b%2 else .6)),b,k*.25,.9,.28 if k%2 else .74)
        if b%2:s.hit(taal(r,.7),b,0,pan=.6);s.hit(taal(r,.7),b,2,pan=.4);s.hit(clap(r,.7),b,1,.9);s.hit(clap(r,.7),b,3,.9)
    for b in(17,19,21,23):s.hit(crowd(r,.55,30,'hoh',.50),b,3)
    s.hit(crowd(r,3.4,34,'cheer',.34),22,2)
    # a pipe over the last eight bars, and a quiet one in the second eight
    p='A5:1 F#5:.5 A5:.5 B5:1 A5:1 | F#5:1 E5:.5 F#5:.5 D5:2 | A5:1 F#5:.5 A5:.5 B5:1 D6:1 | A5:3 -:1 | D6:1 B5:.5 D6:.5 A5:1 F#5:1 | A5:.5 B5:.5 A5:.5 F#5:.5 E5:2 | F#5:1 A5:1 B5:.5 A5:.5 F#5:1 | E5:.5 F#5:.5 E5:.5 D5:.5 D5:2'.split(' | ')
    for i,t in enumerate(p):s.line(111,24+i,t,.62);s.line(73,8+i,t,.50,0 if i%4 else 0)
    for b in range(20,24):s.line(111,b,['A5:.5 B5:.5 A5:1 -:2','F#5:.5 A5:.5 F#5:1 -:2','A5:.5 B5:.5 D6:1 -:2','B5:.5 A5:.5 F#5:.5 E5:.5 D5:2'][b-20],.55)
    s.render(.62);s.save('shigmo',.107)
def visarjan():
    s=Song(144,4,seed=5).theme('visarjan',[1,.95,.32,.95]);r=s.rg
    for b in range(8,32):
        if b<16 or b>=24:
            for q in range(4):s.hit(taal(r,.50 if q%2 else .30),b,q,pan=.35)
            s.hit(clap(r,.5),b,1,.8);s.hit(clap(r,.5),b,3,.8)
    for b in range(16,24):
        for q,v in((0,1),(.75,.6),(1,.9),(1.75,.5),(2,1),(2.5,.7),(3,.9),(3.5,.6)):s.hit(dhol(r,v,.94),b,q,1.,.42);s.hit(dhol(r,v*.7,1.1),b,q+.012,.8,.60)
        for k in range(16):s.hit(tasha(r,.40 if k%4==2 else .20),b,k*.25,.9,.72)
        for q in(0,1,2,3):s.hit(taal(r,.65),b,q,pan=.35)
        if b>=20:s.hit(clap(r,.8),b,1,.9);s.hit(clap(r,.8),b,3,.9)
    for b in(17,19,21,23):s.hit(crowd(r,.8,36,'hoh',.52),b,2)
    s.hit(crowd(r,3.2,34,'cheer',.32),22,3)
    p='E5:1 G5:.5 E5:.5 C#5:1 D5:1 | E5:1.5 F5:.5 G5:1 E5:1 | E5:.5 G5:.5 E5:.5 D5:.5 C#5:1 A4:1 | D5:1 C#5:.5 D5:.5 E5:2 | A5:1.5 G5:.5 F5:1 E5:1 | F5:.5 G5:.5 F5:.5 D5:.5 D5:2 | E5:1 C#5:.5 E5:.5 F5:.5 E5:.5 D5:.5 C#5:.5 | D5:1.5 E5:.5 A4:2'.split(' | ')
    for i,t in enumerate(p):s.line(111,24+i,t,.62);s.line(20,8+i,t,.36)
    for b in range(20,24):s.line(111,b,['A5:1 G5:.5 F5:.5 E5:2','F5:.5 E5:.5 D5:1 E5:2','A5:1 G5:.5 F5:.5 E5:1 F5:1','E5:.5 D5:.5 C#5:.5 D5:.5 A4:2'][b-20],.55)
    s.render(.60);s.save('visarjan',.101)
def narkasur():
    s=Song(126,4,seed=7).theme('narkasur',[1,.95,.34,.92]);r=s.rg
    for b in range(8,16):
        s.line(57,b,['A2+E3:3 -:1','A2+E3:1.5 A#2+F3:2 -:.5','A2+E3:3 -:1','A2+E3:1.5 G2+E3:2 -:.5'][b%4],.62);s.note(116,45 if b%2 else 41,b,0,1,.8);s.note(116,38,b,2.5,1,.6)
    for b in range(16,24):
        for q,v in((0,1),(1.5,.8),(2,.9),(3.25,.6),(3.5,.9)):s.hit(dhol(r,v,.80),b,q,1.15,.5)
        for q in(.5,1,2.5,3):s.hit(treble(r,.55),b,q,.9,.68)
        for k in range(8):s.hit(tasha(r,.30 if k%2 else .16),b,k*.5,.8,.30)
        s.note(116,36,b,0,2,.95);s.note(116,36,b,3.5,1,.8)
        if b>=18:s.line(48,b,['A3+C#4:4','A#3+D4:4','A3+C#4:4','G3+A#3:2 A3+C#4:2'][b%4],.42)
    for b in range(18,24):s.hit(crowd(r,.42,34,'hey',.46),b,1);s.hit(crowd(r,.42,34,'hey',.46),b,3)
    # the last eight: a deep dance beat, as on any Narkasur night
    for b in range(24,32):
        for q in range(4):
            t=T(.30);s.hit(sweep(t,150,46,.026)*env(t,.001,.11),b,q,.85,.5,.0005);s.hit(hp(r.normal(size=int(.05*SR)),7500)*env(T(.05),.0005,.014),b,q+.5,.20,.56,.0005)
        s.hit(clap(r,.75,5),b,1,.8);s.hit(clap(r,.75,5),b,3,.8)
        bl='A1:.5 A2:.5 A1:.5 A2:.5 A1:.5 A2:.5 A#1:.5 A#2:.5' if b%4!=3 else 'G1:.5 G2:.5 G1:.5 G2:.5 A1:.5 A2:.5 A1:.5 A2:.5';s.line(38,b,bl,.70)
        s.line(57,b,['A3:1.5 A#3:.5 A3:1 G3:1','A3:3 -:1','C#4:1.5 A#3:.5 A3:1 G3:1','A3:3 -:1'][b%4],.55);s.line(48,b,['A4+C#5:4','A4+D5:4','A4+C#5:4','A4+C#5:4'][b%4],.32)
    s.hit(crowd(r,3.2,36,'cheer',.30),23,2);s.render(.62);s.save('narkasur',.110)
def carnival():
    s=Song(120,4,seed=9).theme('carnival',[1,.95,.0,.92]);r=s.rg;C=[('G3+B3+D4','G2','D3'),('E3+G3+B3','E2','B2'),('C3+E3+G3','C2','G2'),('D3+F#3+A3','D2','A2')]
    agogo=[(0,67),(.5,67),(1.25,68),(1.75,68),(2.25,67),(2.75,67),(3,68),(3.5,68)]
    def samba(b,v=1.):
        for q,n in agogo:s.drum(n,b,q,.50*v)
        for k in range(16):s.drum(70 if k%4 else 82,b,k*.25,(.42 if k%4==0 else .26)*v)
        s.drum(54,b,1,.45*v);s.drum(54,b,3,.45*v)
    for b in range(8,32):samba(b,.8 if b<16 else 1.)
    # tune B: accordion and brass over C D Bm Em, C D G G
    B=[('C4+E4+G4','C2','G2'),('D4+F#4+A4','D2','A2'),('B3+D4+F#4','B1','F#2'),('E4+G4+B4','E2','B2'),('C4+E4+G4','C2','G2'),('D4+F#4+A4','D2','A2'),('G3+B3+D4','G2','D3'),('G3+B3+D4','G2','D2')]
    mel='G5:.5 E5:.5 G5:.5 A5:1 G5:.5 E5:1 | F#5:.5 D5:.5 F#5:.5 A5:1 F#5:.5 D5:1 | F#5:.5 D5:.5 F#5:.5 B5:1 A5:.5 F#5:1 | G5:1 E5:.5 F#5:.5 G5:2 | G5:.5 E5:.5 G5:.5 C6:1 B5:.5 A5:1 | A5:.5 F#5:.5 A5:.5 D6:1 C6:.5 A5:1 | B5:1 A5:.5 G5:.5 D5:1 E5:1 | G5:2 -:.5 D5:.5 E5:.5 F#5:.5'.split(' | ')
    for i,((ch,lo,hi),m) in enumerate(zip(B,mel)):
        b=16+i;s.line(21,b,m,.66);s.line(56,b,m,.40,-1)
        for q in(.5,1.5,2.5,3.5):
            for n in ch.split('+'):s.note(25,midi(n),b,q,.35,.50)
        s.line(33,b,f'{lo}:1.5 {hi}:.5 {hi}:1.5 {lo}:.5',.78)
        for q,v in((0,.45),(1,1),(2,.45),(3,1)):t=T(.4);s.hit(sweep(t,96,58,.05)*env(t,.002,.15)*v,b,q,.70,.5)
        for q in(1,3):s.drum(38,b,q,.55)
        for q in(.75,1.75,2.5,3.75):s.drum(38,b,q,.28)
        s.line(61,b,['-:3 D5+G5:.5 -:.5','-:3 D5+A5:.5 -:.5'][i%2],.55)
    # trumpets answer the theme at the end
    ans='-:2.5 D5:.5 G5:.5 B5:.5 | B5:1 G5:.5 B5:.5 E5:1 -:1 | -:1.5 E5:.5 G5:.5 C6:.5 B5:.5 G5:.5 | A5:2 F#5:1 D5:1 | -:2.5 G5:.5 B5:.5 D6:.5 | B5:1.5 G5:.5 E5:1 -:1 | C6:.5 B5:.5 A5:.5 G5:.5 E5:1 G5:1 | F#5:.5 A5:.5 D6:1 -:2'.split(' | ')
    for i,t in enumerate(ans):s.line(56,24+i,t,.52);s.line(66,8+i,t,.34,-1)
    for b,q in((8,0),(15,2),(23,3),(28,0)):s.hit(whistle(r,.55,.8),b,q,pan=.7);s.hit(whistle(r,.35,.7),b,q+1,pan=.7)
    s.hit(crowd(r,3.0,34,'cheer',.24),15,2);s.hit(crowd(r,3.2,34,'cheer',.26),23,2);[s.hit(clap(r,.5),b,q,.7) for b in range(24,32) for q in(1,3)]
    s.render(.62);s.save('carnival',.090)
def ganesh():
    s=Song(132,4,seed=11).theme('ganesh',[1,.95,.30,.95]);r=s.rg;C=['C4+E4+G4','C4+E4+A4','B3+D4+F4+G4','C4+E4+G4']
    for b in range(8,32):
        s.line(20,b,C[b%4]+':4',.34 if b<16 else .40)
        for q in(0,2):s.hit(taal(r,.42,.9),b,q,pan=.62)
        for q in(1,3):s.hit(taal(r,.26,.15),b,q,pan=.62)
        if b%4==0:s.hit(taal(r,.40,1.4),b,0,pan=.35)
    for b in range(16,24):
        for q,v in((0,.8),(1.5,.5),(2,.7),(3.5,.4)):s.hit(dhol(r,v,1.25),b,q,.55,.42)
        for q in(.5,1,2.5,3,3.25):s.hit(treble(r,.34),b,q,.7,.60)
        s.line(33,b,['C2:2 G2:2','A1:2 E2:2','G1:2 D2:2','C2:2 G1:2'][b%4],.45)
    f='G5:1.5 E5:.5 G5:1 A5:1 | G5:1 E5:.5 D5:.5 C5:2 | D5:1.5 F5:.5 G5:1 F5:1 | E5:3 -:1 | G5:1.5 A5:.5 C6:1 A5:1 | G5:1 A5:.5 G5:.5 E5:2 | F5:1.5 D5:.5 G5:1 B4:1 | C5:3 -:1'.split(' | ')
    for i,t in enumerate(f):s.line(73,16+i,t,.66);s.line(73,24+i,t,.46);s.line(104,8+i,t,.34)
    s.render(.66);s.save('ganesh',.074)
def lanterns():
    s=Song(112,3,seed=13).theme('lanterns',[1,.95,.45,.95]);r=s.rg;A=[('C4','E4','G4','E5'),('A3','C4','E4','A4'),('F3','A3','C4','F4'),('G3','D4','G4','D5')]
    for b in range(8,32):
        a=A[b%4]
        if b<16 or b>=24:
            for k,n in enumerate((0,1,2,3,2,1)):s.note(15,midi(a[n])+12,b,k*.5,.8,.34)
        s.line(49,b,'+'.join(a[:3])+':3',.26 if b<16 else .32);s.hit(taal(r,.16,.9),b,0,pan=.6)
    f='C5:1 E5:1 G5:1 | A5:1.5 G5:.5 E5:1 | F5:1.5 D5:.5 C5:1 | D5:2 G4:1 | E5:1 G5:1 C6:1 | C6:2 A5:1 | A5:1 G5:.5 F5:.5 E5:1 | D5:2 -:1'.split(' | ')
    for i,t in enumerate(f):s.line(73,16+i,t,.60);s.line(73,24+i,t,.42);s.line(32,16+i,A[i%4][0].replace('4','2').replace('3','2')+':3',.42)
    s.render(.70);s.save('lanterns',.064)
def bustle():
    """People along the road: talk, clapping, a whistle now and then."""
    r=np.random.default_rng(17);d=20.;n=int(d*SR);o=np.zeros((n,2))
    def put(x,t,g):i=int(t*SR);k=np.arange(i,i+len(x))%n;np.add.at(o,k,x*g)
    for i in range(260):
        L=r.uniform(.25,.9);k=int(L*SR);u=np.linspace(0,1,k);f=r.choice([r.uniform(105,160),r.uniform(180,280)])*(1+.10*np.sin(2*np.pi*r.uniform(1,3)*u+i)-.08*u);v=['a','e','o','u'][r.integers(4)];w=['a','e','o','u'][r.integers(4)];x=voice(r,f,v,.10,w)*np.sin(np.pi*u)**.5*(.6+.4*np.sin(2*np.pi*r.uniform(3,6)*u*L));x=lp(x,2600);p=r.uniform(.05,.95);put(np.stack([x*np.cos(p*1.57),x*np.sin(p*1.57)],1)/np.abs(x).max(),(i+r.uniform(0,1.5))*d/260,r.uniform(.05,.18))
    for t,c in((2.2,5),(9.0,8),(15.4,6)):[put(room(clap(r,r.uniform(.3,.7),4),r,.9,.3),t+.36*j+r.normal(0,.02),.28) for j in range(c)]
    for t in(5.6,13.0):put(room(whistle(r,.6,.6),r,.9,.4),t,.30)
    put(crowd(r,3.2,22,'cheer',.9),7.6,.24);put(crowd(r,2.6,18,'cheer',.9),17.0,.20);o=np.stack([lp(np.concatenate([o[-SR:,c],o[:,c]]),6000)[SR:] for c in(0,1)],1);o*=.070/np.sqrt((o**2).mean());o=np.tanh(o);o.astype(np.float32).tofile('crowd.raw');subprocess.run('ffmpeg -y -v error -f f32le -ar 48000 -ac 2 -i crowd.raw -c:a libmp3lame -b:a 64k crowd.mp3',shell=True,check=True);print('crowd peak %.2f'%np.abs(o).max(),os.path.getsize('crowd.mp3')//1024,'KB')
if __name__=='__main__':
    for n in sys.argv[1].split(','):globals()[n]()
