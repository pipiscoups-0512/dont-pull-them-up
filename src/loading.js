// This controller is placed ahead of all large resources so the HTML parser can report progress offline as well.
const Ferry=(()=>{
 const el=id=>document.getElementById(id),root=el('crossing'),line=el('cord'),number=el('ratio'),message=el('phaseText'),retry=el('again');
 const canvas=el('drizzle'),ctx=canvas.getContext('2d'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const items=[],total=__PAYLOAD_BYTES__;
 let bytes=0,goal=0,shown=0,last=-1,ready=false,completed=false,failed=false,raf=0,stamp=performance.now(),changed=stamp;
 const resize=()=>{canvas.width=Math.min(1920,innerWidth);canvas.height=innerHeight};
 resize();window.addEventListener('resize',resize);
 const drops=Array.from({length:156},()=>[Math.random(),Math.random(),Math.random()]);
 function rain(now){
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='#c7dcd8';ctx.lineWidth=.8;const time=now/1000;
  for(const [a,b,c] of drops){
   const y=(b*h+time*(250+435*c))%h;
   const x=(a*w-y*.18+w)%w;
   ctx.globalAlpha=(.035+.14*c)*Math.max(0,1-y/h*1.12);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1.6-2.2*c,y+9+12*c);ctx.stroke()
  }
 }
 function mark(n){
  if(failed||completed)return;
  goal=Math.max(goal,n);changed=performance.now();
 }
 function take(i,blob){
  items[i]=(items[i]||'')+blob;bytes+=blob.length;
  mark(85*bytes/total);
  document.currentScript?.remove();
 }
 const label=p=>p<85?'正在载入':p<87?'准备声音':p<96?'载入画面与声音':p<100?'准备出航':'准备就绪';
 function fail(reason){
  if(failed||completed)return;
  failed=true;cancelAnimationFrame(raf);root.classList.add('failed');
  message.textContent=reason;retry.hidden=false;retry.onclick=()=>location.reload()
 }
 function tick(now){
  if(failed||completed)return;
  if(motion)rain(now);
  // Smooth a local file's burst of already-received data for the preview. Never forecast bytes.
  const rate=location.protocol==='file:'&&motion ? .043 : .38;
  shown=Math.min(goal,shown+Math.min(90,Math.max(0,now-stamp))*rate);stamp=now;
  const current=Math.floor(shown);
  if(last!==current){
   line.style.width=shown+'%';number.textContent=current+'%';
   line.parentElement.setAttribute('aria-valuenow',String(current));last=current;
  }
  const idle=now-changed>12000&&!ready;
  const text=idle?'载入较慢，请稍候':label(current);
  if(message.textContent!==text)message.textContent=text;
  retry.hidden=!(idle&&now-changed>24000);
  if(ready&&current===100){
   completed=true;removeEventListener('error',onError);removeEventListener('resize',resize);
   setTimeout(()=>{
    document.body.classList.remove('embarking');root.classList.add('leaving');
    setTimeout(()=>root.remove(),420);
   },motion?180:0);
   return;
  }
  raf=requestAnimationFrame(tick)
 }
 const onError=()=>fail('载入中断，请重新载入');
 window.addEventListener('error',onError);
 retry.onclick=()=>location.reload();
 raf=requestAnimationFrame(tick);
 document.addEventListener('DOMContentLoaded',()=>{if(!started)fail('文件未载入完整，请重试')},{once:true});
 let started=false;
 async function launch(){
  started=true;
  if(bytes!==total){fail('资源不完整，请重试');return}
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  try{
   const cover=new Image();
   cover.src=items[0];el('cover').style.backgroundImage='url("'+cover.src+'")';
   const coverReady=cover.decode().then(()=>mark(86));
   coverReady.catch(()=>fail('封面未能载入，请重试'));
   const fontReady=document.fonts.load('50px Ink','别拉上来');
   await frame();await frame();
   if(typeof THREE==='undefined'||typeof startGame!=='function'||!el('start').onclick)throw Error('Missing game scripts');
   prepareDevice();
   let textures=[],decoded=0,expected=0;
   function done(){decoded++;mark(87+9*decoded/expected)}
   try{draw=createSea(textures)}catch(error){
    console.error(error);fail('海面初始化失败，请开启浏览器硬件加速');return
   }
   expected=textures.length+recordings.filter(Boolean).length;
   mark(87);
   await Promise.all([coverReady,fontReady,...textures.map(p=>p.then(done)),preloadAudio(done)]);
   mark(96);await frame();
   // Render a dry run behind the loader. No game session, RNG deck or score is created.
   const test={kind:'safe',tail:false,bad:false,faces:[8],seed:4,beast:0,tracker:0,span:7,times:[7,Infinity],n:1,saved:0,reveal:Infinity,cut:false};
   draw(test,0,0,-1,false);
   mark(98);await draw.whenPainted();await frame();
   if(!el('sea').querySelector('canvas'))throw Error('Missing first frame');
   items.length=0;
   screen='menu';prev=performance.now();requestAnimationFrame(loop);
   ready=true;mark(100)
  }catch(err){console.error(err);fail('资源载入失败，请重试')}
 }
 return {items,take,mark,launch}
})();
