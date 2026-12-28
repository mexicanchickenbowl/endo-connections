"""Voice plus quiet paper sound effects -> out/.mix.wav. Effects are synthesised here; no music (add it in Instagram)."""
import sys,json,numpy as np,soundfile as sf,pyloudnorm as pyln
from scipy.signal import butter,sosfilt,resample_poly
d=sys.argv[1];SR=48000;ev=json.load(open(d+'/out/.sfx.json'));v,sr=sf.read(d+'/narration.flac');v=resample_poly(v,SR//sr,1)
N=int(ev['duration']*SR);v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'hp',fs=SR,output='sos'),v)
# light compression and presence so it carries on a phone speaker
env=np.sqrt(np.maximum(1e-9,sosfilt(butter(1,12,'lp',fs=SR,output='sos'),v**2)));g=np.where(env>.09,(.09/np.maximum(env,1e-6))**.35,1);v=v*g
v=v+.16*sosfilt(butter(2,[2600,6500],'bp',fs=SR,output='sos'),v)
R=np.random.default_rng(7)
def bp(x,a,b):return sosfilt(butter(2,[a,min(b,SR/2-100)],'bp',fs=SR,output='sos'),x)
def noise(s):return R.standard_normal(int(s*SR))
def env_(n,a,p=3):t=np.arange(n)/n;return np.minimum(1,t/a)*(1-t)**p
def grit(n,rate):x=np.zeros(n);i=R.integers(0,n,int(n/SR*rate));x[i]=R.standard_normal(len(i))*3;return x
def fx(k):
    if k=='tap':n=noise(.09);return bp(n,350,2600)*env_(len(n),.02,7)*1.5+.5*np.sin(2*np.pi*170*np.arange(len(n))/SR)*env_(len(n),.02,9)
    if k=='thud':n=noise(.28);return bp(n,60,500)*env_(len(n),.02,6)*2.2+.9*np.sin(2*np.pi*88*np.arange(len(n))/SR)*env_(len(n),.02,7)
    if k in('slide','rustle'):n=noise(.42);return(bp(n,1500,7000)*.7+bp(grit(len(n),900),1200,8000)*.8)*env_(len(n),.3,2)
    if k=='whoosh':n=noise(.6);t=np.linspace(0,1,len(n));return(bp(n,300,1200)*(1-t)+bp(n,900,4200)*t)*np.sin(np.pi*t)**2*1.2
    if k=='flip':n=noise(.26);return(bp(n,900,6000)+bp(grit(len(n),1500),1500,9000))*env_(len(n),.35,2.4)
    if k=='snip':
        a=np.zeros(int(.2*SR))
        for o,s in((0,1),(.075,.8)):n=noise(.035);n=bp(n,2500,11000)*env_(len(n),.05,5)*s*2;i=int(o*SR);a[i:i+len(n)]+=n
        return a
    if k=='tear':n=noise(.7);t=np.linspace(0,1,len(n));return(bp(grit(len(n),5200),900,9000)*1.1+bp(n,1500,6000)*.4)*np.sin(np.pi*t)**.7
    if k=='pop':t=np.arange(int(.09*SR))/SR;return np.sin(2*np.pi*(420+900*t/.09)*t)*env_(len(t),.04,4)*.9
    if k=='tick':n=noise(.03);return bp(n,1800,7000)*env_(len(n),.03,8)*2
    if k=='drop':t=np.arange(int(.16*SR))/SR;return np.sin(2*np.pi*(900-3200*t)*t)*env_(len(t),.03,4)*.8
    n=noise(.1);return bp(n,500,4000)*env_(len(n),.05,5)
s=np.zeros(N+SR*2);last={}
for e in sorted(ev['events'],key=lambda e:e['t']):
    if e['t']<0 or e['t']-last.get(e['name'],-9)<.05:continue
    last[e['name']]=e['t'];x=fx(e['name']);x=x/max(1e-6,np.max(np.abs(x)))*.16*e.get('g',1)*R.uniform(.85,1.1);i=int(e['t']*SR);s[i:i+len(x)]+=x
m=pyln.Meter(SR)
def limit(x,c=.80):  # look-ahead peak limiter, 4 ms
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    p=maximum_filter1d(np.abs(x),385);g=np.minimum(1,c/np.maximum(p,1e-6));return x*uniform_filter1d(g,385)
x=v*10**((-14.6-m.integrated_loudness(v))/20)+s[:N]
for _ in range(3):x=limit(x*10**((-14.0-m.integrated_loudness(x))/20))
sf.write(d+'/out/.mix.wav',x,SR);print('loudness',round(m.integrated_loudness(x),1),'LUFS')
