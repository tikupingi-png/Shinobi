"""Original stereo sound effects for the five preview shots, no music."""
import os
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
out=Path(os.environ['OUT'])
sr=48000
rng=np.random.default_rng(1404)
tau=2*np.pi
def timeline(duration):
    return np.arange(round(sr*duration))/sr
def noise(n,lo,hi):
    s=signal.sosfilt(signal.butter(3,[lo,hi],'bandpass',fs=sr,output='sos'),rng.normal(size=n))
    return s/(s.std()+1e-8)
def add(start,x,pan=0):
    idx=round(sr*start)
    n=min(len(x),len(bus)-idx)
    if n<=0:return
    g=(np.clip(pan,-1,1)+1)*np.pi/4
    bus[idx:idx+n]+=np.column_stack([x*np.cos(g),x*np.sin(g)])[:n]
def air(start,d,lo,hi,vol,p=0,move=0):
    u=timeline(d)
    f=u/d
    add(start,noise(len(f),lo,hi)*vol*np.sin(np.pi*f)**1.8,p+move*f)
def snap(start,decay,lo,hi,gain,pan=0):
    u=timeline(decay*6)
    add(start,noise(len(u),lo,hi)*gain*np.exp(-u/decay)*np.minimum(1,u/.001),pan)
def tone(at,d,rate,g,pan=0):
    u=timeline(d)
    f=rate(u) if callable(rate) else np.full(len(u),rate)
    add(at,np.sin(tau*np.cumsum(f)/sr)*np.exp(-5*u/d)*np.minimum(1,u/.004)*g,pan)
def thump(t,amp):
    tone(t,1.08,lambda u:37+99*np.exp(-u*21),.55*amp)
    snap(t,.071,100,1540,amp*.27)
    snap(t,.26,35,135,amp*.47)
    snap(t,.022,2700,11200,amp*.126)
def metal(at,f,g):
    for j,k in enumerate([1,1.45,2.38,3.8,4.62]):
        tone(at,(1.8-.22*j),f*k,g/(1+j),rng.uniform(-.45,.45))
    snap(at,.014,3700,13300,g)
def crackle(at,d,n,g):
    for j in range(n):
        pos=rng.uniform(0,d)
        snap(at+pos,rng.uniform(.002,.016),700,13000,g*rng.random()**2,rng.uniform(-.98,.98))
def save(name):
    for idx in [0,1]:
        ir=rng.normal(size=round(sr*.85))*np.exp(-timeline(.85)*7.5)
        ir[:round(sr*.023)]=0
        ir=signal.sosfilt(signal.butter(2,[110,5600],'bandpass',fs=sr,output='sos'),ir)
        bus[:,idx]+=signal.fftconvolve(bus[:,idx],ir/np.linalg.norm(ir))[:len(bus)]*.22
    bus[:480]*=np.linspace(0,1,480)[:,None]
    bus[-4800:]*=np.linspace(1,0,4800)[:,None]
    wave=np.tanh(bus*.162/np.std(bus))
    wave*=.87/np.max(np.abs(wave))
    wave*=10**({'Kirin':-2,'Rasenshuriken':-3.5,'Firestorm':-5,'Rescue':-3.8,'Jonin':-3.2}[name]/20)
    write(out/(name+'.wav'),sr,(wave*32767).astype('<i2'))
    return wave
allfx=[]
# Storm, static leaders, a descending growl and a close thunderclap
bus=np.zeros((len(timeline(5.2)),2))
for side in [-.7,.7]:
    air(0,5.6,1000,8900,.021,side)
    air(0,5.2,32,117,.089,side)
for t,g,pan in [(.62,.85,-.54),(1.24,.63,.52),(1.66,.35,-.3),(2.81,.59,.65),(3.54,1.3,0)]:
    snap(t,.027,2200,9023,.17*g,pan)
    snap(t+.023,.098,258,1720,.15*g,pan)
    snap(t+.08,.45,35,167,.23*g,pan)
    crackle(t,.23,18,g*.11)
