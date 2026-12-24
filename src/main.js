// Hands: mouse, keys, fingers. And the moment before the first wave.
(()=>{
 const {$,B,show}=UI,c=Press.renderer.domElement,D=Save.d;$('sea').append(c);
 const size=()=>Stage.resize(innerWidth,innerHeight,devicePixelRatio||1);addEventListener('resize',size);size();Sound.music(D.music!==false);
 const lampTo=(x,y)=>{In.x=clamp(x/innerWidth*2-1,-1,1);In.y=clamp(y/innerHeight*2-1,-1,1);In.moved=1};
 const cur=$('cur');let finger=null;
 const overBell=(x,y)=>{if(Game.mode!=='play')return false;const b=Stage.project(new V3().copy(Boat.bellG.position).add(new V3(0,-.045*Boat.bellG.scale.y,0)));return Math.hypot(b.x-x,(b.y-y)*.8)<Math.min(46,innerHeight*.055)};
 const wake=()=>{Sound.toggle(D.sound);Sound.start()};
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'){if(e.pointerId===finger)lampTo(e.clientX,e.clientY-68);return}
  lampTo(e.clientX,e.clientY);cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;B.classList.toggle('bell',overBell(e.clientX,e.clientY))});
 c.addEventListener('pointerdown',e=>{e.preventDefault();wake();document.activeElement?.blur?.();document.querySelectorAll('.rule.open').forEach(x=>x.classList.remove('open'));
  if(e.pointerType==='touch'){B.classList.add('touch');if(finger===null){finger=e.pointerId;lampTo(e.clientX,e.clientY-68)}In.tap++;return}
  B.classList.remove('touch');lampTo(e.clientX,e.clientY);
  if(e.button===2){Game.ring();return}if(e.button)return;
  if(Game.hands==='knock'){Game.knockSelf();return}if(Game.hands==='hold'){In.haul=true;return}
  if(!B.classList.contains('sheet')&&overBell(e.clientX,e.clientY)){Game.ring();return}if(!Game.cut())In.tap++});
 const lift=e=>{if(e.pointerId===finger)finger=null;if(e.pointerType!=='touch'&&!In.keys.has('Space'))In.haul=false};
 addEventListener('pointerup',lift);addEventListener('pointercancel',lift);addEventListener('contextmenu',e=>e.preventDefault());
 // a finger on the sea must not scroll or zoom the page. but stopping a touch also stops the click that follows it, so everything that waits for a click is let through
 for(const ev of ['touchstart','touchmove','gesturestart'])document.addEventListener(ev,e=>{if(!e.target.closest?.('#menu,#book,#end,#pause,#halt,#skip,#rules'))e.preventDefault()},{passive:false});
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code,m=Game.mode,busy=['play','sea','dead','sunk','tale'].includes(m);
  if(k==='Escape'||k==='KeyP'){if($('book').classList.contains('on'))Book.shut();else if(m==='tale'){if(k==='Escape')Game.skip()}else Game.pause(!Game.paused);e.preventDefault();return}
  if(k==='KeyM'){Book.set('sound');return}if(!busy||Game.paused)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault();In.keys.add(k);if(e.repeat)return;
  if(k==='Space'){In.haul=true;In.tap++;if(Game.hands==='knock')Game.knockSelf()}else if(k==='Enter')In.tap++;else if(k==='KeyE')Game.ring();else if(k==='KeyX')Game.cut()});
 addEventListener('keyup',e=>{In.keys.delete(e.code);if(e.code==='Space')In.haul=false});
 const away=()=>{In.keys.clear();In.haul=false;finger=null;Game.pause(true)};addEventListener('blur',away);document.addEventListener('visibilitychange',()=>{if(document.hidden){away();Sound.rest(true)}else if(!Game.paused)Sound.rest(false)});
 // three words for a thumb
 const press=(id,down,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake();b.classList.add('down');down();try{b.setPointerCapture(e.pointerId)}catch{}});const off=()=>{b.classList.remove('down');up?.()};b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off)};
 press('tHaul',()=>{In.tap++;if(Game.hands==='knock')Game.knockSelf();else In.haul=true},()=>{In.haul=false});press('tCut',()=>{if(!Game.cut())In.tap++});press('tBell',()=>Game.ring());
 $('halt').onclick=()=>Game.pause(true);$('skip').onclick=()=>Game.skip();
 setInterval(()=>{const h=Game.hands,w=Game.hand,t=Game.mode==='sea'?(h==='knock'?'敲':'拉'):w[0]==='先'?'等':w[0],e=$('tHaul');if(e.textContent!==t)e.textContent=t;e.classList.toggle('let',t==='松'||t==='等');B.classList.toggle('one',Game.mode==='sea');B.classList.toggle('idle',Game.mode==='sea'&&!h);B.classList.toggle('slack',Game.mode==='play'&&!Game.R?.live)},140);
 if(matchMedia('(pointer:coarse)').matches)B.classList.add('touch');
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();UI.notice('画面断开了，正在重新接上。',9);setTimeout(()=>location.reload(),1200)});
 // cut every block once behind the curtain, so nothing stutters when it matters
 function rehearse(){
  const s=Stage.st,vis=[Stage.wraith.mesh,Stage.face.mesh,Stage.face2.mesh,Stage.beneath.mesh,Stage.card.mesh,Stage.hands.mesh,Bow.mesh,Crowd.mesh,...Stage.puffs.map(p=>p.o)];
  for(const f of FOLK)Stage.one.dress(f.look);Stage.wraith.load(27);Stage.face.load(27);Stage.face2.load(27);Stage.beneath.load(27);Stage.card.load('p_lin.webp',.8);Stage.hands.load('hands.webp',1.5,'hands_id.png');
  Object.assign(s.sub,{on:true,vis:true,d:4,hands:1});s.roped=true;s.rain=.5;s.flash=.5;s.crowd=1;Stage.step(.016);vis.forEach(m=>m.visible=true);Press.frame();vis.forEach(m=>m.visible=false);s.sub.hands=0;s.rain=0;s.flash=0;s.crowd=0
 }
 $('tBie').src=asset('t_bie.webp');$('tLa').src=asset('t_la.webp');
 setTimeout(async()=>{rehearse();await Promise.race([loadMap.ready(),new Promise(r=>setTimeout(r,6000))]);for(const n of ['skin_o1.webp'])loadMap(n);Game.menu();requestAnimationFrame(Game.frame);show('boot',0);$('boot').classList.add('gone')},30);
})();
