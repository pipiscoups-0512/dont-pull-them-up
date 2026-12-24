// Black water, the sky that only exists during lightning, and the rain that only exists inside the lamp.
const Sea=(()=>{
 const rain={value:0},wind={value:.18};
 // finer rows near the boat, wide and sparse toward the horizon
 const nx=230,nz=280,pos=new Float32Array((nx+1)*(nz+1)*3),ix=[];
 for(let j=0,k=0;j<=nz;j++){const v=j/nz,z=-(.25+78*Math.pow(v,2.35));for(let i=0;i<=nx;i++){const u=i/nx*2-1;pos[k++]=u*(3.4+Math.abs(z)*1.28);pos[k++]=0;pos[k++]=z;if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-nx-1,a-1,a-nx-1,a,a-1)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(ix);
 const wave=WAVES.map(([kx,kz,a,w,p],i)=>`{float th=${kx.toFixed(3)}*x+${kz.toFixed(3)}*z+${w.toFixed(3)}*uT+${p.toFixed(3)};float e=exp((sin(th)-1.)*uSea.y*2.2),A=${a.toFixed(4)}*uSea.x*${i>2?'clamp(1.6+z/22.,0.,1.)':'1.'};h+=A*(sin(th)*(1.-uSea.y)+(2.*e-1.)*uSea.y);float d=A*cos(th)*((1.-uSea.y)+4.4*uSea.y*uSea.y*e);g+=d*vec2(${kx.toFixed(3)},${kz.toFixed(3)});}`).join('\n');
 const water=new T.Mesh(geo,glMat(`uniform float uT;uniform vec2 uSea;varying vec3 wp;varying vec2 gr;
 void main(){float x=position.x,z=position.z,h=0.;vec2 g=vec2(0.);${wave}
 wp=vec3(x,h,z);gr=g;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,`
 varying vec3 wp;varying vec2 gr;uniform vec4 uRing,uRip[5];uniform sampler2D uRefl;uniform float uRain;
 void main(){
  vec2 q=wp.xz;float dist=length(cameraPosition-wp);
  float r0=fb(q*vec2(.30,.74)+vec2(.05,.16)*uT),r1=fb(q*vec2(.92,2.9)+vec2(.16,.41)*uT),r2=fb(q*vec2(2.3,7.6)+vec2(-.3,.62)*uT);
  vec3 N=normalize(vec3(-gr.x*1.35-(r1-.5)*.62-(r2-.5)*.34,1.,-gr.y*1.35-(r1-.5)*.75-(r2-.5)*.62));
  vec3 v=normalize(cameraPosition-wp),l=normalize(uLP-wp);
  float L=cone(wp),sh=shade(wp);
  float nl=dot(N,l),sp=pow(max(dot(N,normalize(l+v)),0.),20.);
  // the pool of lamplight has to read as one shape: thin even gouges first, then the crests opened wider
  float crest=smoothstep(.36,.66,r1+gr.y*.62);
  float tone=pow(L,.8)*mix(.35,1.,sh)*(.13+.21*r0+.40*crest*smoothstep(.05,.5,nl)+.50*sp);
  tone=min(tone,.74);
  // where the ring pushes through: broken white water, and the wedge it drags
  vec2 dv=q-uRing.xy;float d=length(dv),rg=uRing.w;
  float lap=smoothstep(.20,.0,abs(d-rg-.05-.09*sin(uT*3.1-d*4.))+.16*(1.-r2))*(.35+.65*uRing.z);
  float wake=smoothstep(.17,0.,abs(abs(dv.x)-(rg*.9-dv.y*.34))+r2*.16-.05)*step(dv.y,.2)*smoothstep(-3.6,-.1,dv.y)*uRing.z;
  tone=max(tone,L*(lap+wake)*smoothstep(.36,.62,r2)*1.1);
  float red=0.;
  // reflections are carved by the water's own strokes
  // the same print upside down: rows slide sideways with the swell, nothing is scrambled
  float rk=3./(1.5+dist*.22);vec2 suv=gl_FragCoord.xy/uRes+vec2((r2-.5)*.020+(r1-.5)*.016+gr.x*.010,(r1-.5)*.008+gr.y*.010-.004)*rk;
  vec4 rf=texture2D(uRefl,suv);float m=rf.a*smoothstep(.0,.35,1.-v.y*.62);
  float see=smoothstep(.08,.50,L)*.9+min(.9,uFlash),M=step(.30,m)*mix(1.,step(.30,see),uFog);tone=mix(tone,rf.r*.98*see,m*.95);red=rf.g*m*see;
  // answers travel as rings: one for every knock
  float rip=0.;for(int i=0;i<5;i++){vec4 k=uRip[i];if(k.z<0.)continue;float R=.46+k.z*1.55,b=length(q-k.xy);rip=max(rip,smoothstep(.085+.05*k.z,.02,abs(b-R)+.05*(r2-.5))*smoothstep(1.9,.15,k.z)*(1.-.35*step(b,R-.2)));}
  tone=max(tone,rip*max(.42,min(1.,L*1.6)));
  // rain pocks
  if(uRain>0.){vec2 c=q*vec2(4.4,3.1),ci=floor(c);float ph=h21(ci),tt=fract(uT*(1.1+ph*.6)+ph*7.);vec2 o=(fract(c)-vec2(.3+.4*h21(ci+7.),.3+.4*h21(ci+3.)))*vec2(1.,1.4);float rr=length(o);tone=max(tone,L*uRain*step(h21(ci+floor(uT*(1.1+ph*.6)+ph*7.)),uRain*.8)*smoothstep(.07,.02,abs(rr-tt*.34))*(1.-tt)*1.3);}
  // the sea outside the lamp is not empty, only uncut: a few nicks where crests catch what light there is
  float faint=smoothstep(.66,.80,r1+gr.y*.42)*smoothstep(.40,.62,r0)*.13*(1.-smoothstep(16.,42.,dist));
  tone=max(tone,faint*uAmbS);
  tone=max(tone,uDeck.w*.42*smoothstep(3.4,.4,length(q-vec2(-.9,-1.6)))*smoothstep(.42,.72,r1+gr.y*.5));
  float fl=.10+.95*smoothstep(-.05,.62,dot(N,uFD))*smoothstep(.34,.70,r1+gr.y*.8);
  tone=max(tone,uFlash*fl*.86);
  // four in the morning: the fog is the paper, and only what is near still holds ink
  if(uFog>0.){float ff=fogAt(wp)/max(uFog,.01),wf=mix(.30+.66*smoothstep(.36,.62,r1+gr.y*.8),1.,smoothstep(.36,.80,ff+.16*(r0-.5)));wf=max(wf,rip*(1.-ff*.5));wf=mix(wf,wf*.40,smoothstep(.34,.0,abs(d-rg-.05))*(1.-ff));wf=mix(wf,1.,smoothstep(.74,.86,ff));tone=mix(tone,wf,uFog);red*=1.-ff*uFog;}
  float s=wp.z+.34*(r0-.5)+.075*(r1-.5)-wp.y*1.15,al=wp.x+.3*r0;
  s+=d<4.?.05*exp(-d*1.1)*sin(d*5.-uT*2.):0.;
  float pr=smoothstep(.36,.60,rf.r)*smoothstep(.20,.30,ns(vec2(q.x*1.2+3.,q.y*8.+uT*.45)));tone=mix(tone,max(rip,.80*see),M);red=mix(red,.95*see*step(.40,rf.g),M);
  float cut=carve(s,al*.40,clamp(tone,0.,1.),5.8)*mix(1.,max(pr,step(.3,rip)),M);
  float rp_=carve(s,al*.40,clamp(red*.85,0.,1.),5.8);gl_FragColor=vec4(cut*(1.-step(.02,red)),rp_*step(.02,red),tone,.04);
 }`,{},{uSea:U.uSea,uRing:U.uRing,uRip:U.uRip,uRefl:U.uRefl,uRain:rain,uAmbS:{value:1}}));
 water.material.fragmentShader=water.material.fragmentShader.replace('uniform float uRain;','uniform float uRain,uAmbS;');
 water.frustumCulled=false;Press.world.add(water);
 // sky
 const sky=new T.Mesh(new T.PlaneGeometry(260,70),glMat('varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',`
 varying vec3 wp;uniform vec3 uBolt;uniform float uDawnS;
 void main(){
  vec2 q=vec2(wp.x/-wp.z,wp.y/-wp.z);
  float a=fb(q*vec2(3.2,8.)+vec2(uT*.006,0.)),b=fb(q*vec2(8.,21.)+a*2.1);
  float cloud=smoothstep(.30,.72,a*.62+b*.45);
  float near=exp(-pow((q.x-uBolt.x)*1.15,2.))*(.35+.65*smoothstep(1.1,.0,q.y));
  float tone=uFlash*(.10+.92*cloud*near+.18*near);
  // the fork itself
  float x=uBolt.x,yy=q.y*13.;x+=.10*(ns(vec2(yy,uBolt.y))-.5)*2.*(1.-q.y*.6)+.035*(ns(vec2(yy*4.,uBolt.y+9.))-.5);
  float bolt=smoothstep(.0042,.0014,abs(q.x-x))*uBolt.z*step(0.,q.y);
  float x2=uBolt.x+.05+.30*(ns(vec2(yy*1.2,uBolt.y+31.))-.5)+q.y*.3-.10;bolt=max(bolt,smoothstep(.0028,.0010,abs(q.x-x2))*uBolt.z*step(.12,q.y)*step(q.y,.42));
  tone=max(tone,.035*smoothstep(.62,.80,b)*smoothstep(.5,.05,q.y));
  float s=q.y*1.5+.42*(a-.5)+.12*(b-.5)+.16*q.x;
  tone=mix(tone,.985-.05*smoothstep(.35,.7,fb(q*vec2(1.6,5.)+uT*.012)),uFog);
  float cut=max(carve(s,q.x*3.,clamp(tone,0.,1.),6.2),bolt);cut=max(cut,step(ns(vec2(q.x*1.6+uT*.01,q.y*46.)),uFog*1.12-.24));
  // first light: a red disc behind the strokes
  float red=0.;
  if(uDawnS>0.){float dd=length((q-vec2(.10,.075+.05*uDawnS))*vec2(1.,1.));float disc=smoothstep(.0835,.0815,dd);float glow=exp(-max(0.,dd-.08)*(9.-5.*uDawnS));float tw=clamp(uDawnS*(.30+.95*glow)+.10*(b-.5),0.,1.);float lines=carve(q.y*1.5+.10*(a-.5),q.x*3.,tw,6.6);cut=lines*(1.-disc);red=max(disc*smoothstep(0.,.35,uDawnS),carve(q.y*1.5+.10*(a-.5)+.004,q.x*3.,glow*.62*uDawnS*smoothstep(.55,.15,dd),6.6)*(1.-disc)*step(.2,uDawnS));cut*=1.-red;}
  gl_FragColor=vec4(cut,red,tone,.02+.02*uFog);
 }`,{depthWrite:false},{uBolt:{value:new V3(.1,1,0)},uDawnS:{value:0}}));
 sky.position.set(0,34.6,-79);sky.frustumCulled=false;sky.renderOrder=-5;Press.world.add(sky);
 // rain: streaks are only printed where the lamp catches them
 const N=3000,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
 const sd=new Float32Array(N*4),rr=lcg(77);for(let i=0;i<N*4;i++)sd[i]=rr();q.setAttribute('sd',new T.InstancedBufferAttribute(sd,4));q.instanceCount=N;
 const rainMesh=new T.Mesh(q,glMat(`attribute vec4 sd;uniform float uT,uPx,uWind;uniform vec2 uRes;varying vec3 wp;varying float v,rnd,across;
 void main(){rnd=sd.w;across=position.x;float z=-.7-pow(sd.z,1.5)*11.;float sp=7.5+sd.w*3.;float y=5.2-mod(sd.y*9.+uT*sp,6.4);float x=(sd.x*2.-1.)*(.8+abs(z)*.78);
 float len=.26+.62*sd.w*sd.w+.02*abs(z);vec3 a=vec3(x+uWind*y,y,z),b=a+vec3(uWind,1.,0.)*len;vec4 ca=projectionMatrix*viewMatrix*vec4(a,1.),cb=projectionMatrix*viewMatrix*vec4(b,1.);
 vec2 d=normalize((cb.xy/cb.w-ca.xy/ca.w)*uRes);vec2 n=vec2(-d.y,d.x);vec4 c=mix(ca,cb,position.y);float w=(2.6+2.2*sd.w)*uPx*(1.-abs(position.y*2.-1.)*.72);c.xy+=n*position.x*w/uRes*2.*c.w*.5;wp=mix(a,b,position.y);v=position.y;gl_Position=c;}`,`
 varying vec3 wp;varying float v,rnd,across;uniform float uRainA;
 void main(){if(rnd>uRainA)discard;float L=cone(wp);float k=max(L*1.25,uFlash*.8);k=max(k,uDeck.w*.55/(1.+dot(wp-uDeck.xyz,wp-uDeck.xyz)*2.2));k=max(k,.055+.10*uRainA);if(k<h11(rnd*91.7)*.62+.05)discard;gl_FragColor=vec4(step(abs(across),.40),0.,1.,.02);}`,{side:T.DoubleSide,depthWrite:false,...OVER},{uRainA:rain,uWind:wind}));
 rainMesh.frustumCulled=false;rainMesh.renderOrder=20;Press.air.add(rainMesh);
 return{water,sky,rain,wind,rainMesh,bolt:sky.material.uniforms.uBolt.value,dawn:sky.material.uniforms.uDawnS,amb:water.material.uniforms.uAmbS}
})();
