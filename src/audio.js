// Most of what you hear is made here: iron, rope, water, breath, a radio that never quite says the words.
// Positions are in the same space as the picture, so a voice behind you is behind you.
const Sound=(()=>{
 let ac=null,on=true,out,comp,wet,low,buses={},B={},clips={},amb={},live=new Set(),beat={t:0,rate:0,gain:0},drip=2,groan=6,lap=1.5;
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
  // the people sitting behind you: a cough, a shiver, wet cloth
  for(let j=0;j<3;j++)buf('cough',.75,d=>{const f=rnd(120,210),gap=rnd(.24,.34);let l=0,h=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;let e=0,ph=0;for(const [k,g] of [[.01,1],[gap,.7]]){const u=t-k;if(u>0){e+=g*Math.exp(-u*19)*Math.min(1,u*260);ph=u}}l+=(.16+.10*e)*(w-l);h+=.03*(l-h);d[i]=((l-h)*1.9+.34*Math.sin(2*PI*(f-120*ph)*ph)*(.6+.4*w))*e*.8}});
  for(let j=0;j<2;j++)buf('shiver',1.3,d=>{let l=0,h=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1,e=Math.pow(Math.sin(PI*t/1.3),1.3)*(.35+.65*Math.pow(Math.abs(Math.sin(2*PI*(5.2+j)*t)),2));l+=(.10+.20*e)*(w-l);h+=.05*(l-h);d[i]=(l-h)*e*1.5}});
  for(let j=0;j<2;j++)buf('cloth',.6,d=>{let l=0,h=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1,e=Math.pow(Math.sin(PI*t/.6),2)*(.6+.4*Math.sin(t*61+j));l+=.34*(w-l);h+=.12*(l-h);d[i]=(l-h)*e*.9}});
  buf('thunder',4.5,d=>{let a=0,b=0;const cr=Array.from({length:14},()=>[rnd()*rnd()*1.6,rnd(.3,1)]);for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;let e=Math.exp(-t*1.0)*.55;for(const [k,g] of cr)if(t>k)e+=g*Math.exp(-(t-k)*9)*.7;a+=(.012+.16*Math.exp(-t*2.6))*(w-a);b+=.3*(a-b);d[i]=b*e*2.3*Math.min(1,t*60)}});
  buf('static',3,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*(.33+.22*Math.sin(t*2.1)*Math.sin(t*5.3+1))+(Math.random()<.0009?rnd(-1,1):0)}});
  buf('squelch',.16,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*.7*Math.exp(-t*22)+(i<40?.6:0)}});
  // a short, dead, low-ceilinged space: open water at night gives almost nothing back
  const ir=ac.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(.30*Math.exp(-t*1.4)+.02)*((Math.random()*2-1)-l);d[i]=l*Math.exp(-t*2.7)*(t<.012?t/.012:1)}}return ir
 }
 const decode=async(name,file)=>{clips[name]=await ac.decodeAudioData(await bytes(file))};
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
  amb.rain=gain(0,b);const rf=filt('highpass',1700,.3,amb.rain);loop(B.white[0],rf,1,.4);amb.rainL=gain(0,b);loop(B.brown[0],filt('lowpass',900,.3,amb.rainL),2.6);
  amb.creak=gain(0,buses.fx);amb.creakS=loop(B.creak[0],filt('bandpass',820,.6,amb.creak),1);
  amb.wheel=gain(0,buses.fx);loop(B.brown[0],filt('bandpass',210,1.2,amb.wheel),3);
  amb.radio=gain(0,buses.radio);const rb=filt('bandpass',1700,.9,amb.radio);loop(B.static[0],rb);
  // the bottom of the sea: two tones that almost agree
  amb.dread=gain(0,b);for(const f of [41.2,43.1,61.9]){const o=ac.createOscillator(),g=gain(f>60?.25:.5,amb.dread);o.type='sine';o.frequency.value=f;o.connect(g);o.start()}amb.dreadN=gain(.5,amb.dread);loop(B.brown[0],filt('lowpass',130,3,amb.dreadN),.7);
  amb.high=gain(0,b);for(const f of [1244.5,1250.8,1870]){const o=ac.createOscillator(),g=gain(f>1500?.3:.5,amb.high);o.type='sine';o.frequency.value=f;o.connect(g);o.start()}
  const L=[];L.push(decode('waves','waves.mp3').then(()=>{amb.sea=gain(.55,b);loop(clips.waves,amb.sea,1,rnd(40))}),decode('air','score.mp3').then(()=>{amb.air=gain(.20,b);loop(clips.air,amb.air)}));
  for(let i=1;i<4;i++)L.push(decode('cut'+i,'cut'+i+'.mp3'));for(let i=0;i<8;i++){L.push(decode('rv'+i,'reveal16_'+i+'.mp3'),decode('st'+i,'strike16_'+i+'.mp3'))}L.push(decode('cry4','cry4.mp3'),decode('cry9','cry9.mp3'));
  await Promise.allSettled(L)
 }
 const ok=()=>ac&&on&&ac.state==='running';
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function pan(p,bus,send=.25){const n=ac.createPanner();n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=1.4;n.rolloffFactor=.75;n.positionX.value=p[0];n.positionY.value=p[1];n.positionZ.value=p[2];n.connect(buses[bus]);if(send){const s=gain(send,wet);n.connect(s)}return n}
 // play one of the made buffers; p is a position in the picture, null for something in your own hands
 function hit(name,g=1,p=null,rate=1,o={}){if(!ok())return;const b=typeof name==='string'?(B[name]?pick(B[name]):clips[name]):name;if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const bus=o.bus||'fx';let to=p?pan(p,bus,o.send??.25):buses[bus];if(!p&&o.send)to=(()=>{const m=gain(1,buses[bus]);m.connect(gain(o.send,wet));return m})();const a=gain(g,to);let n=a;if(o.lp)n=filt('lowpass',o.lp,.5,a);s.connect(n);const t=ac.currentTime+(o.at||0);if(o.fade)a.gain.setTargetAtTime(0,t+o.fade,.10);s.start(t,o.off||0);live.add(s);s.onended=()=>live.delete(s);return s}
 const VOW={a:[800,1250,2600],e:[520,1800,2500],i:[300,2250,3000],o:[480,900,2500],u:[330,760,2400],ei:[430,2000,2700],ng:[260,1100,2300]};
 const KIND={m:[128,1],f:[212,1.16],o:[104,.96],a:[186,1.12],k:[262,1.26],g:[84,.90]};
 // no throat holds a note still: a slow random drift, and less buzz than a bare oscillator
 function throat(f0,to,wob=.022){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f0;const j=ac.createBufferSource();j.buffer=B.brown[0];j.loop=true;j.playbackRate.value=.006;j.connect(gain(f0*wob*5,o.frequency));const l=filt('lowpass',f0*5.5,.3,to),h=gain(.52,to);o.connect(gain(.80,l));o.connect(h);return{o,j}}
 // a vowel sung through a throat made of three filters
 function call(kind,p,o={}){
  if(!ok())return;const [f0,sc]=KIND[kind]||KIND.m,t0=ac.currentTime+(o.at||0),seq=o.seq||[['ei',.28,1.12],['a',.62,1.0]],vol=o.gain??.5,dest=gain(vol,pan(p,'voice',o.send??.55));let t=t0;
  const env=ac.createGain();env.gain.value=0;const {o:src,j:jit}=throat(f0,env,.03);const vib=ac.createOscillator(),vg=gain(f0*.018,src.frequency);vib.frequency.value=5.3;vib.connect(vg);const nz=ac.createBufferSource();nz.buffer=B.white[0];nz.loop=true;const ng=gain(o.breath??.17,env);nz.connect(ng);
  const fs=[0,1,2].map(i=>{const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=[7,9,9][i];b.frequency.value=VOW[seq[0][0]][i]*sc;env.connect(b);b.connect(gain([1,.62,.28][i]*2.6,dest));return b});
  src.frequency.setValueAtTime(f0*seq[0][2],t);env.gain.setValueAtTime(0,t);
  for(const [v,d,k,sil] of seq){fs.forEach((b,i)=>b.frequency.setTargetAtTime(VOW[v][i]*sc,t,.045));src.frequency.setTargetAtTime(f0*k,t,.07);env.gain.setTargetAtTime(sil?0:.34,t,.03);env.gain.setTargetAtTime(sil?0:.20,t+d*.6,.08);t+=d}
  if(o.fall)src.frequency.setTargetAtTime(f0*o.fall,t-.2,.16);env.gain.setTargetAtTime(0,t,.07);for(const s of [src,vib,nz,jit]){s.start(t0);s.stop(t+.5);live.add(s);s.onended=()=>live.delete(s)}return t-t0
 }
 // speech reduced to its rhythm: one syllable for each character, tones and all
 function murmur(text,o={}){
  if(!ok())return 0;const mode=o.mode||'radio',t0=ac.currentTime+(o.at||0),kind=KIND[o.kind||'m'],step=o.step||(mode==='radio'?.155:mode==='whisper'?.19:.17);let t=t0+.05;
  const dest=mode==='radio'?(()=>{const g=gain(o.gain??.55,buses.radio),h=filt('highpass',480,.7,g),l=filt('lowpass',2700,.9,h),ws=ac.createWaveShaper();const c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*3.4)}ws.curve=c;ws.connect(l);return ws})():gain(o.gain??.5,pan(o.p||[0,1.3,.7],'voice',mode==='whisper'?.12:.35));
  const nz=ac.createBufferSource();nz.buffer=B.white[0];nz.loop=true;nz.playbackRate.value=.9;const env=ac.createGain();env.gain.value=0;const {o:src,j:jit}=throat(kind[0],gain(mode==='whisper'?0:mode==='radio'?.9:.72,env),.03);const nv=gain(mode==='whisper'?.9:mode==='radio'?.06:.20,env);nz.connect(nv);
  const hs=ac.createGain();hs.gain.value=0;const hf=filt('highpass',mode==='radio'?1500:3200,.6,hs);nz.connect(hf);hs.connect(dest);
  const fs=[0,1,2].map(i=>{const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=mode==='whisper'?5:7;env.connect(b);b.connect(gain([1,.7,.35][i]*(mode==='whisper'?2.2:2.0),dest));return b});
  const keys=Object.keys(VOW);let h=0;for(const ch of text){if('，。…？！、—：“”‘’· '.includes(ch)){t+=ch==='…'?.20:step*(ch==='，'||ch==='、'?1.0:1.9);continue}h=ch.charCodeAt(0);const v=VOW[keys[h%keys.length]],tone=h%4,d=step*(.82+.36*((h*7)%10)/10);const c=[[1.16,1.16],[.94,1.18],[.92,.80],[1.24,.84]][tone];
   src.frequency.setValueAtTime(kind[0]*c[0],t);src.frequency.linearRampToValueAtTime(kind[0]*c[1],t+d);fs.forEach((b,i)=>b.frequency.setTargetAtTime(v[i]*kind[1],t,.018));
   if((h>>3)%3){hs.gain.setTargetAtTime(mode==='whisper'?.35:.16,t-.01,.006);hs.gain.setTargetAtTime(0,t+.026,.012)}env.gain.setTargetAtTime(.5,t+.02,.014);env.gain.setTargetAtTime(.05,t+d*.72,.022);t+=d}
  env.gain.setTargetAtTime(0,t,.03);for(const s of [src,nz,jit]){s.start(t0);s.stop(t+.3);live.add(s);s.onended=()=>live.delete(s)}return t-t0
 }
 // the last chord: everyone who takes hold of the rope brings one note
 let choir_=[];const CHORD=[110,164.8,220,277.2,329.6,440,493.9,554.4,659.3,740,880,987.8];
 function choir(i){if(!ok())return;const f=CHORD[i%12],t=ac.currentTime,g=gain(0,buses.music);g.connect(gain(.9,wet));const lp=filt('lowpass',Math.min(2600,f*3),.4,g),bp=filt('bandpass',f<300?420:760,1.4,gain(1.3,g)),os=[-5,4].map(c=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=c+rnd(-2,2);o.connect(gain(.22,lp));o.connect(gain(.42,bp));const v=ac.createOscillator();v.frequency.value=rnd(4.4,5.4);v.connect(gain(f*.004,o.frequency));o.start(t);v.start(t);return[o,v]}).flat();g.gain.setTargetAtTime(f>600?.036:.062,t,.55);choir_.push({g,os,f})}
 function choirOut(d=6,fall){if(!ac)return;const t=ac.currentTime;for(const v of choir_){v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,d/3.2);if(fall)v.os.forEach((o,i)=>i%2||o.frequency.setTargetAtTime(v.f*.47,t,.55));for(const o of v.os)o.stop(t+d*2)}choir_=[]}
 function duck(v,hold=.3,back=.9){if(!ac)return;const g=buses.bed.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.012);g.setTargetAtTime(1,t+hold,back/3)}
 let teeth=0,quiet=0,crew=8;
 function update(dt,s){
  if(!ok())return;const t=ac.currentTime,T_=(p,v,k=.12)=>p.setTargetAtTime(v,t,k),st=s.st;
  const L=ac.listener,y=s.yaw||0;if(L.forwardX){L.forwardX.value=-Math.sin(y);L.forwardY.value=0;L.forwardZ.value=-Math.cos(y);L.positionY.value=1.28}else L.setOrientation(-Math.sin(y),0,-Math.cos(y),0,1,0);
  const storm=clamp((st.sea.h-1)*1.1),fog=st.fog;
  T_(amb.wind.gain,(.10+.34*storm)*(1-.85*fog)*(1+.35*Math.sin(st.t*.43)));T_(amb.windF.frequency,300+260*storm+90*Math.sin(st.t*.31));T_(amb.gust.gain,.030*storm*Math.max(0,Math.sin(st.t*.37)*Math.sin(st.t*.93+1)));T_(amb.gustF.frequency,760+420*Math.sin(st.t*.21)*Math.sin(st.t*.53));
  T_(amb.rain.gain,st.rain*.055);T_(amb.rainL.gain,st.rain*.22);if(amb.sea)T_(amb.sea.gain,(.40+.35*storm)*(1-.35*fog));if(amb.air)T_(amb.air.gain,.16+.10*(s.dread||0));
  T_(buses.radio.gain,s.listen?.22:1,.06);T_(amb.dread.gain,.11*(s.dread||0),.8);T_(amb.high.gain,.010*Math.max(0,(s.dread||0)-.55)*2,1.2);
  // hands on the winch
  const v=Math.abs(st.haulV),ten=st.tension;quiet=damp(quiet,s.listen?1:0,s.listen?14:3,dt);const ear=1-.72*quiet;T_(amb.creak.gain,(clamp((ten-.34)*1.5)*.42+st.strain*.35)*ear,.05);T_(amb.creakS.playbackRate,.72+ten*.55+st.strain*.35,.08);T_(amb.wheel.gain,Math.min(1,v*1.3)*.62*ear,.04);
  const k=Math.floor(Boat.st.ang/(2*PI/16));if(k!==teeth){if(v>.02||Boat.st.free>0)hit('tick',clamp(.24+.34*ten,0,.7)*(Boat.st.free>0?.8:1)*ear,[Boat.winch.position.x,.7,-.85],rnd(.92,1.06)*(1-.10*ten),{send:.06});teeth=k}
  groan-=dt;if(groan<0){groan=rnd(5,12)/(1+storm*1.5);hit('hull',rnd(.16,.34)*(1+storm*.5),[rnd(-2,2),.3,rnd(.4,2.2)],rnd(.7,1.05),{send:.2})}
  lap-=dt;if(lap<0){lap=rnd(.8,2.6);hit('splash',rnd(.03,.09),[rnd(-1.6,1.6),.1,-1.1],rnd(.55,.85),{lp:900,send:.05})}
  if(st.rain>.05){drip-=dt*st.rain;if(drip<0){drip=rnd(.03,.16);hit('drop',rnd(.02,.07),[rnd(-1.4,1.4),.7,rnd(-1.1,.5)],rnd(.7,1.6),{send:.04})}}
  // the more of them you have brought aboard, the less you are alone back there
  if(s.crew>0){crew-=dt;if(crew<0){crew=rnd(5,13)/(.55+s.crew*.22);const p=[rnd(-1.7,1.7),rnd(.9,1.3),rnd(.7,2.4)],k=Math.random();if(k<.30)hit('cough',rnd(.10,.20),p,rnd(.85,1.2),{send:.2});else if(k<.62)hit('shiver',rnd(.14,.26),p,rnd(.85,1.2),{send:.1});else hit('cloth',rnd(.10,.2),p,rnd(.7,1.2),{send:.08})}}
  if(beat.gain>.02){beat.t-=dt;if(beat.t<=0){beat.t=60/beat.rate;hit('heart',beat.gain)}}
  T_(amb.radio.gain,s.radio?.075:.0,.03)
 }
 const api={start,update,hit,call,murmur,duck,choir,choirOut,get on(){return on},get ready(){return !!ac},get ctx(){return ac},
  toggle(v){on=v??!on;if(ac){out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.03);if(on)ac.resume()}return on},
  hush(v){if(!ac)return;for(const s of live)try{s.stop()}catch{}live.clear();if(v)ac.suspend();else if(on)ac.resume()},
  heart(rate,g){beat.rate=rate;beat.gain=g},muffle(v){if(low)low.frequency.setTargetAtTime(mix(19000,420,Math.pow(v,.45)),ac.currentTime,.09)},
  bell(p){hit('bell',.55,p,1,{send:.7})},knock(p,g=1){hit('knock',.95*g,p,rnd(.96,1.05),{send:.5})},
  strand(n){hit('blade',.75);hit('strand',.85,[0,.6,-.95],1-.07*n,{send:.12});hit('cut'+(1+n%3),1.3)},
  sever(){hit('snap',1,[0,.6,-.95],1,{send:.4});hit('thud',.55);hit('strand',.7,[0,.5,-1.2],.62,{send:.4,at:.03})},
  reveal(f,p){hit('rv'+f,1.05,null,1,{send:.25})},strike(f){hit('st'+f,1.25,null,1,{bus:'slam'});hit('thud',.95,null,.8,{bus:'slam'});hit(f%2?'cry4':'cry9',.5,null,rnd(.86,.98),{bus:'slam'})},
  foot(p,g=.6){hit('foot',g,p,rnd(.88,1.08),{send:.12})},breath(p,g=.5,r=1){hit('breath',g,p,r,{send:.05})},stamp(){hit('thud',.8,null,1.25);hit('rail',.35,null,.8)},out(){hit('puff',.85,[Boat.lampG.position.x,1.3,-.9],1,{send:.15})},
  thunder(g=.8,at=.3){hit('thunder',g*.62,null,rnd(.82,1.08),{at,send:.2})},splash(p,g=.5,r=1){hit('splash',g,p,r,{send:.35})},radioClick(){hit('squelch',.35,null,1,{bus:'radio'})}
 };return api
})();