u=timeline(2.15)
growl=95+47*np.sin(u*1.93)+1.4*noise(len(u),5,62)
wave=np.sin(np.cumsum(growl)*tau/sr+1.8*np.sin(1045*u))
add(1.34,.116*wave*noise(len(u),22,450)*np.sin(np.pi*u/2.15))
air(2.41,1.38,520,4300,.127,-.76,1.51)
crackle(2.66,.95,70,.089)
thump(3.55,1.45)
for i in range(7):
    snap(3.58+i*.087,.33,33,210,.17/(1+i*.36),.59*(-1)**i)
allfx.append(save('Kirin'))
# A vortex whines faster as the wind vanes lock in
bus*=0
air(0,4.8,74,545,.146)
u=timeline(3.62);rate=13*u+2.2
whirl=tau*np.cumsum(rate)/sr
whine=138+203*u+29*np.sin(u*4)-530*np.maximum(0,(u-2.91))**1.25
shape=np.minimum(1,u/.84)*np.minimum(1,(3.62-u)/.2)
for side in [-1,1]:
    buzz=.043*np.sin(tau*np.cumsum(whine*side)/sr+3*np.cos(whirl))+.121*noise(len(u),720,4200)
    add(0,buzz*shape*(.61+.28*np.sin(whirl+side*1.1)),side*.78)
for t in [.49,1.36,1.55,1.84,2.69,3.05]:
    air(t,.48,1630,8012,.067,-.7,1.46)
air(2.97,.74,120,1996,.23,.7,-1.5)
thump(3.55,1.27)
for i in range(20):
    k=i/20
    snap(3.55+.87*k,.058,210+(k*931),5260,.109*(1-k),.89*np.sin(i*1.1))
air(3.53,1.49,211,1622,.149)
allfx.append(save('Rasenshuriken'))
# Wind on the right, flame on the left, ignition centered
bus=np.zeros((len(timeline(2.4)),2))
air(0,1.54,89,760,.17,-1,1)
air(0,1.46,855,6911,.067,1,-1)
air(.18,1.2,110,1834,.086,.82,-1.43)
thump(1.03,1)
air(.86,1.69,58,450,.281)
air(.94,1.51,640,2265,.105)
crackle(.19,2.19,126,.129)
snap(1.3,.28,55,175,.189)
allfx.append(save('Firestorm'))
# Rain, scraping boots, blade contact and a pulsing current of chakra
bus=np.zeros((len(timeline(2.8)),2))
air(0,3.1,1405,9444,.021)
air(.03,.81,117,1273,.13,.94,-1.82)
air(.3,.5,2694,10423,.076,-.93,1.18)
snap(.58,.062,123,620,.28,-.43)
metal(.72,1546,.29)
thump(.73,.47)
crackle(.73,.22,29,.095)
u=timeline(1.59)
env=np.sin(np.pi*u/1.59)**1.33
add(1.19,(np.sin(1344*u+7*np.sin(u*6))*.046+.062*noise(len(u),216,620))*env*(1+.43*np.sin(26*u)),.28)
for t in [1.32,1.75,2.19]:
    tone(t,.65,lambda x:85+1263*x,.09,.19)
    air(t,.52,1160,5120,.043,.6,-1.3)
allfx.append(save('Rescue'))
# Dry brush, silk, a stamped seal and brushed metal
bus=np.zeros((len(timeline(4)),2))
u=timeline(1.76)
add(.02,noise(len(u),455,8838)*.047*np.sin(np.pi*u/1.76)*(1+noise(len(u),9,71)*.4),np.sin(4*u))
air(.12,1.72,95,384,.116,-.9,1.8)
air(.68,1.15,190,1855,.117,.86,-1.41)
air(1.03,1.46,593,4412,.08,-.63,1.26)
thump(2.07,.83)
metal(2.105,908,.137)
metal(2.46,2206,.076)
air(2.14,.86,3917,11274,.034,-.92,1.84)
air(2.16,1.89,81,487,.037)
allfx.append(save('Jonin'))
write(out/'SHINDAI.wav',sr,(np.concatenate(allfx)*32767).astype('<i2'))
