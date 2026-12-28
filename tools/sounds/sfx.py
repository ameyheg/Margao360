"""Battle sounds, packed one after another into a single file."""
import json,subprocess,sys
from synth import *
rg=np.random.default_rng(12)
def draw():
    t=T(1.15);x=np.zeros(len(t));p=0
    while p<1.05:
        i=int(p*SR);n=T(.03);g=np.sin(2*np.pi*rg.uniform(240,420)*(1+.6*p)*n)*env(n,.001,.006);x[i:i+len(g)]+=g*rg.uniform(.3,1)*(.3+.7*p);p+=rg.uniform(.012,.034)*(1.3-.6*p)
    return bp(x,180,2600)*.9
def loose():
    t=T(.75);s=sum(a*np.sin(2*np.pi*f*t*(1+.02*np.exp(-t/.05)))*env(t,.001,d) for f,a,d in((148,1,.16),(297,.7,.11),(446,.45,.08),(742,.22,.05)));tw=bp(rg.normal(size=len(t)),700,5000)*env(t,.0005,.012)*1.4;u=np.clip((t-.02)/.5,0,1);w=bp(rg.normal(size=len(t)),900,4200)*np.sin(np.pi*u**.5)*(1-u)*.9;return s*.8+tw+w
def hit():
    t=T(.6);return sweep(t,190,70,.03)*env(t,.001,.09)*1.1+bp(rg.normal(size=len(t)),500,3200)*env(t,.0008,.020)*1.3+.35*np.sin(2*np.pi*np.cumsum(310+40*np.sin(2*np.pi*31*t))/SR)*env(t,.004,.12)
def swish():
    t=T(.62);u=t/.62;c=np.sin(np.pi*u**1.3)**2.2;n=rg.normal(size=len(t));a=bp(n,350,1400)*c;b=bp(n,1600,6200)*c**1.8;return a*1.1+b*1.0+.05*np.sin(2*np.pi*np.cumsum(2900+900*np.sin(np.pi*u))/SR)*c**3
def roar(d=2.3,f0=74,seed=1):
    r=np.random.default_rng(seed);t=T(d);u=t/d;jit=lp(r.normal(size=len(t)),28);jit/=np.abs(jit).max();f=f0*(1+.42*np.sin(np.pi*u**.6)-.18*u)*(1+.10*jit);ph=2*np.pi*np.cumsum(f)/SR;src=np.zeros(len(t))
    for h in range(1,46):src+=np.sin(h*ph+.5*np.sin(ph*.5))*h**-.72
    src=src*(1+.55*np.sin(ph*.5))+r.normal(size=len(t))*1.3;y=np.zeros(len(t))
    k=np.sin(np.pi*u**.7)
    for lo,hi,g in((180,620,1.),(560,1250,.95),(1300,2600,.55),(2600,4400,.20)):y+=bp(src,lo,hi)*g*(1 if lo<1000 else k)
    e=np.minimum(1,u/.09)*np.clip((1-u)/.42,0,1)**1.2;y=np.tanh(y/np.std(y)*.95)*e;return y+.35*np.sin(2*np.pi*np.cumsum(f*.5)/SR)*e
def fall():
    t=T(1.7);x=sweep(t,120,38,.09)*env(t,.003,.33)*1.5+lp(rg.normal(size=len(t)),220)*env(t,.004,.22)*2.4
    for _ in range(26):o=int(rg.uniform(.03,1.0)**1.4*SR);n=T(.12);g=bp(rg.normal(size=len(n)),rg.uniform(300,900),rg.uniform(1400,3600))*env(n,.001,rg.uniform(.01,.04));x[o:o+len(g)]+=g*rg.uniform(.1,.6)*np.exp(-o/SR/.5)
    return np.tanh(x*1.1)
def conch():
    d=3.3;t=T(d);u=t/d;f=304*(1-.13*np.exp(-t/.14))*(1-.035*np.clip((u-.86)/.14,0,1))*(1+.004*np.sin(2*np.pi*4.6*t)*np.clip(u*3,0,1));ph=2*np.pi*np.cumsum(f)/SR;b=.55+.45*np.sin(np.pi*np.clip(u,0,1)**.7);x=sum(a*b**(h*.35)*np.sin(h*ph+h) for h,a in enumerate((1,.62,.52,.26,.20,.11,.08,.05,.035,.02),1));x+=bp(rg.normal(size=len(t)),500,2600)*.10;e=np.minimum(1,t/.11)*np.clip((d-t)/.35,0,1)*(.86+.14*np.sin(np.pi*u));return np.tanh(x*.75)*e
