let preparedDevice,ctx,master,bed,wind,muted=false,clips=[],lastClip=0;
const recordings=['@@waves.mp3@@','@@cut1.mp3@@','@@cut2.mp3@@','@@cut3.mp3@@',null,'@@score.mp3@@','@@reveal16_0.mp3@@','@@strike16_0.mp3@@','@@reveal16_1.mp3@@','@@strike16_1.mp3@@','@@reveal16_2.mp3@@','@@strike16_2.mp3@@','@@reveal16_3.mp3@@','@@strike16_3.mp3@@','@@reveal16_4.mp3@@','@@strike16_4.mp3@@','@@reveal16_5.mp3@@','@@strike16_5.mp3@@','@@reveal16_6.mp3@@','@@strike16_6.mp3@@','@@reveal16_7.mp3@@','@@strike16_7.mp3@@','@@cry4.mp3@@','@@cry9.mp3@@'];
function audioBytes(s){
 const raw=atob(s),a=new Uint8Array(raw.length);
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);
 return a.buffer
}
// Ask the browser for an output device before the menu is interactive.
// There are no sources or connections until a user gesture calls audioStart().
function prepareDevice(){
 try{
  const Device=window.AudioContext||window.webkitAudioContext;
  preparedDevice=new Device();
  if(preparedDevice.state==='running')preparedDevice.suspend().catch(()=>{});
 }catch{/* A browser that requires a gesture can open the device on the first tap. */}
}
async function preloadAudio(done){
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 let decoder;
 try{decoder=preparedDevice||new Offline(2,1,44100)}catch{}
 let cursor=0;
 async function next(){
  while(cursor<recordings.length){
   const i=cursor++,data=recordings[i];if(!data)continue;
   try{
    if(decoder)clips[i]=await decoder.decodeAudioData(audioBytes(data));
   }catch{/* Older devices may need the live audio context after a tap. */}
   done()
  }
 }
 await Promise.all([next(),next(),next()])
}
function audioStart(){
 try{
 if(!ctx){
 ctx=preparedDevice&&preparedDevice.state!=='closed'?preparedDevice:new (window.AudioContext||window.webkitAudioContext)();
 preparedDevice=null;
 master=ctx.createGain();master.connect(ctx.destination);bed=ctx.createGain();bed.connect(master);
 recordings.forEach((s,i)=>{
 if(!s)return;
 (clips[i]?Promise.resolve(clips[i]):ctx.decodeAudioData(audioBytes(s))).then(b=>{
 clips[i]=b;
 if(i===5){const air=ctx.createBufferSource(),level=ctx.createGain();
 air.buffer=b;air.loop=true;air.connect(level);level.connect(bed);
 level.gain.value=.24;air.start()}
 if(i)return;
 const sea=ctx.createBufferSource(),amp=ctx.createGain();
 sea.buffer=b;sea.loop=true;sea.connect(amp);amp.connect(bed);amp.gain.value=.68;sea.start();
 const gust=ctx.createBufferSource(),f=ctx.createBiquadFilter();gust.buffer=b;gust.loop=true;gust.playbackRate.value=.63;
 wind=ctx.createGain();wind.gain.value=.28;f.type='lowpass';f.frequency.value=480;
 gust.connect(f);f.connect(wind);wind.connect(bed);gust.start(0,23)
 }).catch(()=>{})
 })
 }
 syncAudio()
 }catch(e){muted=true}
}
function snipSound(){
 if(!ctx)return;
 let n=pick([1,2,3].filter(i=>i!==lastClip&&clips[i]));if(!n)return;
 lastClip=n;let s=ctx.createBufferSource();s.buffer=clips[n];s.playbackRate.value=rand(.94,1.04);s.connect(master);oneShot(s)
}
function audioLoop(t){
 if(wind&&screen==="play"&&!muted)wind.gain.setTargetAtTime(.32+.14*Math.sin(t*.61)+.09*Math.sin(t*1.14),ctx.currentTime,.25)
}

const shots=new Set();
function oneShot(src){
 if((screen!=='play'&&screen!=='reel')||muted||document.hidden)return;
 shots.add(src);src.onended=()=>shots.delete(src);src.start()
}
function syncAudio(){
 if(!ctx)return;
 const on=(screen==='play'||screen==='reel')&&!muted&&!document.hidden;
 master.gain.value=on?.87:0;
 if(!on){
  for(let s of shots)s.stop();shots.clear();transient=null;bed.gain.cancelScheduledValues(ctx.currentTime);bed.gain.value=1;
  ctx.suspend().catch(()=>{})
 }else ctx.resume().catch(()=>{})
}
function motif12(e){return e.kind==='hand'||e.kind==='empty'?8:voices[e.tail?e.tracker:e.beast]}
let transient=null;
function cry12(e,close){
 if(!ctx||(screen!=='play'&&screen!=='reel')||muted||document.hidden)return;
 const family=motif12(e),buffer=clips[6+2*family+Number(close)];
 if(!buffer)return;
 const src=ctx.createBufferSource(),g=ctx.createGain();
 const now=ctx.currentTime;
 if(transient){
  transient.gain.cancelScheduledValues(now);transient.gain.setTargetAtTime(0,now,.024)
 }
 src.buffer=buffer;
 // The preview stems already include the balance for each voice. The claw has its own pair.
 g.gain.value=family===8?(close?.53:.34):1;
 if(close)g.gain.setTargetAtTime(0,now+1.38,.12);
 src.connect(g);g.connect(master);oneShot(src);transient=g;
 const v=bed.gain;
 v.cancelScheduledValues(now);
 v.setTargetAtTime(close?.38:.85,now,.035);
 v.setTargetAtTime(1,now+(close?.32:.26),.27);
}
function scareSound(e){cry12(e,false)}
function strikeSound(){cry12(event,true)}
