// Everything you hear is made here or cut from recordings: iron, rope, water, breath, a whistle in the dark, a telegraph key.
// Nobody speaks. The words are on the page; what you hear is only what a cold night would let through.
// While there is somebody on the rope there is no music: you have to hear them. It belongs to the menu, the story, the pages
// between the watches, the last rope and the morning.
// Positions are in the same space as the picture, so a voice behind you is behind you.
const Sound=(()=>{
 let ac=null,on=true,out,comp,wet,low,buses={},B={},clips={},amb={},live=new Set(),beat={t:0,rate:0,gain:0},drip=2,groan=6,lap=1.5,shake=2;
 const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
 const buf=(name,dur,fn,ch=1)=>{const n=Math.ceil(dur*ac.sampleRate),b=ac.createBuffer(ch,n,ac.sampleRate);for(let c=0;c<ch;c++){const d=b.getChannelData(c);fn(d,ac.sampleRate,c)}(B[name]??=[]).push(b);return b};
 // small resonator bank: every struck object is a few decaying modes plus a burst of noise
 function struck(d,sr,modes,noise,nd,gain=1){let hp=0;for(let i=0;i<d.length;i++){const t=i/sr;let v=0;for(const [f,a,k,p=0] of modes)v+=a*Math.exp(-t*k)*Math.sin(2*PI*f*t+p);const w=Math.random()*2-1;hp=.55*hp+.45*w;d[i]=(v+noise*(w-hp*.6)*Math.exp(-t*nd))*gain*Math.min(1,i/24)}}
 function build(){
  const sr=ac.sampleRate;
  buf('white',3,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
  buf('brown',4,d=>{let b=0;for(let i=0;i<d.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.4}const n=Math.floor(sr*.2);for(let i=0;i<n;i++){const k=i/n;d[i]=d[i]*k+d[d.length-n+i]*(1-k)}});
  for(let j=0;j<4;j++)buf('tick',.09,d=>struck(d,sr,[[1650+j*90+rnd(60),.30,95],[2870+rnd(120),.24,130],[4420+rnd(300),.13,180],[410,.18,70]],.55,260,.8));
  for(let j=0;j<3;j++)buf('knock',.30,d=>struck(d,sr,[[176+j*5,.85,24],[318+j*9,.40,34],[611+j*13,.20,58]],.30,150,.85));
  for(let j=0;j<3;j++)buf('rail',.32,d=>struck(d,sr,[[118+j*6,.8,20],[243,.34,30],[520,.12,60]],.34,90,.8));
  buf('bell',4.2,d=>{const f=1046;struck(d,sr,[[f*.5,.16,1.1],[f,.40,1.35],[f*1.003,.22,1.2],[f*2.01,.26,2.1],[f*2.42,.13,2.9,1],[f*3.02,.13,3.7],[f*4.17,.09,5.8],[f*5.43,.06,8.5]],.18,300,.62)});
  buf('snap',.5,d=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1,k=Math.exp(-t*30);l+=(.08+.75*k)*(w-l);d[i]=(l*Math.exp(-t*15)*1.5+.55*Math.sin(2*PI*(190-150*t)*t)*Math.exp(-t*16)+(i<60?w*.9:0))*.8}});
  for(let j=0;j<3;j++)buf('strand',.62,d=>{// plucked fibre
   const N=Math.floor(sr/(128+j*17)),r=new Float32Array(N).map(()=>Math.random()*2-1);let p=0,l=0;for(let i=0;i<d.length;i++){const t=i/sr,a=r[p],b=r[(p+1)%N];r[p]=(a*.52+b*.47)*.994;p=(p+1)%N;const w=Math.random()*2-1;d[i]=(a*.62*Math.exp(-t*5)+(w*Math.exp(-t*170))*.9)*.62}});
  buf('blade',.24,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1,f=.92-1.6*t;a+=Math.max(.12,f)*(w-a);const hp=w-a;b+=.7*(hp-b);d[i]=(b*1.4*Math.sin(Math.min(1,t/.045)*PI*.5)*Math.exp(-t*21)+.09*Math.sin(2*PI*5230*t)*Math.exp(-t*26)+.06*Math.sin(2*PI*7110*t)*Math.exp(-t*33))*.8}});
  buf('creak',5.5,d=>{// stick and slip: the rope lets go of itself a little at a time
   let t=.02;while(t<5.3){const dens=.5+.5*Math.sin(t*1.9)*Math.sin(t*.7+1),k=Math.floor(t*sr),f=rnd(250,340)*(1+.5*dens),g=rnd(.18,.5)*(.35+.65*dens),f2=f*rnd(2.3,2.7);for(let i=0;i<1500&&k+i<d.length;i++){const u=i/sr;d[k+i]+=g*(Math.sin(2*PI*f*u)*Math.exp(-u*110)+.5*Math.sin(2*PI*f2*u)*Math.exp(-u*170)+.3*(Math.random()*2-1)*Math.exp(-u*600))}t+=rnd(.010,.055)*(1.7-dens)}});
  for(let j=0;j<2;j++)buf('hull',2.2,d=>{let t=.05,f=rnd(140,190);while(t<1.8){const k=Math.floor(t*sr),env=Math.sin(PI*t/1.9);for(let i=0;i<2600&&k+i<d.length;i++){const u=i/sr;d[k+i]+=.32*env*(Math.sin(2*PI*f*u)*Math.exp(-u*46)+.45*Math.sin(2*PI*f*2.76*u)*Math.exp(-u*80))}f*=1+rnd(-.02,.035);t+=rnd(.018,.05)}});
  buf('splash',1.5,d=>{let l=0,h=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;l+=(.02+.5*Math.exp(-t*7))*(w-l);h+=.02*(l-h);d[i]=(l-h)*(Math.exp(-t*4.2)*Math.min(1,t*90))*1.7}for(let j=0;j<26;j++){const k=Math.floor(sr*(.12+rnd()*rnd()*1.1)),f=rnd(500,1900),g=rnd(.03,.14);for(let i=0;i<1400&&k+i<d.length;i++){const u=i/sr;d[k+i]+=g*Math.sin(2*PI*(f+f*5*u)*u)*Math.exp(-u*70)}}});
  for(let j=0;j<4;j++)buf('drop',.14,d=>{const f=rnd(620,1500);for(let i=0;i<d.length;i++){const u=i/sr;d[i]=.5*Math.sin(2*PI*(f+f*3.6*u)*u)*Math.exp(-u*42)*Math.min(1,i/40)}});
  for(let j=0;j<4;j++)buf('foot',.42,d=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;l+=(.05+.32*Math.exp(-t*26))*(w-l);d[i]=l*Math.exp(-t*15)*1.5+.6*Math.sin(2*PI*(74+j*4-60*t)*t)*Math.exp(-t*24)+.10*w*Math.exp(-Math.pow((t-.09)*30,2))}});
  buf('thud',.7,d=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;l+=.1*(w-l);d[i]=.95*Math.sin(2*PI*(66-34*t)*t)*Math.exp(-t*9)+l*Math.exp(-t*34)*1.8+w*.12*Math.exp(-t*120)}});
  buf('puff',.8,d=>{let l=0,b=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;l+=(.05+.35*Math.exp(-t*9))*(w-l);b+=.04*(l-b);d[i]=(l-b)*Math.sin(Math.min(1,t/.05)*PI/2)*Math.exp(-t*6.5)*1.6}});
  buf('heart',.62,d=>{for(let i=0;i<d.length;i++){const t=i/sr,a=Math.exp(-t*17)*Math.sin(2*PI*(52-20*t)*t),u=t-.23,b=u>0?.72*Math.exp(-u*20)*Math.sin(2*PI*(46-16*u)*u):0;d[i]=(a+b)*1.1*Math.min(1,i/90)}});
  buf('breath',1.7,d=>{let l=0,h=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1,e=Math.pow(Math.sin(PI*Math.min(1,t/1.7)),1.5);l+=(.10+.13*e)*(w-l);h+=.055*(l-h);d[i]=(l-h)*e*1.5}});
  // two poles that ring at a given pitch: enough to turn plain air into a mouth
  const reso=(d,src,f,bw,g)=>{let a=0,b=0,A=0,B=0,K=0;for(let i=0;i<d.length;i++){if(!(i&63)){const t=i/sr,w=typeof bw==='function'?bw(t):bw,r=Math.exp(-PI*w/sr);B=2*r*Math.cos(2*PI*(typeof f==='function'?f(t):f)/sr);K=-r*r;A=(1-r*r)/2}const y=A*(src[i]-(i>1?src[i-2]:0))+B*a+K*b;b=a;a=y;d[i]+=y*(typeof g==='function'?g(i/sr):g)}};
  const air=n=>Float32Array.from({length:n},()=>Math.random()*2-1),level=(d,p)=>{let m=1e-6;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=p/m},line=(...k)=>t=>{for(let i=1;i<k.length;i++)if(t<k[i][0]){const [a,x]=k[i-1],[b,y]=k[i],u=clamp((t-a)/(b-a));return x+(y-x)*u*u*(3-2*u)}return k[k.length-1][1]};
  // the pea whistle tied to every life ring: two chambers a shade apart, and a cork ball that stutters the air
  for(let j=0;j<4;j++)buf('whistle',[.62,.44,.78,.50][j],d=>{const D=d.length/sr,f=2790+rnd(-60,90),n=air(d.length),br=new Float32Array(d.length);reso(br,n,3100,900,1);let p1=0,p2=0,pe=0;for(let i=0;i<d.length;i++){const t=i/sr,u=t/D,blow=Math.min(1,t/.035)*Math.pow(Math.max(0,1-Math.pow(u,5)),1.2)*(.82+.18*Math.sin(PI*u)),r=21+15*Math.min(1,t/.12)+2*Math.sin(t*31+j);pe+=2*PI*r/sr;const pea=.60+.40*Math.tanh(1.8*Math.sin(pe)),k=f*(.955+.045*Math.min(1,blow*1.2))*(1+.010*Math.sin(pe+.6));p1+=2*PI*k/sr;p2+=2*PI*k*1.052/sr;d[i]=blow*(pea*(.50*Math.sin(p1)+.36*Math.sin(p2)+.05*Math.sin(2*p1))+br[i]*.9*(.5+.5*pea))}level(d,.8)});
  // somebody very cold, trying to talk: a short breath in, a long shaking one out
  for(let j=0;j<5;j++)buf('gasp',1.35,d=>{const n=air(d.length),a=.26+.05*j%.1,g=line([0,0],[.06,.5],[a,.62],[a+.05,0],[a+.12,0],[a+.20,1],[a+.55,.55],[1.2,.06],[1.35,0]),tr=t=>t<a+.1?1:.62+.38*Math.sin(2*PI*(7.2+j*.5)*t+Math.sin(t*9));const inn=t=>t<a+.08;reso(d,n,t=>inn(t)?1250:620-90*t,t=>inn(t)?260:190,t=>g(t)*tr(t));reso(d,n,t=>inn(t)?2350:1480,t=>inn(t)?320:260,t=>g(t)*tr(t)*(inn(t)?.9:.62));reso(d,n,t=>inn(t)?3900:2750,420,t=>g(t)*tr(t)*(inn(t)?.6:.30));level(d,.8)});
  for(let j=0;j<3;j++)buf('teeth',.85,d=>{let t=.02;while(t<.78){const k=Math.floor(t*sr),g=rnd(.35,1)*Math.sin(PI*Math.min(1,t/.8+.12)),f=rnd(2300,2900);for(let i=0;i<700&&k+i<d.length;i++){const u=i/sr;d[k+i]+=g*(Math.sin(2*PI*f*u)*Math.exp(-u*620)+.6*Math.sin(2*PI*f*1.73*u)*Math.exp(-u*820)+.5*(Math.random()*2-1)*Math.exp(-u*1500))}t+=rnd(.075,.115)}level(d,.7)});
  // the only word anyone says all night, and it is made of nothing but air: a, hai
  for(let j=0;j<2;j++)buf('whisper',1.5,d=>{const n=air(d.length),k=j?1.06:1,g=line([0,0],[.07,.75],[.30,.80],[.40,.16],[.50,.34],[.60,1],[.82,.85],[1.12,.42],[1.45,0]);reso(d,n,line([0,880*k],[.34,900*k],[.44,1000*k],[.62,920*k],[.80,820*k],[1.02,470*k],[1.5,430*k]),150,t=>g(t)*.8);reso(d,n,line([0,1360*k],[.34,1340*k],[.44,1500*k],[.62,1420*k],[.80,1620*k],[1.02,2150*k],[1.5,2200*k]),190,t=>g(t));reso(d,n,line([0,2650*k],[.44,2500*k],[.8,2650*k],[1.05,2950*k],[1.5,2950*k]),260,t=>g(t)*.78);reso(d,n,3900*k,420,t=>g(t)*.55);reso(d,n,1750,900,line([0,0],[.36,0],[.43,.75],[.52,.5],[.60,0],[1.5,0]));level(d,.85)});
  // the thin bell that marks the end of a line
  buf('qing',4.6,d=>{const f=1318;struck(d,sr,[[f,.5,.95],[f*1.0042,.42,1.0],[f*2.72,.26,1.9],[f*2.735,.18,2.1],[f*5.18,.10,4.4],[f*.5,.05,1.2]],.10,420,.8)});
  buf('page',.46,d=>{const n=air(d.length),g=t=>(Math.exp(-Math.pow((t-.10)/.045,2))+.75*Math.exp(-Math.pow((t-.27)/.060,2)))*(.55+.45*Math.sin(t*410+Math.sin(t*97)*3));reso(d,n,2300,1500,g);reso(d,n,5200,2600,t=>g(t)*.7);reso(d,n,620,500,t=>g(t)*.35);level(d,.6)});
  buf('brush',.62,d=>{const n=air(d.length),g=t=>Math.pow(Math.sin(PI*Math.min(1,t/.6)),.7)*(.6+.4*Math.sin(t*173+Math.sin(t*41)*2));reso(d,n,t=>1500-900*t,700,g);reso(d,n,3600,1800,t=>g(t)*.35);level(d,.6)});
  // rain is not a hiss. it is ten thousand separate small things, on water and on wood
  buf('rain',7,(d,_,c)=>{const n=d.length,put=(k,len,fn)=>{for(let i=0;i<len;i++)d[(k+i)%n]+=fn(i/sr)};for(let q=0;q<2600;q++){const k=Math.floor(rnd()*n),g=.05+.30*Math.pow(rnd(),5),f=rnd(1300,5200),z=rnd(500,1300);put(k,900,u=>g*(Math.random()*2-1)*Math.exp(-u*z)*.9+g*.4*Math.sin(2*PI*f*u)*Math.exp(-u*z*.7))}for(let q=0;q<230;q++){const k=Math.floor(rnd()*n),g=.03+.10*rnd()*rnd(),f=rnd(500,1500);put(k,2600,u=>g*Math.sin(2*PI*(f+f*3.2*u)*u)*Math.exp(-u*55)*Math.min(1,u*900))}let l=0,h=0;const w=air(n);for(let i=0;i<n*2;i++){l+=.20*(w[i%n]-l);h+=.03*(l-h);if(i>=n)d[i-n]+=(l-h)*.085}},2);
  buf('thunder',4.5,d=>{let a=0,b=0;const cr=Array.from({length:14},()=>[rnd()*rnd()*1.6,rnd(.3,1)]);for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;let e=Math.exp(-t*1.0)*.55;for(const [k,g] of cr)if(t>k)e+=g*Math.exp(-(t-k)*9)*.7;a+=(.012+.16*Math.exp(-t*2.6))*(w-a);b+=.3*(a-b);d[i]=b*e*2.3*Math.min(1,t*60)}});
  buf('static',3,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*(.33+.22*Math.sin(t*2.1)*Math.sin(t*5.3+1))+(Math.random()<.0009?rnd(-1,1):0)}});
  buf('squelch',.16,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*.7*Math.exp(-t*22)+(i<40?.6:0)}});
  // a short, dead, low-ceilinged space: open water at night gives almost nothing back
  const ir=ac.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(.30*Math.exp(-t*1.4)+.02)*((Math.random()*2-1)-l);d[i]=l*Math.exp(-t*2.7)*(t<.012?t/.012:1)}}return ir
 }
 // the recordings came at all sorts of levels; each is brought to the loudness its moment needs
 const lev={},peak={},decode=async(name,file,db)=>{const b=clips[name]=await ac.decodeAudioData(await bytes(file));if(db===undefined)return;const d=b.getChannelData(0),w=Math.floor(b.sampleRate*.2);let top=1e-9;for(let i=0;i+w<=d.length;i+=w>>2){let e=0;for(let j=0;j<w;j+=3)e+=d[i+j]*d[i+j];top=Math.max(top,e*3/w)}lev[name]=clamp(Math.pow(10,db/20)/Math.sqrt(top),.4,4);
  // and when it is at its loudest: a scare has to land on that moment, not on the start of the file
  const z=Math.floor(b.sampleRate*.03),e=[];for(let i=0;i+z<=d.length;i+=z){let v=0;for(let j=0;j<z;j+=2)v+=d[i+j]*d[i+j];e.push(v)}const most=Math.max(...e);peak[name]=(e.findIndex(v=>v>most*.5)+.5)*.03};
 function gain(v,to){const g=ac.createGain();g.gain.value=v;g.connect(to);return g}
 function filt(type,f,q,to){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b}
 function loop(b,to,rate=1,off=0){const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,off);return s}
 async function start(){
  if(ac){if(on)ac.resume();return}
 // an iPhone with its ringer switched off would swallow the knocks, and the knocks are half the evidence
 try{navigator.audioSession.type='playback'}catch{}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ac=new AC();
  // the last thing before your ears: straight up to three quarters, then it bends instead of breaking
  const lim=ac.createWaveShaper(),lc=new Float32Array(2049);for(let i=0;i<2049;i++){const v=(i/1024-1)*3,a=Math.abs(v);lc[i]=Math.sign(v)*(a<.70?a:.70+.21*Math.tanh((a-.70)/.21))}lim.curve=lc;lim.oversample='2x';lim.connect(ac.destination);
  out=gain(on?.9:0,gain(1/3,lim));comp=ac.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.22;comp.connect(out);
  low=filt('lowpass',19000,.4,comp);buses.slam=gain(1,out);const ir=build();
  const mix_=gain(1,low);wet=ac.createConvolver();wet.buffer=ir;const wg=gain(.55,mix_);wet.connect(wg);
  for(const [k,g] of [['bed',1],['fx',1],['voice',1],['radio',1],['music',1]])buses[k]=gain(g,mix_);
  const b=buses.bed;
  amb.wind=gain(.05,b);amb.windF=filt('bandpass',360,.8,amb.wind);loop(B.brown[0],amb.windF,1.7);
  amb.gust=gain(.0,b);amb.gustF=filt('bandpass',900,2.6,amb.gust);loop(B.white[0],amb.gustF,.8,1);
  amb.rain=gain(0,b);loop(B.rain[0],filt('lowpass',7200,.3,amb.rain),1,.4);amb.rainL=gain(0,b);loop(B.brown[0],filt('lowpass',520,.3,amb.rainL),2.2);
  amb.creak=gain(0,buses.fx);amb.creakS=loop(B.creak[0],filt('bandpass',820,.6,amb.creak),1);
  amb.wheel=gain(0,buses.fx);loop(B.brown[0],filt('bandpass',210,1.2,amb.wheel),3);
  amb.radio=gain(0,buses.radio);const rb=filt('bandpass',1700,.9,amb.radio);loop(B.static[0],rb);
  // the bottom of the sea: two tones that almost agree
  amb.dread=gain(0,b);for(const f of [41.2,43.1,61.9]){const o=ac.createOscillator(),g=gain(f>60?.25:.5,amb.dread);o.type='sine';o.frequency.value=f;o.connect(g);o.start()}amb.dreadN=gain(.5,amb.dread);loop(B.brown[0],filt('lowpass',130,3,amb.dreadN),.7);
  if(tune)begin_(tune);
  const L=[];L.push(decode('waves','waves.mp3').then(()=>{amb.sea=gain(.55,b);loop(clips.waves,amb.sea,1,rnd(40))}),decode('air','air.mp3').then(()=>{amb.air=gain(.08,b);loop(clips.air,amb.air)}));
  for(let i=1;i<4;i++)L.push(decode('cut'+i,'cut'+i+'.mp3',-20));for(let i=0;i<8;i++){L.push(decode('rv'+i,'reveal16_'+i+'.mp3',-14),decode('st'+i,'strike16_'+i+'.mp3',-12.5))}L.push(decode('cry4','cry4.mp3'),decode('cry9','cry9.mp3'),decode('gong1','gong1.mp3',-20),decode('gong2','gong2.mp3',-18),decode('gong3','gong3.mp3',-15.5));
  await Promise.allSettled(L);
  // the first stroke between two watches must not be late
  tunes.far??=ac.decodeAudioData(await bytes(TUNE.far))
 }
 const ok=()=>ac&&on&&ac.state==='running';
 // a picture ordered now is on the glass three frames later. a sound may be there sooner, or, in wireless earphones, a fifth of a second late:
 // whichever is quicker waits for the other. late is what the sound waits, slow what the picture waits
 const GLASS=.045,lag=()=>ok()?clamp((ac.outputLatency||0)+(ac.baseLatency||0),0,.3):GLASS,late=()=>Math.max(0,GLASS-lag()),slow=()=>Math.max(0,lag()-GLASS);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function pan(p,bus,send=.25){const n=ac.createPanner();n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=1.4;n.rolloffFactor=.75;n.positionX.value=p[0];n.positionY.value=p[1];n.positionZ.value=p[2];n.connect(buses[bus]);if(send){const s=gain(send,wet);n.connect(s)}return n}
 // play one of the made buffers; p is a position in the picture, null for something in your own hands
 function hit(name,g=1,p=null,rate=1,o={}){if(!ok())return;const b=typeof name==='string'?(B[name]?pick(B[name]):clips[name]):name;if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const bus=o.bus||'fx';let to=p?pan(p,bus,o.send??.25):buses[bus];if(!p&&o.send)to=(()=>{const m=gain(1,buses[bus]);m.connect(gain(o.send,wet));return m})();const a=gain(g*(lev[name]||1),to);let n=a;if(o.lp)n=filt('lowpass',o.lp,.5,a);s.connect(n);const t=ac.currentTime+(o.at||0);if(o.fade)a.gain.setTargetAtTime(0,t+o.fade,.10);s.start(t,o.off||0);live.add(s);s.onended=()=>live.delete(s);return s}
 // from far off: a whistle, twice, and somebody beating the water
 function whistle(p,g=1){g*=1+gale;hit('whistle',.62*g,p,rnd(.97,1.03),{bus:'voice',send:.75,lp:3900});hit('whistle',.54*g,p,rnd(.97,1.03),{bus:'voice',send:.75,lp:3900,at:rnd(.72,.9)});hit('splash',.16*g,p,rnd(.9,1.3),{send:.3,at:rnd(.1,.5)})}
 // close by: breath, once for every dozen characters, and teeth
 const RATE={m:.94,o:.88,f:1.10,a:1.02,k:1.22};
 function gasp(kind,p,g=1,n=8){const r=RATE[kind]||1;for(let i=0;i<Math.min(3,Math.ceil(n/12));i++)hit('gasp',.42*g*(1-.2*i),p,r*rnd(.95,1.06),{bus:'voice',send:.10,at:i*1.15});if(Math.random()<.5)hit('teeth',.13*g,p,r*rnd(.95,1.1),{bus:'voice',send:.05,at:.35+rnd(.5)})}
 const whisper=(p,g=1)=>hit('whisper',.80*g,p,rnd(.94,1.02),{bus:'voice',send:.12});
 // a telegraph key: two to four marks for a character. returns how long it took, so the pen can keep up. q below one is a hand in a hurry
 function key(ch,q=1){if('，。…？！—、 '.includes(ch))return(ch==='…'||ch==='—'?.16:.24)*q;const c=ch.charCodeAt(0),n=2+c%3;let t=0;const go=ok()?ac.currentTime+.01:0;let g,o;if(go){g=gain(0,buses.radio);o=ac.createOscillator();o.type='triangle';o.frequency.value=712;const lp=filt('bandpass',900,.8,g);o.connect(lp);o.start(go)}
  for(let i=0;i<n;i++){const d=((c>>(i+2))&1?.092:.036)*q;if(go){g.gain.setTargetAtTime(.085,go+t,.003);g.gain.setTargetAtTime(0,go+t+d,.004)}t+=d+.034*q}if(go){o.stop(go+t+.05);live.add(o);o.onended=()=>live.delete(o)}return t+.05*q}
 // the last chord: everyone who takes hold of the rope brings one note
 let choir_=[];const CHORD=[87.8,131.6,175.6,221.3,263.1,351.2,394.2,442.5,526.3,590.7,702.4,788.5];
 function choir(i){if(!ok())return;const f=CHORD[i%12],t=ac.currentTime,g=gain(0,buses.music);g.connect(gain(.9,wet));const lp=filt('lowpass',Math.min(2600,f*3),.4,g),bp=filt('bandpass',f<300?420:760,1.4,gain(1.3,g)),os=[-5,4].map(c=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=c+rnd(-2,2);o.connect(gain(.22,lp));o.connect(gain(.42,bp));const v=ac.createOscillator();v.frequency.value=rnd(4.4,5.4);v.connect(gain(f*.004,o.frequency));o.start(t);v.start(t);return[o,v]}).flat();g.gain.setTargetAtTime(f>600?.036:.062,t,.55);choir_.push({g,os,f})}
 function choirOut(d=6,fall){if(!ac)return;const t=ac.currentTime;for(const v of choir_){v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,d/3.2);if(fall)v.os.forEach((o,i)=>i%2||o.frequency.setTargetAtTime(v.f*.47,t,.55));for(const o of v.os)o.stop(t+d*2)}choir_=[]}
 // the one tune in the game is the rhyme the children of the harbour count by. it is heard where the story is told, and it is gone the moment somebody
 // in the water needs listening to. it does not loop: it ends, there is only the sea for a while, and then it may begin again
 const TUNE={night:'night.mp3',far:'far.mp3',dawn:'dawn.mp3'},tunes={};let tune=null,tuneOn=true,tuneNow=0;
 function theme(name,o={}){
  const was=tune;if(!name){tune=null;tuneNow=0;if(was)leave(was,o.fade??2);return}
  if(was&&was.name===name&&!o.at&&!o.again&&(was.o.rate||1)===(o.rate||1)){was.o=o;if(was.g)was.g.gain.setTargetAtTime(tuneOn?o.gain??.6:0,ac.currentTime,(o.fade??2)/3);return}
  if(was)leave(was,1.2);const me=tune={name,o};if(ac)begin_(me)}
 function leave(q,d){clearTimeout(q.next);if(!q.g||!ac)return;const t=ac.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,Math.max(.012,d/4));if(q.s)try{q.s.onended=null;q.s.stop(t+Math.max(.08,d*1.6))}catch{}}
 async function begin_(q){
  try{tunes[q.name]??=ac.decodeAudioData(await bytes(TUNE[q.name]));q.b=await tunes[q.name]}catch{return}
  if(tune!==q||q.s)return;const o=q.o,t=ac.currentTime,g=q.g=gain(0,buses.music);let to=g;
  if(o.far)g.connect(gain(o.far,wet));if(o.lp)to=filt('lowpass',o.lp,.4,g);
  g.gain.setTargetAtTime(tuneOn?o.gain??.6:0,t,(o.fade??2)/3);tuneNow=1;play_(q,to,o.at||0)}
 function play_(q,to,at){const s=q.s=ac.createBufferSource();s.buffer=q.b;s.playbackRate.value=q.o.rate||1;s.connect(to);s.start(ac.currentTime,at);s.onended=()=>{if(tune===q&&!q.o.once)q.next=setTimeout(()=>{if(tune===q)play_(q,to,0)},9000)}}
 function duck(v,hold=.3,back=.9){if(!ac)return;const g=buses.bed.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.012);g.setTargetAtTime(1,t+hold,back/3)}
 let teeth=0,quiet=0,gale=0;
 function update(dt,s){
  if(!ok())return;const t=ac.currentTime,T_=(p,v,k=.12)=>p.setTargetAtTime(v,t,k),st=s.st;
  const L=ac.listener,y=s.yaw||0;if(L.forwardX){L.forwardX.value=-Math.sin(y);L.forwardY.value=0;L.forwardZ.value=-Math.cos(y);L.positionY.value=1.28}else L.setOrientation(-Math.sin(y),0,-Math.cos(y),0,1,0);
  const storm=gale=clamp((st.sea.h-1)*1.1),fog=st.fog;
  T_(amb.wind.gain,(.10+.34*storm)*(1-.85*fog)*(1+.35*Math.sin(st.t*.43)));T_(amb.windF.frequency,300+260*storm+90*Math.sin(st.t*.31));T_(amb.gust.gain,.030*storm*Math.max(0,Math.sin(st.t*.37)*Math.sin(st.t*.93+1)));T_(amb.gustF.frequency,760+420*Math.sin(st.t*.21)*Math.sin(st.t*.53));
  T_(amb.rain.gain,st.rain*.42);T_(amb.rainL.gain,st.rain*.16);if(amb.sea)T_(amb.sea.gain,(.40+.35*storm)*(1-.35*fog));if(amb.air)T_(amb.air.gain,(.05+.07*(s.dread||0))*(1-tuneNow),.9);
  T_(buses.radio.gain,s.listen?.22:1,.06);T_(amb.dread.gain,.10*(s.dread||0),.8);
  // hands on the winch
  const v=Math.abs(st.haulV),ten=st.tension;quiet=damp(quiet,s.listen?1:0,s.listen?14:3,dt);const ear=1-.72*quiet;T_(amb.creak.gain,(clamp((ten-.55)*1.4)*.12+st.strain*.66)*ear,.05);T_(amb.creakS.playbackRate,.72+ten*.55+st.strain*.62,.08);T_(amb.wheel.gain,Math.min(1,v*1.3)*.62*ear,.04);
  const k=Math.floor(Boat.st.ang/(2*PI/16));if(k!==teeth){if(v>.02||Boat.st.free>0)hit('tick',clamp(.24+.34*ten,0,.7)*(Boat.st.free>0?.8:1)*ear,[Boat.winch.position.x,.7,-.85],rnd(.92,1.06)*(1-.10*ten),{send:.06});teeth=k}
  groan-=dt;if(groan<0){groan=rnd(5,12)/(1+storm*1.5);hit('hull',rnd(.16,.34)*(1+storm*.5),[rnd(-2,2),.3,rnd(.4,2.2)],rnd(.7,1.05),{bus:'bed',send:.1})}
  lap-=dt;if(lap<0){lap=rnd(.8,2.6);hit('splash',rnd(.03,.09),[rnd(-1.6,1.6),.1,-1.1],rnd(.55,.85),{bus:'bed',lp:900,send:.05})}
  if(st.rain>.05){drip-=dt*st.rain;if(drip<0){drip=rnd(.03,.16);hit('drop',rnd(.02,.07),[rnd(-1.4,1.4),.7,rnd(-1.1,.5)],rnd(.7,1.6),{bus:'bed',send:.04})}}
  // the living shiver, and the longer they wait the more you hear it
  if(s.cold>0){shake-=dt;if(shake<0){shake=rnd(2.6,4.6)-1.4*s.cold;hit('teeth',.10+.20*s.cold,s.at,rnd(.92,1.12),{bus:'voice',send:.05})}}
  if(beat.gain>.02){beat.t-=dt;if(beat.t<=0){beat.t=60/beat.rate;hit('heart',beat.gain)}}
  T_(amb.radio.gain,s.radio?.075:.0,.03)
 }
 const api={start,update,theme,get tune(){return tune},music(v){tuneOn=v;if(tune?.g)tune.g.gain.setTargetAtTime(v?tune.o.gain??.6:0,ac.currentTime,.3);return v},hit,whistle,gasp,whisper,key,page(){hit('page',.34)},brush(){hit('brush',.5)},duck,choir,choirOut,get on(){return on},get ready(){return !!ac},get ctx(){return ac},
  toggle(v){on=v??!on;if(ac){out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.03);if(on)ac.resume()}return on},
  // another window is in front: nothing plays behind it
  rest(v){if(ac){if(v)ac.suspend();else if(on)ac.resume()}},
  hush(v){if(!ac)return;for(const s of live)try{s.stop()}catch{}live.clear();if(v)ac.suspend();else if(on)ac.resume()},
  heart(rate,g){beat.rate=rate;beat.gain=g},muffle(v){if(low)low.frequency.setTargetAtTime(mix(19000,420,Math.pow(v,.45)),ac.currentTime,.09)},
  bell(p){hit('bell',.55,p,1,{send:.7})},knock(p,g=1){hit('knock',.95*g,p,rnd(.96,1.05),{send:.5})},
  strand(n){hit('blade',.75);hit('strand',.85,[0,.6,-.95],1-.07*n,{send:.12});hit('cut'+(1+n%3),1)},
  sever(){hit('snap',1,[0,.6,-.95],1,{send:.4});hit('thud',.55);hit('strand',.7,[0,.5,-1.2],.62,{send:.4,at:.03})},
  // ---- scares. each of these returns the seconds until its hit reaches the ear, headphones included; the picture must change then, and not before
  // something that swells in the dark and is at its loudest in T seconds, on the first stroke of the gong
  rise(f,T=1,beat=1){const l=T+late()-(peak['rv'+f]??.8);hit('rv'+f,1.05,null,1,{send:.25,at:Math.max(0,l),off:Math.max(0,-l)});if(beat)api.entrance(f,1,T);return T+slow()},
  // three steps nearer, three gongs, each bigger than the last; and inside every stroke one bite of the noise it will make when it has you
  entrance(f,n=1,T=0){const at=T+late(),q=n-1,bus=n>2?'slam':'fx';hit('gong'+n,[.95,.80,1][q],null,rnd(.97,1.02),{at,bus,send:.35});hit('st'+f,[.40,.55,.80][q],null,[.82,.91,1][q],{at,bus,off:Math.max(0,(peak['st'+f]??.15)-.04),fade:[.24,.32,.48][q],send:.3});
   if(q)hit(f%2?'cry4':'cry9',[0,.28,.40][q],null,[1,1.12,.74][q],{at,bus});hit('thud',[.40,.55,.90][q],null,[1.1,1,.8][q],{at,bus});return T+slow()},
  // and the one that comes at you: its loudest instant is the end of the lunge, .13 s after the picture starts to move. what comes before that is breath
  strike(f){const p=(peak['st'+f]??.15)-.13,l=clamp(p,0,.16),w=late(),at=w+l;hit('st'+f,1.12,null,1,{bus:'slam',at:w,off:Math.max(0,p-l)});hit('thud',1,null,.8,{bus:'slam',at});hit(f%2?'cry4':'cry9',.56,null,rnd(.86,.98),{bus:'slam',at});hit('gong3',.55,null,.88,{bus:'slam',at});return l+slow()},
  // one stroke of the thin bell at the head of a page. below one half it is the great gong, under a cloth
  toll(r=1,g=.3){if(r>.55)hit('qing',g,null,r,{bus:'music',send:.5});else hit('gong3',g*2.4,null,r+.25,{bus:'music',send:.6,lp:620})},
  foot(p,g=.6){hit('foot',g,p,rnd(.88,1.08),{send:.12})},breath(p,g=.5,r=1){hit('breath',g,p,r,{send:.05})},stamp(){hit('thud',.8,null,1.25);hit('rail',.35,null,.8)},out(){hit('puff',.85,[Boat.lampG.position.x,1.3,-.9],1,{send:.15})},
  thunder(g=.8,at=.3){hit('thunder',g*.62,null,rnd(.82,1.08),{at,send:.2})},splash(p,g=.5,r=1){hit('splash',g,p,r,{send:.35})},radioClick(){hit('squelch',.20,null,1,{bus:'radio'})}
 };return api
})();
