// 0 left hook, 1 breach, 2 crawl, 3 swoop, 4 stagger, 5 snap, 6 right hook, 7 headlong
const finishStyle=id=>[0,3,2,6,1,5,4,7,2,1,6,4,3,5,7,0,4,5,5,1,4,3,0,7,6,2][id]??0;
const rain=$('rain'),r=rain.getContext('2d'),drops=Array.from({length:210},()=>[Math.random(),Math.random(),Math.random()]);
function sizeRain(){rain.width=innerWidth;rain.height=innerHeight}
sizeRain();addEventListener('resize',sizeRain);
const grit=document.createElement('canvas');grit.width=grit.height=190;let gc=grit.getContext('2d'),pixels=gc.createImageData(190,190);
for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*180;pixels.data[i+3]=120}
gc.putImageData(pixels,0,0);$('grain').style.backgroundImage='url('+grit.toDataURL()+')';
function rainFrame(t){
 let w=rain.width,h=rain.height;r.clearRect(0,0,w,h);r.strokeStyle='#c2dfed';r.lineWidth=.85
 for(let [a,b,c] of drops){let x=((a-t*.13*(1+c)/w*1000)%1+1)%1*w,y=(b+t*.65*(1+c))%1*h;r.globalAlpha=.045+c*.15;r.beginPath();r.moveTo(x,y);r.lineTo(x-3-c*5,y+9+c*17);r.stroke()}
}
let hard=false,unlocked=false,draw,screen='menu',stage='idle',seq=[],idx=0,score=0,loss=0,stats=[],t=0,at=0,event=null,world=0,prev=0,stamp=0,alerted=false,fastest=9,runCount=0;
function getBest(){try{return JSON.parse(localStorage.getItem('night.rescue.v1'))||0}catch{return 0}}
function record(){let best=getBest();$('hard').hidden=!unlocked&&best<10;$('record').textContent=best?'最佳返航  '+pad(best)+' / 12':'任务目标　救回 10 人'}
record();
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(0,i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// The old painted cast, grouped by silhouette. Deal one of each before repeating a family.
const revenants=[
 '缚目新娘','纸花新娘','旧潜水衣','白衣水魅','长口饿鬼','额符尸','笑面纸偶','藤壶客',
 '锯齿水尸','青衣戏伶','阴差','覆面纸钱','夜傩','白无常','提灯蓑衣','瓷面水鬼',
 '河婆','笑嫁娘','守灵人','水草缠身','红帐新娘','仰面溺尸','掩面哭丧','摇铃道士',
 '折颈婆婆','赤面镇煞','抓发水魅','缚腕船夫'
];
const kin=[[0,1,17,20],[2,7,19],[3,22,26],[4,8,21],[5,11],[6,15],[9,13],[10,18,23],[12,25],[14,27],[16,24]];
const voices=[7,7,2,7,2,0,6,2,2,3,0,5,1,5,5,5,4,6,0,2,7,2,7,0,4,1,3,0];
const familyOf=id=>kin.findIndex(group=>group.includes(id));
const recent12=[];
function remember12(e){
 if(e.kind==='hand'||e.kind==='empty')return;
 recent12.push(e.beast);if(recent12.length>12)recent12.shift();
}
function deal12(){
 const order=shuffle(kin.map((_,i)=>i));
 let lastVoice=-1,previous=-1,used=new Set(),heard=new Set();
 return function(kind){
  if(kind==='hand'||kind==='empty')return -1;
  const choices=order.flatMap((k,j)=>kin[k].filter(n=>!used.has(n)).map(n=>{
    // Let ceremonial apparitions enter during storms and late ambushes more often.
    const ritual=n>=20, preferred=kind==='stormtail'||kind==='ambush';
    let rank=(voices[n]===lastVoice?15:0)+(heard.has(voices[n])?6:0)+(finishStyle(n)===previous?5:0);
    if(recent12.includes(n))rank+=11;
    if(recent12.slice(-3).some(id=>familyOf(id)===k))rank+=7;
    if(ritual&&!preferred)rank+=.88;
    if(used.size<3&&[0,1,5,6,9,11,12,13,14,17,23,25].includes(n))rank-=1.7;
    return {j,n,rank:rank+Math.random()*6};
  }));
  const {n,j}=choices.sort((a,b)=>a.rank-b.rank)[0];
  order.splice(j,1);used.add(n);previous=finishStyle(n);lastVoice=voices[n];heard.add(lastVoice);return n
 }
}

// Four survivors and one claw encounter per watch. A two-person rescue counts twice.
const hazards16={
 safe:'rescue',drift:'rescue',storm:'rescue',two:'rescue',
 tail:'chase',stormtail:'chase',ambush:'chase',
 hand:'claw',empty:'claw',
 mask:'turn',turn:'turn',mixed:'turn',rush:'turn',bait:'turn'
};
const double16=kind=>kind==='two'||kind==='mixed';
const outage16=kind=>['storm','stormtail','rush'].includes(kind);
function rounds16(){
 const claws=shuffle(['hand','hand','empty']);
 const solo=shuffle(['drift','storm']);
 const turns=shuffle(['turn','bait','rush']);
 const hunts=shuffle(['tail','ambush','stormtail']);
 const groups=[
  ['safe','mask','tail',claws.pop(),solo.pop(),'stormtail'],
  ...shuffle([
   ['safe',solo.pop(),hunts.pop(),'mixed',turns.pop(),claws.pop()],
   ['two',...hunts,...turns,claws.pop()]
  ])
 ];
 const deck=[],types=[];
 // Search only within the current six. Check the joins too, so streaks
 // cannot build up at the end of one watch and the start of another.
 function fill(i){
  if(i===18)return true;
  const pool=groups[Math.floor(i/6)];
  for(const k of shuffle(pool.slice())){
   const type=hazards16[k],prev=deck[i-1];
   if(!hard&&i<(runCount<=1?3:1)&&k!==['safe','mask','tail'][i])continue;
   if(!hard&&i===17&&type!=='chase')continue;
   if(type===types[i-1]||double16(k)&&deck.slice(-2).some(double16))continue;
   if(outage16(k)&&outage16(prev))continue;
   if(type==='claw'&&types.slice(-3).includes(type))continue;
   if(i>=5&&['rescue','chase','turn'].some(x=>x!==type&&!types.slice(-5).includes(x)))continue;
   pool.splice(pool.indexOf(k),1);deck.push(k);types.push(type);
   if(fill(i+1))return true;
   pool.push(k);deck.pop();types.pop();
  }
  return false;
 }
 if(!fill(0))throw Error('Invalid rescue schedule');
 return deck;
}
// All three chase events share the same real-time interval in both modes.
const chaseMs=580;
function plan(){
 const deck=rounds16();
 let cast=shuffle(Array.from({length:19},(_,i)=>i));
 // Include different responses in the opening group without signalling who is safe.
 const openers=[[0,4,8,13,17],[1,2,5,10],[3,9,15]].map(pool=>cast.splice(cast.findIndex(id=>pool.includes(id)),1)[0]);
 cast.push(...shuffle([...openers,cast.pop()]));
 const evil=deal12();
 const flickerRound=Math.random()<.64?deck.indexOf('bait'):-1;
 return deck.map((kind,i)=>{
 const type=hazards16[kind],bad=type==='turn'||type==='claw',tail=type==='chase';
 const n=kind==='two'?2:kind==='mixed'?1:bad?0:1;
 let span=rand(6.6,7.6)-i*.12+(kind==='two'||kind==='mixed'?1:0);
 if(i===0)span=runCount>1?4.6:6.6;
 if(i===1)span=runCount>1?5.1:6.1;
 if(i===2)span=6.7;
 if(hard)span=rand(4.3,6.1)+(kind==='two'||kind==='mixed'?.95:0);
 span*=1.19;
 const w=tail?chaseMs/1000:0;
 const warning=hard?rand(.56,.72):i===1?1.38:i<10?rand(.87,1.09):rand(.63,.86);
 let reveal=tail?span-rand(2.4,3.55):bad?span-warning:Infinity;
 if(kind==='mixed')reveal=span-(hard?.62:i<10?.91:.71);
 if(kind==='stormtail')reveal=span*.536+.56;
 if(kind==='ambush')reveal=span-.48;
 if(['turn','bait'].includes(kind))reveal=span-Math.max(warning,hard?.8:1.05);
 if(kind==='empty')reveal=span-(hard?1.05:1.55);
 let first=kind==='two'||kind==='mixed'?span-1.36:span;
 let faces=kind==='empty'?[]:[cast.pop()];
 if(double16(kind))faces.push(cast.pop());
 let beast=(tail||bad)?evil(kind):0,tracker=beast;
 return {faces,beast,tracker,flicker:i===flickerRound,kind,bad,tail,span,n,reveal,window:w,times:[n?first:Infinity,n===2?span:Infinity],saved:0,cut:false,
 seed:Math.random()*7,storm:hard||outage16(kind),
 };
 })
}
const title=(a,b='',color='#fff')=>{$('toast').textContent=a;$('toast').style.color=color;$('tip').textContent=b};
const status=(a,c='white')=>{$('state').textContent=a;$('state').style.color=c};
const green='#83ffd0',red='#ff7054';
function sync(){
 $('score').textContent=pad(score);$('bars').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(stats[i]||'')+'"></i>').join('');
 $('phase').textContent=hard?'暴风夜 · 全员生还':idx<3?'初次搜救':idx<10?'外海搜救':idx===17?'最后信号':'风暴海域';
 $('round').textContent='收线　'+pad(idx+1)+' / '+seq.length;
}
function openingHint(e){
 // Never announce an impostor on the basis of the deck position.
 if(e.faces.length===2)return title('双人救生圈','两个人未必都能救，留意各自的举动。');
 if(!e.faces.length)return title('空救生圈','留意圈边的水面。');
 if(outage16(e.kind))return title('探照灯不稳','灯重新亮起时，留意水面。');
 if(hard)return title(idx===0?'暴风夜 · 救回全部 12 人':'');
 if(idx===0&&e.kind==='safe')return title('救回 10 人，平安返航','绞盘自动收线。正常人靠近时，等他上船。');
 if(idx<3&&e.kind==='mask')return title('观察落水者','靠近后若突然变脸，马上切绳。');
 if(idx<3&&e.tail)return title('留意身后的水面','遇到追击，等「已上船」亮起再切绳。');
 title(idx===seq.length-1?'最后一次收线':'');
}
function next(){
 $('hud').classList.remove('ready');
 event=seq[idx];t=0;at=0;stage='haul';alerted=false;
 $('cut').disabled=false;sync();status('绞盘收线中');
 openingHint(event);
}
function startGame(){
 try{if(!draw)draw=createSea()}catch(e){console.error(e);dialog('error','显示设备','无法启动海面','请使用开启了硬件加速的 Safari 或 Chrome 打开游戏。','返回主菜单');return}
 $('modal').hidden=true;$('hud').hidden=false;document.body.classList.add('playing');
 $('wound').style.opacity=0;$('sea').style.filter='';screen='play';audioStart();idx=0;runCount++;seq=plan();score=0;loss=0;stats=[];fastest=9;
 next();prev=performance.now();draw(event,world,0,-1,false)
}
function endHaul(cut){
 $('hud').classList.remove('ready');
 let e=event;e.cut=cut;
 let lost=e.n-e.saved;
 for(let i=0;i<lost;i++)stats.push('no');
 loss+=lost;at=0;stage='settle';$('cut').disabled=true;
 if(cut)snipSound();
 if(lost){title('错过 '+lost+' 人',e.tail?'切得太早，看到已上船再动手。':'绳子断了，还有人留在海里。',red);status('累计错过 '+loss+' 人',red)}
 else if(cut){
 let left=e.span+(e.tail?e.window:0)-t;if(alerted)fastest=Math.min(fastest,left);
 if(e.tail)title('救援成功 · 已切断','用时 '+Math.floor(e.reactionMs)+' 毫秒，距袭击只差 '+Math.ceil(chaseMs-e.reactionMs)+' 毫秒',green);
 else if(alerted)title(e.kind==='mixed'?'救援成功 · 已切断':'危险已解除','距袭击只差 '+Math.max(.01,left).toFixed(2)+' 秒',green);
 else title(e.saved?'已上船  +1':'绳索已切断','',e.saved?green:'#fff');
 status('绳索已切断')
 }else{title(e.saved===2?'两人都已上船':'已上船  +1','',green);status('寻找下一根绳索')}
 sync()
}
// The same deadline applies to frames, keyboard presses and pointer-downs.
function updateChase(now){
 const e=event;
 e.reactionMs=Math.max(0,now-e.readyAt);
 t=e.span+Math.min(chaseMs,e.reactionMs)/1000;
 if(e.reactionMs>=chaseMs){die();return false}
 return true
}
function snip(){
 if(screen!=='play'||stage!=='haul')return;
 if(event.tail&&event.saved&&!updateChase(performance.now()))return;
 endHaul(true)
}
const impact12=e=>[.188,.211,.216,.179,.206,.155,.188,.118][finishStyle(e.tail?e.tracker:e.beast)];
function die(){
 $('hud').classList.remove('ready');
 stage='death';at=0;event.struck=false;$('cut').disabled=true;title('');status('绞盘过载',red);
}
function transitionTime(e){return e.cut?1.66:1.28}
// The second power cut and the reveal use the exact same clock edge.
function outages(e){
 if(!outage16(e.kind))return [];
 const second=e.kind==='storm'?e.span*.536+.56:e.reveal;
 return [e.span*.29+.56,second];
}
function stormPulse(e,t){
 for(let light of outages(e)){
   const until=light-t;
   if(until>0&&until<.56)return clamp((.56-until)/.057);
 }
 return 0
}
function haulProgress(e,t){
 // The winch docks before the first boarding, including a mixed pair.
 const dock=(e.faces.length===2?e.times[0]:e.span)-.8;
 let p=clamp(t/dock);
 if(!outage16(e.kind))return p;
 let v=0;
 for(let light of outages(e)){let k=(light-.56)/dock;
  let len=.53/dock;
  v+=.091*(clamp((p-k-.09/dock)/(len*.62))-clamp((p-k+.16)/.16));
 }
 return clamp(p+v)
}
function step(dt){
 if(screen!=='play')return;
 let e=event,boarded=false;
 if(stage==='haul'&&e.tail&&e.saved){
  updateChase(performance.now());
 }else if(stage==='haul'){
 t+=dt;
 if(!e.cleared&&!alerted&&!e.saved&&t>2.65){e.cleared=true;title('')}
 if(t>=e.reveal&&!alerted){
 alerted=true;remember12(e);scareSound(e);
 if(e.kind==='mixed')title('第二个人变脸了！','立即切断绳索',red);
 else if(!hard&&idx<3&&e.kind==='mask')title('它不是人！','现在切断绳索',red);
 else if(!hard&&idx<3&&e.tail)title('别急着切！','等落水者上船',red);
 else title('');
 }
 while(e.saved<e.n&&t>=e.times[e.saved]){
 e.saved++;score++;stats.push('yes');sync();
 if(e.tail){
  // Discard the last approach frame's overshoot. Give the player the entire green interval.
  t=e.span;boarded=true;$('hud').classList.add('ready');
  title('已上船　快切绳！','',green);status('立即切断',green);
 }else{
  if(e.faces.length===2&&e.saved===1&&!alerted)title('第一人已上船  +1','留意圈里剩下的那个人。',green);
  else if(!alerted)title('已上船  +1','',green);
  if(e.kind==='mixed'||e.n>e.saved)status('绳索仍在受力','#ffc575');
 }
 }
 if(e.bad&&t>=e.span){die()}
 else if(!e.bad&&!e.tail&&t>=e.span){endHaul(false)}
 }else{
 at+=dt;
 if(stage==='settle'&&at>transitionTime(e)-.32&&!e.dismissed){title('');e.dismissed=true}
 if(stage==='settle'&&at>transitionTime(e)){
 if(loss>(hard?0:2)||idx===seq.length-1){finish(false);return}
 idx++;next();e=event
 }
 if(stage==='death'&&!e.struck&&at>=impact12(e)){e.struck=true;strikeSound()}
 if(stage==='death'&&at>2.04){finish(true);return}
 }
 let p=haulProgress(e,t);
 $('dist').textContent=e.cut?'— — m':p>=1?'船边':((1-p)*(1-.7*p)*11.5).toFixed(1)+' m';
 $('meter').firstElementChild.style.width=(100*p)+'%';
 $('wound').style.opacity=stage==='death'?clamp((at-.19)*.79):0;
 $('sea').style.filter=stage==='death'?'brightness('+clamp(1.45-at*1.28,0,1)+')':'brightness('+(1-stormPulse(e,t)*(stage==='haul'?1:clamp(1-at*3)))+')';
 draw(e,world,t,stage==='haul'?-1:at,stage==='death',seq[idx+1]);
 if(boarded)e.readyAt=performance.now()
}
function dialog(name,label,h,body,ok,back=false){
 screen=name;syncAudio();$('modal').hidden=false;$('tag').textContent=label;$('heading').textContent=h;$('info').innerHTML=body;
 $('confirm').textContent=ok;$('back').hidden=!back;stamp=performance.now()
}
function finish(dead){
 let win=!dead&&score>=(hard?12:10);if(win)unlocked=true;
 if(win&&score>getBest())try{localStorage.setItem('night.rescue.v1',score)}catch{}
 const tips={hand:'救生圈后有一只鬼手。看见多出来的手就切绳。',empty:'空圈在下沉。水下有东西攥着绳子。',mixed:'第一个人已经上船，第二个却变了脸。',turn:'它贴着水面露出了真面目。看见异变就切绳。',bait:event.flicker?'它会来回变脸。哪怕变回人样，也要马上切绳。':'它在靠近时现了原形，看到异变就切绳。',rush:'落水者在风雨里突然变了脸。'};
 const reason=event.tail?'追兵顺着绳索上了船。看见身后还有东西，等绿色「已上船」亮起就切绳。':tips[event.kind]||'落水者靠近时变了脸。下次一看见异变就切绳。';
 
 dialog('end',(hard?'暴风夜':'搜救记录')+'  /  第 '+pad(idx+1)+' 次收线',dead?'它上船了':score===12?'全员生还':win?'平安返航':'任务失败',
 '<div>救回 <b>'+score+' / 12</b> 人　错过 <b>'+loss+'</b> 人</div><div>'+(dead?reason:win?(score===12?'十二个人都在甲板上。电台里又传来了求救声。':'你带着幸存者驶出了风暴。还有 '+loss+' 人没能回来。'):hard?'暴风夜必须全员生还。绳子断了，还有人没上船。':'已有'+loss+'人未能获救。切绳前再确认一下救生圈。')+'</div>'+(win&&!hard?'<div><strong>已解锁「暴风夜」</strong>　回到主菜单即可挑战。</div>':'')+(fastest<9?'<div>最惊险的一次，距袭击只差 <em>'+fastest.toFixed(2)+' 秒</em>。</div>':''),'再来一局',true)
}
function home(){
 $('collection').hidden=true;document.body.classList.remove('collection');exhibit=null;
 hard=false;
 screen='menu';syncAudio();stage='idle';$('modal').hidden=true;$('hud').hidden=true;document.body.classList.remove('playing');$('wound').style.opacity=0;$('sea').style.filter='';record()
}
function pause(){
 if(screen!=='play'||stage==='death')return;
 const ready=stage==='haul'&&event.tail&&event.saved;
 if(ready){
  event.pausedAt=performance.now();
  if(!updateChase(event.pausedAt))return;
 }
 const tip=ready?'落水者已上船，继续后立即切绳。':'遇到追击，等人上船再切断绳索。';
 dialog('pause','救援暂停','暂停收线','已救回 <b>'+score+' 人</b>，错过 <b>'+loss+' 人</b>。<br>'+tip,'继续救援',true)
}
function resume(){
 screen='play';$('modal').hidden=true;audioStart();prev=performance.now();
 if(event.pausedAt!=null){event.readyAt+=prev-event.pausedAt;event.pausedAt=null}
}
$('manual').onclick=()=>dialog('help','CH. 16  /  搜救规程','救援手册',
 '<div>共 18 次收线，救回至少 <b>10 / 12 人</b> 才能返航。错过 3 人或怪物上船，任务失败。</div><div><b>正常落水者</b>　等待绞盘自动把人拉上船。可能有两个人。</div><div><strong>冒牌货</strong>　看到鬼脸、白瞳或多出来的手，点「切断绳索」或按空格。</div><div><em>身后有追兵</em>　绿色「已上船」亮起后，立即切绳。你有 <b>0.58 秒</b>。</div><div class="sources">海浪录音取自 <a href="https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg" target="_blank" rel="noopener">Luftrum</a>（<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>），经剪辑、降调和循环处理。割绳录音取自 <a href="https://freesound.org/people/wjauch/sounds/853124/" target="_blank" rel="noopener">wjauch</a>（CC0）。</div>','开始救援',true);
