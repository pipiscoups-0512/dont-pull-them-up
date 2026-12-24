// The night itself: one lamp, one winch, one bell, one rope, and twelve decisions.
const Save=(()=>{const K='wangguihao-1',d={runs:0,wins:0,met:[],folk:[],full:false,calm:false,sound:true,daily:{},read:false,learnt:{}};try{Object.assign(d,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
 return{d,put(){try{localStorage.setItem(K,JSON.stringify(d))}catch{}}}})();
// tap counts fresh presses only: a key that is still being held down never turns a page
const In={haul:false,tap:0,x:.1,y:.1,moved:0,knock:0,keys:new Set()};
const rnd=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[Math.floor(Math.random()*a.length)],beastFile=n=>'g'+String(n).padStart(2,'0')+'.webp';

// Who is out there tonight. Seven of the twelve are alive; five were found this morning.
// teach: the first two ropes explain the work. easy: until somebody has seen one dawn, every ghost gives itself away twice and nobody plays tricks.
// the living and the dead come mixed: never three of the dead in a row, and the sixth of the living never before the last watch.
function plan(seed,o={}){
 const r=lcg(seed),A=n=>FOLK.find(f=>f.id===n),a=r.shuffle(['chen','lin','mei','ding']),b=r.shuffle(['shen','zheng','qiu','zhou']),d=r.shuffle(['luo','zhu','mu','fang']);
 if(o.teach){const i=a.indexOf('lin');[a[0],a[i]]=[a[i],a[0]]}
 // those who only half remember come first, those who know come last
 const order=[a[0],a[1],a[2],...r.shuffle([a[3],b[0],b[1]]),...r.shuffle([b[2],b[3],d[0]]),...r.shuffle([d[1],d[2],d[3]])];
 const share=o.teach||o.easy?[1,2,1,1]:r.pick([[1,2,1,1],[1,1,2,1],[2,1,1,1]]);let mix_=[];
 const run=v=>Math.max(...mix_.map((g,i)=>{let n=0;while(i+n<12&&mix_[i+n]===v)n++;return n}));
 do{mix_=share.flatMap((n,w)=>{const at=o.teach&&w===0?[1]:r.shuffle([0,1,2]).slice(0,n);return[0,1,2].map(j=>at.includes(j))})}while(run(true)>2||run(false)>(o.easy?2:3));
 let pool=r.shuffle(Array.from({length:27},(_,i)=>i));if(!o.fixed)pool=[...pool.filter(i=>!Save.d.met.includes(i)),...pool.filter(i=>Save.d.met.includes(i))];
 const out=[];
 for(let w=0;w<4;w++){
  // in the fog neither breath nor eyes can be seen
  const fresh=r.shuffle(WATCH[w].rules),known=WATCH.slice(0,w+1).flatMap(x=>x.rules).filter(i=>!(w===3&&(i===1||i===5)));let g=0;
  for(let j=0;j<3;j++){
   const i=w*3+j,k={i,w,f:A(order[i]),ghost:mix_[w*3+j],side:((j+w)%2?1:-1)*r.range(.85,2.0),d:r.range(7.9,8.7),cold:r.range(...WATCH[w].cold)*(o.easy?1.25:1)*(o.hard?.8:1),tells:[],knocks:3,gap:r.range(.36,.48),v:r(),v2:r(),load:r.range(.94,1.05),beast:-1,odd:null};
   if(o.teach&&i<2)k.side=i?-1.2:.95;
   if(k.ghost){
    k.beast=pool.shift();const main=fresh[g++%fresh.length],set=new Set([main]);
    if(w===0&&(o.teach||o.easy)){set.add(0);set.add(1)}else if(!o.hard&&(o.easy||r()<.45)){const rest=known.filter(x=>x!==main);if(rest.length)set.add(r.pick(rest))}
    k.tells=[...set].map(x=>RULES[x].k);k.load=r.range(1.10,1.22);
    if(set.has(0)){k.knocks=4;k.late=!o.easy&&w>0&&r()<.5}
    k.mirror=r()<.5?'none':'other';k.hand=r()<.5?1:2;k.as=r.pick(o.easy?['wrong','stranger']:['wrong','stranger','twice','sea','back']);if(!o.easy&&r()<.3)k.odd=r.pick(['eerie','slow','down'])
   }else if(!o.easy&&r()<(w?.42:.2))k.odd=r.pick(['eerie','slow','down']);
   out.push(k)
  }}
 return out
}

const Game=(()=>{
 const st=Stage.st,s=st.sub,L=st.lamp,c=st.cam,P=Press.post,{$,show}=UI,hint=UI.hint;
 let mode='boot',paused=false,R=null,N=null,freeze=0,slash=0,dark=1,darkTo=0,darkK=6,shock=0,invT=0,dread=.1,radioOn=0,pose=null,talkAt=null,lastRing=-9,still=0,hands=null,skipped=false,hand='绞绳';
 // ---------- small machinery: every scene is a generator that waits in game time
 let main=null,hold=false,hindTill=-9;const co=new Set(),go=g=>{const k={g,w:0,f:null};co.add(k);return k},stop=k=>{if(k)co.delete(k)};
 function tick(dt){for(const k of [...co]){if(!co.has(k))continue;if(k.f){if(!k.f())continue;k.f=null}else if((k.w-=dt)>0)continue;let r;try{r=k.g.next()}catch(e){(window.ERR??=[]).push(String(e&&e.stack||e));co.delete(k);if(k===main)rescue();continue}if(r.done){co.delete(k);continue}if(typeof r.value==='function')k.f=r.value;else k.w=+r.value||0}}
 const ease=x=>x*x*(3-2*x),into=x=>x*x*x,learnt=Save.d.learnt,learn=k=>{if(!learnt[k]){learnt[k]=1;Save.put()}};
 function* tween(d,f,e=ease){const t0=st.t;for(;;){const u=clamp((st.t-t0)/d);f(e(u));if(u>=1)return;yield 0}}
 const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
 const flashInk=(sec=.06)=>{if(!Save.d.calm)invT=sec};
 const fill=(t,f)=>t.replaceAll('{n}',f.name).replaceAll('{j}',f.job).replaceAll('{ta}',f.ta||'他');
 const sheet=v=>UI.B.classList.toggle('sheet',v),wide=()=>clamp(Press.cam.aspect/1.35,.42,1);
 // nothing on a page moves on until the reader turns it
 function* page(min=.8){yield min;const n=In.tap;UI.next(true);yield()=>In.tap>n||skipped;UI.next(false);In.haul=false;Sound.page()}
 const BASE={on:true,x:0,d:8.4,h:.135,lean:.16,yaw:0,sink:0,rigid:0,look:1,bank:0,pitchAdd:0,yawAdd:0,shiver:1,jaw:0,talk:0,blink:0,wave:0,grab:0,reach:0,limp:0,knock:0,knockSide:1,lift:0,liftZ:0,turn:0,breath:true,breathT:1.2,eyes:0,hands:0,mirror:'self',ringOn:true,ringTilt:0,spin:0,vis:true,twitch:0,cold:0};
 const FAR=.95,HOT=.42;
 // ---------- nobody in this game has a voice you could trust. from far off there is a whistle, close by there is only breath; the words are cut into the block
 function speak(text,o={}){
  const p=o.p||[s.x,.35,-s.d],d=UI.read(text)+(o.hold||0);
  if(o.far)Sound.whistle([p[0]*1.25,.4,p[2]*.8],o.gain??1);else if(o.name)Sound.whisper(p,o.gain??1);else if(!o.mute)Sound.gasp(o.kind||R?.f?.voice||'m',p,o.gain??1,text.length);
  if(R&&!o.p)R.talkTill=st.t+.4+text.length*.17;UI.speech(text,d,o.cls||'');return d}
 // the wireless is a key and a buzzer: the words are written down as they are tapped
 let radioBusy=false;
 function* radio(lines,o={}){for(const t of [].concat(lines)){yield()=>!radioBusy&&!(R&&R.answering)&&st.t>hindTill;radioBusy=true;radioOn=1;Sound.radioClick();UI.radio(t,99,o.mid);yield o.quick?.1:.3;
   for(let i=0;i<t.length;i++){UI.typed(i+1);yield Sound.key(t[i],o.quick||1)}yield o.hold??.8+.05*t.length;UI.radio(t,.01,o.mid);UI.typed(t.length);Sound.radioClick();radioOn=0;radioBusy=false;yield o.gap??.4}}
 // ---------- one rope
 function place(k){
  k.said=false;k.alias=null;Object.assign(s,BASE,{d:k.d,x:k.side*wide()});Stage.one.dress(k.f.look);
  const has=t=>k.tells.includes(t);s.breath=!has('breath');s.rigid=has('waves')?1:0;s.eyes=has('eyes')?1:0;s.hands=has('hands')?k.hand:0;s.mirror=has('mirror')?k.mirror:'self';if(s.mirror==='other')Stage.beneath.load(k.beast);if(k.ghost)Stage.wraith.load(k.beast);
  st.roped=true;st.tension=0;st.haulV=0;st.strain=0;Boat.home();Boat.st.free=0;Boat.st.coil=0;Stage.step(1e-4);Boat.reset(Stage.ringTie);c.follow=0;c.peer=0;c.gaze=null}
 function clear(){s.on=false;s.vis=false;s.hands=0;st.roped=false;st.tension=0;st.strain=0;st.haulV=0;Boat.st.pinned=true;st.me.reach=0;U.uRing.value.w=-9;c.gaze=null}
 const nameLine=k=>{k.said=true;
  if(k.ghost&&k.tells.includes('name')){let a=k.as;if(a==='twice'&&!N.saved.length)a='wrong';if(a==='back'&&!N.severed.length)a='stranger';k.as=a;
   if(a==='wrong')return'我是'+(k.alias=WRONG[k.f.i])+'！';if(a==='stranger')return'我是'+(k.alias=STRANGERS[k.i%STRANGERS.length])+'！';
   if(a==='twice'){k.alias=FOLK.find(x=>x.id===N.saved[Math.floor(k.v*N.saved.length)]).name;return'我是'+k.alias+'！'}
   if(a==='back'){k.alias=FOLK.find(x=>x.id===N.severed[Math.floor(k.v*N.severed.length)]).name;return'我是'+k.alias+'……'+SAY.back[0]}
   return SAY.sea[k.v<.5?0:1]}
  k.alias=k.f.name;return fill(SAY.name[Math.floor(k.v*SAY.name.length)],k.f)};
 const quiet=R=>st.t>(R.talkTill||0)+.9&&!R.answering&&!radioBusy&&st.t>hindTill;
 function* calling(R){const k=R.k;yield .5;for(let n=0;;n++){const d=speak(n===0&&k.i===0?SAY.far[0]:pickOf(SAY.far),{far:true});yield Math.max(d+.5,rnd(3.0,3.8))}}
 function* chatter(R){const k=R.k,sea=k.ghost&&k.tells.includes('name')&&k.as==='sea';
  yield()=>R.d<7.4;yield .35;const nl=nameLine(k),me=()=>speak(nl,{hold:.7,name:sea});me();R.named=st.t;
  yield()=>R.d<4.7&&quiet(R);speak(k.odd==='eerie'?SAY.odd[Math.floor(k.v2*SAY.odd.length)]:SAY.near[Math.floor(k.v2*SAY.near.length)]);
  // somebody that cold says who they are again and again. it is the one thing they are still sure of
  yield()=>R.d<3.1&&quiet(R);me()}
 // you ring, and then you listen. every knock is one mark that is gone again before the next: nobody does the counting for you
 function* answer(R){R.answering=true;R.rung++;const k=R.k;Sound.duck(.16,1.9+k.knocks*(k.gap||0),1.6);yield rnd(.75,1.05);
  if(k.self){yield .5;Sound.bell([s.x,.4,-s.d]);UI.notice('水里也有一口钟。');yield 1.2;R.answering=false;return}
  for(let i=0;i<k.knocks;i++){if(R.over)break;if(k.late&&i===k.knocks-1)yield rnd(1.0,1.4);s.knock=1;yield .075;Sound.knock([s.x,.12,-s.d],clamp(1.25-s.d*.055,.5,1.1));UI.speech('咚',.2,'knock');Stage.ripple();c.kickY-=.0015;s.knock=0;yield k.odd==='slow'?.80:k.gap}
  yield .35;R.answering=false;R.heard=R.over?0:k.knocks;R.saw.knock=true}
 function ring(){if(st.t-lastRing<.9||mode!=='play'||UI.B.classList.contains('sheet'))return;lastRing=st.t;Boat.st.bellV+=(Math.random()<.5?-1:1)*9;const b=Boat.bellG.position;Sound.bell([b.x,b.y,b.z]);buzz(12);if(R&&R.live&&R.phase!=='seek'&&!R.answering&&!R.over)go(answer(R))}
 function sever(dir=1){R.live=false;Boat.sever(dir);Boat.st.free=1;st.roped=false;st.tension=0;st.strain=0;Sound.sever();Sound.duck(.35,.25,1.1)}
 const strokes=[-.44,.34,-.16];
 function stroke(n,x,y,big){P.uCut.value.set(x,y,strokes[(n-1)%3]+rnd(-.06,.06),1);slash=1;Sound.strand(n);const e=n%2?1:-1;c.kickX+=e*.010*(big?1.8:1);c.kickY-=.007*n;c.kickR+=e*.012*(big?1.6:1);c.shake=Math.max(c.shake,big?1:.35);freeze=big?.095:.042;buzz(big?[35,25,60]:18)}
 // the whole answer happens on the frame you press
 function cut(){
  if(mode!=='play'||paused||!R||!R.live||!['haul','rail','climb'].includes(R.phase))return false;
  const v=Boat.curve(.05),p=Stage.project(v),x=clamp(p.x/innerWidth,.2,.8),y=clamp(1-p.y/innerHeight,.2,.7);
  if(R.k.self){R.tries=(R.tries||0)+1;stroke(R.tries,x,y);shock=.7;flashInk(.05);UI.notice(['割不断。','疼的是你自己的手腕。','绳子那头，系着你自己。'][Math.min(2,R.tries-1)]);return true}
  R.strands--;R.cuts=(R.cuts||0)+1;const last=R.strands<=0;Boat.st.strands=R.strands;stroke(3-R.strands,x,y,last);Boat.pluck(1.3);R.panic=1;R.cutAt=st.t;
  if(last){sever(Math.random()<.5?-1:1);R.over='cut'}else if(R.cuts===1&&R.phase!=='climb')go(plead(R));return true}
 function* plead(R){const k=R.k;if(k.ghost){yield .5;if(R.over)return;speak(SAY.ghostcut[Math.floor(k.v*SAY.ghostcut.length)],{mute:true});s.twitch=.3;s.bank=.22}else{yield .05;Sound.splash([s.x,.2,-s.d],.3,1.2);speak(SAY.cut[Math.floor(k.v*SAY.cut.length)],{gain:1.5})}}
 // a strand goes: the winch jumps in your hands and whoever hangs on it is thrown back
 function pop(){R.strain=.1;R.strands--;Boat.st.strands=R.strands;Boat.pluck(2.6);Sound.hit('snap',.95,[0,.6,-1],1.35);Sound.hit('strand',1,[0,.6,-1],.72);R.d=Math.min(8.6,R.d+.45);st.haulV=-1.5;R.panic=1;c.shake=.85;c.kickY-=.022;shock=.4;buzz([30,20,60]);UI.notice(['绳子绷断了。','只剩一股了。','断了一股。浪头过船，要松手。'][R.strands],2.6);if(R.strands<=0){sever();R.over='snap'}}
 function work(dt){
  const k=R.k,W=WATCH[k.w],h=In.haul&&R.live,crest=clamp((st.crest-.10)/.90)*W.rough,hot=crest>HOT;R.crest=crest;R.hot=hot;R.rest=h?0:(R.rest||0)+dt;hand='绞绳';
  if(R.phase==='seek'){
   const hit=Math.hypot(Stage.aimW.x-s.x,Math.max(0,Math.abs(Stage.aimW.z+s.d)-1.1)*.5)<FAR&&L.on>.5;R.lit=hit;R.found=clamp(R.found+(hit?dt/.42:-dt*.8));st.tension=damp(st.tension,.06,4,dt);
   // the living flinch when the lamp finds them
   if(R.found>=1){R.phase='haul';if(!k.ghost)R.blink=.32;st.tension=.7;Boat.pluck(2);Sound.hit('strand',.45,[0,.6,-1],.55);Sound.hit('rail',.35,[0,.6,-1]);c.kickY-=.012;buzz(20)}
  }else if(R.phase==='haul'){
   // a rope hates being hauled while the swell lifts it: it gives nothing, and it wears. hold on through one whole crest and a strand goes; in the storm, two
   if(hot)hand='松手';let want=h?.64/k.load*(hot?.30:1-.25*clamp(crest)):0;if(R.stop&&R.d<=R.stop){want=0;hand='先别绞'}if(R.own>0){R.own-=dt;want=1.15}if(R.held)want*=.12;
   st.haulV=damp(st.haulV,want,want?5:9,dt);R.d=Math.max(1.95,Math.min(8.8,R.d-st.haulV*dt+(h||R.own>0?0:.030*dt)));Boat.st.ang+=st.haulV*dt*8.5;
   if(h&&hot)R.strain+=dt*(N.o.easy?.55:N.o.hard?.85:.68)*(.6+crest);else R.strain-=dt*.16;R.strain=clamp(R.strain,0,1.01);if(R.strain>=1)pop();
   if(h&&hot&&!learnt.swell){learn('swell');UI.notice(HINT.swell[0],3.4)}
   st.tension=damp(st.tension,h?.42+.40*crest+.25*R.strain+(k.load>1.08?.10:0):.18+.26*crest,6,dt);if(h&&hot&&R.strain>.45)c.shake=Math.max(c.shake,.34*R.strain);
   if(R.d<=1.951&&!R.over){R.phase='rail';R.pull=0;R.settle=.4;Sound.hit('rail',.75,[s.x,.55,-1]);Sound.splash([s.x,.2,-1.5],.25);c.kickY-=.018;c.shake=.3;buzz(30);if(!k.self){const me=R;go((function*(){yield .5;yield()=>me.over||quiet(me);if(R===me&&R.live&&!R.cuts)speak(SAY.rail[Math.floor(k.v2*SAY.rail.length)])})())}}
  }else if(R.phase==='rail'){
   // keep holding and they come up, a hand's breadth at a time. let go and they slide back
   hand='拉上船';st.haulV=damp(st.haulV,0,9,dt);R.settle-=dt;if(h&&R.settle<=0){const a=Math.floor(R.pull*4);R.pull=Math.min(1,R.pull+dt/2.1);Boat.st.ang+=dt*1.9*(1-R.pull*.4);st.tension=damp(st.tension,.95,7,dt);if(Math.floor(R.pull*4)>a&&R.pull<1){Sound.hit('hull',.22,[s.x,.6,-1],1.3);Sound.hit('drop',.10,[s.x,.3,-1.4]);c.kickY-=.006;buzz(10)}}else if(!h){R.pull=Math.max(0,R.pull-dt*.8);st.tension=damp(st.tension,.34,5,dt)}
   if(R.pull>=1&&!R.over){R.over='up';R.live=false}
  }else if(R.phase==='climb'){st.tension=damp(st.tension,1,8,dt);st.haulV=2.2;R.d=Math.max(1.3,R.d-dt*(R.d>3?2.5:1.35));Boat.st.ang+=dt*17;c.shake=Math.max(c.shake,.22);if(R.d<=1.45&&!R.over){R.over='up';R.fast=true;R.live=false}}
  st.strain=R.strain||0;Boat.st.coil=clamp(1-(R.d-1.9)/6.6);
  // the cold: nobody can hang on to a ring for ever. a stick of incense burns for them, and for the first two ropes there is none
  if(R.live&&!k.self&&!R.free&&!R.answering&&(R.phase==='haul'||R.phase==='rail')){R.cold-=dt;if(R.cold<=0){if(k.ghost){R.phase='climb';if(!learnt.climb){hint('climb');learn('climb')}s.limp=0;Sound.duck(.3,.6,1);Sound.rise(GHOSTS[k.beast][2],Math.max(.6,Math.max(0,R.d-3)/2.5+(Math.min(3,R.d)-1.45)/1.35),0);UI.hush()}else{R.over='cold';R.live=false}}}
  if(!k.self&&Joss.burn(R.phase==='climb'?0:R.cold/k.cold,dt))Sound.hit('puff',.30,[Joss.g.position.x,1.5,-.9],1.7);
  R.panic=damp(R.panic,0,.35,dt)}
 // what the lamp has already shown you
 const LOOK={breath:2.4,mirror:.8,hands:.8,eyes:.6,waves:2.8};
 function look(dt){if(!R.live||R.phase==='seek'||R.d>5.9)return;const a=Stage.aimW,dx=Math.abs(a.x-s.x),lit=L.on>.5,on={breath:lit&&dx<.42&&a.y>.10,mirror:lit&&dx<.60&&a.y<.02&&a.z>-s.d-.1,hands:lit&&dx<.50&&a.y<.55&&R.d<5,eyes:dx>1.0||a.z>-s.d+1.5&&dx>.7,waves:!In.haul};
  for(const i of UI.known){const k=RULES[i].k;if(!on[k]||R.saw[k])continue;if((R.eye[k]=(R.eye[k]||0)+dt)>=LOOK[k])R.saw[k]=true}
  if(R.named&&st.t-R.named>1.4)R.saw.name=true}
 function act(dt){
  if(!R||R.phase==='gone')return;const k=R.k,climb=R.phase==='climb',near=soft(4.6,2.2,R.d),rail=R.phase==='rail';
  s.d=R.d;s.x=mix(.02,k.side*wide(),soft(2.0,7.8,R.d));if(k.self)return;
  const chill=climb?0:clamp(1-R.cold/14);s.cold=damp(s.cold,chill,2,dt);s.limp=damp(s.limp,R.cold<4&&!climb?1:R.cold<10&&!climb?.45:0,1.6,dt);
  s.talk=damp(s.talk,st.t<(R.talkTill||0)?1:0,14,dt);s.jaw=damp(s.jaw,climb?.9:R.panic*.35*(k.ghost?0:1),6,dt);R.blink=Math.max(0,(R.blink||0)-dt);s.blink=R.blink>0?1:0;
  s.shiver=1+near*.3+R.panic*2.2+chill*1.2;s.twitch=k.ghost?s.twitch:R.panic*.8;
  const far=R.phase==='seek'||R.d>5.7;s.wave=damp(s.wave,far&&k.odd!=='down'&&S(st.t*.7+k.v*6)>-.35&&chill<.2?1:0,3.4,dt);
  // the ones that hide their face are only tired. usually.
  s.look=damp(s.look,climb?1:k.odd==='down'?(rail?1:.05):.82+.18*S(st.t*.31),k.odd==='down'&&rail?.9:2.2,dt);
  s.yawAdd=(k.odd==='eerie'?.45*pulse((st.t*.13+k.v)%1,.05,.12,.34,.42):0)+(R.panic>.3?.22*S(st.t*5.2)*R.panic:0)+(R.blink>0?.3*Math.sign(s.x||1):0);
  s.grab=damp(s.grab,rail||climb&&R.d<2.4?1:0,4.5,dt);s.lift=damp(s.lift,rail?.34*ease(clamp(R.pull)):0,7,dt);s.liftZ=damp(s.liftZ,rail?.12*R.pull:0,7,dt);if(climb){s.lean=.02;s.eyes=1;s.pitchAdd=-.12;s.shiver=.2}}
 function* rope(k){
  place(k);R={k,f:k.f,phase:'seek',live:true,found:0,d:k.d,cold:k.cold,strands:3,strain:0,over:null,pull:0,panic:0,rung:0,heard:0,talkTill:0,saw:{},eye:{},rest:0,free:!!N.o.teach&&k.i<2};const me=R,w=k.w,j=k.i%3;if(R.free)Joss.away(true);else{Joss.light(k.i);if(!N.told){N.told=true;go(burning(R))}}
  UI.now(w,'第'+UI.cn(j+1)+'个人');go((function*(){yield 4.5;if(R===me)show('now',0)})());
  const calls=go(calling(R)),guide=go(coach(R)),talk=go((function*(){yield()=>me.found>=1;yield* chatter(me)})());
  const side=w===1&&k.i===N.glimpse?go(glimpse(R)):w===2&&k.ghost&&!N.owned?go(own(R)):w===3&&j===1?go(helper(R)):null;
  yield()=>R.found>=1;stop(calls);UI.hush();
  yield()=>R.over;for(const g of [talk,guide,side])stop(g);hint();UI.point();UI.speech('',.01);const how=R.over;R.answering=false;R.own=0;R.held=false;st.strike[1].on=false;hold=true;
  if(how!=='cold')Joss.away();
  // only somebody who gave their own name, and whose rope you cut yourself, can come back and ask you why
  if(how==='cut'&&k.said&&k.alias===k.f.name)N.severed.push(k.f.id);
  if(how==='up')yield* (k.ghost?haunted(me):aboard(me));else if(how==='cold')yield* lost(me);else yield* (k.ghost?unmask(me,how==='snap'):betrayed(me,how));
  Joss.away(true);hold=false;R=null;pose=null;clear();c.follow=0}
 // once a night, beside the first stick that comes down: what it is for. after that it speaks for itself
 function* burning(R){yield .7;yield()=>!radioBusy;if(R.over)return;UI.tip(HINT.joss[0]);yield()=>R.over;UI.tip()}
 // ---------- the first two ropes are done together: how to look, never what it means. after that a new trick gets one line, once
 function* coach(R){const k=R.k,ta=R.f.ta,near=d=>()=>R.d<d||R.phase==='rail',new_=WATCH[k.w].rules.map(i=>RULES[i].k).filter(x=>!learnt[x]);
  if(!learnt.lamp){hint('lamp');yield()=>R.found>=1;learn('lamp');hint('haul');yield near(5.8);hint()}
  if(R.free){// one of the two is alive and one is not
   R.stop=4.6;yield near(5.6);yield()=>quiet(R)||R.phase==='rail';UI.point('knock');hint('ring',ta);yield()=>R.rung>0;hint();yield()=>R.saw.knock;R.stop=3.4;yield .9;
   R.saw.breath=false;R.eye.breath=0;UI.point('breath');hint('breath',ta);yield near(4.6);yield()=>R.saw.breath;yield 1;R.stop=0;UI.point();learn('knock');if(k.ghost)learn('breath');hint('choose');return}
  if(N.o.teach&&k.i===2)return;
  for(const x of ['mirror','eyes','waves'])if(new_.includes(x)){yield near(5);yield()=>quiet(R)||R.phase==='rail';R.saw[x]=false;R.eye[x]=0;hint(x,ta);learn(x);const t0=st.t;yield()=>R.saw[x]&&st.t-t0>2.4||st.t-t0>6;hint();yield .8}}
 // ---------- three small things that happen while your hands are full
 // somebody was standing out there. sweep back and nobody is.
 function* glimpse(R){const w=Stage.wraith,x=-Math.sign(R.k.side||1)*1.9*wide();if(R.k.ghost)return;w.load(14);w.u.open.value=0;w.u.glow.value=0;w.u.reveal.value=1;w.u.tilt.value=0;w.u.lit.value=0;w.mesh.visible=true;let seen=0;pose=()=>w.stand(x,seaH(x,-7.4,st.t),-7.4,1.75);
  yield()=>{if(Math.abs(Stage.aimW.x-x)<.8)seen+=st.dt;return seen>.16||R.d<4.4||R.over};if(seen>.16){Sound.hit('breath',.5,[x,.6,-3],.7);yield .34;L.flick=1.2;yield .16}w.mesh.visible=false;pose=null}
 // you have taken your hand away, and the winch goes on turning
 function* own(R){yield()=>R.phase==='haul'&&R.d<6.4&&R.d>3.4&&R.rest>1.4&&!R.answering;N.owned=true;Sound.duck(.08,2.2,1.6);yield .35;R.own=1.5;UI.notice(HINT.own[0],2.8);dread=Math.min(1,dread+.2);yield()=>R.own<=0;Sound.hit('hull',.4,[0,.6,-1],.7)}
 // and in the fog you see whose hand it is
 function* helper(R){yield()=>R.phase==='haul'&&R.d<5.6&&R.d>2.9&&In.haul&&!R.answering&&!R.hot;const f=Stage.face2,k=st.strike[1],u=f.u,b=Boat.crank(new V3());f.load('h3');Object.assign(u.lit,{value:0});u.sway.value=0;u.tilt.value=0;u.open.value=0;u.glow.value=0;u.tear.value=0;u.reveal.value=1;R.held=true;Sound.duck(.04,3.6,2);Sound.hit('squelch',.3,[-.4,.7,-.7],.7);
  const p=Stage.project(b),tx=p.x/innerWidth*2-1,ty=1-p.y/innerHeight*2,H=clamp(.44*wide(),.32,.44);Object.assign(k,{on:true,h:H,rot:0,flip:false});
  // the palm lies at (.52,.44) of the block; bring it over the crank
  const to=q=>{k.x=tx-.10-.55*(1-q);k.y=ty+H*.32-.75*(1-q)};yield* tween(1.5,q=>{to(q);u.lit.value=Math.min(1,.25+q)});buzz([20,40,20]);UI.notice('有一只手，跟你一起绞。',3);yield .9;R.held=false;R.own=1.5;dread=1;yield 1.5;L.flick=1.4;Sound.hit('breath',.8,[-.5,1.2,.3],.8);yield .14;k.on=false}
 // ---------- what happens at the rail
 function* grip(){const m=st.me;m.target.set(s.x+.03,.79+s.lift*.4,-1.01);s.grab=1;go(tween(.25,u=>{s.reach=u}));yield* tween(.30,u=>{m.reach=u});Sound.hit('rail',.6,[0,.7,-1]);Sound.hit('squelch',.25);buzz(28);c.kickY-=.02;c.shake=.3}
 function* aboard(R){UI.hush();const l=s.lift,z=s.liftZ;yield* grip();yield .10;Sound.splash([s.x,.3,-1.3],.55,1.05);Sound.breath([s.x,.7,-1],.7);
  go(tween(.80,u=>{s.lift=mix(l,.74,u);s.liftZ=mix(z,.52,u)}));yield .40;darkTo=1;darkK=8;yield .46;Sound.hit('thud',.85,[.2,.1,.25]);c.shake=.8;R.phase='gone';sheet(1);clear();
  yield .30;for(let i=0;i<3;i++){Sound.foot([.25+.22*i,.05,.35+.5*i],.62-.12*i);Sound.hit('drop',.12,[.3+.2*i,.05,.3+.5*i]);yield .26}
  yield* verdict('saved',R.k)}
 function meet(id){if(!Save.d.met.includes(id)){Save.d.met.push(id);Save.put()}if(!N.met.includes(id))N.met.push(id)}
 // one page for every rope: a face or a block, what it was, and whether you did right
 const TOLL={saved:['saved','saved'],ghost:['ghost','dead'],loose:['ghost','dead'],board:['board','dead'],cut:['cut','cut'],cold:['lost','lost'],snap:['lost','lost']};
 function* verdict(kind,k,taken){
  const f=k.f,G=k.ghost?GHOSTS[k.beast]:null,[seal,said]=JUDGE[kind],p=Stage.card,u=p.u,good=kind==='saved'||kind==='ghost'||kind==='loose';sheet(1);UI.hush();
  N.res[k.i]=TOLL[kind][0];if(kind==='saved'){N.saved.push(f.id);if(!Save.d.folk.includes(f.id)){Save.d.folk.push(f.id);Save.put()}}else if(kind!=='board')N.struck.push(f.id);if(kind==='cut')N.wrong.push(f.id);if(TOLL[kind][0]==='lost')N.lost++;if(G)meet(k.beast);
  p.load(G?beastFile(k.beast):'p_'+f.id+'.webp',G?2/3:.8);if(st.narrow)p.place(0,G?.395:.41,G?.475:.47);else p.place(-.33,G?-.03:-.02,G?1.02:.98);
  const lamp=kind==='saved'||G?.86:.50;u.on.value=1;u.cover.value=1;u.lamp.value.set(-.15,.15,.1,0);p.show(true);dark=darkTo=0;
  const after=kind==='saved'?UI.count(N.saved.length,N.need).join('，')+'。':(AFTER[G&&kind!=='board'?'ghost':kind])(f.name,k.said&&k.tells.includes('name')&&k.as!=='wrong',taken,N.o.easy&&N.boarded<2);
  UI.leaf({kind,tag:G?'水鬼谱　第'+UI.cn(k.beast+1):f.job,name:G?G[0]:f.name,line:G?G[1]:kind==='saved'?f.line:fill(LAST[kind],f),why:G?k.tells.map(t=>TELL[t](k)+'。').join('\n'):'',flaw:kind==='board'?'你漏看了':'破绽',seal,verdict:said,after});
  if(kind==='saved')Sound.gasp(f.voice,[-.5,1.3,.35],1.1,f.line.length);
  const sweep=go(tween(1.3,q=>u.lamp.value.set(mix(-.15,.47,q),mix(.10,.58,q),mix(.22,lamp,q),0)));yield 1.35;UI.judged();Sound.stamp();c.shake=.35;buzz(22);Sound.toll(good?1:.5,good?.30:.42);UI.mark(f.id,TOLL[kind][1]);UI.tally(N.saved.length,N.need);
  yield* page(.9);stop(sweep);const z=u.lamp.value.z;yield* tween(.24,q=>{u.lamp.value.z=z*(1-q)+.001});show('who',0);p.show(false);dark=1;darkTo=0;darkK=3;if(k.w===3&&k.i<11){st.fog=1;fogUI(true)}sheet(0);yield .5}
 // ---------- the block underneath, and how it makes its entrance. an opera ghost comes on with the small gong, the cymbals and the great gong, each on the beat
 // of a pose; so do these. the sound is always sent off first and the picture waits until it can be heard, so that both arrive together.
 // steps: nearer each time the lamp gutters. under: it sinks, and comes up at the rail. storm: only the lightning shows it. gone: there is nobody there any more
 const ACTS=[['steps'],['under','gone'],['storm','gone','under'],['gone','steps','under']];
 function* unmask(R,loose){
  const k=R.k,w=Stage.wraith,u=w.u,fam=GHOSTS[k.beast][2],A=Stage.aimW,calm=Save.d.calm?.4:1,own=ACTS[k.w],act=own.find(a=>!N.acts.includes(a))||own.find(a=>a!==N.acts[N.acts.length-1])||own[0];N.acts.push(act);
  UI.hush();R.live=false;s.grab=0;s.wave=0;s.lift=0;s.liftZ=0;Sound.duck(.06,6,2);Sound.heart(0,0);yield rnd(.55,.9);
  L.on=0;Sound.out();yield .12;R.phase='gone';sheet(1);if(st.fog){st.fog=0;fogUI(false)}s.vis=false;s.hands=0;s.ringTilt=.12;for(const p of Stage.puffs)p.age=9;
  w.load(k.beast);for(const n of ['open','glow','tilt','tear','lit'])u[n].value=0;u.reveal.value=1;u.sway.value=.8;w.mesh.visible=true;const h=1.52,to=k.v<.5?-.32:.32,far=clamp(R.d+.5,3.1,4.6);let d=far,x=s.x,up=0,lean=0;s.d=d;dread=Math.min(1,dread+.3);
  pose=()=>{const y=U.uH0.value-up*h;w.stand(x,y,-d,h);u.tilt.value=to*lean;c.gaze=y+h*mix(.52,.66,soft(3,1.5,d));c.gazeX=x;c.gazeD=d;L.scripted=A;A.set(x,y+h*.6,-d)};
  const lit=(v,n=1)=>{L.on=n;u.lit.value=v};
  // the n-th pose: dark, the beat, and there it is
  const enter=function*(n,nd,nx,wait){lit(0,0);yield wait;yield Sound.entrance(fam,n);d=nd;x=nx;up=0;pose();Stage.aim();lit(.55+.1*n);c.shake=Math.max(c.shake,.2*n);c.kickY-=.006*n;if(n>1)shock=.22*n;buzz(16*n)};
  const bolt=function*(n,nd,nx,fade,stay){Sound.thunder(.45+.15*n,0);yield Sound.entrance(fam,n);d=nd;x=nx;pose();L.on=0;u.lit.value=.62+.08*n;st.flash=calm;c.shake=Math.max(c.shake,.2*n);if(n>1)shock=.2*n;buzz(16*n);if(stay)L.on=1;yield* tween(fade,q=>{st.flash=calm*(1-q);if(!stay)u.lit.value=(.62+.08*n)*(1-q*q)})};
  const lunge=function*(){yield Sound.strike(fam);shock=1;flashInk(.06);buzz([70,30,140]);c.shake=1;const a=d,b=x,o=u.open.value;w.mesh.visible=true;lit(1);yield* tween(.13,q=>{d=mix(a,.86,q);x=b*(1-q);u.open.value=mix(o,1,q)},into);const e=st.t+.46;while(st.t<e){x=rnd(-.02,.02);u.tear.value=.4;c.shake=.8;yield 0}u.tear.value=0;lit(0,0);dark=darkTo=1};
  const gape=function*(t){const a=lean,o=u.open.value;yield* tween(t,q=>{lean=mix(a,1,q);u.open.value=mix(o,.34,q);d-=st.dt*.09})};
  if(act==='storm'){yield rnd(.5,.9);yield* bolt(1,far,x,.55);yield rnd(.45,1);yield* bolt(2,2.25,x*.5,.40);yield rnd(.25,.7);yield* bolt(3,1.42,x*.2,.30,true);yield* gape(rnd(.6,1.2))}
  else{// the first sight of it: something swells in the dark, and at its loudest the lamp is back
   yield Sound.rise(fam,rnd(.85,1.25));pose();Stage.aim();lit(.55);c.shake=Math.max(c.shake,.2);yield* tween(rnd(.7,1),q=>{lean=.3*q});
   if(act==='steps'){yield* enter(2,2.25,x*.5,rnd(.22,.55));yield rnd(.35,.65);yield* enter(3,1.40,x*.4,rnd(.16,.45));yield* gape(rnd(.8,1.5))}
   else if(act==='under'){yield* tween(.8,q=>{up=1.02*q},into);Sound.hit('drop',.5,[x,.1,-d]);w.mesh.visible=false;lit(0,.35);yield rnd(.5,.9);Sound.hit('drop',.35,[x*.5,.1,-2]);yield rnd(.4,1);
    yield Sound.entrance(fam,3);Sound.splash([0,.2,-1.2],.8,.8);w.mesh.visible=true;d=1.42;x*=.2;up=1.02;pose();Stage.aim();lit(.85);shock=.6;c.shake=.6;c.kickY-=.02;buzz([30,30,60]);yield* tween(.16,q=>{up=1.02*(1-q)},q=>1-(1-q)*(1-q));yield* gape(rnd(.5,1.1))}
   else{// the lamp gutters once, and where it stood there is only the ring
    lit(0,0);yield rnd(.2,.4);w.mesh.visible=false;lit(0,1);yield rnd(.7,1.3);Sound.whisper([.5*(k.v<.5?-1:1),1.3,.45],.55);yield rnd(.7,1.2);d=1.30;x=0;lean=.7;u.open.value=.2;pose()}}
  yield* lunge();
  w.mesh.visible=false;pose=null;L.scripted=null;c.gaze=null;s.on=false;U.uRing.value.w=-9;clear();yield .3;L.on=1;yield* verdict(loose?'loose':'ghost',k)}
 function* betrayed(R,how){UI.hush();s.grab=0;s.hands=0;R.phase='gone';speak(SAY.fall[0],{gain:1.6,p:[s.x,.35,-s.d]});Sound.duck(.3,1.8,2);let d=R.d;s.limp=0;s.look=1;s.jaw=.9;s.lift=s.liftZ=0;
  yield* tween(2.4,q=>{d+=st.dt*.75;s.d=d;s.wave=clamp(q*4);s.sink=.62*q*q*q;s.shiver=3;s.jaw=.9*(1-q)});s.vis=false;Sound.splash([s.x,.1,-s.d],.45,.8);s.jaw=0;UI.hush();
  // an empty ring, and nothing else
  yield* tween(1.5,q=>{s.d=d+q*.4});dread=Math.min(1,dread+.25);yield* verdict(how==='cut'?'cut':'snap',R.k)}
 function* lost(R){R.phase='gone';UI.hush();speak(SAY.cold[1],{gain:.7,p:[s.x,.35,-s.d]});s.grab=0;yield* tween(3.0,q=>{s.limp=1;s.sink=.66*q*q;s.d+=st.dt*.12});s.vis=false;Sound.hit('drop',.3,[s.x,.1,-s.d]);UI.hush();yield 1.0;yield* verdict('cold',R.k)}
 // ---------- the few times something really does come aboard
 function* strike(id,kind){const f=Stage.face,u=f.u,k=st.strike[0],fam=GHOSTS[id][2];f.load(id);u.open.value=0;u.tear.value=0;u.reveal.value=1;u.glow.value=0;u.sway.value=.6;u.tilt.value=0;L.on=0;clear();Sound.duck(.02,2.4,2.5);Object.assign(k,{on:false,x:0,y:-.05,h:.62,rot:0});let from;
  if(kind==='above'){Object.assign(k,{on:true,y:1.9,h:1.5,rot:PI});u.lit.value=.66;dark=darkTo=0;Sound.rise(fam,1.9,0);yield* tween(1.55,q=>{k.y=mix(1.9,.62,q);k.x=.04*S(st.t*1.3)});yield .22}
  else if(kind==='side'){Object.assign(k,{on:true,x:-1.75,h:1.7,rot:-.42});u.lit.value=.66;dark=darkTo=0;Sound.rise(fam,1.9,0);yield* tween(1.55,q=>{k.x=mix(-1.75,-.62,q);k.rot=mix(-.42,-.12,q)});yield .22}
  else{yield Sound.entrance(fam,2);k.on=true;u.lit.value=.62;dark=darkTo=0;shock=.4;c.shake=.4;yield rnd(.45,.9)}
  from={...k};yield Sound.strike(fam);buzz([70,30,140]);shock=1;flashInk(.07);c.shake=1;
  yield* tween(.13,q=>{k.x=mix(from.x,0,q);k.y=mix(from.y,kind==='above'?.12:-.04,q);k.h=mix(from.h,2.9,q);k.rot=kind==='above'?PI:mix(from.rot,0,q);u.lit.value=mix(.6,1,q);u.open.value=q},into);
  const t0=st.t;while(st.t-t0<.5){k.x=rnd(-.03,.03);k.h=2.9+1.1*(st.t-t0);u.tear.value=.5;yield 0}k.on=false;dark=darkTo=1;u.tear.value=0}
 // the page may go black, but never for longer than one line takes to read, and never with nothing on it
 const boarding=k=>{const own=!k.said||!k.tells.includes('name')||k.as==='wrong';return own?fill(RADIO.board,k.f):RADIO.boardAs[k.as].replace('{a}',k.alias||'')};
 function* haunted(R){const k=R.k,f=k.f;UI.hush();Sound.heart(0,0);
  if(!R.fast){yield* grip();s.eyes=1;s.pitchAdd=-.10;s.shiver=0;Sound.duck(.04,2.6,2);yield .5;dark=darkTo=1;R.phase='gone';sheet(1);clear();L.on=0;Sound.hit('thud',.7,[.2,.1,.25]);
   // no footsteps: only the wireless, and what it has to say about the one you have just helped aboard
   if(!N.boarded)yield* radio(boarding(k),{quick:.42,mid:true,hold:.35,gap:0});else{yield .35;Sound.foot([.3,.05,.6],.7);yield rnd(.35,.8)}}
  else{R.phase='gone';sheet(1);clear();dark=darkTo=1}
  if(st.fog){st.fog=0;fogUI(false)}
  yield* strike(k.beast,R.fast?'front':['front','above','side'][(N.boarded+Math.floor(k.v*2))%3]);
  N.boarded++;N.flames--;N.res[k.i]='board';N.struck.push(f.id);yield .25;L.flames=N.flames;L.on=N.flames>0?1:0;Boat.flameU[Math.max(0,N.flames)].sm.value=1;Sound.out();dread=1;
  if(N.flames<=0){darkTo=0;darkK=2.6;yield .9;meet(k.beast);return}
  // the lamp comes back with a flame missing, and somebody behind you is missing too. on a first night the first one only takes the flame
  let gone='';if(N.saved.length&&!(N.o.easy&&N.boarded<2)){// a drowned ghost needs somebody to take its place. one that came aboard under another's name takes the one it was named after
   const at=k.as==='twice'?N.saved.findIndex(x=>FOLK.find(q=>q.id===x).name===k.alias):-1,id=N.saved.splice(at<0?Math.floor(k.v2*N.saved.length):at,1)[0];gone=FOLK.find(x=>x.id===id).name;N.taken.push(id)}
  UI.mark(f.id,'dead');sheet(0);darkTo=0;darkK=7;yield .35;UI.notice(gone?'灯灭了一盏。'+gone+'被拖下了水。':'灯灭了一盏。',2.4);if(gone){UI.mark(N.taken[N.taken.length-1],'taken');UI.tally(N.saved.length,N.need);Sound.splash([.4,.1,1.2],.5,.8)}yield 1.7;
  yield* verdict('board',k,gone)}
 // ---------- weather
 function* storm(){let n=0;for(;;){yield rnd(6,11);yield()=>!hold&&!(R&&R.answering);if(mode!=='play'||!R||R.phase==='gone'&&dark>.3)continue;const a=Save.d.calm?.42:1;Sea.bolt.x=rnd(-.55,.55);Sea.bolt.y=rnd(1,90);st.crowd=clamp(.14+.13*n);Crowd.u.come.value=clamp(n*.085,0,.62);st.flash=a;yield .06;if(!Save.d.calm){st.flash=.12;yield .05}st.flash=.86*a;Sound.thunder(clamp(.50+.05*n,0,.85),rnd(.25,.9));yield .10;yield* tween(.55,q=>{st.flash=.8*a*(1-q)});st.flash=0;n++}}
 // in the fog something calls you by your name, from behind. each time it does, more of them are standing in front
 function* fogVoices(){let right=Math.random()<.5;Crowd.u.come.value=0;st.crowd=0;for(let i=0;i<HIND.length;i++){yield rnd(...[[5,8],[14,20],[14,20]][i]);yield()=>!hold&&R&&R.live&&!R.answering&&!radioBusy&&R.phase==='haul'&&st.t>(R.talkTill||0)+.9;hindTill=st.t+2.4;
   const near=[1.7,1.1,.55][i];Sound.duck(.30,1.4,1.8);Sound.whisper([(right?1:-1)*near*.55,1.32,.2+near],1.1);UI.behind(HIND[i],right,UI.read(HIND[i]));dread=Math.min(1,dread+.12);right=!right;yield 1.2;
   const from=st.crowd,cm=Crowd.u.come.value;yield* tween(2.4,q=>{st.crowd=mix(from,[.18,.34,.60][i],q);Crowd.u.come.value=mix(cm,[.12,.34,.56][i],q)})}}
 function weather(w,d=2.6){const W=WATCH[w],a={h:st.sea.h,s:st.sea.s,r:st.rain,f:st.fog,w:st.wind};return tween(d,q=>{st.sea.h=mix(a.h,W.sea[0],q);st.sea.s=mix(a.s,W.sea[1],q);st.rain=mix(a.r,W.rain,q);st.fog=mix(a.f,W.fog,q);st.wind=mix(a.w,W.wind,q)})}
 const fogUI=v=>UI.B.classList.toggle('fog',v);
 let stormK=null;
 // ---------- the picture-story pages. they can be read at any speed, or skipped
 const spread=H=>{const a=Press.cam.aspect;if(st.narrow)H.place(0,.40,Math.min(1.30,.80/a),'width');else{const w=Math.min(.94*1.5/a,.84);H.place(-1+w-.05+Math.max(0,1-w-.16)*.55,0,w*a/1.5)}H.u.rag.value=2;return H};
 function* tale(list){
  const was=mode,H=Stage.hands,u=H.u;mode='tale';UI.B.dataset.mode='tale';sheet(1);skipped=false;UI.hush();for(const q of list)loadMap(q.pic);let cut_=false;loadMap.ready().then(()=>cut_=true);const t0=st.t;yield()=>cut_||st.t-t0>3;yield .1;
  for(let i=0;i<list.length&&!skipped;i++){const q=list[i];spread(H.load(q.pic,1.5));u.on.value=1;u.who.value.fill(1);u.shake.value=0;u.cover.value=1;u.lamp.value.set(.5,.5,.02,0);H.show(true);dark=darkTo=0;
   const k=go(tween(2.4,z=>{u.lamp.value.z=mix(.02,2.1,z)})),t=q.t.replace('{need}',UI.two(NEED));UI.tale(t);Sound.toll(1-.055*(i%5),.34);yield* page(.9+.45*t.split('\n').length);stop(k);show('tale',0);const z0=Math.min(1.2,u.lamp.value.z);yield* tween(.30,z=>{u.lamp.value.z=mix(z0,.001,z)})}
  H.show(false);u.rag.value=0;skipped=false;sheet(0);mode=was;UI.B.dataset.mode=was}
 // a page with nothing on it but what somebody behind you has just said
 // while they talk, somebody is being buried far out on the water, and every watch it is nearer. before the last rope there is only the child
 const PHRASE=[[0,.30,1300,1.2],[22.02,.37,1900,1],[42.8,.44,2800,.8],[66.9,.62,4600,.45]];
 function* between(w){sheet(1);dark=darkTo=1;const [at,gain,lp,far]=PHRASE[w];Sound.theme('far',{gain,fade:.3,far,lp,at,once:true});const q=TALE.between[w],t=q[N.saved.length?0:1]||q[0];$('tale').classList.add('plain');UI.tale(t,w<3?UI.count(N.saved.length,N.need).join('，'):'');Sound.toll(.80-.09*w,.40);yield* page(1+.4*t.split('\n').length);show('tale',0);yield .45;$('tale').classList.remove('plain')}
 function* watch(w){
  stop(stormK);stormK=null;st.flash=0;st.crowd=0;N.checks[w]=N.check={i:w*3,saved:[...N.saved],wrong:[...N.wrong],struck:[...N.struck],severed:[...N.severed],lost:N.lost,taken:[...N.taken],res:N.res.slice(0,w*3),flames:N.flames,boarded:N.boarded};
  if(w&&!N.again)yield* between(w-1);N.again=false;Sound.theme(null,{fade:2.4});sheet(1);dark=darkTo=.86;go(weather(w));fogUI(false);UI.card(w);
  // the night-watchman's clapper: once for the first watch, twice for the second
  go((function*(){yield .5;for(let i=0;i<=w;i++){Sound.hit('knock',.9,[1.5,1.6,3],.62,{send:.9});yield .42}})());
  yield* page(1.6);show('card',0);UI.rules(WATCH.slice(0,w+1).flatMap(x=>x.rules),WATCH[w].rules);UI.B.classList.toggle('keys',!w&&Save.d.runs<2);darkTo=0;darkK=4;fogUI(w===3);dread=.10+.13*w;if(w===2){stormK=go(storm());go(radio(RADIO.storm[0]))}if(w===3){stormK=go(fogVoices());go(radio(RADIO.fog[1]))}sheet(0);yield .5}
 function reset(){co.clear();hold=false;skipped=false;hindTill=-9;Sound.choirOut(.5);R=null;pose=null;talkAt=null;radioBusy=false;radioOn=0;hint();UI.hush();UI.tip();Joss.away(true);UI.next(false);UI.swell(null);UI.point();for(const i of ['card','who','tale','radio','note','hind','end','menu','book','pause','now'])show(i,0);$('tale').classList.remove('plain');show('dawn',0);sheet(0);Stage.card.show(false);Stage.hands.show(false);Stage.hands.u.rag.value=0;Stage.wraith.mesh.visible=false;st.strike.forEach(k=>k.on=false);if(c.mode!=='deck')Stage.flip('deck');st.water.on=1;st.water.mirror=0;st.water.hold=0;st.water.sink=0;st.crowd=0;Crowd.u.eyesOn.value=0;Crowd.u.come.value=0;st.flash=0;L.on=1;L.flick=0;L.scripted=null;P.uInv.value=0;shock=0;Sound.muffle(0);fogUI(false);clear();c.peer=0;st.me.show=1}
 function start(o={}){
  const free=!o.daily&&!o.hard,teach=free&&!learnt.knock,easy=free&&!Save.d.wins;reset();const seed=o.seed??(Date.now()%2147483647);N={o:{...o,teach,easy,fixed:!!o.daily},seed,cases:plan(seed,{teach,easy,hard:o.hard,fixed:!!o.daily}),res:[],saved:[],wrong:[],struck:[],severed:[],taken:[],lost:0,flames:3,boarded:0,met:[],acts:[],checks:[],need:NEED,t0:Date.now()};
  const calm=N.cases.filter(k=>k.w===1&&!k.ghost);N.glimpse=calm.length?calm[calm.length-1].i:-1;L.flames=3;UI.list(FOLK);UI.tally(0,N.need);UI.rules([]);warm();main=go(night(0))}
 function resume(){const k=N.check;N.checks.length=Math.min(N.checks.length,Math.floor(k.i/3));reset();Object.assign(N,{saved:[...k.saved],wrong:[...k.wrong],struck:[...k.struck],severed:[...k.severed],taken:[...k.taken],lost:k.lost,res:[...k.res],boarded:k.boarded,flames:Math.max(2,k.flames),again:true,owned:false,retry:(N.retry||0)+1});L.flames=N.flames;UI.list(FOLK);for(const id of N.struck)UI.mark(id,N.wrong.includes(id)?'cut':N.res[N.cases.findIndex(q=>q.f.id===id)]==='lost'?'lost':'dead');N.saved.forEach(id=>UI.mark(id,'saved'));N.taken.forEach(id=>UI.mark(id,'taken'));UI.tally(N.saved.length,N.need);UI.rules(WATCH.slice(0,k.i/3).flatMap(w=>w.rules));main=go(night(k.i))}
 // if a scene ever breaks, the night still has to end somewhere
 function rescue(){if(mode==='sea'||mode==='sunk')ending(N.saved.length>=N.need?'dawn':'sunk');else if(N&&(N.retry||0)<3){if(!N.check)N.check={i:0,saved:[],wrong:[],struck:[],severed:[],taken:[],lost:0,res:[],flames:3,boarded:0};resume()}else menu()}
 // tonight's blocks go to the graphics card before they are needed
 function warm(){const f=new Set(N.cases.flatMap(k=>[k.ghost?beastFile(k.beast):null,'p_'+k.f.id+'.webp']));for(const n of ['g27','hands','sink','h1','h2','h3','e1','e2'])f.add(n+'.webp');f.delete(null);for(const n of f)loadMap(n);loadMap.ready().then(async()=>{for(const n of f){Press.renderer.initTexture(loadMap(n));await new Promise(r=>setTimeout(r,50))}})}
 function* night(from){
  if(!from&&!N.again&&(!Save.d.read||N.o.story)){dark=1;Sound.theme('night',{gain:.88,fade:.4,again:true});yield* tale(TALE.open);Save.d.read=true;Save.put()}
  mode='play';UI.B.dataset.mode='play';darkTo=0;In.haul=false;
  if(!from)st.sea.h=.85;
  for(let i=from;i<12;i++){const k=N.cases[i];if(i%3===0)yield* watch(k.w);yield* rope(k);if(N.flames<=0){yield* gutter();return}L.on=1;darkTo=0;yield .3}
  yield* finale()}
 function* gutter(){mode='dead';UI.B.dataset.mode='dead';sheet(0);stop(stormK);UI.hush();clear();fogUI(false);L.on=0;st.fog=0;st.rain=0;st.flash=0;darkTo=0;darkK=4;Sound.heart(46,.7);yield 1.1;st.crowd=1;Crowd.u.come.value=.1;yield* tween(1.2,q=>{Crowd.u.eyesOn.value=q});for(let i=0;i<4;i++)go((function*(){yield i*.9;Sound.whisper([[-1,.9,-.4],[1,.9,-.4],[.7,1.1,1],[-.7,1.1,1]][i],.8)})());yield* tween(3.8,q=>{Crowd.u.come.value=mix(.1,1,q*q)});
  // out there every eye shuts at once. the ones to be afraid of are already in the boat: you let them in yourself
  Sound.heart(0,0);Sound.duck(0,7,2);Crowd.u.eyesOn.value=0;st.crowd=0;yield 1.3;
  const came=N.cases.filter(k=>N.res[k.i]==='board').slice(-3).reverse(),F=[Stage.face,Stage.face2,Stage.face3],a=Press.cam.aspect,h=clamp(.80*a,.80,1.24),off=clamp(.95/a,.60,.74),here=[];
  for(const i of came.length>1?[1,2,0]:[0]){const g=came[i];if(!g)continue;const u=F[i].load(g.beast).u,x=[0,-off,off][i];for(const n of ['open','tear','glow','tilt','lit'])u[n].value=0;u.reveal.value=1;u.sway.value=.5;Object.assign(st.strike[i],{on:true,x,y:Math.min(i?.05:-.10,1.25*h*(i?.90:1)-1.02),h:h*(i?.90:1),rot:0,flip:false});here.push(u);Sound.foot([x*1.3,.05,.8],.75);Sound.hit('drop',.25,[x,.2,.7]);yield* tween(.45,q=>{u.lit.value=.66*q});yield .35}
  yield .9;Sound.hit('breath',.7,[0,1.2,.4],.7);yield* tween(1.0,q=>{here.forEach((u,n)=>{u.lit.value=.66*(1-q);u.glow.value=q;u.tilt.value=(n%2?-.26:.26)*q})});yield .7;st.strike.forEach(k=>{k.on=false});for(const u of here)u.glow.value=0;dark=darkTo=1;yield .5;ending('dead')}
 // ---------- the thirteenth rope
 const seatX=[0,.075,.16,.228,.302,.372,.428,.552,.634,.707,.778,.852,.94];
 function* finale(){
  stop(stormK);stormK=null;st.crowd=0;st.flash=0;fogUI(false);yield* between(3);go(weather(4,3.5));UI.rules([]);UI.now(4,'最后一根绳子');sheet(0);darkTo=0;darkK=2;Sound.heart(0,0);dread=.2;yield 1.2;yield* radio(RADIO.end);yield 1.2;L.flick=.8;Sound.duck(.05,4,3);yield* radio(RADIO.end2,{gap:.8});dread=.85;
  const w=Stage.wraith;w.load(27);w.u.open.value=0;w.u.glow.value=0;w.u.reveal.value=1;w.u.tilt.value=0;w.u.sway.value=.35;w.u.lit.value=0;w.mesh.visible=true;
  const k={i:12,w:4,self:true,ghost:true,f:{voice:'o',name:'',job:'',look:FOLK[6].look},side:.75,d:8.2,cold:1e9,tells:['breath','mirror'],mirror:'none',knocks:0,v:.3,v2:.3,load:1.0,beast:27,odd:'down'};
  place(k);s.vis=false;s.breath=false;R={k,f:k.f,phase:'seek',live:true,found:0,d:k.d,cold:1e9,strands:3,strain:0,over:null,pull:0,panic:0,rung:0,talkTill:0,saw:{},eye:{},rest:0};const me=R;pose=()=>w.stand(s.x,U.uH0.value+.02,-s.d-.03,1.18);
  yield()=>R.found>=1;yield()=>R.phase==='rail';R.live=false;st.me.reach=0;yield .9;yield speak('船家。',{mute:true,hold:.4})+.3;Sound.whisper([s.x,.5,-1.6],.8);const d=speak('你把自己，也拉上来了。',{mute:true,hold:.8});w.u.tilt.value=0;yield* tween(1.2,q=>{w.u.open.value=.35*q;w.u.lit.value=.8*q});yield Math.max(.2,d-1.3);
  // the lamp turns round
  UI.hush();show('now',0);Sound.theme(null,{fade:.05});Sound.duck(0,2.4,2);go(tween(.5,q=>{L.sx=q}));R.phase='gone';yield .25;yield Sound.entrance(0,3);shock=1;st.flash=Save.d.calm?.4:1;yield .12;dark=darkTo=1;st.flash=0;w.mesh.visible=false;pose=null;R=null;clear();Sound.muffle(.95);Sound.splash([0,1,0],.9,.6);yield 1.5;
  yield* water()}
 function* water(){
  mode='sea';UI.B.dataset.mode='sea';const W=st.water,up=N.saved.map(id=>FOLK.find(f=>f.id===id));
  Object.assign(W,{on:0,pitch:-.09,mirror:0,knock:0,hold:0,sink:.5,sway:0,yaw:0});const spots=[-1.42,.36,-.98,.70,1.42,-1.86,1.84],hs={chen:1.36,qiu:1.38,ding:1.26,mu:1.52,zhou:1.5,luo:1.54,shen:1.5,zheng:1.44};
  Bow.u.men.value.forEach((m,i)=>{const f=up[i];if(f)m.set(spots[i],hs[f.id]||1.42,f.shape,1);else m.set(0,0,0,0)});Bow.u.arm.value.fill(0);Bow.u.bell.value=0;st.sea.h=.72;st.sea.s=.28;st.rain=0;st.fog=0;Stage.flip('sea');Boat.st.strands=3;st.tension=.12;c.pitch=-.09;c.yaw=0;Stage.beneath.load(27);
  darkTo=0;darkK=1.6;yield .8;Sound.muffle(0);Sound.hit('breath',.5,[0,.4,-.2],.8);yield* tween(1.4,q=>{W.sink=.5*(1-q)});
  const at=i=>{const f=up[i%Math.max(1,up.length)],m=Bow.u.men.value[i%Math.max(1,up.length)];talkAt=f?new V3(m.x,m.y+.05,-W.dist):new V3(-.3,1.5,-W.dist);return f};
  const say=(i,t,o={})=>{const f=at(i);return speak(t,{kind:f?.voice||'m',p:[talkAt.x,1.4,-3.4],gain:.8,...o})};
  UI.notice('现在，在水里的是你。',3.4);yield 3.6;
  if(!up.length){yield .6;W.on=1;Sound.out();yield 2;UI.notice('船上没有人。',3);yield 3;yield* cutAway(3);yield* sinking();return}
  yield say(0,SAY.boat[0])+.3;W.on=1;Sound.out();yield 1.1;yield say(1,SAY.boat[1])+.4;yield say(2,'先别拉。敲钟。')+.2;
  Bow.u.bell.value=0;go((function*(){const t0=st.t;while(st.t-t0<2.6){Bow.u.bell.value=.55*S((st.t-t0)*9)*Math.exp(-(st.t-t0)*1.2);yield 0}Bow.u.bell.value=0})());Sound.bell([.95,1.1,-4.4]);yield .8;
  // now you are the one who has to answer
  In.knock=0;hands='knock';hint('knock');let last=0,n=0;const e=st.t+16;yield()=>{if(In.knock!==n){n=In.knock;last=st.t}return st.t>e||n>0&&st.t-last>1.25};hands=null;hint();
  yield say(3,n===3?'三下。':n===0?'……没有应。':UI.two(Math.min(10,n))+'下。')+.4;
  yield say(0,'看他嘴边。')+1.4;yield say(4,'……没有白气。')+.5;yield say(1,'照水里。');
  UI.hush();yield* tween(1.3,q=>{W.pitch=mix(-.09,-.34,q);W.mirror=q});Sound.hit('rv4',.6);yield 2.4;
  const p=Stage.card,u=p.u;p.load('g27.webp',2/3);if(st.narrow)p.place(0,-.02,Math.min(1.25,.70/Press.cam.aspect),'width');else p.place(0,-.12,1.22);u.on.value=1;u.lamp.value.set(.5,1.1,.05,0);u.cover.value=1;dark=.9;darkTo=0;p.show(true);Sound.duck(.1,2.4,2);const lk=go(tween(1.6,q=>u.lamp.value.set(.5,mix(1.05,.62,q),mix(.12,.72,q),0)));yield 1.5;talkAt=new V3(.9,1.4,-W.dist);UI.speech('是船家。',60,'plate');yield* page(1);UI.hush();stop(lk);const z=u.lamp.value.z;yield* tween(.3,q=>{u.lamp.value.z=z*(1-q)+.001});p.show(false);W.pitch=-.09;W.mirror=0;c.pitch=-.09;
  yield .5;yield say(2,'他早就不在了。')+.5;yield say(3,'第十三个，也是鬼。')+.4;yield say(5,'……割绳子吧。')+.2;yield* cutAway(1);yield 1.2;yield* cutAway(1);yield 1.0;
  yield say(0,'等一下。',{hold:.6})+.5;yield* twelve(up)}
 function* cutAway(n){for(let i=0;i<n;i++){const v=Stage.project(new V3(.02,.80,-st.water.dist+.2));Boat.st.strands--;stroke(3-Boat.st.strands,clamp(v.x/innerWidth,.1,.9),clamp(1-v.y/innerHeight,.2,.85),i===n-1&&Boat.st.strands<=0);c.kickY-=.02;st.tension=.6;st.water.sink=.10*(3-Boat.st.strands);yield .55}}
 // whoever you brought aboard tonight takes hold, and whoever you did not is a gap in the picture. only tonight's hands can lift you:
 // the register remembers every night, but what it adds comes after, and never instead
 function* twelve(up){
  const H=Stage.hands,u=H.u,all=Save.d.folk.length>=12;H.load('hands.webp',1.5,'hands_id.png').place(0,0,1.02,'cover');u.rag.value=0;u.who.value.fill(0);u.who.value[0]=1;u.who.value[13]=1;u.lamp.value.set(.5,.86,.02,0);u.on.value=1;u.cover.value=1;H.show(true);UI.hush();
  const spot=seat=>{const b=u.box.value;// their words are carved into the hull, right under the hands that hold on to it
   const px=x=>(b.x+(x*2-1)*b.z+1)/2*innerWidth,X=seatX[seat],w=clamp(innerWidth*.045,30,64),l=px(.36)-w,r=px(.60)+w;let x=px(X);if(x>l&&x<r)x=X<.5?l:r;return{x,y:(1-(b.y+(.415*2-1)*b.w))/2*innerHeight,hang:true,seat:true}};
  go(tween(1.6,q=>{u.lamp.value.set(.5,mix(.92,.55,q),mix(.05,1.5,q),0)}));yield 1.0;hint('hold');hands='hold';let G=1,pulled=0;const ghosts=[...N.wrong];
  const grip=go((function*(){for(;;){G=clamp(G+(In.haul?st.dt*.55:-st.dt*.15));u.shake.value=(1-G)*.5+(In.haul?.03:.10);st.tension=1;P.uWarp.value=(1-G)*1.2;yield 0}})());
  const order=[...up].sort(()=>Math.random()-.5),need=N.need;let i=0,panK=null;
  // on a narrow page the eye travels along the rail to whoever has just taken hold
  const pan=X=>{const b=u.box.value,lim=Math.max(0,b.z-1);if(lim<.12)return;const a=b.x,to=clamp(-(X*2-1)*b.z*.80,-lim,lim);stop(panK);panK=go(tween(.6,q=>{b.x=mix(a,to,q)}))};
  for(const f of order){pan(seatX[f.seat]);talkAt=()=>spot(f.seat);Sound.hit('rail',.55,[(seatX[f.seat]-.5)*3,1.2,-1]);Sound.hit('strand',.3,[0,1,-1],.6);buzz(24);c.shake=.3;go(tween(.45,q=>{u.who.value[f.seat]=q}));const d=speak(f.pull,{mute:true});Sound.choir(pulled);dread=Math.max(0,dread-.15);pulled++;i++;yield d+.1;
   if(ghosts.length&&(i%2===0||i===order.length)){const id=ghosts.shift(),g=FOLK.find(x=>x.id===id);G=Math.max(.05,G-.22);shock=.5;Sound.splash([0,.0,.2],.5,.5);UI.notice(g.name+'在水下，抓住了你的脚踝。',2.8);buzz([40,30,40]);yield 1.8}
   if(G<=.02)break}
  // on some later night, all of them have been aboard at least once
  const enough=pulled>=need;
  if(all&&enough&&G>.02){UI.hush();yield .4;if(up.length<12){UI.notice('前几夜救过的人，也伸出了手。',3.4);yield 1.2}for(const f of FOLK)if(!up.includes(f)){Sound.hit('rail',.4,[(seatX[f.seat]-.5)*3,1.2,-1]);go(tween(.5,q=>{u.who.value[f.seat]=q}));Sound.choir(pulled);pulled++;yield .34}yield .6}
  hint();hands=null;stop(grip);talkAt=null;pan(.5);const ok=G>.02&&enough;P.uWarp.value=0;u.shake.value=.04;
  if(ok){Sound.duck(.0,1.2,3);Sound.hit('creak',.7,[0,1,-1]);yield* tween(1.5,q=>{u.box.value.z*=1+st.dt*.35;u.box.value.w*=1+st.dt*.35});N.full=all;if(all)Save.d.full=true;UI.hush();Sound.choirOut(7);Sound.theme('dawn',{gain:.74,fade:1.5});yield* tale(TALE.dawn);ending(all?'full':'dawn');yield .8;H.show(false)}
  else{Sound.choirOut(1.6,true);UI.notice(G<=.02?'你松手了。':'船上的人不够，拉不动。',3);yield 2;Boat.st.strands=1;stroke(3,.5,.62,true);yield .16;H.show(false);yield* sinking()}}
 function* sinking(){mode='sunk';UI.B.dataset.mode='sunk';dark=darkTo=1;Sound.muffle(.9);Sound.splash([0,1,-.3],1,.5);hint();UI.hush();talkAt=null;yield 1.6;const H=Stage.hands,u=H.u,sink=()=>{H.load('sink.webp',1.5).place(0,0,1.02,'cover');u.rag.value=0;u.on.value=1;u.shake.value=0;u.lamp.value.set(.5,.95,.02,0);H.show(true)};sink();dark=darkTo=0;P.uWarp.value=.8;yield* tween(3.4,q=>{u.lamp.value.set(.5,mix(.95,.5,q),mix(.05,1.25,q),0)});yield .8;P.uWarp.value=0;yield* tale(TALE.sunk);sink();P.uWarp.value=.8;go(tween(1.6,q=>{u.lamp.value.set(.5,mix(.95,.5,q),mix(.05,1.25,q),0)}));ending('sunk')}
 // the last bell from which this night can still be won. going back to a lost cause would be cruel, and dull
 function comeback(){const hope=k=>k.saved.length+N.cases.slice(k.i).filter(c=>!c.ghost).length>=N.need;let w=N.checks.length-1;while(w>0&&!hope(N.checks[w]))w--;if(N.checks[w])N.check=N.checks[w]}
 function ending(kind){
  if(kind==='dead'||kind==='sunk')comeback();sheet(0);UI.B.dataset.mode='end';mode='end';Save.d.runs++;const good=kind==='dawn'||kind==='full';if(good)Save.d.wins++;if(N.o.daily)Save.d.daily[N.o.daily]={k:kind,s:N.saved.length};Save.put();End.show(kind,N);if(good){Sound.muffle(0);Sound.heart(0,0);dread=0}
  // lost: the same tune, from the bottom of the sea
  else go((function*(){yield 2.4;Sound.theme('night',{gain:.42,fade:5,rate:.5,lp:900,far:.6})})())}
 // ---------- the menu is the sea itself, already waiting
 function menu(){reset();N=null;mode='menu';UI.B.dataset.mode='menu';Object.assign(s,BASE,{vis:false,d:4.9,x:clamp(Press.cam.aspect/1.35,.3,1)*.55,breath:false,mirror:'none'});st.roped=true;Boat.home();Boat.st.coil=.35;Stage.step(1e-4);Boat.reset(Stage.ringTie);L.flames=3;L.on=1;c.follow=.15;st.sea.h=.95;st.sea.s=.3;st.rain=0;st.fog=0;st.wind=.12;st.tension=.12;dark=1;darkTo=0;darkK=1.3;dread=.12;Sound.heart(0,0);Sound.theme('night',{gain:.55,fade:1.2});show('menu',1);End.menu()}
 // ---------- what the page says about the rope in your hands
 const W0=WAVES[0];
 function hud(){
  if(!R||R.phase==='gone'||R.k.self){UI.swell(null);UI.B.classList.remove('peek');return}
  const W=WATCH[R.k.w],edge=.10+.90*HOT/W.rough;
  UI.swell(edge<1&&(R.phase==='haul'||R.phase==='seek')?W0[0]*s.x-W0[1]*s.d+W0[3]*st.t+W0[4]:null,edge,!!R.hot,R.strain,R.strands);
  UI.keys(hand,R.phase==='rail'?R.pull:0,R.over?0:R.cuts||0);
  // while the lamp is on the water in front of them, nothing is printed there
  const rp=Stage.project(new V3(s.x,.05,-s.d));UI.B.classList.toggle('peek',R.phase==='haul'&&!In.haul&&R.d<5.9&&(L.sy+1)/2*innerHeight>rp.y&&Math.abs((L.sx+1)/2*innerWidth-rp.x)<innerHeight*.3)}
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
   if(R&&R.phase!=='gone'){work(dt);if(R&&!R.k.self)look(dt)}act(dt);if(Boat.st.free>0){Boat.st.free=Math.max(0,Boat.st.free-dt*.95);Boat.st.ang-=30*Boat.st.free*Boat.st.free*dt}
   tick(dt);Stage.step(dt);pose?.();hud()}
  st.water.knock=damp(st.water.knock,0,13,real);
  // printing accidents
  slash=Math.max(0,slash-(freeze>0?0:real/.10));P.uCut.value.w=slash;dark=damp(dark,darkTo,darkK,real);P.uDark.value=clamp(dark);shock=damp(shock,0,7,real);P.uShock.value=shock>.03?shock*(Save.d.calm?.4:1):0;invT=Math.max(0,invT-real);P.uInv.value=invT>0?1:0;P.uReg.value.set(2+c.shake*5,-1.5-c.shake*3);
  // fear keeps its own time
  const near=R&&R.phase!=='gone'?soft(6,1.9,R.d):0,dr=clamp(dread+near*.22+(R?.phase==='climb'?.5:0));if(mode==='play'&&R)Sound.heart(58+38*near+(R.phase==='rail'?14:0)+(R.phase==='climb'?46:0),R.phase==='gone'?0:clamp(near*.42+(R.phase==='rail'?.16:0)+(dread-.3)*.3,0,.75));
  Boat.pilot.value=damp(Boat.pilot.value,radioOn,18,real);Sound.update(real,{st,dread:mode==='end'?0:dr,radio:radioOn,yaw:c.yaw,listen:!!(R&&R.answering),cold:R&&R.live&&!R.k.ghost&&R.phase!=='seek'&&R.d<4.6?clamp(1.2-R.cold/R.k.cold):0,at:[s.x,.35,-s.d]});
  let at=null,off=0;if(talkAt){at=typeof talkAt==='function'?talkAt():{...Stage.project(talkAt),gap:34}}else if(s.on){at=Stage.project(Stage.headW);const a=Stage.project(Stage.mouthW);const w=Stage.project(new V3(s.x+.60,.3,-s.d+.1)).x-Stage.project(new V3(s.x,.3,-s.d+.1)).x;at={x:at.x,y:a.y,top:at.y,gap:Math.max(34,w)};if(k_self())at={...Stage.project(new V3(s.x,.62,-s.d)),top:0,gap:clamp(innerHeight*.62/Math.max(1.6,s.d),40,300)};if(R&&R.phase==='seek'&&R.found<.5)off=s.x<0?-1:1}UI.follow(dt,at||{x:innerWidth/2,y:innerHeight/2},off);
  Press.frame();
  // keep it smooth on weaker machines: print a smaller plate, but only for as long as that really helps
  avg=mix(avg,real*1000,.05);if(++nf>110){nf=0;const q=Press.quality;if(step&&avg>step.avg*.93){Press.setQuality(step.q);step=null;settled=true}else{step=null;if(!settled&&avg>19.5&&q>.5){step={q,avg};Press.setQuality(Math.max(.5,q*.80))}}}}
 const k_self=()=>!!(R&&R.k.self);
 function pause(v){if(v===paused||!['play','sea'].includes(mode))return;paused=v;In.haul=false;if(v)Book.rest(UI.known);show('pause',v);Sound.hush(v);if(!v)last=performance.now()}
 function knockSelf(){if(hands!=='knock')return false;In.knock++;st.water.knock=1;Sound.knock([.2,.1,-.5],1.1);UI.notice('咚'.repeat(Math.min(9,In.knock)),1.6);U.uRip.value[In.knock%5].set(0,-.55,0,0);buzz(20);c.kickY-=.006;return true}
 return{start,resume,menu,frame,cut,ring,pause,knockSelf,plan,skip(){if(mode==='tale')skipped=true},story(){reset();N=null;dark=1;Sound.theme('night',{gain:.88,fade:.4,again:true});main=go((function*(){yield* tale(TALE.open);menu()})())},get mode(){return mode},set mode(v){mode=v},get paused(){return paused},get R(){return R},get N(){return N},get hands(){return hands},get hand(){return hand},_:{co,go,tween,haunted,finale,water,twelve,sinking,strike,verdict,unmask,tale,set(o){if('R'in o)R=o.R;if('N'in o)N=o.N;if('dark'in o)dark=darkTo=o.dark}}}
})();
