// Everything the boatman can touch: winch, rope, lantern, bell, wireless. The rope is simulated; the rest is moved by it.
const ropeSurface=`
vec2 lay(float s,float a){return vec2(s*9.+a*.55,a);}
`;
const wrightVS=`varying vec3 nW,wp,rp;varying vec2 st;void main(){vec4 q=modelMatrix*vec4(position,1.);nW=mat3(modelMatrix)*normal;wp=q.xyz;st=uv;rp=position;gl_Position=projectionMatrix*viewMatrix*q;}`;
const wrightFS=`varying vec3 nW,wp,rp;varying vec2 st;uniform float ID,lit;
`+LIT+`
void main(){
 vec3 n=normalize(nW)*(gl_FrontFacing?1.:-1.),v=normalize(cameraPosition-wp),l=normalize(uDeck.xyz-wp),h=normalize(l+v);float r2=dot(uDeck.xyz-wp,uDeck.xyz-wp);
 float dl=uDeck.w/(1.+r2*1.5),nl=dot(n,l),rim=pow(1.-clamp(dot(n,v),0.,1.),3.);float tone,s,al,D=5.;float red=0.;
#ifdef WOOD
 float g=fb(vec2(st.x*3.1,st.y*34.)),kn=fb(st*vec2(5.,16.)+3.);
 tone=dl*(.10+.86*smoothstep(-.05,.75,nl))*mix(.42,1.12,smoothstep(.28,.66,g));
 tone+=dl*.35*rim;s=st.y*.9+.010*(kn-.5)+.0035*(g-.5);al=st.x*3.;D=5.4;
#endif
#ifdef IRON
 float sp=pow(max(dot(n,h),0.),26.);tone=dl*(.03+.30*smoothstep(.15,.95,nl)+1.15*sp+.60*rim*smoothstep(-.4,.4,n.y+.2));s=st.y;al=st.x*8.;D=4.6;
#endif
#ifdef BRASS
 float sp=pow(max(dot(n,h),0.),14.);tone=dl*(.07+.52*smoothstep(.05,.9,nl)+1.1*sp+.5*rim);s=st.y;al=st.x*8.;D=4.4;
#endif
#ifdef ROPE
 tone=dl*(.32+.9*smoothstep(-.2,.7,nl));s=st.y*1.+st.x*.35;al=st.x*4.;D=4.6;
#endif
 tone=max(tone,uFlash*(.12+.75*smoothstep(-.1,.8,dot(n,uFD))+.4*rim)*.8);
 tone=max(tone*lit,0.);if(uFog>0.)tone=mix(tone,tone*.75+.10,uFog);tone=clamp(tone,0.,1.);
#ifdef ROPE
 float c=carve(s,al,clamp(tone*1.3+.08*min(1.,uDeck.w*3.),0.,.97),D);gl_FragColor=vec4(0.,c,tone,ID);
#else
 float c=carve(s,al,tone,D);
#ifdef IRON
 // iron in fog and lightning stays the blackest thing on the boat
 c*=mix(1.,.9,uFog);
#endif
 gl_FragColor=vec4(c,0.,tone,ID);
#endif
}`;
const Boat=(()=>{
 const g=Press.boat,litU={value:1};
 const M={wood:['WOOD',.62],iron:['IRON',.70],brass:['BRASS',.76],rope:['ROPE',.82]};
 const mats={};for(const [k,[d,id]] of Object.entries(M))mats[k]=glMat(wrightVS,'#define '+d+'\n'+wrightFS,{side:T.DoubleSide},{ID:{value:id},lit:litU});
 function make(name){
  const grp=new T.Group();
  for(const [mat,[n,f,m,mu,b64]] of Object.entries(WRIGHT[name])){
   const ab=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;const P=new Int16Array(ab,0,n*3),UV=new Int16Array(ab,n*6,n*2),I=new Uint16Array(ab,n*10,f),N=new Int8Array(ab,n*10+f*2,n*3);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(P,x=>x/32767*m),3));geo.setAttribute('normal',new T.Float32BufferAttribute(Float32Array.from(N,x=>x/127),3));geo.setAttribute('uv',new T.Float32BufferAttribute(Float32Array.from(UV,x=>x/32767*mu),2));geo.setIndex(new T.BufferAttribute(I,1));
   const o=new T.Mesh(geo,mats[mat]);o.frustumCulled=false;grp.add(o)
  }
  return grp
 }
 const rail=make('rail');rail.position.set(0,-.13,-.93);g.add(rail);
 const winch=new T.Group(),frame=make('winch'),drum=make('drum'),pawl=make('pawl'),coil=make('coil');winch.add(frame,drum,pawl);drum.add(coil);g.add(winch);
 pawl.position.set(.150,.108,.030);
 const lampG=new T.Group(),hook=make('hook'),swing=new T.Group(),lamp=make('lamp');swing.add(lamp);lamp.position.y=-.20;lampG.add(hook,swing);swing.position.y=.196;g.add(lampG);
 const bellG=new T.Group(),bracket=make('bracket'),bell=make('bell'),clap=make('clapper');bell.position.y=.0;bell.add(clap);bellG.add(bracket,bell);g.add(bellG);
 const radio=make('radio');g.add(radio);
 // three flames behind the glass, and the pilot light on the wireless
 const flameU=[0,1,2].map(i=>({on:{value:1},sm:{value:0},ph:{value:i*1.7}}));
 const flames=flameU.map((u,i)=>{const o=new T.Mesh(new T.PlaneGeometry(1,1),glMat(`uniform float uT;varying vec2 st;void main(){st=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=(position.xy*vec2(.040,.100)+vec2(0.,.022))*length(modelViewMatrix[0].xyz)/.92;gl_Position=projectionMatrix*c;}`,`varying vec2 st;uniform float on,sm,ph;
  void main(){vec2 p=(st-vec2(.5,.16))*vec2(1.,2.4);float t=floor(uT*11.+ph*3.)*.37;float w=(ns(vec2(p.y*2.2-uT*3.2,ph*9.+3.))-.5)*.55*smoothstep(0.,1.4,p.y);
  float y=p.y/(.55+.95*on+.12*ns(vec2(t,ph)));float r=.23*sqrt(clamp(y*3.4+.12,0.,1.))*(1.-smoothstep(.25,1.,y));float d=abs(p.x+w*.5)-r;float f=step(d,0.)*step(-.05,y)*step(.02,on);
  float core=step(abs(p.x+w*.3)-r*.42,0.)*step(.02,y)*step(y,.55)*step(.02,on);
  float sx=(st.x-.5)+.16*sin(st.y*9.+uT*2.6)*st.y+.06*sin(st.y*23.-uT*4.);float smoke=smoothstep(.030,.012,abs(sx)+.02*st.y)*sm*step(.18,st.y)*step(ns(vec2(st.y*14.-uT*3.,3.)),.68);
  if(f+smoke<.5)discard;gl_FragColor=vec4(max(core,smoke),f*(1.-core),1.,.93);}`,{},{on:u.on,sm:u.sm,ph:u.ph}));o.position.set((i-1)*.026,-.034,.004+(i===1?.012:0));lamp.add(o);o.frustumCulled=false;return o});
 const pilot={value:0};const pil=new T.Mesh(new T.PlaneGeometry(.052,.020),glMat(rigidVS.replace('uniform float uMir,uH0;','uniform float uMir,uH0;'),`varying vec2 st;uniform float on;void main(){float bars=step(.35,fract(st.x*9.));float needle=step(abs(st.x-.5-.36*sin(uT*.31)-.03*on*sin(uT*31.)),.025);float k=mix(.10,1.,on);if(h21(floor(gl_FragCoord.xy/2.))>k*.9)discard;gl_FragColor=vec4(bars*step(.55,st.y)*.9,max(needle,step(st.y,.42)*on),1.,.95);}`,{},{on:pilot}));pil.position.set(.053,.024,.0512);radio.add(pil);
 // ---- the vermilion rope
 const N=34,P=[],O=[];for(let i=0;i<N;i++){P.push(new V3(0,.7,-1-i*.05));O.push(P[i].clone())}
 const SEG=N*6,K=7,rg=new T.BufferGeometry(),rp=new Float32Array(SEG*K*3),rn=new Float32Array(SEG*K*3),ru=new Float32Array(SEG*K*2),ri=[];
 for(let i=1;i<SEG;i++)for(let k=1;k<K;k++){const a=(i-1)*K+k-1;ri.push(a,a+1,a+K,a+1,a+K+1,a+K)}
 rg.setAttribute('position',new T.BufferAttribute(rp,3).setUsage(T.DynamicDrawUsage));rg.setAttribute('normal',new T.BufferAttribute(rn,3).setUsage(T.DynamicDrawUsage));rg.setAttribute('uv',new T.BufferAttribute(ru,2).setUsage(T.DynamicDrawUsage));rg.setIndex(ri);
 const strandU={value:3},wearU={value:0};
 const ropeMat=glMat(rigidVS,`varying vec3 nW,wp,rp;varying vec2 st;uniform float strands,wear;
`+LIT+`void main(){if(uMode>.5&&uMode<1.5&&wp.y<uH0+.004)discard;if(uMode>1.5){gl_FragColor=vec4(1.);return;}
  // three-strand lay: dark grooves spiral between the strands
  float tw=st.x*46.+st.y*1.0,g=abs(fract(tw)-.5)*2.;float groove=smoothstep(.0,.34,g);float fine=.75+.25*sin((st.x*46.*5.+st.y*9.)*6.28);
  vec3 n=normalize(nW);float a=max(cone(wp)*(.4+.6*max(0.,dot(n,normalize(uLP-wp))))*mix(.35,1.,shade(wp)),deckL(wp,n)*1.2);a=max(a,uFlash*.8);a=max(a,.16*min(1.,uDeck.w*3.));
  float t=clamp(a*1.5,0.,1.);float k=groove*mix(1.,fine,.35);float c=step(1.-t,k*.92+.08)*step(.18,g);
  float ff=fogAt(wp),pa=0.;if(uFog>0.){float k=step(ns(vec2(st.x*26.,3.)),1.02-smoothstep(.60,.93,ff));c=max(c,uFog*step(.2,g))*k;pa=(1.-k)*uFog;}
  gl_FragColor=vec4(pa,max(c,.0),t,fogId(.86,ff));}`,{side:T.DoubleSide},{strands:strandU,wear:wearU});
 const ropeMesh=new T.Mesh(rg,ropeMat);ropeMesh.frustumCulled=false;Press.afloat.add(ropeMesh);
 // short run from the fairlead back to the drum
 const back=new T.Mesh(new T.BufferGeometry(),ropeMat);back.frustumCulled=false;g.add(back);const bp=new Float32Array(24*K*3),bn=new Float32Array(24*K*3),bu=new Float32Array(24*K*2),bi=[];for(let i=1;i<24;i++)for(let k=1;k<K;k++){const a=(i-1)*K+k-1;bi.push(a,a+1,a+K,a+1,a+K+1,a+K)}
 back.geometry.setAttribute('position',new T.BufferAttribute(bp,3).setUsage(T.DynamicDrawUsage));back.geometry.setAttribute('normal',new T.BufferAttribute(bn,3).setUsage(T.DynamicDrawUsage));back.geometry.setAttribute('uv',new T.BufferAttribute(bu,2).setUsage(T.DynamicDrawUsage));back.geometry.setIndex(bi);
 // frayed ends where a strand has parted
 const FR=54,fg=new T.BufferGeometry(),fp=new Float32Array(FR*6*3);fg.setAttribute('position',new T.BufferAttribute(fp,3).setUsage(T.DynamicDrawUsage));
 const fray=new T.Mesh(fg,glMat('void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}','void main(){gl_FragColor=vec4(0.,1.,1.,.87);}',{side:T.DoubleSide}));fray.frustumCulled=false;g.add(fray);
 const fair=new V3(0,.570,-.955);
 const st={ang:0,pawl:0,bell:0,bellV:0,swing:0,swingV:0,shake:0,cutAt:null,free:0,whip:0,strands:3,coil:1,len:4,pinned:true,ringPinned:true,hum:0};
 // where the fittings sit in the resting frame. on a tall phone they close in around the rope instead of sliding out of sight
 const base={winch:[new V3(),1],lamp:[new V3(),1],bell:[new V3(),1],joss:[new V3(),1],fov:38,asp:1.6};
 function layout(aspect,fov=38){
  const w=clamp((aspect-.46)/(1.6-.46)),tall=1-w;base.fov=fov;base.asp=aspect;
  base.winch[0].set(mix(-.205,-.345,w),mix(.615,.675,w),mix(-.80,-.875,w));base.winch[1]=mix(.58,.74,w);winch.rotation.y=mix(.10,.16,w);
  base.lamp[0].set(mix(-.178,-.480,w),mix(1.395,1.290,w),mix(-.86,-.95,w));base.lamp[1]=mix(.70,.92,w);
  // in a nearly square window the lantern would hang half outside the picture
  base.lamp[0].x=Math.max(base.lamp[0].x,.080*base.lamp[1]-.94*Math.tan(fov*PI/360)*(.2-base.lamp[0].z)*aspect);
  base.bell[0].set(mix(.175,.455,w),mix(.785,.80,w),-.90);base.bell[1]=mix(.80,.98,w);
  // the incense hangs clear of everything that is hauled in: its bowl a quarter of the way down the page, and as far across as the page says (style.css, --jx)
  base.joss[0].set(0,0,-.92);base.joss[1]=.78*Math.tan(fov*PI/360)/Math.tan(19*PI/180);base.jossX=document.getElementById('hang').offsetLeft/innerWidth*2-1;base.jossY=.50;
  radio.position.set(mix(.30,.640,w),.605,-.955);radio.rotation.y=-.24;radio.scale.setScalar(mix(.8,.95,w));radio.visible=w>.25;st.tall=tall;hold({y:1.28,z:.2,pitch:-.17,yaw:0,fov})
 }
 // however far you lean out, lantern, winch and bell keep their corner of the eye: they are what your hands know
 function hold(c){
  const a=Math.tan(c.fov*PI/360),a0=Math.tan(base.fov*PI/360);
  for(const [g,[b,s],ny,up] of [[winch,base.winch,-.66,0],[lampG,base.lamp,.60,1],[bellG,base.bell,-.60,0]]){
   const d0=.2-b.z,d=c.z-b.z,k=d*a/(d0*a0),y=c.y+d*Math.tan(c.pitch+Math.atan(ny*a));
   g.position.set(b.x*k-Math.tan(c.yaw)*d*.86,up?y:Math.max(b.y,y),b.z);g.scale.setScalar(s*k)}
  // pinned to the page, not to the boat, and swinging from a point above it: follow the line of sight through that spot on the page, wherever the head turns
  const [b,s]=base.joss,j=Joss.st,X=base.jossX*a*base.asp,Y=(base.jossY+j.up*.62)*a,cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),Z=Y*sp-cp,t=(c.z-b.z)/(X*sy-Z*cy),k=t*a/((.2-b.z)*a0),q=j.swing,l=.42*s*k;Joss.g.visible=Joss.on&&j.up<.999;
  Joss.g.position.set((c.x||0)+t*(X*cy+Z*sy)+Math.sin(q)*l,c.y+t*(Y*cp+sp)+(1-Math.cos(q))*l,b.z);Joss.g.rotation.set(0,c.yaw,q,'YXZ');Joss.g.scale.setScalar(s*k)}
 const tmp=new V3(),tmp2=new V3(),side=new V3(),up=new V3(),vv=new V3();
 function skin(pts,m,rad,A,B,C_,geo,uoff,px){
  // a tube that never gets thinner than a readable printed line
  let L=uoff;const cam=Press.cam.position,pxk=2*Math.tan(Press.cam.fov*PI/360)/Press.dim.H;
  for(let i=0;i<m;i++){const p=pts(i),q=pts(Math.min(m-1,i+1)),o=pts(Math.max(0,i-1));tmp.copy(q).sub(o).normalize();vv.copy(cam).sub(p);const dist=vv.length();side.copy(tmp).cross(vv).normalize();up.copy(side).cross(tmp).normalize();if(i)L+=p.distanceTo(o)*(i<m-1?.5:1);
   const r=Math.max(rad(i/(m-1)),dist*pxk*px);
   for(let k=0;k<K;k++){const a=PI*(k/(K-1)),c=C(a),s=S(a),j=(i*K+k)*3;A[j]=p.x+(side.x*c+up.x*s*.8)*r;A[j+1]=p.y+(side.y*c+up.y*s*.8)*r;A[j+2]=p.z+(side.z*c+up.z*s*.8)*r;B[j]=side.x*c+up.x*s;B[j+1]=side.y*c+up.y*s;B[j+2]=side.z*c+up.z*s;const h=(i*K+k)*2;C_[h]=L;C_[h+1]=a/PI}}
  geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=geo.attributes.uv.needsUpdate=true
 }
 const curve=(f)=>{const n=N-1,x=f*n,i=Math.min(n-1,Math.floor(x)),t=x-i,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n,i+2)];const c=(a,b,c,d)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);return tmp2.set(c(p0.x,p1.x,p2.x,p3.x),c(p0.y,p1.y,p2.y,p3.y),c(p0.z,p1.z,p2.z,p3.z)).clone()};
 function reset(ringP,bend=.34){for(let i=0;i<N;i++){const f=i/(N-1);P[i].lerpVectors(fair,ringP,f);P[i].y-=S(f*PI)*.12;P[i].x+=S(f*PI*2.4+.4)*S(f*PI)*bend;O[i].copy(P[i])}st.pinned=true;st.ringPinned=true;st.strands=3;st.whip=0;strandU.value=3}
 function sim(dt,t,ringP,slack,tension){
  const h=Math.min(dt,.033)/3,rest=(fair.distanceTo(ringP)*(1+slack*.10))/(N-1);
  for(let s=0;s<3;s++){
   for(let i=0;i<N;i++){const p=P[i],o=O[i];if((i===0&&st.pinned)||(i===N-1&&st.ringPinned))continue;vv.copy(p).sub(o).multiplyScalar(st.pinned?.985:.992);o.copy(p);p.add(vv);p.y-=(st.pinned?5.5:7.5)*h*h;
    const w=seaH(p.x,p.z,t)+.012;if(p.y<w&&p.z<-1.05){p.y=mix(p.y,w,.6);o.x=mix(o.x,p.x,.25);o.z=mix(o.z,p.z,.25)}
    if(!st.pinned&&p.z>-1.02&&p.y<.56){p.y=.56}}
   if(st.pinned)P[0].copy(fair);if(st.ringPinned)P[N-1].copy(ringP);
   const r=st.pinned?rest:st.freeLen/(N-1);
   for(let i=2;i<N;i++){const a=P[i-2],b=P[i];tmp.copy(b).sub(a);const d=tmp.length()||1e-6,m=r*1.93;if(d<m){const f=(m-d)/d*.30;if(!(i===2&&st.pinned))a.addScaledVector(tmp,-f);if(!(i===N-1&&st.ringPinned))b.addScaledVector(tmp,f);P[i-1].addScaledVector(tmp,0)}}
   for(let k=0;k<9;k++)for(let i=1;i<N;i++){const a=P[i-1],b=P[i];tmp.copy(b).sub(a);const d=tmp.length()||1e-6,f=(d-r)/d*.5;if(d<r&&!st.pinned)continue;const pa=i===1&&st.pinned,pb=i===N-1&&st.ringPinned;if(!pa)a.addScaledVector(tmp,pb?2*f:f);if(!pb)b.addScaledVector(tmp,pa?-2*f:-f)}
  }
  // a tight rope hums
  const hum=tension*tension*.011;if(st.pinned)for(let i=2;i<N-2;i++){const f=i/(N-1);P[i].y+=S(t*88+f*9)*hum*S(f*PI)*h*60;P[i].x+=C(t*71+f*7)*hum*.6*S(f*PI)*h*60}
 }
 function sever(dir){st.freeLen=0;for(let i=1;i<N;i++)st.freeLen+=P[i].distanceTo(P[i-1]);st.pinned=false;st.whip=1;for(let i=0;i<N;i++){const f=Math.pow(1-i/(N-1),2.2);O[i].copy(P[i]);O[i].x-=f*dir*.075;O[i].y-=f*.090;O[i].z+=f*.055}}
 function pluck(k){for(let i=1;i<N-1;i++){const f=S(i/(N-1)*PI),w=S(i*.9);O[i].y-=f*w*.02*k;O[i].x+=f*w*.018*k}}
 const from=new V3();
 function draw(dt,t,o){
  Joss.step(dt,o.roll||0);
  // winch
  const mt=drum;mt.rotation.x=-st.ang;const tooth=2*PI/16,ph=((st.ang/tooth)%1+1)%1;pawl.rotation.x=st.free>0?-.62:-.02-.20*ph*(ph<.86?1:(1-ph)/.14);
  coil.scale.set(1,mix(.98,1.42,st.coil),mix(.98,1.42,st.coil));
  // rope over the drum to the fairlead
  const s=winch.scale.x,rad=(.062*mix(.98,1.42,st.coil))*s;from.set(((st.ang*.13)%1-.5)*.10*s,rad*.94,-rad*.35);from.applyAxisAngle(new V3(0,1,0),winch.rotation.y).add(winch.position);
  const jit=(o.tension||0)*.0016;const end=fair;const slackB=st.pinned?0:1;
  skin(i=>{const f=i/23;const p=tmp2.clone().lerpVectors(from,end,f);p.y+=S(f*PI)*(-.012-.10*slackB+S(t*97)*jit);if(slackB)p.y=Math.max(p.y,.56-.02*f);return p},24,()=>.0062,bp,bn,bu,back.geometry,st.ang*.05,1.5);
  skin(i=>curve(i/(SEG-1)),SEG,f=>(.0066-.0010*f)*(1-.24*(3-st.strands)*Math.exp(-Math.pow((f-.045)/.022,2))),rp,rn,ru,rg,-st.ang*.045,1.15);
  // frayed strands at the cut
  const lost=3-st.strands;let q=0;const rr=lcg(91),mid=curve(.045);
  if(lost>0&&st.pinned)for(let i=0;i<lost*18;i++){const e=(i%2?1:-1),f=.045+e*.006,b=curve(clamp(f)),a=rr()*2*PI,l=.018+.045*rr(),cu=C(a)*l,cv=S(a)*l,sway=S(t*3+i)*.003;const w=.0011;const tx=b.x+cu*.6+e*l*.12,ty=b.y+Math.abs(cv)*.9-l*.12+sway,tz=b.z-e*l*.75;for(const [x,y,z] of [[b.x-w,b.y,b.z],[b.x+w,b.y,b.z],[tx,ty,tz],[b.x+w,b.y,b.z],[tx+w*.6,ty,tz],[tx,ty,tz]]){if(q<fp.length){fp[q++]=x;fp[q++]=y;fp[q++]=z}}}
  if(!st.pinned)for(const [b,e] of [[P[0],-1],[fair,1]])for(let i=0;i<14;i++){const a=rr()*2*PI,l=.014+.040*rr(),w=.0011;for(const [x,y,z] of [[b.x-w,b.y,b.z],[b.x+w,b.y,b.z],[b.x+C(a)*l*.5,b.y+S(a)*l*.5+.01,b.z+e*l],[b.x+w,b.y,b.z],[b.x+C(a)*l*.5+w,b.y+S(a)*l*.5+.01,b.z+e*l],[b.x+C(a)*l*.5,b.y+S(a)*l*.5+.01,b.z+e*l]]){if(q<fp.length){fp[q++]=x;fp[q++]=y;fp[q++]=z}}}
  fg.setDrawRange(0,q/3);fg.attributes.position.needsUpdate=true;
  // bell and lantern are pendulums driven by the swell
  const roll=o.roll||0,pitch=o.pitch||0;
  st.bellV+=(-st.bell*46-st.bellV*1.5+roll*4)*dt;st.bell+=st.bellV*dt;bell.rotation.z=st.bell;clap.rotation.z=clamp(-st.bell*1.7+S(t*2.1)*.02,-.55,.55);
  st.swingV+=(-st.swing*30-st.swingV*2.2+roll*6)*dt;st.swing+=st.swingV*dt;swing.rotation.set(-pitch*.4,0,st.swing);
  if(o.aim){tmp.copy(o.aim);lampG.worldToLocal(tmp);const yaw=Math.atan2(-tmp.x,-tmp.z);lamp.rotation.y=damp(lamp.rotation.y,clamp(yaw,-1.1,1.1),9,dt)}
  litU.value=1
 }
 const api={hold,base,st,P,fair,show(v){for(const o of [rail,winch,lampG,bellG,back,fray])o.visible=v;Joss.on=v;radio.visible=v&&st.tall<.75},home(){fair.set(0,.570,-.955)},layout,reset,sim,sever,pluck,draw,flameU,pilot,winch,drum,bellG,bell,lampG,lamp,radio,curve,crank:(o)=>{o.set(-.265,.152,0);drum.updateWorldMatrix(true,false);return drum.localToWorld(o)},ropeMesh,back,rail,fray};
 layout(1.6);return api
})();
