"""Drums, cymbals, crowds and battle sounds made from scratch. 48 kHz."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
def T(d):return np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo/(SR/2),min(.98,hi/(SR/2))],'band',output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f/(SR/2),'low',output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def env(t,a,d,p=1.):return np.minimum(1,t/max(a,1e-5))*np.exp(-np.maximum(0,t-a)/d)**p
def sweep(t,f0,f1,k):f=f1+(f0-f1)*np.exp(-t/k);return np.sin(2*np.pi*np.cumsum(f)/SR)
def dhol(rg,v=1.,deep=1.):
    t=T(.55);f=62*deep*rg.uniform(.98,1.02);x=sweep(t,f*2.1,f,.030)*env(t,.002,.16)+.35*np.sin(2*np.pi*f*2.32*t)*env(t,.001,.07)+.16*np.sin(2*np.pi*f*3.6*t)*env(t,.001,.05);n=bp(rg.normal(size=len(t)),900,5200)*env(t,.0006,.010);return np.tanh((x*1.1+n*.55)*1.3)*v
def treble(rg,v=1.):
    t=T(.22);f=rg.uniform(395,415);x=sum(a*np.sin(2*np.pi*f*r*t+rg.uniform(0,6))*env(t,.0008,d) for r,a,d in((1,.7,.055),(1.52,.42,.04),(2.11,.3,.03),(2.9,.2,.022)));return (x+bp(rg.normal(size=len(t)),1800,9000)*env(t,.0005,.012)*.8)*v*.7
def tasha(rg,v=1.):
    t=T(.12);f=rg.uniform(600,650);x=sum(a*np.sin(2*np.pi*f*r*t+rg.uniform(0,6)) for r,a in((1,.5),(1.6,.35),(2.4,.25)))*env(t,.0005,.018);return (x+bp(rg.normal(size=len(t)),2400,12000)*env(t,.0004,.020)*1.1)*v*.6
def taal(rg,v=1.,ring=.5):
    t=T(.12+ring);x=sum(a*np.sin(2*np.pi*f*rg.uniform(.997,1.003)*t+rg.uniform(0,6)) for f,a in((2310,.5),(3125,.6),(4380,.55),(5210,.4),(6740,.35),(8120,.22)))*env(t,.0006,.05+ring*.30);return (x*.35+hp(rg.normal(size=len(t)),5000)*env(t,.0004,.015)*.4)*v
def clap(rg,v=1.,people=9):
    t=T(.35);x=np.zeros(len(t))
    for _ in range(people):
        o=int(abs(rg.normal(0,.014))*SR);n=T(.09);c=bp(rg.normal(size=len(n)),rg.uniform(700,1100),rg.uniform(2400,4200))*env(n,.0006,rg.uniform(.010,.022));x[o:o+len(c)]+=c[:len(x)-o]*rg.uniform(.5,1)
    return x*v*.6
VOWEL=dict(a=((760,90,1.),(1180,110,.62),(2600,170,.22),(3500,240,.12)),o=((480,80,1.),(860,90,.55),(2500,170,.12),(3400,240,.07)),u=((330,70,1.),(780,90,.35),(2300,170,.07),(3300,240,.04)),e=((560,80,1.),(1820,120,.50),(2550,170,.30),(3500,240,.14)))
def voice(rg,f,vowel,breath=.05,to=None,bright=1.):
    """One singer: harmonics shaped by the mouth. f is pitch over time."""
    n=len(f);ph=2*np.pi*np.cumsum(f*(1+.004*np.cumsum(rg.normal(size=n))/np.sqrt(n)))/SR;x=np.zeros(n);u=np.linspace(0,1,n);s=rg.uniform(.92,1.14);A=VOWEL[vowel];B=VOWEL[to or vowel];fm=f.mean();step=512
    for h in range(1,int(min(26,5200/fm))+1):
        fh=f[::step]*h;uu=u[::step];g=np.zeros(len(fh))
        for (fa,wa,ga),(fb,wb,gb) in zip(A,B):c=(fa+(fb-fa)*uu)*s;g+=(ga+(gb-ga)*uu)/(1+((fh-c)/(wa*1.5))**2)
        x+=np.interp(np.arange(n),np.arange(len(fh))*step,g)*np.sin(ph*h+rg.uniform(0,6))*(h**(-.25*bright))
    return x+bp(rg.normal(size=n),500,3800)*breath*3
def crowd(rg,dur,people=36,kind='cheer',v=1.,wide=True):
    t=T(dur);out=np.zeros((len(t),2))
    for i in range(people):
        d=rg.uniform(.55,.95)*dur if kind=='cheer' else rg.uniform(.75,1.)*dur;o=rg.uniform(0,.30)*dur*(1 if kind=='cheer' else .18);n=min(int(d*SR),len(t)-int(o*SR));u=np.linspace(0,1,n);base=rg.choice([rg.uniform(150,230),rg.uniform(260,430)])
        if kind=='cheer':f=base*(1+.42*np.sin(np.pi*np.minimum(1,u*1.3)*.75)*rg.uniform(.5,1.2))*(1+.012*np.sin(2*np.pi*rg.uniform(5,7)*u*d));w,to=[('u','o'),('o','a'),('a','a'),('e','a')][rg.integers(4)];e=np.sin(np.pi*u**.55)**1.1
        elif kind=='gasp':f=base*(1.25-.35*u);w,to='o','u';e=np.minimum(1,u/.10)*(1-u)**1.2
        elif kind=='hey':f=base*(1.18-.22*u);w,to='e','e';e=np.minimum(1,u/.05)*(1-u)**.8
        else:f=base*(1.10-.18*u);w,to='o','o';e=np.minimum(1,u/.06)*(1-u)**.9
        x=voice(rg,f,w,.05,to)*e*rg.uniform(.4,1.);p=rg.uniform(.1,.9) if wide else .5;k=int(o*SR);out[k:k+n,0]+=x*np.cos(p*np.pi/2);out[k:k+n,1]+=x*np.sin(p*np.pi/2)
    out=np.stack([lp(out[:,c],5200) for c in(0,1)],1);return room(out/np.abs(out).max(),rg,.9,.30)*v
def whistle(rg,dur=.7,v=1.):
    t=T(dur);u=t/dur;f=2150+700*np.sin(np.pi*u**.7)+90*np.sin(2*np.pi*7*t);x=np.sin(2*np.pi*np.cumsum(f)/SR)+.10*bp(rg.normal(size=len(t)),1800,4200);return x*np.sin(np.pi*u)**.6*v*.30
_ir={}
def room(x,rg,d=1.1,mix=.25):
    """A small street echo."""
    if d not in _ir:
        t=T(d);r=np.random.default_rng(3);ir=np.stack([lp(r.normal(size=len(t)),4200)*np.exp(-t/(d*.22)) for _ in(0,1)],1);ir[:int(.012*SR)]=0
        for ms,g in((23,.5),(41,.38),(67,.30),(93,.2)):ir[int(ms*.001*SR),:]+=g*8
        _ir[d]=ir/np.sqrt((ir**2).sum(0))
    ir=_ir[d];x=x if x.ndim==2 else np.stack([x,x],1);w=np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1);out=np.zeros((len(w),2));out[:len(x)]=x;return out+w*mix
