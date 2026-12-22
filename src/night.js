// The night itself: one lamp, one winch, one bell, one rope, and twelve decisions.
const Save=(()=>{const K='wangguihao-1',d={runs:0,wins:0,met:[],folk:[],full:false,calm:false,sound:true,daily:{}};try{Object.assign(d,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
 return{d,put(){try{localStorage.setItem(K,JSON.stringify(d))}catch{}}}})();
const In={haul:false,skip:false,x:.1,y:.1,moved:0,knock:0,keys:new Set()};
const rnd=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[Math.floor(Math.random()*a.length)];

// Who is out there tonight. Seven of the twelve are alive; five were found this morning.
function plan(seed,o={}){
 const r=lcg(seed),A=n=>FOLK.find(f=>f.id===n),a=r.shuffle(['chen','lin','mei','ding']),b=r.shuffle(['shen','zheng','qiu','zhou']),d=r.shuffle(['luo','zhu','mu','fang']);
 if(o.first){const i=a.indexOf('lin');[a[0],a[i]]=[a[i],a[0]]}
 // those who only half remember come first, those who know come last
 const order=[a[0],a[1],a[2],...r.shuffle([a[3],b[0],b[1]]),...r.shuffle([b[2],b[3],d[0]]),...r.shuffle([d[1],d[2],d[3]])];
 const share=o.first?[1,1,2,1]:r.pick([[1,1,2,1],[1,2,1,1],[1,1,1,2],[2,1,1,1],[0,2,2,1]]);
 let pool=r.shuffle(Array.from({length:27},(_,i)=>i));if(!o.fixed)pool=[...pool.filter(i=>!Save.d.met.includes(i)),...pool.filter(i=>Save.d.met.includes(i))];
 const out=[];
 for(let w=0;w<4;w++){
  const at=o.first&&w===0?[1]:r.shuffle([0,1,2]).slice(0,share[w]),fresh=r.shuffle(WATCH[w].rules),known=WATCH.slice(0,w+1).flatMap(x=>x.rules).filter(i=>!(w===3&&(i===0||i===5)));let g=0;
  for(let j=0;j<3;j++){
   const i=w*3+j,k={i,w,f:A(order[i]),ghost:at.includes(j),side:((j+w)%2?1:-1)*r.range(.85,2.0),d:r.range(7.9,8.7),cold:r.range(...WATCH[w].cold),tells:[],knocks:3,gap:r.range(.34,.46),v:r(),v2:r(),load:r.range(.94,1.05),beast:-1,odd:null};
   if(o.first&&i<2)k.side=i?-1.2:.95;
   if(k.ghost){
    k.beast=pool.shift();const main=fresh[g++%fresh.length],set=new Set([main]);
    if(o.first&&w===0){set.add(0);set.add(1)}else if(!o.hard&&r()<.55){const rest=known.filter(x=>x!==main);if(rest.length)set.add(r.pick(rest))}
    k.tells=[...set].map(x=>RULES[x].k);k.load=r.range(1.16,1.28);
    if(set.has(0)){k.knocks=4;k.late=w>0&&r()<.6}
    k.mirror=r()<.5?'none':'other';k.hand=r()<.5?1:2;k.as=r.pick(['wrong','stranger','twice','sea','back']);if(r()<.3)k.odd=r.pick(['eerie','slow','down'])
   }else if(o.first&&i===2)k.odd='down';else if(!(o.first&&i<2)&&r()<(w?.62:.34))k.odd=r.pick(['eerie','mute','slow','down']);
   if(o.hard)k.cold*=.82;out.push(k)
  }}
 return out
}

const Game=(()=>{
 const st=Stage.st,s=st.sub,L=st.lamp,c=st.cam,P=Press.post,{$,show}=UI,hint=UI.hint;
 let mode='boot',paused=false,R=null,N=null,freeze=0,slash=0,dark=1,darkTo=0,darkK=6,shock=0,invT=0,dread=.1,radioOn=0,pose=null,talkAt=null,lastRing=-9,still=0,hands=null;
 // ---------- small machinery: every scene is a generator that waits in game time
 let main=null,hold=false,hindTill=-9;const co=new Set(),go=g=>{const k={g,w:0,f:null};co.add(k);return k},stop=k=>{if(k)co.delete(k)};
 function tick(dt){for(const k of [...co]){if(!co.has(k))continue;if(k.f){if(!k.f())continue;k.f=null}else if((k.w-=dt)>0)continue;let r;try{r=k.g.next()}catch(e){(window.ERR??=[]).push(String(e&&e.stack||e));co.delete(k);if(k===main)rescue();continue}if(r.done){co.delete(k);continue}if(typeof r.value==='function')k.f=r.value;else k.w=+r.value||0}}
 const ease=x=>x*x*(3-2*x),into=x=>x*x*x;
 function* tween(d,f,e=ease){const t0=st.t;for(;;){const u=clamp((st.t-t0)/d);f(e(u));if(u>=1)return;yield 0}}
 function* beat(d){const e=st.t+d;yield .35;In.skip=false;yield()=>In.skip||st.t>=e;In.skip=false}
 const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
 const flashInk=(sec=.06)=>{if(!Save.d.calm)invT=sec};
 const fill=(t,f)=>t.replaceAll('{n}',f.name).replaceAll('{j}',f.job);
 const BASE={on:true,x:0,d:8.4,h:.135,lean:.16,yaw:0,sink:0,rigid:0,look:1,bank:0,pitchAdd:0,yawAdd:0,shiver:1,jaw:0,talk:0,blink:0,wave:0,grab:0,reach:0,limp:0,knock:0,knockSide:1,lift:0,liftZ:0,turn:0,breath:true,breathT:1.2,eyes:0,hands:0,mirror:'self',ringOn:true,ringTilt:0,spin:0,vis:true,twitch:0,cold:0};
 const FAR=.95;
 // ---------- voices
 function speak(text,o={}){
  const kind=o.kind||R?.f?.voice||'m',p=o.p||[s.x,.35,-s.d];let d;
  if(o.far)d=Sound.call(kind,p,{gain:o.gain??.62,seq:o.seq,fall:o.fall});else d=Sound.murmur(text,{mode:o.whisper?'whisper':'near',kind,p,gain:o.gain??.55});
  d=d||.35+text.length*.16;if(R&&!o.p)R.talkTill=st.t+d;UI.speech(text,d+(o.hold??1.15),o.cls||'');return d}
 let radioQ=Promise.resolve(),radioBusy=false;
 function* radio(lines,o={}){for(const t of [].concat(lines)){yield()=>!radioBusy&&!(R&&R.answering)&&st.t>Math.max(hindTill,(R?.talkTill||0)+.2);radioBusy=true;radioOn=1;Sound.radioClick();yield .16;const d=Sound.murmur(t,{mode:'radio',kind:'m',gain:.5})||t.length*.16;UI.radio(t,d+(o.hold??1.5));yield d+.35;Sound.radioClick();radioOn=0;radioBusy=false;yield o.gap??.55}}
 // what the wireless has to say about the last rope arrives while your hands are on the next one
 const mail=(lines,then)=>N.mail.push({lines,then});
 function* deliver(){while(N.mail.length){const m=N.mail.shift();yield* radio(m.lines);m.then?.();yield .2}}
 // ---------- one rope
 function place(k){
  const wide=clamp(Press.cam.aspect/1.35,.42,1);Object.assign(s,BASE,{d:k.d,x:k.side*wide});Stage.one.dress(k.f.look);
  const has=t=>k.tells.includes(t);s.breath=!has('breath');s.rigid=has('waves')?1:0;s.eyes=has('eyes')?1:0;s.hands=has('hands')?k.hand:0;s.mirror=has('mirror')?k.mirror:'self';if(s.mirror==='other')Stage.beneath.load(k.beast);if(k.ghost)Stage.wraith.load(k.beast);
  st.roped=true;st.tension=0;st.haulV=0;st.strain=0;Boat.home();Boat.st.free=0;Boat.st.coil=0;Stage.step(1e-4);Boat.reset(Stage.ringTie);c.follow=0;c.peer=0}
 function clear(){s.on=false;s.vis=false;s.hands=0;st.roped=false;st.tension=0;st.strain=0;st.haulV=0;Boat.st.pinned=true;st.me.reach=0;U.uRing.value.w=-9}
 const nameLine=k=>{
  if(k.ghost&&k.tells.includes('name')){let a=k.as;if(a==='twice'&&!N.saved.length)a='wrong';if(a==='back'&&!N.struck.length)a='stranger';k.as=a;
   if(a==='wrong')return k.claim='我是'+(k.alias=WRONG[k.f.i])+'！';if(a==='stranger')return k.claim='我是'+(k.alias=STRANGERS[k.i%STRANGERS.length])+'！';
   if(a==='twice'){const f=FOLK.find(x=>x.id===N.saved[Math.floor(k.v*N.saved.length)]);k.alias=f.name;return k.claim='我是'+f.name+'！'}
   if(a==='back'){const f=FOLK.find(x=>x.id===N.struck[Math.floor(k.v*N.struck.length)]);k.alias=f.name;return k.claim='我是'+f.name+'……'+SAY.back[0]}
   return k.claim=SAY.sea[k.v<.5?0:1]}
  return k.odd==='mute'?null:fill(SAY.name[Math.floor(k.v*SAY.name.length)],k.f)};
 function* calling(R){const k=R.k;yield .55;let n=0;for(;;){
  if(k.odd==='mute'){for(let i=0;i<2;i++){Sound.knock([s.x*1.2,.2,-s.d*.8],.7);yield .4}UI.speech('……',1.2)}else speak(n===0&&k.i===0?SAY.far[0]:pickOf(SAY.far),{far:true,p:[s.x*1.25,.4,-s.d*.8],hold:.5,seq:pickOf([[['ei',.28,1.12],['a',.62,1.0]],[['u',.2,1.0],['ei',.55,1.15]],[['a',.7,1.05]]])});
  n++;yield rnd(2.3,3.2)}}
 function* chatter(R){const k=R.k,mute=k.odd==='mute';
  yield()=>R.d<7.1;yield .25;const nl=nameLine(k);if(nl)speak(nl,{far:R.d>5&&nl.length<8,hold:1.8});else if(mute)UI.speech('……',1.4);
  yield()=>R.d<4.7&&st.t>(R.talkTill||0)+.8&&!R.answering&&!radioBusy&&st.t>hindTill;if(!mute)speak(k.odd==='eerie'?SAY.odd[Math.floor(k.v2*SAY.odd.length)]:SAY.near[Math.floor(k.v2*SAY.near.length)]);
  yield()=>R.d<2.9&&st.t>(R.talkTill||0)+1&&!R.answering&&!radioBusy&&st.t>hindTill;if(!mute&&k.v>.45)speak(pickOf(SAY.near))}
 function* answer(R){R.answering=true;R.rung++;const k=R.k;Sound.duck(.18,1.7+k.knocks*(k.gap||0),1.6);yield rnd(.70,1.05);
  if(k.self){yield .5;Sound.bell([s.x,.4,-s.d]);UI.notice('水里也有一口钟。');yield 1.2;R.answering=false;return}
  for(let i=0;i<k.knocks;i++){if(R.over)break;if(k.late&&i===k.knocks-1)yield rnd(.95,1.4);s.knock=1;yield .075;Sound.knock([s.x,.12,-s.d],clamp(1.25-s.d*.055,.5,1.1));Stage.ripple();c.kickY-=.0015;s.knock=0;yield k.odd==='slow'?.80:k.gap}
  yield .4;R.answering=false;R.heard=R.over?0:k.knocks}
 function ring(){if(st.t-lastRing<.9||!['play'].includes(mode))return;lastRing=st.t;Boat.st.bellV+=(Math.random()<.5?-1:1)*9;const b=Boat.bellG.position;Sound.bell([b.x,b.y,b.z]);buzz(12);if(R&&R.live&&!R.answering&&!R.over)go(answer(R))}
 function sever(dir=1){R.live=false;Boat.sever(dir);Boat.st.free=1;st.roped=false;st.tension=0;st.strain=0;Sound.sever();Sound.duck(.35,.25,1.1)}
 const strokes=[-.44,.34,-.16];
 function stroke(n,x,y,big){P.uCut.value.set(x,y,strokes[(n-1)%3]+rnd(-.06,.06),1);slash=1;Sound.strand(n);const e=n%2?1:-1;c.kickX+=e*.010*(big?1.8:1);c.kickY-=.007*n;c.kickR+=e*.012*(big?1.6:1);c.shake=Math.max(c.shake,big?1:.35);freeze=big?.095:.042;buzz(big?[35,25,60]:18)}
 // the whole answer happens on the frame you press
 function cut(){
  if(mode!=='play'||paused||!R||!R.live||!['haul','rail','climb'].includes(R.phase))return false;
  const v=Boat.curve(.05),p=Stage.project(v),x=clamp(p.x/innerWidth,.2,.8),y=clamp(1-p.y/innerHeight,.2,.7);
  if(R.k.self){R.tries=(R.tries||0)+1;stroke(R.tries,x,y);shock=.7;flashInk(.05);UI.notice(['割不断。','刀口落下去，疼的是你的手腕。','绳子那头，系着你自己。'][Math.min(2,R.tries-1)]);return true}
  R.strands--;R.cuts=(R.cuts||0)+1;const last=R.strands<=0;Boat.st.strands=R.strands;stroke(3-R.strands,x,y,last);Boat.pluck(1.3);R.panic=1;R.cutAt=st.t;hint();
  if(last){sever(Math.random()<.5?-1:1);R.over='cut'}else if(R.cuts===1&&R.phase!=='climb')go(plead(R));return true}
 function* plead(R){const k=R.k;if(k.ghost){yield .5;if(R.over)return;if(k.v2<.7)speak(SAY.ghostcut[Math.floor(k.v*SAY.ghostcut.length)],{whisper:true,gain:.8});s.twitch=.3;s.bank=.22}else{yield .05;speak(SAY.cut[Math.floor(k.v*SAY.cut.length)],{gain:.85,hold:.8})}}
 function pop(){R.strain=.2;R.strands--;Boat.st.strands=R.strands;Sound.hit('strand',.8,[0,.6,-1],.8);Sound.hit('snap',.5,[0,.6,-1],1.5);c.shake=.55;buzz(30);UI.notice(R.strands?'绷断了一股。':'绳子断了。');if(R.strands<=0){sever();R.over='snap'}else{hint('wave');N.told.wave=st.t}}
 function work(dt){
  const k=R.k,W=WATCH[k.w],h=In.haul&&R.live,crest=clamp((st.crest-.10)/.90)*W.rough;R.crest=crest;
  if(R.phase==='seek'){
   const hit=Math.hypot(Stage.aimW.x-s.x,Math.max(0,Math.abs(Stage.aimW.z+s.d)-1.1)*.5)<FAR&&L.on>.5;R.lit=hit;R.found=clamp(R.found+(hit?dt/.42:-dt*.8));st.tension=damp(st.tension,.06,4,dt);
   if(R.found>=1){R.phase='haul';st.tension=.7;Boat.pluck(2);Sound.hit('strand',.45,[0,.6,-1],.55);Sound.hit('rail',.35,[0,.6,-1]);c.kickY-=.012;buzz(20)}
  }else if(R.phase==='haul'){
   const want=h?.64/k.load*(1-.40*clamp(crest)):0;st.haulV=damp(st.haulV,want,h?5:9,dt);R.d=Math.max(1.95,Math.min(8.8,R.d-st.haulV*dt+(h?0:.030*dt)));Boat.st.ang+=st.haulV*dt*8.5;
   // a rope hates being hauled over the top of a wave
   if(h&&crest>.42)R.strain+=dt*(crest-.28)*(k.w===0?.42:.90);else R.strain-=dt*.60;R.strain=clamp(R.strain,0,1.01);if(R.strain>=1)pop();
   st.tension=damp(st.tension,h?.42+.40*crest+(k.load>1.1?.12:0):.18+.26*crest,6,dt);
   if(R.d<=1.951&&!R.over){R.phase='rail';R.pull=0;R.fresh=!In.haul;Sound.hit('rail',.75,[s.x,.55,-1]);Sound.splash([s.x,.2,-1.5],.25);c.kickY-=.018;c.shake=.3;buzz(30);if(k.odd!=='mute'&&!k.self){const me=R;go((function*(){yield .7;yield()=>me.over||!radioBusy&&st.t>(me.talkTill||0)+.25;if(R===me&&R.live&&!R.cuts&&!R.answering)speak(SAY.rail[Math.floor(k.v2*SAY.rail.length)])})())}}
  }else if(R.phase==='rail'){
   st.haulV=damp(st.haulV,0,9,dt);if(!In.haul)R.fresh=true;if(h&&R.fresh){R.pull+=dt/.95;Boat.st.ang+=dt*2.6*(1-R.pull*.5);st.tension=damp(st.tension,.95,7,dt)}else{R.pull=Math.max(0,R.pull-dt*1.8);st.tension=damp(st.tension,.34,5,dt)}
   if(R.pull>=1&&!R.over){R.over='up';R.live=false}
  }else if(R.phase==='climb'){st.tension=damp(st.tension,1,8,dt);st.haulV=2.2;R.d=Math.max(1.3,R.d-dt*(R.d>3?2.5:1.35));Boat.st.ang+=dt*17;c.shake=Math.max(c.shake,.22);if(R.d<=1.45&&!R.over){R.over='up';R.fast=true;R.live=false}}
  st.strain=R.strain||0;Boat.st.coil=clamp(1-(R.d-1.9)/6.6);
  // the cold
  if(R.live&&!k.self&&(R.phase==='haul'||R.phase==='rail')){R.cold-=dt;if(N.o.first&&k.i<2&&R.cold<16)R.cold=16;if(R.cold<=0){if(k.ghost){R.phase='climb';hint('cut');s.limp=0;Sound.duck(.3,.6,1);Sound.reveal(GHOSTS[k.beast][2]);UI.hush()}else{R.over='cold';R.live=false}}}
  R.panic=damp(R.panic,0,.35,dt)}
 function act(dt){
  if(!R||R.phase==='gone')return;const k=R.k,climb=R.phase==='climb',near=soft(4.6,2.2,R.d);
  s.d=R.d;const wide=clamp(Press.cam.aspect/1.35,.42,1);s.x=mix(.02,k.side*wide,soft(2.0,7.8,R.d));if(k.self)return;
  const chill=climb?0:clamp(1-R.cold/11);s.cold=damp(s.cold,chill,2,dt);s.limp=damp(s.limp,R.cold<3.5&&!climb?1:R.cold<8&&!climb?.45:0,1.6,dt);
  s.talk=damp(s.talk,st.t<(R.talkTill||0)?1:0,14,dt);s.jaw=damp(s.jaw,climb?.9:R.panic*.35*(k.ghost?0:1),6,dt);
  s.shiver=1+near*.3+R.panic*2.2+chill*1.2;s.twitch=k.ghost?s.twitch:R.panic*.8;
  const far=R.phase==='seek'||R.d>5.7;s.wave=damp(s.wave,far&&k.odd!=='mute'&&k.odd!=='down'&&S(st.t*.7+k.v*6)>-.35&&chill<.2?1:0,3.4,dt);
  // the ones that hide their face are only tired. usually.
  s.look=damp(s.look,climb?1:k.odd==='down'?(R.phase==='rail'?1:.05):.82+.18*S(st.t*.31),k.odd==='down'&&R.phase==='rail'?.9:2.2,dt);
  s.yawAdd=(k.odd==='eerie'?.45*pulse((st.t*.13+k.v)%1,.05,.12,.34,.42):0)+(R.panic>.3?.22*S(st.t*5.2)*R.panic:0);
  s.grab=damp(s.grab,R.phase==='rail'||climb&&R.d<2.4?1:0,4.5,dt);s.lift=damp(s.lift,R.phase==='rail'?.10*clamp(R.pull):0,8,dt);if(climb){s.lean=.02;s.eyes=1;s.pitchAdd=-.12;s.shiver=.2}}
 function* rope(k){
  place(k);R={k,f:k.f,phase:'seek',live:true,found:0,d:k.d,cold:k.cold,strands:3,strain:0,over:null,pull:0,panic:0,rung:0,heard:0,talkTill:0};const me=R,first=N.o.first;
  const calls=go(calling(R)),post=go((function*(){yield rnd(4.5,7);yield()=>st.t>me.talkTill+.3;yield* deliver()})()),guide=go(coach(R));let ghosted=null;
  if(k.w===1&&k.i===N.glimpse)ghosted=go(glimpse(R));
  yield()=>R.found>=1;stop(calls);UI.hush();const talk=go(chatter(R));
  yield()=>R.over;stop(talk);stop(guide);if(!R.k.ghost||R.over==='up')stop(ghosted);hint();N.told.wave=0;const how=R.over;R.answering=false;
  const ghost=k.ghost;if(how==='up')yield* (ghost?haunted(me):aboard(me));else if(how==='cold')yield* lost(me);else yield* (ghost?unmask(me):betrayed(me,how));
  R=null;pose=null;clear();c.follow=0}
 // hints appear only for something you have not done yet
 function* coach(R){const k=R.k,t=N.told,first=N.o.first;
  if(first&&k.i===0){hint('lamp');yield()=>R.found>=1;hint('haul');yield()=>R.d<6.2;hint();yield()=>R.d<5.4;if(!t.ring){hint('ring');yield()=>R.rung>0||R.phase==='rail';hint();yield()=>R.heard||R.phase==='rail';if(R.heard){UI.notice('三下。活人。',2.4);UI.lightRule('knock',1)}}yield()=>R.phase==='rail';hint('rail');return}
  if(first&&k.i===1){yield()=>R.d<5.6;hint('ring');yield()=>R.rung>0;hint();yield()=>R.heard;UI.notice('四下。',2.2);yield .5;hint('cut');return}
  if(!t.choose){yield()=>R.phase==='rail';t.choose=1;hint('choose')}}
 // somebody was standing out there. sweep back and nobody is.
 function* glimpse(R){const w=Stage.wraith,x=-Math.sign(k_(R).side||1)*1.9*clamp(Press.cam.aspect/1.35,.42,1);const id=(R.k.beast>=0?R.k.beast:14);if(R.k.ghost)return;w.load(id);w.u.open.value=0;w.u.glow.value=0;w.u.reveal.value=1;w.u.tilt.value=0;w.mesh.visible=true;let seen=0;pose=()=>w.stand(x,seaH(x,-7.4,st.t),-7.4,1.75);
  yield()=>{if(Math.abs(Stage.aimW.x-x)<.8)seen+=st.dt;return seen>.16||R.found>=1||R.over};if(seen>.16){Sound.hit('breath',.5,[x,.6,-3],.7);yield .34;L.flick=1.2;yield .16}w.mesh.visible=false;pose=null}
 const k_=R=>R.k;
 // ---------- what happens at the rail
 function* grip(){const m=st.me;m.target.set(s.x+.03,.79,-1.01);s.grab=1;go(tween(.25,u=>{s.reach=u}));yield* tween(.30,u=>{m.reach=u});Sound.hit('rail',.6,[0,.7,-1]);Sound.hit('squelch',.25);buzz(28);c.kickY-=.02;c.shake=.3}
 function* aboard(R){const f=R.f;UI.hush();yield* grip();yield .10;Sound.splash([s.x,.3,-1.3],.55,1.05);Sound.breath([s.x,.7,-1],.6);
  go(tween(.85,u=>{s.lift=.10+.55*u;s.liftZ=.50*u}));yield .40;darkTo=1;darkK=8;yield .48;Sound.hit('thud',.85,[.2,.1,.25]);c.shake=.8;R.phase='gone';clear();
  yield .34;for(let i=0;i<3;i++){Sound.foot([.25+.22*i,.05,.35+.5*i],.62-.12*i);Sound.hit('drop',.12,[.3+.2*i,.05,.3+.5*i]);yield .30}
  yield* portrait(f);N.saved.push(f.id);N.res[R.k.i]='saved';if(!Save.d.folk.includes(f.id)){Save.d.folk.push(f.id);Save.put()}
  UI.mark(f.id,'saved');Sound.stamp();c.shake=.35;buzz(22);mail(fill(RADIO.saved[R.k.i%3],f));yield .55}
 function* portrait(f){const p=Stage.card,u=p.u;p.load('p_'+f.id+'.webp',.8);if(st.narrow)p.place(0,.26,Math.min(1.06,.485/Press.cam.aspect),'width');else p.place(-.30,-.02,.98);
  u.on.value=1;u.cover.value=1;u.lamp.value.set(-.15,.15,.1,0);p.show(true);dark=darkTo=0;UI.who(f);Sound.murmur(f.line,{mode:'near',kind:f.voice,p:[-.5,1.3,.35],gain:.55,at:.75});
  const k=go(tween(1.5,q=>u.lamp.value.set(mix(-.15,.47,q),mix(.10,.58,q),mix(.22,.86,q),0)));yield* beat(4.4);stop(k);const z=u.lamp.value.z;yield* tween(.32,q=>{u.lamp.value.z=z*(1-q)+.001});show('who',0);p.show(false)}
 // it never had a reflection, or a breath, or a third knock. now you know which.
 const why=k=>k.tells.map(t=>RULES.find(r=>r.k===t).miss).join('　');
 function meet(id){const fresh=!Save.d.met.includes(id);if(fresh){Save.d.met.push(id);Save.put()}if(!N.met.includes(id))N.met.push(id);return fresh}
 function* unmask(R){const k=R.k,w=Stage.wraith,u=w.u,fam=GHOSTS[k.beast][2];UI.hush();s.grab=0;R.live=false;R.phase='gone';yield .20;L.on=0;yield .14;s.vis=false;s.hands=0;s.ringTilt=.12;
  w.load(k.beast);w.mesh.visible=true;Object.assign(u.lit,{value:0});u.open.value=0;u.glow.value=0;u.reveal.value=1;u.tilt.value=0;u.sway.value=.8;u.tear.value=0;let up=0,d=Math.max(2.05,R.d),dr=0;pose=()=>{dr+=st.dt*.10;w.stand(s.x,U.uH0.value-(1-up)*1.15,-(d+dr),1.52);s.d=d+dr+.35};
  L.on=1;Sound.reveal(fam);Sound.duck(.22,.9,1.8);dread=Math.min(1,dread+.35);yield* tween(.42,q=>{up=q});UI.codex(k.beast,meet(k.beast),why(k));N.res[k.i]='ghost';
  go(tween(1.9,q=>{u.tilt.value=(k.v<.5?-.34:.34)*q;u.open.value=.30*q}));yield 1.9;
  if(R.d<3.2&&k.v2<.55&&!N.lunged){N.lunged=true;yield .25;Sound.strike(fam);shock=.8;flashInk(.05);buzz([50,30,80]);yield* tween(.15,q=>{d=mix(Math.max(2.05,R.d),1.12,q);u.open.value=mix(.3,1,q)},into);c.shake=1;yield .32;L.on=0;yield .2;d=2.4;up=.2;L.on=1}
  yield* tween(1.5,q=>{up=-.30*q;u.glow.value=q;u.reveal.value=1-.55*q});w.mesh.visible=false;pose=null;s.on=false;U.uRing.value.w=-9;yield* beat(.9);show('ghost',0);
  mail(k.as==='sea'&&k.tells.includes('name')?RADIO.sea:k.alias&&k.as==='stranger'?fill(RADIO.stranger[0],{name:k.alias,job:''}):k.alias&&k.as==='twice'?fill(RADIO.twice[0],{name:k.alias,job:''}):[],null);
  mail(fill(RADIO.ghost[k.i%3],k.f),()=>{UI.mark(k.f.id,'dead');N.struck.push(k.f.id)})}
 function* betrayed(R,how){const f=R.f;UI.hush();s.grab=0;s.hands=0;R.phase='gone';speak(SAY.fall[0],{far:true,gain:1,seq:[['a',.45,1.4],['a',1.0,1.2]],fall:.55,hold:.5});Sound.duck(.3,1.4,2);let d=R.d;s.limp=0;s.look=1;s.jaw=.9;
  yield* tween(2.5,q=>{d+=st.dt*.75;s.d=d;s.wave=clamp(q*4);s.sink=.62*q*q*q;s.shiver=3;s.jaw=.9*(1-q)});s.vis=false;Sound.splash([s.x,.1,-s.d],.45,.8);s.jaw=0;
  yield* tween(1.2,q=>{s.d=d+q*.4});N.struck.push(f.id);if(how==='cut'){N.wrong.push(f.id);N.res[R.k.i]='cut';UI.mark(f.id,'cut')}else{N.lost++;N.res[R.k.i]='lost';UI.mark(f.id,'lost')}
  Sound.hit('thud',.5,null,.8);dread=Math.min(1,dread+.25);yield* beat(1.1);mail(how==='cut'?(N.wrong.length>1&&R.k.v<.6?fill(RADIO.cut2[0],f):RADIO.cut[N.wrong.length%2]):fill(RADIO.lost[0],f))}
 function* lost(R){const f=R.f;R.phase='gone';UI.hush();speak('……',{whisper:true});s.grab=0;yield* tween(3.0,q=>{s.limp=1;s.sink=.66*q*q;s.d+=st.dt*.12});s.vis=false;Sound.hit('drop',.3,[s.x,.1,-s.d]);yield 1.1;N.struck.push(f.id);N.lost++;N.res[R.k.i]='lost';UI.mark(f.id,'lost');Sound.hit('thud',.4,null,.9);mail(fill(RADIO.lost[0],f));yield .6}
 // ---------- the few times something really does come aboard
 function* strike(id,kind){const f=Stage.face,u=f.u,k=st.strike[0],fam=GHOSTS[id][2];f.load(id);u.open.value=0;u.tear.value=0;u.reveal.value=1;u.glow.value=0;u.sway.value=.6;u.tilt.value=0;L.on=0;clear();Sound.duck(.02,2.4,2.5);Object.assign(k,{on:true,x:0,y:-.05,h:.62,rot:0});let from;
  if(kind==='above'){Object.assign(k,{y:1.9,h:1.5,rot:PI});u.lit.value=.42;dark=darkTo=0;Sound.hit('drop',.4,[0,1.6,.1]);yield .5;Sound.hit('drop',.4,[.1,1.6,.1]);yield* tween(1.7,q=>{k.y=mix(1.9,.62,q);k.x=.04*S(st.t*1.3)});yield .34}
  else if(kind==='side'){Object.assign(k,{x:-1.75,h:1.7,rot:-.42});u.lit.value=.40;dark=darkTo=0;Sound.murmur(pickOf(WHISPER),{mode:'whisper',p:[-.35,1.3,.15],gain:.9});yield* tween(1.9,q=>{k.x=mix(-1.75,-.62,q);k.rot=mix(-.42,-.12,q)});yield .28}
  else{u.lit.value=.34;dark=darkTo=0;yield rnd(.55,.9)}
  from={...k};Sound.strike(fam);buzz([70,30,140]);shock=1;flashInk(.07);c.shake=1;
  yield* tween(.15,q=>{k.x=mix(from.x,0,q);k.y=mix(from.y,kind==='above'?.12:-.04,q);k.h=mix(from.h,2.9,q);k.rot=kind==='above'?PI:mix(from.rot,0,q);u.lit.value=mix(from.lit||.4,1,q);u.open.value=q},into);
  const t0=st.t;while(st.t-t0<.46){k.x=rnd(-.03,.03);k.h=2.9+1.1*(st.t-t0);u.tear.value=.5;yield 0}k.on=false;dark=darkTo=1;u.tear.value=0}
 function* haunted(R){const k=R.k,f=k.f;UI.hush();hold=true;
  if(!R.fast){yield* grip();s.eyes=1;s.pitchAdd=-.10;s.shiver=0;Sound.duck(.04,2.6,2);Sound.heart(0,0);yield .62;darkTo=1;darkK=9;yield .4;R.phase='gone';clear();L.on=0;
   // no footsteps
   yield 1.15;yield* radio(fill(RADIO.board[0],f),{hold:.7,gap:.2});if(!N.boarded)yield* radio(RADIO.board[1],{hold:.5,gap:.1});yield .35}
  else{R.phase='gone';clear()}
  const kind=['front','above','side'][(N.boarded+Math.floor(k.v*2))%3];yield* strike(k.beast,R.fast?'front':kind);
  hold=false;N.boarded++;N.res[k.i]='board';N.flames--;UI.mark(f.id,'dead');N.struck.push(f.id);yield .55;Boat.flameU[Math.max(0,N.flames)].sm.value=1;Sound.out();L.flames=N.flames;L.on=N.flames>0?1:0;darkTo=0;darkK=2.6;dread=1;
  if(N.flames<=0)return;yield .7;UI.codex(k.beast,meet(k.beast),why(k));yield 1.1;
  if(N.saved.length){const i=Math.floor(k.v2*N.saved.length),id=N.saved.splice(i,1)[0],g=FOLK.find(x=>x.id===id);N.taken.push(id);UI.mark(id,'taken');Sound.splash([.4,.1,1.2],.5,.8);UI.notice('它下船的时候，带走了'+g.name+'。',3.2)}else UI.notice('灯灭了一盏。',2.4);
  yield* beat(2.6);show('ghost',0)}
 // ---------- weather
 function* storm(){let n=0;for(;;){yield rnd(5.5,10.5);yield()=>!hold&&!(R&&R.answering);if(mode!=='play'||!R||R.phase==='gone'&&dark>.3)continue;const a=Save.d.calm?.42:1;Sea.bolt.x=rnd(-.55,.55);Sea.bolt.y=rnd(1,90);st.crowd=clamp(.14+.13*n);Crowd.u.come.value=clamp(n*.085,0,.62);st.flash=a;yield .06;if(!Save.d.calm){st.flash=.12;yield .05}st.flash=.86*a;Sound.thunder(clamp(.55+.06*n,0,.95),rnd(.25,.9));yield .10;yield* tween(.55,q=>{st.flash=.8*a*(1-q)});st.flash=0;n++}}
 // in the fog the voice is not in the water. it is on the boat, and it knows your name
 function* fogVoices(){let right=Math.random()<.5;for(let i=0;i<HIND.length;i++){yield rnd(...[[6,9],[15,21],[15,21]][i]);yield()=>R&&R.live&&!R.answering&&!radioBusy&&R.phase==='haul'&&st.t>(R.talkTill||0)+.9;hindTill=st.t+1.4+HIND[i].length*.19;
   const near=[1.7,1.1,.55][i];Sound.duck(.35,.9,1.6);Sound.murmur(HIND[i],{mode:'whisper',kind:'o',p:[(right?1:-1)*near*.55,1.32,.2+near],gain:.95});UI.behind(HIND[i],right,1.5+HIND[i].length*.14);dread=Math.min(1,dread+.12);right=!right}}
 function weather(w,d=2.6){const W=WATCH[w],a={h:st.sea.h,s:st.sea.s,r:st.rain,f:st.fog,w:st.wind};return tween(d,q=>{st.sea.h=mix(a.h,W.sea[0],q);st.sea.s=mix(a.s,W.sea[1],q);st.rain=mix(a.r,W.rain,q);st.fog=mix(a.f,W.fog,q);st.wind=mix(a.w,W.wind,q)})}
 const fogUI=v=>UI.B.classList.toggle('fog',v);
 let stormK=null;
 function* watch(w){
  stop(stormK);stormK=null;st.flash=0;st.crowd=0;yield* deliver();N.checks[w]=N.check={i:w*3,saved:[...N.saved],wrong:[...N.wrong],struck:[...N.struck],lost:N.lost,taken:[...N.taken],res:N.res.slice(0,w*3),flames:N.flames,boarded:N.boarded};
  darkTo=.72;darkK=4;go(weather(w));UI.card(w);fogUI(false);
  // the night-watchman's clapper: once for the first watch, twice for the second
  go((function*(){yield .5;for(let i=0;i<=w;i++){Sound.hit('knock',.9,[1.5,1.6,3],.62,{send:.9});yield .42}})());
  WATCH[w].rules.forEach(i=>UI.rule(i));yield* beat(w?4.8:5.6);show('card',0);darkTo=0;fogUI(w===3);dread=.10+.13*w;if(w===2){stormK=go(storm());mail(RADIO.storm)}if(w===3){stormK=go(fogVoices());mail(RADIO.fog)}yield .5}
 function reset(o){co.clear();hold=false;hindTill=-9;Sound.choirOut(.5);R=null;pose=null;talkAt=null;radioBusy=false;radioOn=0;hint();UI.hush();for(const i of ['card','who','ghost','radio','note','end','menu','book','pause'])show(i,0);show('dawn',0);Stage.card.show(false);Stage.hands.show(false);Stage.wraith.mesh.visible=false;st.strike.forEach(k=>k.on=false);if(c.mode!=='deck')Stage.flip('deck');st.water.on=1;st.water.mirror=0;st.water.hold=0;st.water.sink=0;st.crowd=0;Crowd.u.eyesOn.value=0;Crowd.u.come.value=0;st.flash=0;L.on=1;L.flick=0;P.uInv.value=0;shock=0;Sound.muffle(0);fogUI(false);clear();c.peer=0;st.me.show=1}
 function start(o={}){
  const first=Save.d.runs===0&&!o.daily&&!o.hard;reset();const seed=o.seed??(Date.now()%2147483647);N={o:{...o,first,fixed:!!o.daily},seed,cases:plan(seed,{first,hard:o.hard,fixed:!!o.daily}),res:[],saved:[],wrong:[],struck:[],taken:[],lost:0,flames:3,boarded:0,met:[],mail:[],checks:[],need:first?4:5,told:{},lunged:false,t0:Date.now()};
  const calm=N.cases.filter(k=>k.w===1&&!k.ghost);N.glimpse=calm.length?calm[calm.length-1].i:-1;L.flames=3;UI.list(FOLK);UI.rules([]);warm();main=go(night(0))}
 function resume(){const k=N.check;N.checks.length=Math.min(N.checks.length,Math.floor(k.i/3));reset();Object.assign(N,{saved:[...k.saved],wrong:[...k.wrong],struck:[...k.struck],taken:[...k.taken],lost:k.lost,res:[...k.res],boarded:k.boarded,flames:Math.max(2,k.flames),mail:[],retry:(N.retry||0)+1});L.flames=N.flames;UI.list(FOLK);for(const [a,c] of [[N.struck,'dead'],[N.wrong,'cut'],[N.saved,'saved'],[N.taken,'taken']])a.forEach(id=>UI.mark(id,c));UI.rules(WATCH.slice(0,k.i/3).flatMap(w=>w.rules));main=go(night(k.i))}
 // if a scene ever breaks, the night still has to end somewhere
 function rescue(){if(mode==='sea'||mode==='sunk')ending(N.saved.length-N.wrong.length>=N.need?'dawn':'sunk');else if((N.retry||0)<3)resume();else menu()}
 // tonight's blocks go to the graphics card before they are needed
 function warm(){const f=new Set(N.cases.flatMap(k=>[k.ghost?'g'+String(k.beast).padStart(2,'0')+'.webp':null,'p_'+k.f.id+'.webp']));f.add('g27.webp');f.add('hands.webp');f.add('sink.webp');f.delete(null);for(const n of f)loadMap(n);loadMap.ready().then(async()=>{for(const n of f){Press.renderer.initTexture(loadMap(n));await new Promise(r=>setTimeout(r,50))}})}
 function* night(from){
  mode='play';UI.B.dataset.mode='play';darkTo=0;In.haul=false;
  if(!from){st.sea.h=.85;yield .7;yield* radio(RADIO.open,{hold:1.1,gap:.35});yield .25}
  for(let i=from;i<12;i++){const k=N.cases[i];if(i%3===0)yield* watch(k.w);yield* rope(k);if(N.flames<=0){yield* gutter();return}L.on=1;darkTo=0;yield .55}
  yield* finale()}
 function* gutter(){mode='dead';UI.B.dataset.mode='dead';stop(stormK);UI.hush();clear();fogUI(false);L.on=0;st.fog=0;st.rain=0;st.flash=0;darkTo=0;darkK=4;Sound.heart(46,.7);yield 1.2;st.crowd=1;Crowd.u.come.value=.1;yield* tween(1.4,q=>{Crowd.u.eyesOn.value=q});for(let i=0;i<4;i++)Sound.murmur(WHISPER[i],{mode:'whisper',p:[[-1,.9,-.4],[1,.9,-.4],[.7,1.1,1],[-.7,1.1,1]][i],gain:.55,at:i*.8});yield* tween(4.6,q=>{Crowd.u.come.value=mix(.1,1,q*q)});Sound.heart(0,0);darkTo=1;darkK=6;yield .9;Crowd.u.eyesOn.value=0;st.crowd=0;ending('dead')}
 // ---------- the thirteenth rope
 const seatX=[0,.075,.16,.228,.302,.372,.428,.552,.634,.707,.778,.852,.94];
 function* finale(){
  stop(stormK);stormK=null;st.crowd=0;st.flash=0;fogUI(false);go(weather(4,3.5));yield* deliver();yield .8;yield* radio(RADIO.end,{hold:.9});Sound.heart(0,0);dread=.2;yield 1.7;L.flick=.8;Sound.duck(.05,4,3);yield* radio(RADIO.end2,{hold:1.2,gap:1});dread=.85;
  const w=Stage.wraith;w.load(27);w.u.open.value=0;w.u.glow.value=0;w.u.reveal.value=1;w.u.tilt.value=0;w.u.sway.value=.35;w.u.lit.value=0;w.mesh.visible=true;
  const k={i:12,w:4,self:true,ghost:true,f:{voice:'o',name:'',job:'',look:FOLK[6].look},side:.75,d:8.2,cold:1e9,tells:['breath','mirror'],mirror:'none',knocks:0,v:.3,v2:.3,load:1.0,beast:27,odd:'mute'};
  place(k);s.vis=false;s.breath=false;R={k,f:k.f,phase:'seek',live:true,found:0,d:k.d,cold:1e9,strands:3,strain:0,over:null,pull:0,panic:0,rung:0,talkTill:0};const me=R;pose=()=>w.stand(s.x,U.uH0.value+.02,-s.d-.03,1.18);
  yield()=>R.found>=1;yield()=>R.phase==='rail';R.live=false;st.me.reach=0;yield .9;speak('船家。',{whisper:true,kind:'o',gain:1,hold:1.2});yield 2.4;const d=speak('你把自己，也拉上来了。',{whisper:true,kind:'o',gain:1,hold:.6});w.u.tilt.value=0;yield* tween(1.2,q=>{w.u.open.value=.35*q});yield Math.max(.2,d-.6);
  // the lamp turns round
  UI.hush();Sound.duck(0,2.4,2);go(tween(.5,q=>{L.sx=q}));R.phase='gone';yield .25;Sound.hit('thud',1,null,.6);Sound.hit('rv0',.7);shock=1;st.flash=Save.d.calm?.4:1;yield .12;dark=darkTo=1;st.flash=0;w.mesh.visible=false;pose=null;R=null;clear();Sound.muffle(.95);Sound.splash([0,1,0],.9,.6);yield 1.5;
  yield* water()}
 function* water(){
  mode='sea';UI.B.dataset.mode='sea';const W=st.water,up=N.saved.map(id=>FOLK.find(f=>f.id===id));
  Object.assign(W,{on:0,pitch:-.09,mirror:0,knock:0,hold:0,sink:.5,sway:0,yaw:0});const spots=[-1.42,.36,-.98,.70,1.42,-1.86,1.84],hs={chen:1.36,qiu:1.38,ding:1.26,mu:1.52,zhou:1.5,luo:1.54,shen:1.5,zheng:1.44};
  Bow.u.men.value.forEach((m,i)=>{const f=up[i];if(f)m.set(spots[i],hs[f.id]||1.42,f.shape,1);else m.set(0,0,0,0)});Bow.u.arm.value.fill(0);Bow.u.bell.value=0;st.sea.h=.72;st.sea.s=.28;st.rain=0;st.fog=0;Stage.flip('sea');Boat.st.strands=3;st.tension=.12;c.pitch=-.09;c.yaw=0;Stage.beneath.load(27);
  darkTo=0;darkK=1.6;yield .8;Sound.muffle(0);Sound.hit('breath',.5,[0,.4,-.2],.8);yield* tween(1.4,q=>{W.sink=.5*(1-q)});
  const at=i=>{const f=up[i%Math.max(1,up.length)],m=Bow.u.men.value[i%Math.max(1,up.length)];talkAt=f?new V3(m.x,m.y+.05,-W.dist):new V3(-.3,1.5,-W.dist);return f};
  const say=(i,t,o={})=>{const f=at(i);return speak(t,{kind:f?.voice||'m',p:[talkAt.x,1.4,-3.4],gain:.7,...o})};
  if(!up.length){yield 1.4;W.on=1;Sound.out();yield 2;UI.notice('船上没有人。',3);yield 3;yield* cutAway(3);yield* sinking();return}
  yield say(0,'谁把灯举高一点！')+.5;W.on=1;Sound.out();yield 1.1;yield say(1,'那边！还有一个人！')+1.3;yield say(2,'先别拉。敲钟。')+.5;
  Bow.u.bell.value=0;go((function*(){const t0=st.t;while(st.t-t0<2.6){Bow.u.bell.value=.55*S((st.t-t0)*9)*Math.exp(-(st.t-t0)*1.2);yield 0}Bow.u.bell.value=0})());Sound.bell([.95,1.1,-4.4]);yield .8;
  // now you are the one who has to answer
  In.knock=0;hands='knock';hint('knock');let last=0,n=0;const e=st.t+14;yield()=>{if(In.knock!==n){n=In.knock;last=st.t}return st.t>e||n>0&&st.t-last>1.25};hands=null;hint();
  yield say(3,n===3?'三下。':n===0?'……没有应。':'一二三四五六七八九'[Math.min(8,n-1)].replace('二','两')+'下。')+1.1;
  yield say(0,'看他嘴边。')+1.0;yield 1.0;yield say(4,'……没有白气。')+1.2;yield say(1,'照水里。')+.3;
  UI.hush();yield* tween(1.3,q=>{W.pitch=mix(-.09,-.34,q);W.mirror=q});Sound.hit('rv4',.6);yield 2.1;
  const p=Stage.card,u=p.u;p.load('g27.webp',2/3);if(st.narrow)p.place(0,-.02,Math.min(1.25,.70/Press.cam.aspect),'width');else p.place(0,-.12,1.22);u.on.value=1;u.lamp.value.set(.5,1.1,.05,0);u.cover.value=1;dark=.9;darkTo=0;p.show(true);Sound.duck(.1,2.4,2);const lk=go(tween(1.6,q=>u.lamp.value.set(.5,mix(1.05,.62,q),mix(.12,.72,q),0)));yield 1.5;talkAt=new V3(.9,1.4,-W.dist);UI.speech('是船家。',2.2,'plate');Sound.murmur('是船家。',{mode:'near',kind:up[0].voice,p:[.4,1.2,-1],gain:.7});yield* beat(2.6);stop(lk);const z=u.lamp.value.z;yield* tween(.3,q=>{u.lamp.value.z=z*(1-q)+.001});p.show(false);W.pitch=-.09;W.mirror=0;c.pitch=-.09;
  yield .5;yield say(2,'第十三个，是他。')+1.2;yield say(3,'他早就不在了。')+.9;yield say(5,'……割绳子吧。')+.5;yield* cutAway(1);yield 1.3;yield* cutAway(1);yield 1.1;
  yield say(0,'等一下。',{hold:.8})+.9;yield* twelve(up)}
 function* cutAway(n){for(let i=0;i<n;i++){const v=Stage.project(new V3(.02,.80,-st.water.dist+.2));Boat.st.strands--;stroke(3-Boat.st.strands,clamp(v.x/innerWidth,.1,.9),clamp(1-v.y/innerHeight,.2,.85),i===n-1&&Boat.st.strands<=0);c.kickY-=.02;st.tension=.6;st.water.sink=.10*(3-Boat.st.strands);yield .55}}
 // whoever you brought aboard takes hold. whoever you did not is a gap in the picture.
 function* twelve(up){
  const H=Stage.hands,u=H.u,all=Save.d.folk.length>=12,weight=N.wrong.length;H.load('hands.webp',1.5,'hands_id.png').place(0,0,1.02,'cover');u.who.value.fill(0);u.who.value[0]=1;u.who.value[13]=1;u.lamp.value.set(.5,.86,.02,0);u.on.value=1;u.cover.value=1;H.show(true);UI.hush();
  const spot=seat=>{const b=u.box.value;// their words are carved into the hull, right under the hands that hold on to it
   const px=x=>(b.x+(x*2-1)*b.z+1)/2*innerWidth,X=seatX[seat],w=clamp(innerWidth*.045,30,64),l=px(.36)-w,r=px(.60)+w;let x=px(X);if(x>l&&x<r)x=X<.5?l:r;return{x,y:(1-(b.y+(.415*2-1)*b.w))/2*innerHeight,hang:true,seat:true}};
  go(tween(1.6,q=>{u.lamp.value.set(.5,mix(.92,.55,q),mix(.05,1.5,q),0)}));yield 1.0;hint('hold');hands='hold';let G=1,pulled=0;const ghosts=[...N.wrong];
  const grip=go((function*(){for(;;){G=clamp(G+(In.haul?st.dt*.55:-st.dt*.17));u.shake.value=(1-G)*.5+(In.haul?.03:.10);st.tension=1;P.uWarp.value=(1-G)*1.2;yield 0}})());
  const order=[...up].sort(()=>Math.random()-.5),need=N.need;let i=0,panK=null;
  // on a narrow page the eye travels along the rail to whoever has just taken hold
  const pan=X=>{const b=u.box.value,lim=Math.max(0,b.z-1);if(lim<.12)return;const a=b.x,to=clamp(-(X*2-1)*b.z*.80,-lim,lim);stop(panK);panK=go(tween(.6,q=>{b.x=mix(a,to,q)}))};
  for(const f of order){pan(seatX[f.seat]);talkAt=()=>spot(f.seat);Sound.hit('rail',.55,[(seatX[f.seat]-.5)*3,1.2,-1]);Sound.hit('strand',.3,[0,1,-1],.6);buzz(24);c.shake=.3;go(tween(.45,q=>{u.who.value[f.seat]=q}));const d=speak(f.pull,{kind:f.voice,p:[(seatX[f.seat]-.5)*3,1.3,-1.1],gain:.75,hold:.7});Sound.choir(pulled);dread=Math.max(0,dread-.15);pulled++;i++;yield Math.max(1.5,d+.45);
   if(ghosts.length&&(i%2===0||i===order.length)){const id=ghosts.shift(),g=FOLK.find(x=>x.id===id);G=Math.max(.05,G-.22);shock=.5;Sound.splash([0,.0,.2],.5,.5);Sound.murmur('我也想上去。',{mode:'whisper',kind:g.voice,p:[0,-.2,.3],gain:.9});UI.notice(g.name+'在水下，抓住了你的脚踝。',2.4);buzz([40,30,40]);yield 1.6}
   if(G<=.02)break}
  // on some later night, all of them have been aboard at least once
  if(all&&G>.02){UI.hush();yield .4;for(const f of FOLK)if(!up.includes(f)){Sound.hit('rail',.4,[(seatX[f.seat]-.5)*3,1.2,-1]);go(tween(.5,q=>{u.who.value[f.seat]=q}));Sound.choir(pulled);pulled++;yield .34}yield .6}
  hint();hands=null;stop(grip);talkAt=null;pan(.5);const ok=G>.02&&(all||pulled-weight>=need);P.uWarp.value=0;u.shake.value=.04;
  if(ok){Sound.duck(.0,1.2,3);Sound.hit('creak',.9,[0,1,-1]);yield* tween(1.5,q=>{u.box.value.z*=1+st.dt*.35;u.box.value.w*=1+st.dt*.35});N.full=all;if(all){Save.d.full=true}ending(all?'full':'dawn');Sound.choirOut(8);yield .8;H.show(false)}
  else{Sound.choirOut(1.6,true);UI.notice(G<=.02?'你松手了。':'船上的人不够，拉不动。',2.6);yield 1.6;Boat.st.strands=1;stroke(3,.5,.62,true);yield .16;H.show(false);yield* sinking()}}
 function* sinking(){mode='sunk';dark=darkTo=1;Sound.muffle(.9);Sound.splash([0,1,-.3],1,.5);hint();UI.hush();talkAt=null;yield 1.6;const H=Stage.hands,u=H.u;H.load('sink.webp',1.5).place(0,0,1.02,'cover');u.on.value=1;u.shake.value=0;u.lamp.value.set(.5,.95,.02,0);H.show(true);dark=darkTo=0;P.uWarp.value=.8;yield* tween(3.4,q=>{u.lamp.value.set(.5,mix(.95,.5,q),mix(.05,1.25,q),0)});yield* radio(RADIO.loop,{hold:1.4});ending('sunk')}
 // the last bell from which this night can still be won. going back to a lost cause would be cruel, and dull
 function comeback(){const hope=k=>Save.d.folk.length>=12||k.saved.length-k.wrong.length+N.cases.slice(k.i).filter(c=>!c.ghost).length>=N.need;let w=N.checks.length-1;while(w>0&&!hope(N.checks[w]))w--;if(N.checks[w])N.check=N.checks[w]}
 function ending(kind){
  if(kind==='dead'||kind==='sunk')comeback();  UI.B.dataset.mode='end';mode='end';Save.d.runs++;const good=kind==='dawn'||kind==='full';if(good)Save.d.wins++;if(N.o.daily)Save.d.daily[N.o.daily]={k:kind,s:N.saved.length};Save.put();End.show(kind,N);if(good){Sound.muffle(0);Sound.heart(0,0);dread=0}}
 // ---------- the menu is the sea itself, already waiting
 function menu(){reset();N=null;mode='menu';UI.B.dataset.mode='menu';Object.assign(s,BASE,{vis:false,d:4.9,x:clamp(Press.cam.aspect/1.35,.3,1)*.55,breath:false,mirror:'none'});st.roped=true;Boat.home();Boat.st.coil=.35;Stage.step(1e-4);Boat.reset(Stage.ringTie);L.flames=3;L.on=1;c.follow=.15;st.sea.h=.95;st.sea.s=.3;st.rain=0;st.fog=0;st.wind=.12;st.tension=.12;dark=1;darkTo=0;darkK=1.3;dread=.12;Sound.heart(0,0);show('menu',1);End.menu()}
 // ---------- one frame
 let last=0,avg=16,nf=0,step=null,settled=false;
 function frame(now){
  requestAnimationFrame(frame);const real=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;if(paused||mode==='boot')return;
  let dt=real;if(freeze>0){freeze-=real;dt=0}
  // lamp
  const K=In.keys,kx=(K.has('ArrowRight')||K.has('KeyD')?1:0)-(K.has('ArrowLeft')||K.has('KeyA')?1:0),ky=(K.has('ArrowDown')||K.has('KeyS')?1:0)-(K.has('ArrowUp')||K.has('KeyW')?1:0);if(kx||ky){In.x=clamp(In.x+kx*real*1.25,-1,1);In.y=clamp(In.y+ky*real*1.25,-1,1);In.moved=st.t}
  if(mode==='menu'&&!In.moved){L.sx=.20*S(st.t*.23)+.12;L.sy=.18+.10*S(st.t*.31)}else if(mode!=='end'){const q=Math.hypot(In.x-L.sx,In.y-L.sy);still=q<.012&&!In.haul?still+dt:0;L.sx=In.x;L.sy=In.y}
  c.leanTo=R&&R.phase==='rail'&&!R.k.self?1:0;const busy=R&&(R.phase==='haul'||R.phase==='rail');c.peer=damp(c.peer,busy&&still>.55?1:0,busy&&still>.55?1.1:3,dt);c.follow=damp(c.follow,R&&R.phase!=='seek'?1:mode==='menu'?.15:0,1.8,dt);
  if(dt>0){
   if(R&&R.phase!=='gone')work(dt);act(dt);if(Boat.st.free>0){Boat.st.free=Math.max(0,Boat.st.free-dt*.95);Boat.st.ang-=30*Boat.st.free*Boat.st.free*dt}
   tick(dt);Stage.step(dt);pose?.()}
  st.water.knock=damp(st.water.knock,0,13,real);
  // printing accidents
  slash=Math.max(0,slash-(freeze>0?0:real/.10));P.uCut.value.w=slash;dark=damp(dark,darkTo,darkK,real);P.uDark.value=clamp(dark);shock=damp(shock,0,7,real);P.uShock.value=shock>.03?shock*(Save.d.calm?.4:1):0;invT=Math.max(0,invT-real);P.uInv.value=invT>0?1:0;P.uReg.value.set(2+c.shake*5,-1.5-c.shake*3);
  // fear keeps its own time
  const near=R&&R.phase!=='gone'?soft(6,1.9,R.d):0,dr=clamp(dread+near*.22+(R?.phase==='climb'?.5:0));if(mode==='play'&&R)Sound.heart(58+38*near+(R.phase==='rail'?14:0)+(R.phase==='climb'?46:0),R.phase==='gone'?0:clamp(near*.42+(R.phase==='rail'?.16:0)+(dread-.3)*.3,0,.75));
  Boat.pilot.value=damp(Boat.pilot.value,radioOn,18,real);Sound.update(real,{st,dread:mode==='end'?0:dr,radio:radioOn,yaw:c.yaw,listen:!!(R&&R.answering),crew:mode==='play'&&N&&!hold?N.saved.length:0});
  let at=null,off=0;if(talkAt){at=typeof talkAt==='function'?talkAt():{...Stage.project(talkAt),gap:34}}else if(s.on){at=Stage.project(Stage.headW);const a=Stage.project(Stage.mouthW);const w=Stage.project(new V3(s.x+.60,.3,-s.d+.1)).x-Stage.project(new V3(s.x,.3,-s.d+.1)).x;at={x:at.x,y:a.y,top:at.y,gap:Math.max(34,w)};if(k_self())at={...Stage.project(new V3(s.x,.62,-s.d)),top:0,gap:clamp(innerHeight*.62/Math.max(1.6,s.d),40,300)};if(R&&R.phase==='seek'&&R.found<.5)off=s.x<0?-1:1}UI.follow(dt,at||{x:innerWidth/2,y:innerHeight/2},off);
  Press.frame();
  // keep it smooth on weaker machines: print a smaller plate, but only for as long as that really helps
  avg=mix(avg,real*1000,.05);if(++nf>110){nf=0;const q=Press.quality;if(step&&avg>step.avg*.93){Press.setQuality(step.q);step=null;settled=true}else{step=null;if(!settled&&avg>19.5&&q>.5){step={q,avg};Press.setQuality(Math.max(.5,q*.80))}}}}
 const k_self=()=>!!(R&&R.k.self);
 function pause(v){if(v===paused||!['play','sea'].includes(mode))return;paused=v;In.haul=false;if(v)Book.rest(UI.known);show('pause',v);Sound.hush(v);if(!v)last=performance.now()}
 function knockSelf(){if(hands!=='knock')return false;In.knock++;st.water.knock=1;Sound.knock([.2,.1,-.5],1.1);U.uRip.value[In.knock%5].set(0,-.55,0,0);buzz(20);c.kickY-=.006;return true}
 return{start,resume,menu,frame,cut,ring,pause,knockSelf,plan,get mode(){return mode},set mode(v){mode=v},get paused(){return paused},get R(){return R},get N(){return N},get hands(){return hands},_:{co,go,tween,haunted,finale,water,twelve,sinking,strike,set(o){if('R'in o)R=o.R;if('N'in o)N=o.N;if('dark'in o)dark=darkTo=o.dark}}}
})();