$('hard').onclick=()=>dialog('storm','进阶挑战  /  暴风夜','一个都不能少','救回全部 <b>12 人</b>。每段搜救的顺序都会打乱。探照灯时明时暗，遇到追击，人上船后只有 <strong>0.58 秒</strong> 可以切绳。','开始挑战',true);
$('start').onclick=startGame;$('back').onclick=home;$('stop').onclick=pause;
$('confirm').onclick=()=>{if(screen==='pause')resume();else if(screen==='error')home();else if(screen!=='end'||performance.now()-stamp>380){if(screen==='storm')hard=true;startGame()}};
$('sound').onclick=()=>{muted=!muted;audioStart();$('sound').querySelector('use').setAttribute('href',muted?'#mute':'#audio');$('sound').title=muted?'打开声音':'关闭声音'};
if(!document.fullscreenEnabled)$('expand').hidden=true;
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
$('cut').onpointerdown=e=>{if(e.button===0){e.preventDefault();snip()}};$('cut').onclick=e=>{if(!e.detail)snip()};
addEventListener('keydown',e=>{
 if(e.code==='Space'&&screen==='play'){e.preventDefault();if(!e.repeat)snip()}
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){if(screen==='play')pause();else if(screen==='pause')resume();else if(screen==='help'||screen==='storm')home()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(screen==='reel')exhibit12();else pause()}syncAudio()});
function loop(now){
 let dt=clamp((now-prev)/1000,0,.085);prev=now;
 if(screen!=='pause')world+=dt;
 rainFrame(world);if(showing())frame12(dt);else step(dt);audioLoop(world);
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