def spin():
    d=2.0;t=T(d);m=.55+.45*np.sin(2*np.pi*11*t)**2;x=sum(a*np.sin(2*np.pi*f*t+q) for f,a,q in((523,.5,0),(1046.5,.38,1),(1568,.30,2),(2349,.22,3),(3136,.16,4),(4186,.09,5)))*m;n=rg.normal(size=len(t)+4800);n=bp(n,1500,5200);k=np.linspace(0,1,4800);w=n[:len(t)].copy();w[:4800]=w[:4800]*k+n[len(t):]*(1-k);return x*.55+w*m*.35
def throw():
    t=T(1.1);u=t/1.1;am=.5+.5*np.sin(2*np.pi*np.cumsum(20-9*u)/SR);n=rg.normal(size=len(t));w=bp(n,500,3800)*np.sin(np.pi*u**.45)*(1-u)**.6*am*1.5;s=sum(a*np.sin(2*np.pi*np.cumsum(f*(1.12-.22*u))/SR) for f,a in((1046,.4),(1568,.3),(2349,.2)))*np.exp(-t/.5)*am;return w+s*.6
def strike():
    t=T(1.5);x=sum(a*np.sin(2*np.pi*f*t+rg.uniform(0,6))*env(t,.0008,d) for f,a,d in((742,.5,.34),(1187,.6,.42),(1763,.55,.36),(2689,.5,.28),(3911,.42,.20),(5230,.3,.14),(7010,.2,.08)));return x*.7+hp(rg.normal(size=len(t)),2500)*env(t,.0005,.03)*1.2+sweep(t,160,60,.04)*env(t,.001,.10)*.8
def catch():
    t=T(.7);return sum(a*np.sin(2*np.pi*f*t)*env(t,.001,.18) for f,a in((1568,.6),(2349,.5),(3136,.3)))+hp(rg.normal(size=len(t)),3000)*env(t,.0005,.010)*.6
def creak():
    # The hydraulic arm: a pump under load and the frame giving a little.
    t=T(1.1);u=t/1.1;e=np.minimum(1,u/.08)*np.clip((1-u)/.25,0,1);f=88+34*np.sin(np.pi*u**.8);ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(h*ph+h)*a for h,a in((1,.5),(2,.42),(3,.28),(5,.16),(8,.08)))*e*.55+bp(rg.normal(size=len(t)),900,3000)*e*.22
    p=.05
    while p<.95:
        i=int(p*SR);n=T(.05);g=np.sin(2*np.pi*rg.uniform(330,620)*(1+.5*p)*n)*env(n,.001,.010);x[i:i+len(g)]+=g*rg.uniform(.15,.5);p+=rg.uniform(.02,.07)
    return x
def bells():
    # Ankle bells as the foot lands.
    t=T(.8);x=np.zeros(len(t))
    for _ in range(46):
        o=int(min(.42,abs(rg.normal(0,.075)))*SR);n=T(.26);f=rg.uniform(2900,6100);g=sum(a*np.sin(2*np.pi*f*r*n+rg.uniform(0,6))*env(n,.0006,d) for r,a,d in((1,.6,.075),(1.41,.3,.05),(2.03,.15,.03)));k=min(len(g),len(x)-o);x[o:o+k]+=g[:k]*rg.uniform(.15,.7)*np.exp(-o/SR/.22)
    return x+sweep(t,120,62,.02)*env(t,.001,.045)*2.2
mono=lambda x:x.mean(1) if x.ndim==2 else x
parts=[('draw',draw(),.30),('loose',loose(),.85),('hit',hit(),.80),('swish',swish(),.62),('roar',mono(room(roar(),rg,1.1,.22)),.95),('growl',mono(room(roar(1.7,58,7),rg,1.1,.22)),.70),('fall',fall(),.95),('conch',mono(room(conch(),rg,1.1,.30)),.72),('spin',spin(),.30),('throw',throw(),.72),('strike',strike(),.72),('catch',catch(),.40),('cheer',mono(crowd(rg,3.8,46,'cheer')),.85),('gasp',mono(crowd(rg,1.25,34,'gasp')),.62),('creak',creak(),.34),('bells',bells(),.46)]
table={};out=[];at=.05;out.append(np.zeros(int(.05*SR)))
for n,x,g in parts:
    x=np.asarray(x)/np.abs(x).max()*g
    if n!='spin':x[-240:]*=np.linspace(1,0,240)
    table[n]=[round(at,3),round(len(x)/SR,3)];pad=np.zeros(int(.12*SR));out+=[x,pad];at+=(len(x)+len(pad))/SR
y=np.concatenate(out).astype(np.float32);y.tofile('battle.raw');print(json.dumps(table),'%.1fs'%at)
json.dump(table,open('battle.json','w'))
subprocess.run('ffmpeg -y -v error -f f32le -ar 48000 -ac 1 -i battle.raw -c:a libmp3lame -b:a 80k -ar 44100 battle.mp3',shell=True,check=True)
