// Puts the actors in the water, keeps rope, winch, lamp and camera physically tied to each other.
const Stage=(()=>{
 const one=new Person(Press.afloat),third=new Print(Press.afloat),me=new Person(Press.boat),grip=new Person(Press.boat),ring=makeRing(Press.afloat);
 const wraith=new Print(Press.afloat),beneath=new Print(Press.afloat),face=new Print(Press.air,true),face2=new Print(Press.air,true),face3=new Print(Press.air,true),card=new Plate(60),hands=new Plate(61);card.u.rag.value=1;face.mesh.renderOrder=51;
 const cam=Press.cam,P=Press.post;
 // breath: a few curled gouges that only the lamp can show
 const puffs=[0,1,2,3].map(i=>{const u={life:{value:1},seed:{value:i*3.1},amt:{value:0}};const o=new T.Mesh(new T.PlaneGeometry(1,1),glMat(`varying vec2 st;varying vec3 wp;void main(){st=uv*2.-1.;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,`varying vec2 st;varying vec3 wp;uniform float life,seed,amt;const float PI_=3.14159;
 void main(){
  float light=min(1.,cone(wp)*1.6+uFlash+deckL(wp,vec3(0.,0.,1.)));if(light*amt<.12)discard;
  // the same curl the block-cutter puts at the corner of a living mouth
  vec2 p=st,o=vec2(-.94,-.30);float d=9.,wd=0.;for(int i=1;i<=16;i++){float t=float(i)/16.,k=smoothstep(.62,1.,t);vec2 q=vec2(-.94+1.62*t-.62*k*k,-.30+.40*t+.24*sin(t*7.2+seed-life*2.6)*t*(1.-.5*k)+.42*k);vec2 e=q-o;float h=clamp(dot(p-o,e)/dot(e,e),0.,1.),tt=t-(1.-h)/16.,r=length(p-o-e*h),w=.075*sin(PI_*clamp(tt*1.02,0.,1.))*(1.-.45*life)+.012;
   // drawn from the lips outward, held for a moment, then rubbed away where it hangs
   w*=smoothstep(life*4.2+.02,life*4.2-.22,tt);w*=1.-smoothstep(.55,1.,life)*.55;w*=smoothstep(life*2.6-1.75,life*2.6-1.45,ns(vec2(tt*15.+seed*3.,7.))+.35*tt);if(r-w<d){d=r-w;wd=w;}o=q;}
  if(wd<.008||d>.055)discard;gl_FragColor=vec4(mix(step(d,0.),step(0.,d),step(.5,uFog)),0.,1.,.30);}`,{side:T.DoubleSide,depthWrite:false,...OVER},u));o.frustumCulled=false;o.renderOrder=6;Press.world.add(o);o.visible=false;return{o,u,age:9}});
 let puffI=0;
 const st={t:0,dt:0,
  sub:{on:false,x:0,d:6,h:.135,lean:.16,yaw:0,sink:0,rigid:0,bobY:0,look:1,bank:0,pitchAdd:0,yawAdd:0,shiver:1,jaw:0,talk:0,blink:0,wave:0,grab:0,reach:0,limp:0,knock:0,knockSide:1,lift:0,liftZ:0,turn:0,breath:true,breathT:1.4,eyes:0,hands:0,mirror:'self',ringOn:true,ringTilt:0,spin:0,vis:true,twitch:0,cold:0},
  haulV:0,tension:0,strain:0,crest:0,rough:.5,roped:false,paid:0,
  cam:{x:0,y:1.28,z:.2,yaw:0,pitch:-.17,fov:38,base:38,gaze:null,gazeX:0,gazeD:3,shake:0,kickX:0,kickY:0,kickR:0,peer:0,roll:0,mode:'deck',follow:1,lean:0,leanTo:0,bob:1,bobY:0,bobP:0,aimP:null},
  lamp:{x:0,y:.35,z:-5,sx:0,sy:-.1,on:1,flames:3,flick:0,lost:[0,0,0],src:new V3(-.78,2.0,.30),jit:0,width:1,scripted:null},
  me:{crank:1,reach:0,target:new V3(),show:1},
  strike:[0,1,2].map(()=>({on:false,x:0,y:0,h:1,rot:0})),
  water:{dist:5.4,on:1,pitch:-.09,mirror:0,knock:0,hold:0,sink:0,sway:0,wide:.46,yaw:0},
  gripPose:{r:[.30,-.70,-.52],t:[-.115,.055,.055],p:[-1,-.7,-.3],e:[1.2,1.5,1.2],f:1.2,sp:.3,th:.16,s:.95,turn:.25},
  sea:{h:1,s:.35},rain:0,fog:0,flash:0,flashV:0,crowd:0,wind:.18,deck:1.1
 };
 me.dress({id:'boatman',type:'o',skin:0,cloth:0});me.bare(.40,.262,.428);me.cord();grip.dress(me.who);grip.bare(.40,.262,.428);grip.cord();for(const m of [me,grip]){m.skin.material.uniforms.alb.value=1.15;m.cloth.material.uniforms.alb.value=.55}
 const ringTie=new V3(),fwd=new V3(),v=new V3(),v2=new V3(),q=new Q4(),grad={x:0,y:0},headW=new V3(),mouthW=new V3(),thirdW=new V3();
 const lampDir=new V3(0,-.2,-1),aimW=new V3(0,.3,-5);
 const crestAt=(x,z,t)=>{const w=WAVES[0];return S(w[0]*x+w[1]*z+w[3]*t+w[4])};
 function arms(p,s,t,dt){
  const sh=s.shiver*(.0035+.004*s.cold);
  for(let a=0;a<2;a++){
   const e=a?1:-1,A=p.arms[a];let gx=e*.235,gy=.125,gz=.40,ex=1.85,ey=e*-.35,ez=0,px=e,py=-.05,pz=-.5,fist=1.12,spread=.3;
   // a raised arm, seen from far off
   const wv=s.wave*(a===0?1:0);if(wv>0){const w=S(t*5.2)*.13;gx=mix(gx,e*(.24+w*.6),wv);gy=mix(gy,.50,wv);gz=mix(gz,.10,wv);ex=mix(ex,-.10,wv);ey=mix(ey,0,wv);ez=mix(ez,-w*2.2*e,wv);fist=mix(fist,.10,wv);spread=mix(spread,1.1,wv)}
   if(s.limp>0){const l=s.limp*(a===1?1:.6);gy=mix(gy,-.02,l);gz=mix(gz,.36,l);fist=mix(fist,.45,l)}
   const kn=s.knock*(a===(s.knockSide>0?1:0)?1:0);if(kn>0){gy+=.070*kn;ex-=.40*kn;fist=mix(fist,1.6,kn)}
   const tw=s.twitch*S(t*41+a*2)*.012;
   const goal=v.set(gx+tw,gy+S(t*31+a*3)*sh,gz+C(t*27+a)*sh);
   // reaching for the rail: goals switch to world space
   const g=a===0?Math.max(s.grab,s.reach):s.grab;if(g>0){v2.set(s.x+e*.21,.585,-1.005);if(a===0&&s.reach>0)v2.lerp(v.clone().set(s.x+.02,.86+.02*S(t*3),-1.02),s.reach);p.root.updateMatrixWorld();p.root.worldToLocal(v2);goal.lerp(v2,g);ex=mix(ex,a===0&&s.reach>0?mix(2.0,1.1,s.reach):2.05,g);ey=mix(ey,e*-.12,g);fist=mix(fist,a===0?mix(1.0,.25,s.reach):1.0,g);spread=mix(spread,.55,g);pz=mix(pz,-.2,g);py=mix(py,-.6,g)}
   const Q=euler(ex,ey,ez);if(!A.init){A.p.copy(goal);A.q.copy(Q);A.pole.set(px,py,pz);A.init=true}
   const k=1-Math.exp(-(kn>0?34:9)*dt);A.p.lerp(goal,k);A.q.slerp(Q,k);A.pole.lerp(v2.set(px,py,pz),k);A.fist=mix(A.fist,fist,k);A.spread=mix(A.spread,spread,k);p.arm(a,A.p,A.pole,A.q,A.fist,A.spread)
  }
 }
 function subject(dt,t){
  const s=st.sub,x=s.x,z=-s.d,vis=s.on&&s.vis;let h=seaH(x,z,t,grad);U.uH0.value=h;
  // the living go up and down with the water. the other kind is nailed to the page while boat and sea heave around it
  const flat=s.rigid,pin=s.pin=flat*(st.cam.bobY+st.cam.bobP*(s.d+cam.position.z));const rh=mix(h,.015,flat)+pin,gx=mix(grad.x,0,flat),gy=mix(grad.y,0,flat);st.crest=crestAt(x,z,t);
  ring.visible=s.on&&s.ringOn;ring.position.set(x,rh+.045+s.lift*.0,z);ring.rotation.set(-gy*.8+.10+s.ringTilt,s.spin,gx*.8);ring.updateMatrixWorld(true);
  U.uRing.value.set(x,z,s.on&&s.ringOn?clamp(.35+Math.abs(st.haulV)*1.4):0,s.on&&s.ringOn?.44:-9);
  ringTie.set(-.10,.05,.44);ring.localToWorld(ringTie);
  one.root.visible=vis;if(!s.on)return;
  st.near=soft(5,2,s.d);const camd=Math.hypot(cam.position.x-x,cam.position.z-z),el=Math.atan2(cam.position.y-(rh+.35),camd),az=Math.atan2(cam.position.x-x,cam.position.z-z);
  one.root.position.set(x,rh+s.h-s.sink-.10*s.cold*.6+s.lift+S(t*1.7)*.004,z-.09+s.liftZ);one.root.rotation.set(s.lean+.10*s.limp-gy*.45*(1-flat),s.yaw+az*.6,gx*.5+s.turn);one.scale&&one.root.scale.setScalar(one.scale);
  const idle=1-s.limp;const look=s.look*idle;
  const pitch=mix(.34,-(el+s.lean)*.86,look)+S(t*1.31)*.022+s.pitchAdd-s.lift*.5,yaw=mix(.10*S(t*.23),az*.4,look)+S(t*.63+1)*.04*idle+s.yawAdd,bank=.05*S(t*.47)+s.bank+.14*s.limp;
  const shv=s.shiver*(.006+.006*s.cold);
  const autoBlink=pulse((t*.31+1.3*(one.who?.seed??1))%1,.0,.012,.024,.04);
  one.head(pitch*.8+.10+S(t*33)*shv,yaw+S(t*29+2)*shv,bank,clamp(Math.max(s.blink,autoBlink*(s.eyes>.5?0:1),s.limp*.9)),clamp(s.jaw+s.talk*Math.max(0,.42+.40*S(t*19)*S(t*7.3))),s.eyes);
  arms(one,s,t,dt);one.root.updateMatrixWorld(true);one.root.localToWorld(one.bust.at(one.bust.eyeL,headW));one.root.localToWorld(one.bust.at(one.bust.mouthL,mouthW));
  // one hand too many: over the edge of the ring from below, or over a shoulder from behind
  third.mesh.visible=vis&&s.hands>0;if(s.hands>0){const front=s.hands===1,twitch=.03*pulse((t*.23)%1,.0,.03,.05,.12);if(front)thirdW.set(x+.055,rh+.150,z+.505);else thirdW.set(-.165,.115,.17).applyMatrix4(one.root.matrixWorld);third.load(front?'h1':'h2').pin(thirdW,front?.47:.50,front?.36:.40,front?.62:.50,front?-.10+twitch:.16+twitch);third.u.lit.value=0;thirdW.y-=front?.02:.09}
  // breath
  if(s.breath&&vis&&s.limp<.9){s.breathT-=dt;if(s.breathT<=0){s.breathT=2.15+.35*S(t*3.7)+s.cold*.6;const p=puffs[puffI++%4];p.age=0;p.from=mouthW.clone();p.off=new V3()}}
 }
 function puffStep(dt){for(const p of puffs){p.age+=dt/2.1;p.o.visible=p.age<1;if(p.age>=1)continue;const k=1.25+.17*st.sub.d;if(p.age<.62)p.from.lerp(mouthW,1-Math.exp(-14*dt));p.off.x+=(.030+st.wind*.03)*dt;p.off.y+=.022*dt;p.u.life.value=p.age;p.u.amt.value=1;const w=(.17+.07*Math.sqrt(p.age))*k,h=(.10+.04*Math.sqrt(p.age))*k;p.o.scale.set(w,h,1);p.o.position.copy(p.from).add(p.off);p.o.position.x+=w*.50;p.o.position.y+=h*.13;p.o.position.z+=.05;p.o.quaternion.copy(cam.quaternion)}}
 function lampStep(dt,t){
  const L=st.lamp,s=st.sub,c=st.cam;
  if(c.mode==='deck'){
   // the pool lands under the cursor at the depth of whatever is out there
   v.set(L.sx,-L.sy,.5).unproject(cam).sub(cam.position).normalize();const D=s.on?s.d+.2:4.6;const z=-D;let k=(z-cam.position.z)/v.z;v2.copy(cam.position).addScaledVector(v,k);if(v2.y<0){k=-cam.position.y/v.y;v2.copy(cam.position).addScaledVector(v,k)}v2.y=clamp(v2.y,-.02,2.2);v2.x=clamp(v2.x,-5,5);
   if(L.scripted)v2.copy(L.scripted);aimW.lerp(v2,1-Math.exp(-(L.scripted?5:16)*dt))
  }else if(L.scripted)aimW.lerp(L.scripted,1-Math.exp(-4*dt));
  L.flick=damp(L.flick,0,5,dt);const swing=.010*S(t*1.9)+.006*S(t*3.1);
  U.uLP.value.copy(L.src);lampDir.copy(aimW).sub(L.src);lampDir.x+=swing*3;const r=lampDir.length();lampDir.divideScalar(r);U.uLD.value.copy(lampDir);
  const D=Math.max(1.2,r-1.0),fl=[.0,.60,.80,1][L.flames]??1,R=(.60+.075*D)*fl*L.width*(Press.cam.aspect<.8?1.06:1),a=Math.atan(R/r);
  const gut=1-.10*Math.max(0,S(t*23)*S(t*7.7))*(4-L.flames)*.6;const on=L.on*(1-L.flick*step01(S(t*61)+.2))*gut*(L.flames?1:0);
  U.uLC.value.set(C(a),C(a*.60),1.25*on,.006);
  const k=.45+.55*L.flames/3;v.copy(Boat.lampG.position);U.uDeck.value.set(v.x+.06,v.y+.06,v.z+.26,st.deck*k*on);
  for(let i=0;i<3;i++){const u=Boat.flameU[i],lit=i<L.flames?on:0;u.on.value=damp(u.on.value,lit,lit?6:14,dt);u.sm.value=damp(u.sm.value,0,.55,dt)}
 }
 const step01=x=>x>0?1:0;
 function ropeStep(dt,t){
  const s=st.sub;if(!st.roped){Boat.ropeMesh.visible=!Boat.st.pinned;Boat.back.visible=!Boat.st.pinned||st.idleRope;if(!Boat.st.pinned)Boat.sim(dt,t,ringTie,.2,0);Boat.draw(dt,t,{tension:0,roll:st.cam.roll,pitch:0,aim:aimW});return}
  Boat.ropeMesh.visible=Boat.back.visible=true;const slack=clamp(1-st.tension*1.6,0,1);Boat.sim(dt,t,ringTie,slack,st.tension);Boat.draw(dt,t,{tension:st.tension,roll:st.cam.roll,pitch:0,aim:aimW})
 }
 const crankP=new V3();
 function meStep(dt,t){
  const m=st.me,c=cam.position;Boat.crank(crankP);me.root.visible=m.show>.01&&st.cam.mode==='deck';grip.root.visible=me.root.visible&&m.reach>.002;if(!me.root.visible)return;
  const k=Boat.winch.scale.x/.74,base=Boat.winch.position;me.root.rotation.set(0,PI,0);me.root.scale.setScalar(k);me.root.position.set(base.x+.16*k,base.y-.20*k-(1-m.show)*.5,base.z+.62*k);me.root.updateMatrixWorld();
  v.copy(crankP);v.x-=.012*k;v.y+=.050*k;v.z+=.052*k;me.root.worldToLocal(v);me.arm(1,v,v2.set(1,-.6,-.35),euler(1.2,-.2,-1.35,'ZYX'),1.45,0,.42);
  v.set(-.30,-.9,.2);me.arm(0,v,v2.set(-1,-.7,-.3),euler(1.3,.15,.2),.7,.3);
  // the other hand comes over the rail only when somebody is there to take it
  if(!grip.root.visible)return;const r=m.reach,G=st.gripPose;grip.root.rotation.set(0,PI+G.turn,0);grip.root.scale.setScalar(G.s);grip.root.position.set(c.x+G.r[0],c.y+G.r[1],c.z+G.r[2]);grip.root.updateMatrixWorld();
  v.set(c.x+.45,c.y-.80,c.z-.30).lerp(v2.copy(m.target).add(new V3(...G.t)),r);grip.root.worldToLocal(v);grip.arm(0,v,v2.set(...G.p),euler(...G.e),mix(.2,G.f,soft(.7,1,r)),G.sp,G.th);v.set(.30,-.9,.2);grip.arm(1,v,v2.set(1,-.7,-.3),euler(1.3,.15,.2),.7,.3)
 }
 // look a thing in the face. k says how fast the head turns
 function gazeAt(k,dt,y,z,amp=0,cr=0,cr2=0){const c=st.cam,D=Math.max(.5,c.gazeD+z);c.pitch=damp(c.pitch,clamp(-Math.atan2(y-c.gaze,D)-st.lamp.sy*.03,-.5,.25),k,dt);c.yaw=damp(c.yaw,-Math.atan2(c.gazeX,D)*.8-st.lamp.sx*.05,k,dt);c.fov=damp(c.fov,c.base*.86,k*.6,dt);
  cam.position.set(c.x+cr2*.012*amp,y+cr*.022*amp,z);cam.rotation.set(c.pitch+c.kickY+(ns1(st.t*13)-.5)*c.shake*.05,c.yaw+c.kickX+(ns1(st.t*11+40)-.5)*c.shake*.05,c.roll+c.kickR,'YXZ');Boat.hold({x:c.x,y,z,pitch:c.pitch,yaw:c.yaw,fov:c.fov});cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 const aim=()=>{const c=st.cam;if(c.gaze!=null)gazeAt(1e4,1,c.y-.08*c.lean,c.z-.44*c.lean)};
 function camStep(dt,t){
  const c=st.cam,s=st.sub,L=st.lamp;
  c.kickX=damp(c.kickX,0,7,dt);c.kickY=damp(c.kickY,0,7,dt);c.kickR=damp(c.kickR,0,6,dt);c.shake=damp(c.shake,0,3.2,dt);
  if(c.mode==='deck'){
   const cr=crestAt(0,-1.2,t),cr2=crestAt(.6,-1.2,t-.7),amp=st.sea.h*c.bob;c.roll=(cr2*.010+S(t*.61)*.006)*amp;c.bobY=cr*.022*amp;c.bobP=damp(c.bobP,-.012*cr*amp,2.6,dt);
   // the closer they come, the further you lean out to look
   c.lean=damp(c.lean,c.leanTo,1.7,dt);const y=c.y-.08*c.lean,z=c.z-.44*c.lean;
   if(c.gaze!=null){gazeAt(6,dt,y,z,amp,cr,cr2);return}
   const d=s.on?s.d:5,near=soft(5,2,d),ty=s.on?mix(.52,c.eyeY=damp(c.eyeY??.5,clamp(headW.y-(s.pin||0),.2,.95),2.4,dt),near):.55,want=-Math.atan2(y-ty,d+z)-.012*cr*amp+L.sy*-.055;
   c.yaw=damp(c.yaw,-L.sx*.16-(s.on?Math.atan2(s.x,d)*.55*c.follow:0),2.6,dt);c.pitch=damp(c.pitch,clamp(want,-.46,-.06)-L.sy*.05,2.6,dt);
   const f=c.base*mix(1,.80,c.peer)*mix(1,.86,s.on?soft(6.8,3.0,d):0)*mix(1,1.05,clamp(st.haulV));c.fov=damp(c.fov,f,2.4,dt);
   cam.position.set(c.x+cr2*.012*amp,y+cr*.022*amp,z);cam.rotation.set(c.pitch+c.kickY+(ns1(t*13)-.5)*c.shake*.05,c.yaw+c.kickX+(ns1(t*11+40)-.5)*c.shake*.05,c.roll+c.kickR,'YXZ');Boat.hold({x:c.x,y,z,pitch:c.pitch,yaw:c.yaw,fov:c.fov})
  }else{cam.position.set(c.x,c.y,c.z);cam.rotation.set(c.pitch+c.kickY+(ns1(t*13)-.5)*c.shake*.05,c.yaw+c.kickX+(ns1(t*11+40)-.5)*c.shake*.05,c.roll+c.kickR,'YXZ')}
  cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }
 // ---- the other end of the rope
 function waterStep(dt,t){
  const w=st.water,c=st.cam,z0=-.55;const h=seaH(0,z0,t,grad);U.uH0.value=h;st.crest=crestAt(0,z0,t);const rh=h-w.sink*.12;
  ring.visible=true;ring.position.set(0,rh+.045,z0);ring.rotation.set(-grad.y*.9-.10,PI+w.sway*.2,-grad.x*.9+w.sway*.12);ring.updateMatrixWorld(true);ringTie.set(-.10,.05,.44);ring.localToWorld(ringTie);U.uRing.value.set(0,z0,.35,.44);
  one.root.visible=third.mesh.visible=false;Bow.mesh.visible=true;const bz=-w.dist,bh=seaH(-1,bz,t)*.5+.04;Bow.mesh.position.set(0,0,bz);Bow.u.bob.value=bh;Bow.u.glow.value=damp(Bow.u.glow.value,w.on,8,dt);
  Boat.fair.set(.02,.80+bh,bz+.05);Boat.ropeMesh.visible=true;Boat.sim(dt,t,ringTie,clamp(1-st.tension*1.6),st.tension);Boat.draw(dt,t,{tension:st.tension,roll:0});
  // lamp in your eyes
  const g=Bow.u.glow.value;U.uLP.value.set(-.62,1.98+bh,bz);lampDir.set((L_aim.x),.05,z0-.3).sub(U.uLP.value).normalize();U.uLD.value.copy(lampDir);U.uLC.value.set(C(w.wide),C(w.wide*.55),1.15*g*(1-st.lamp.flick*step01(S(t*61)+.2)),.004);U.uDeck.value.set(-.30,1.15,-.05,1.15+.35*g);st.lamp.flick=damp(st.lamp.flick,0,5,dt);
  // eyes a hand's breadth above the water
  c.kickX=damp(c.kickX,0,7,dt);c.kickY=damp(c.kickY,0,7,dt);c.kickR=damp(c.kickR,0,6,dt);c.shake=damp(c.shake,0,3.2,dt);c.yaw=damp(c.yaw,w.yaw-st.lamp.sx*.05,3,dt);c.pitch=damp(c.pitch,w.pitch-st.lamp.sy*.03,2.4,dt);const f=(st.portrait?66:50);c.fov=damp(c.fov,f*(w.zoom||1),3,dt);
  cam.position.set(w.sway*.04,h+.51+.08*w.mirror-w.sink*.75,z0+.44-.10*w.mirror);cam.rotation.set(c.pitch+grad.y*.25+c.kickY+(ns1(t*13)-.5)*c.shake*.05,c.yaw+c.kickX+(ns1(t*11+40)-.5)*c.shake*.05,-grad.x*.5+S(t*.5)*.012+c.kickR,'YXZ');cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  grip.root.visible=false;me.root.visible=true;me.root.scale.setScalar(1);me.root.position.set(0,rh+.135,z0+.09);me.root.rotation.set(0,PI,0);me.root.updateMatrixWorld();
  for(let a=0;a<2;a++){const e=a?1:-1,k=w.knock*(a===0?1:0),sh=.0045+.004*w.hold;const gy=.125+.075*k+S(t*31+a*3)*sh-.0*w.hold,A=me.arms[a];const gx=mix(e*.215,e*.075,w.hold);v.set(gx,gy+.02*w.hold,mix(.40,.44,w.hold));me.arm(a,v,v2.set(e,-.05,-.5),euler(1.85-.4*k,e*-.35,0),1.12+.5*k,.3)}
 }
 const L_aim=new V3();
 // faces that arrive on the lens are posed after the camera has settled
 const fq=new Q4(),zAx=new V3(0,0,1);
 function strikeStep(){[face,face2,face3].forEach((f,i)=>{const k=st.strike[i];f.mesh.visible=k.on;if(!k.on)return;const H=2*Math.tan(cam.fov*PI/360),W=H*cam.aspect,sc=k.h*H/1.5;f.mesh.scale.set(sc*(k.flip?-1:1),sc,sc);v.set(0,-1.08*sc,0).applyAxisAngle(zAx,k.rot);v.x+=k.x*W/2;v.y+=k.y*H/2;v.z=-1;f.mesh.position.copy(v).applyMatrix4(cam.matrixWorld);f.mesh.quaternion.copy(cam.quaternion).multiply(fq.setFromAxisAngle(zAx,k.rot))})}
 const rn=lcg(5),tab=Array.from({length:256},()=>rn());const ns1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return mix(tab[i&255],tab[(i+1)&255],u)};
 const deadWait={v:0};
 const flip=mode=>{const sea=mode==='sea';st.cam.mode=mode;Boat.show(!sea);if(!sea){Bow.mesh.visible=false;Boat.home()}else{ringTie.set(-.10,.05,.44);ring.position.set(0,.05,-.55);ring.rotation.set(0,PI,0);ring.updateMatrixWorld(true);ring.localToWorld(ringTie);Boat.fair.set(.02,.80,-st.water.dist+.05);Boat.reset(ringTie)}};
 Press.onMirror=on=>{const s=st.sub;if(st.cam.mode==='sea'){me.root.visible=true;beneath.mesh.visible=on&&st.water.mirror>.01;if(beneath.mesh.visible){const o=beneath.mesh,h=3.1;o.scale.set(h/1.5,h/1.5,1);o.position.set(-.50,U.uH0.value+h*.965,-3.0);o.rotation.set(0,0,PI);beneath.u.reveal.value=st.water.mirror;beneath.u.sway.value=1.2;beneath.u.glow.value=.7;beneath.u.ID.value=.55}return}
  if(on){const own=s.mirror==='self';if(!own){one.root.visible=false;third.mesh.visible=false;beneath.mesh.visible=s.on&&s.vis&&s.mirror==='other'&&beneath.id>=0;if(beneath.mesh.visible){const face=beneath.u.eyes.value.y||beneath.u.mouth.value.y-.06;beneath.stand(s.x+.02,U.uH0.value+.40-(.905-face)*2.25+.03*S(st.t*.8),-s.d+.10,2.25);beneath.u.sway.value=.8;beneath.u.glow.value=1;beneath.u.open.value=0;beneath.u.ID.value=.55}}}else{one.root.visible=s.on&&s.vis;third.mesh.visible=s.on&&s.vis&&s.hands>0;beneath.mesh.visible=false}};
 function step(dt){
  st.dt=dt;st.t+=dt;const t=st.t;U.uT.value=t;U.uTick.value=Math.floor(t*8);
  U.uSea.value.set(st.sea.h,st.sea.s);Sea.rain.value=st.rain;Sea.wind.value=st.wind;U.uFog.value=st.fog;st.flash=Math.max(0,st.flash);U.uFlash.value=st.flash;Sea.bolt.z=st.flash>.3?1:0;
  for(const r of U.uRip.value)if(r.z>=0){r.z+=dt;if(r.z>2.1)r.z=-1}
  Crowd.mesh.visible=st.crowd>0&&(st.flash>.02||Crowd.u.eyesOn.value>0||st.fog>.3);Crowd.u.amt.value=st.crowd;
  if(st.cam.mode==='sea'){waterStep(dt,t);puffStep(dt);strikeStep();return}
  camStep(dt,t);subject(dt,t);lampStep(dt,t);ropeStep(dt,t);meStep(dt,t);puffStep(dt);strikeStep()
 }
 function resize(w,h,dpr){Press.size(w,h,dpr);const a=w/h,c=st.cam;c.base=a>=1.25?38:clamp(2*Math.atan(.315/a)*180/PI,38,62);c.fov=c.base;Boat.layout(a,c.base);st.portrait=a<.9;st.narrow=a<=1}
 let rip=0;const ripple=()=>{const s=st.sub;U.uRip.value[rip++%5].set(s.x,-s.d,0,0)};
 return{st,one,third,me,ring,wraith,beneath,face,face2,face3,card,hands,flip,step,resize,ripple,aim,ringTie,headW,mouthW,thirdW,aimW,crestAt,puffs,noise:ns1,project(p){v.copy(p).project(cam);return{x:(v.x*.5+.5)*Press.dim.W,y:(-v.y*.5+.5)*Press.dim.H,z:v.z}}}
})();
