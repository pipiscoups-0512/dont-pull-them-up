// 自动试玩：不画画面，几秒钟跑完一整夜，用来查卡死和报错。不会打包进游戏。
// 打开 index.html，在控制台里：
//   document.head.append(Object.assign(document.createElement('script'),{src:'tools/bot.js'}))
//   await wholeNight(5)                     种子 5，每一次都判断正确
//   await wholeNight(5,{mistake:.2})        每根绳子有两成机会判断错
//   await wholeNight(5,{},{hard:true})      鬼月
// 会清空本机的名册和水鬼谱；试完刷新页面。
window.Bot=(()=>{
 const raf=window.requestAnimationFrame,draw=Press.frame;let now=performance.now(),on=false;
 // the bot owns the clock: from here on a frame happens only when it asks for one
 const take=()=>{if(on)return;on=true;if(Game.paused)Game.pause(false);Game.pause=()=>{};window.requestAnimationFrame=f=>{if(f!==Game.frame)f(now);return 0};now=Math.max(now,performance.now())+100;Game.frame(now)};
 const log=[],cfg={react:.45,mistake:0,ring:true,cutGap:.26,lampSpeed:2.2,patience:1,at:3.6,eye:.35};let st={},seen=null;
 // a page is turned only once it says it can be
 const turn=dt=>{if(!document.getElementById('next').classList.contains('on')){st.wait=0;return}st.wait=(st.wait||0)+dt;if(st.wait>cfg.patience){In.tap++;st.wait=0}};
 function think(dt){
  const R=Game.R,S=Stage.st;
  if(Game.mode==='sea'){if(Game.hands==='knock'){st.k=(st.k||0)+dt;if(st.k>.5&&In.knock<3){st.k=0;Game.knockSelf()}}In.haul=Game.hands==='hold';turn(dt);return}
  if(!R||R.phase==='gone'){In.haul=false;turn(dt);return}
  if(seen!==R){seen=R;st={};log.push({i:R.k.i,who:R.f.name,ghost:R.k.ghost,tells:R.k.tells.join('+')})}
  const p=Stage.project(new V3(S.sub.x,.35,-S.sub.d)),tx=clamp(p.x/innerWidth*2-1,-.98,.98),ty=clamp(p.y/innerHeight*2-1,-.98,.98);
  // sweep the lamp to wherever the voice comes from
  if(R.phase==='seek'){st.s=(st.s||0)+dt;let gx=tx,gy=ty;if(st.s<.9){gx=S.sub.x<0?-.2:.2;gy=.1}const d=Math.hypot(gx-In.x,gy-In.y),k=Math.min(1,cfg.lampSpeed*dt/Math.max(d,1e-3));In.x+=(gx-In.x)*k;In.y+=(gy-In.y)*k;In.haul=false;return}
  In.x+=(tx-In.x)*Math.min(1,dt*4);In.y+=(ty-In.y)*Math.min(1,dt*4);
  if(cfg.ring&&!st.rang&&R.d<6.4){st.rang=1;Game.ring()}
  const says=st.say??=(Math.random()<cfg.mistake?!R.k.ghost:R.k.ghost);
  if(R.phase==='climb'||says&&R.d<cfg.at&&!(R.k.self&&R.tries>1)){In.haul=false;st.c=(st.c??0)+dt;if(st.c>(R.cuts?cfg.cutGap:cfg.react)){st.c=0;Game.cut()}return}
  if(R.phase==='rail'){In.haul=true;return}
  // let go on the crests, as late as somebody who has to see it first
  st.red=R.hot?(st.red||0)+dt:0;In.haul=!(st.red>cfg.eye)
 }
 function run(sec,o={}){take();Press.frame=()=>{};const dt=1/60;let t=0;while(t<sec){t+=dt;now+=dt*1000;if(o.bot!==false)think(dt);o.each?.(dt);Game.frame(now);if(o.until&&o.until())break}Press.frame=draw;draw();return+t.toFixed(2)}
 return{take,run,log,cfg}
})();
window.wholeNight=async(seed,cfg={},o={},runs=1)=>{
 Object.assign(Save.d,{runs,wins:runs,met:[],folk:[],read:true});for(const k in Save.d.learnt)delete Save.d.learnt[k];if(!o.teach)for(const k of ['lamp','swell',...RULES.map(r=>r.k)])Save.d.learnt[k]=1;Object.assign(Bot.cfg,{react:.45,mistake:0,ring:true,cutGap:.26,lampSpeed:2.2,patience:1,at:3.6,eye:.35},cfg);Bot.take();Bot.log.length=0;
 Game.start({seed,...o});const N=Game.N,t0=Stage.st.t;Bot.run(.2);
 for(let t=0;t<1500&&Game.mode!=='end';t+=60){Bot.run(60,{until:()=>Game.mode==='end'});await new Promise(r=>setTimeout(r))}
 return{seed,end:Game.mode==='end'?document.getElementById('end').dataset.kind:'卡住了：'+Game.mode,seconds:Math.round(Stage.st.t-t0),ropes:N.res.join(' '),saved:N.saved.length,wrong:N.wrong.length,lost:N.lost,flames:N.flames,errors:window.ERR||0}
};
