// The people in the water: arms, hands and sleeves are posed joint by joint; the face is the same block as the portrait you meet at the rail.
const loadMap=(()=>{const cache={};let left=0,done=()=>{};const f=name=>cache[name]??=(()=>{left++;const fin=()=>{if(!--left)done()};const t=new T.TextureLoader().load(asset(name),fin,undefined,fin);t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t})();f.ready=()=>new Promise(r=>{done=r;if(!left)r()});return f})();
const euler=(x,y,z,o='YXZ')=>new Q4().setFromEuler(new T.Euler(x,y,z,o));
const pivot=(p,q,to=p)=>new M4().makeRotationFromQuaternion(q).setPosition(to.clone().sub(p.clone().applyQuaternion(q)));
const decoded=new WeakMap();
function bodyGeo(data){
 if(decoded.has(data))return decoded.get(data);
 const [n,f,b64]=data,ab=Uint8Array.from(atob(b64),s=>s.charCodeAt(0)).buffer;let cur=0;
 const take=(K,c)=>{const a=new K(ab,cur,c);cur+=a.byteLength;return a},g=new T.BufferGeometry();
 const attr=(name,k,src,d)=>g.setAttribute(name,new T.Float32BufferAttribute(Float32Array.from(src,x=>x/d),k));
 attr('position',3,take(Int16Array,n*3),12000);attr('uv',2,take(Uint16Array,n*2),65535);attr('links',4,take(Uint8Array,n*4),1);attr('influence',4,take(Uint8Array,n*4),255);
 g.setIndex(new T.BufferAttribute(take(Uint16Array,f),1));
 g.computeVertexNormals();
 // weld shading across texture seams, or the gouges break in a line down the skull
 const P=g.attributes.position,N=g.attributes.normal,m=new Map();
 for(let i=0;i<n;i++){const k=(P.getX(i)*6000|0)+','+(P.getY(i)*6000|0)+','+(P.getZ(i)*6000|0);let e=m.get(k);if(!e)m.set(k,e=[0,0,0,[]]);e[0]+=N.getX(i);e[1]+=N.getY(i);e[2]+=N.getZ(i);e[3].push(i)}
 for(const e of m.values())if(e[3].length>1){const l=Math.hypot(e[0],e[1],e[2])||1;for(const i of e[3])N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
 decoded.set(data,g);return g
}
const bodyVS=`uniform mat4 rig[41];uniform float uMir,uH0;attribute vec4 links,influence;varying vec3 nW,wp,rp;varying vec2 st;
void main(){vec4 w=influence/dot(influence,vec4(1.));mat4 b=rig[int(links.x)]*w.x+rig[int(links.y)]*w.y+rig[int(links.z)]*w.z+rig[int(links.w)]*w.w;
 mat4 m=modelMatrix*b;vec4 q=m*vec4(position,1.);nW=mat3(m)*normal;wp=q.xyz;if(uMir>.5){wp.y=2.*uH0-wp.y;nW.y=-nW.y;}st=uv;rp=position;gl_Position=projectionMatrix*viewMatrix*vec4(q.xyz,1.);}`;
// shared by everything that floats: lamp, shadow, lightning, fog
const LIT=`
float litTone(vec3 n,vec3 wp,float alb,float rimK){
 vec3 v=normalize(cameraPosition-wp),l=normalize(uLP-wp);float nl=dot(n,l),f=clamp(dot(n,v),0.,1.);
 float t=smoothstep(.08,.92,nl)*mix(.22,1.,smoothstep(.06,.55,f));
 float sh=shade(wp),c=cone(wp);if(uMir>.5)c=1.;
 // in the mirror the light comes back up off the water, otherwise a reflection is only a chin in the dark
 if(uMir>.5){t=.30+.62*smoothstep(-.2,.9,n.z)*smoothstep(-.5,.5,-n.x*.6+.4);sh=1.;}
 float tone=smoothstep(.07,.96,c*mix(.10,1.,sh)*t*alb);
 tone=max(tone,deckL(wp,n)*alb*.85);
 tone=max(tone,uFlash*(smoothstep(-.1,.7,dot(n,uFD))*.55+.8*pow(1.-f,2.5))*alb);
 return tone;}
// in fog the block is cut the other way round: people are what is left standing in ink
float fogged(float tone,vec3 wp){if(uFog<=0.)return tone;float f=fogAt(wp);return max(mix(tone,tone*.42,uFog)*(1.-smoothstep(.30,.60,f)),smoothstep(.55,1.05,f)*.92);}
`;
const partFS=`uniform sampler2D tex;uniform float alb,ID,armOnly,cuff,pat;varying vec3 nW,wp,rp;varying vec2 st;
`+LIT+`
void main(){
 if(uMir>.5&&wp.y<uH0+.004)discard;
 if(armOnly>0.&&abs(rp.x)<armOnly||cuff>0.&&abs(rp.x)>cuff)discard;
 vec3 n=normalize(nW)*(gl_FrontFacing?1.:-1.);
 if(uMode>1.5){gl_FragColor=vec4(1.);return;}
 float tone,s,al,D=4.6,a=texture2D(tex,st).r;
#ifdef SKIN
 tone=litTone(n,wp,alb,.0)*mix(.10,1.12,smoothstep(.36,.60,a));s=rp.y*.8-rp.z*.6;al=rp.x+rp.z;D=4.3;
#else
 // wet cloth hangs in long creases; the block keeps them solid
 float f1=ns(vec2(rp.x*30.+rp.y*7.,rp.y*4.5+rp.z*8.)),f2=ns(vec2(rp.x*13.-rp.y*9.+5.,rp.y*6.+rp.z*5.));float fold=mix(.42,1.16,smoothstep(.24,.58,f1*.62+f2*.38));
 tone=litTone(n,wp,alb*mix(1.,.45+1.25*a,.55)*fold,.0);
 vec3 h=normalize(normalize(uLP-wp)+normalize(cameraPosition-wp));tone+=cone(wp)*pow(max(dot(n,h),0.),22.)*.42;
 if(pat>.5)tone*=mix(.12,1.25,step(.5,fract((rp.y+.18*max(0.,abs(rp.x)-.2))*15.)));
 float arm=smoothstep(.17,.26,abs(rp.x));
 s=mix(rp.x*.55*sign(rp.x+1e-4)+rp.y*.62,rp.y*.72+abs(rp.x)*.18,arm)+.012*ns(rp.xy*26.);al=mix(rp.y,rp.x,arm);D=5.0;
#endif
 tone=clamp(fogged(tone,wp),0.,1.);
 if(uMode>.5){gl_FragColor=vec4(tone,0.,0.,1.);return;}
 gl_FragColor=vec4(carve(s,al,tone,D),0.,tone,fogId(ID,fogAt(wp)));
}`;
const RING=(()=>{const m=glMat('',`varying vec3 nW,wp,rp;varying vec2 st;uniform float ID;void main(){if(uMir>.5&&wp.y<uH0+.004)discard;if(uMode>1.5){gl_FragColor=vec4(1.);return;}
 vec3 n=normalize(nW);float a=st.x,tone=litTone(n,wp,1.,0.);
 // four red bands, and the grab-line lashed around the outside
 float band=step(.52,abs(fract(a*4.+.5)-.5)*2.);float edge=smoothstep(.02,.0,abs(abs(fract(a*4.+.5)-.5)*2.-.52));
 float lash=smoothstep(.10,.06,abs(st.y-.02-.055*abs(sin(a*25.13))))+smoothstep(.10,.06,abs(st.y-1.02+.055*abs(sin(a*25.13))));
 tone=fogged(tone,wp);tone*=1.-.8*edge;
 float s=sin(st.y*6.2831)*.075+.02*ns(vec2(a*60.,st.y*9.)),al=a*9.;
 if(uMode>.5){gl_FragColor=vec4(tone*(1.-band),clamp(tone*1.4+.1,0.,1.)*band,0.,1.);return;}
 float c=carve(s,al,clamp(tone,0.,1.),4.8),r=carve(s,al,clamp(tone*1.5+.10,0.,.98),4.8);
 float ff=fogAt(wp),k=step(ns(vec2(a*70.,st.y*6.)),1.-smoothstep(.62,.95,ff));gl_FragColor=vec4(mix(c*(1.-band),1.,(1.-k)*uFog),r*band*mix(1.,k,uFog),tone,fogId(ID,ff));}`,{},{ID:{value:.42}});return m})();
const rigidVS=`uniform float uMir,uH0;varying vec3 nW,wp,rp;varying vec2 st;void main(){vec4 q=modelMatrix*vec4(position,1.);nW=mat3(modelMatrix)*normal;wp=q.xyz;if(uMir>.5){wp.y=2.*uH0-wp.y;nW.y=-nW.y;}st=uv;rp=position;gl_Position=projectionMatrix*viewMatrix*vec4(q.xyz,1.);}`;
RING.vertexShader=rigidVS;RING.fragmentShader=RING.fragmentShader.replace('varying vec3 nW,wp,rp;varying vec2 st;uniform float ID;','varying vec3 nW,wp,rp;varying vec2 st;uniform float ID;'+LIT);
const CORD=glMat(rigidVS,`varying vec3 nW,wp,rp;varying vec2 st;`+LIT+`void main(){if(uMode>1.5){gl_FragColor=vec4(1.);return;}vec3 n=normalize(nW);float t=clamp(max(litTone(n,wp,1.1,0.),deckL(wp,n)*1.3)+uFog*.4,0.,1.);float g=abs(fract(st.x*15.+st.y*1.)-.5)*2.;gl_FragColor=vec4(0.,step(.22,g)*step(.10,t),t,.86);}`,{side:T.DoubleSide});
function makeRing(parent){const g=new T.Group(),m=new T.Mesh(new T.TorusGeometry(.395,.082,20,84),RING);m.rotation.x=-PI/2;m.frustumCulled=false;g.add(m);parent.add(g);return g}
// The face in the water is the same block that is printed when they come aboard, bent over a skull so it can turn,
// speak, blink and catch the lamp. Eyes, mouth and chin in the 720x900 block.
const BUSTS={chen:[[285,305,457,305],[375,510,68,15],615],lin:[[270,308,435,308],[357,498,55,22],600],zhou:[[278,348,465,348],[360,572,66,18],690],shen:[[292,333,450,333],[368,515,52,25],605],zhu:[[308,300,480,300],[402,488,52,22],590],luo:[[285,270,442,270],[363,440,56,22],565],zheng:[[308,238,472,248],[390,420,42,10],520],mei:[[292,278,450,275],[378,447,44,22],540],mu:[[292,352,435,352],[345,488,42,14],575],fang:[[282,330,458,330],[368,532,48,18],640],qiu:[[270,330,435,327],[360,498,52,18],590],ding:[[296,380,462,375],[398,570,50,18],655]};
class Bust{
 constructor(parent){
  this.u={tex:{value:null},eyes:{value:new T.Vector4()},mouth:{value:new T.Vector4()},open:{value:0},shut:{value:0},glow:{value:0},hd:{value:new T.Matrix3()},hc:{value:new T.Vector4(.5,.35,.2,.3)},fr:{value:new T.Vector4(.35,.4,.135,.68)},pv:{value:new V3(0,.10,.03)},ID:{value:.47}};
  this.mesh=new T.Mesh(new T.PlaneGeometry(1,1,26,34),glMat(`uniform mat3 hd;uniform vec4 hc,fr;uniform vec3 pv;uniform float uMir,uH0;varying vec2 st;varying vec3 wp;
  void main(){st=uv;vec2 p=vec2(uv.x,1.-uv.y),e=(p-hc.xy)/hc.zw;vec3 q=vec3((p.x-.5)*fr.x,fr.y-p.y*fr.x*1.25,fr.z);
   q.z+=.080*sqrt(max(0.,1.-dot(e,e)))+.030*(1.-pow(abs(p.x*2.-1.),2.))*smoothstep(fr.w-.10,fr.w+.12,p.y);
   float w=1.-smoothstep(fr.w-.01,fr.w+.11,p.y);q=mix(q,pv+hd*(q-pv),w);
   vec4 m=modelMatrix*vec4(q,1.);wp=m.xyz;if(uMir>.5)wp.y=2.*uH0-wp.y;gl_Position=projectionMatrix*viewMatrix*vec4(m.xyz,1.);}`,`
  varying vec2 st;varying vec3 wp;uniform sampler2D tex;uniform vec4 eyes,mouth;uniform float open,shut,glow,ID;
  void main(){
   if(uMir>.5&&wp.y<uH0+.004)discard;vec2 p=vec2(st.x,1.-st.y);
   float gap=0.;if(open>0.){vec2 d=p-mouth.xy;float wx=exp(-pow(d.x/(mouth.z*1.9),2.)),mv=open*.10*wx,fall=1.-smoothstep(0.,.20,d.y-mv);
    if(d.y>0.){float src=d.y-mv*fall;if(src<0.){gap=step(abs(d.x)/(mouth.z*1.05),sqrt(max(0.,1.-pow((d.y-mv*.5)/(mv*.55+1e-4),2.)*.55)));p.y=mouth.y+max(src,-.004);}else p.y=mouth.y+src;}}
   vec4 c=texture2D(tex,vec2(p.x,1.-p.y));if(c.a<.5)discard;if(uMode>1.5){gl_FragColor=vec4(1.);return;}
   // the curl of breath printed on the block belongs to the living; in the water it has to be earned
   if(c.a<.9)c=texture2D(tex,vec2(p.x-.010,1.-p.y+.052));
   float lid=0.;if(shut>.01)for(int i=0;i<2;i++){vec2 ec=i==0?eyes.xy:eyes.zw,d=(p-ec)/vec2(.058,.027);if(dot(d,d)<1.){float y=-1.+2.05*shut;if(d.y<y)c=texture2D(tex,vec2(p.x,1.-(ec.y-.034-.004*d.y)));lid=max(lid,1.-smoothstep(.10,.30,abs(d.y-y)));}}
   float w=clamp(fwidth(p.y)*220.,.05,.32),pap=smoothstep(.44-w,.44+w,c.g),red=smoothstep(.36-w,.36+w,c.r-c.g);pap*=(1.-red)*(1.-gap)*(1.-lid);red*=1.-gap;
   float L=uMode>.5?1.:max(cone(wp)*1.3,max(uFlash*.9,uDeck.w*.55/(1.+dot(wp-uDeck.xyz,wp-uDeck.xyz)*1.3)));
   // little light keeps only the boldest cuts
   float n=ns(vec2(p.x*26.,p.y*150.))*.72+ns(p*vec2(60.,90.))*.28,k=smoothstep(n*.80,n*.80+.12,L);
   // cuts run out before the edge of the block, where the sleeves take over
   float sd=min(p.x,1.-p.x);k*=mix(1.,smoothstep(.0,.045,sd-.05*ns(vec2(p.y*44.,3.))),smoothstep(.44,.56,p.y))*smoothstep(0.,.05,1.-p.y-.07*ns(vec2(p.x*36.,7.)));
   pap*=k;red*=max(k,.25*step(.1,L));
   vec2 as=vec2(1.,1.25);float ed=min(length((p-eyes.xy)*as),length((p-eyes.zw)*as));pap=max(pap,smoothstep(.0230,.0165,ed)*glow);
   if(uMode>.5){gl_FragColor=vec4(pap*.95,red,0.,1.);return;}
   if(uFog>0.){float ey=smoothstep(.0230,.0165,ed)*glow;pap=fogInk(pap,n,fogAt(wp));pap=max(pap,ey);}
   gl_FragColor=vec4(pap,red,1.,fogId(ID,fogAt(wp)));
  }`,{side:T.DoubleSide},this.u));
  this.mesh.frustumCulled=false;this.mesh.visible=false;parent.add(this.mesh);this.eyeL=new V3();this.mouthL=new V3();this.M=new M4()
 }
 load(id){const b=BUSTS[id];this.mesh.visible=!!b;if(!b)return;const [e,m,chin]=b,u=this.u,W=u.fr.value.x;u.tex.value=loadMap('p_'+id+'.webp');u.eyes.value.set(e[0]/720,e[1]/900,e[2]/720,e[3]/900);u.mouth.value.set(m[0]/720,(m[1]+m[3]*.2)/900,m[2]/720,m[3]/900);
  const cx=(e[0]+e[2])/2,ey=(e[1]+e[3])/2;u.hc.value.set(cx/720,(ey+45)/900,.30,.36);u.fr.value.y=.262+ey/720*W;u.fr.value.w=(chin+8)/900;
  const L=(x,y,z)=>new V3((x/720-.5)*W,u.fr.value.y-y/720*W,u.fr.value.z+z);this.eyeL=L(cx,ey,.078);this.mouthL=L(m[0],m[1],.070);u.pv.value.copy(L(cx,chin+20,-.06))}
 turn(q){this.M.makeRotationFromQuaternion(q);this.u.hd.value.setFromMatrix4(this.M)}
 at(v,out){return out.copy(v).sub(this.u.pv.value).applyMatrix4(this.M).add(this.u.pv.value)}
}
class Person{
 constructor(parent){
  this.root=new T.Group();parent.add(this.root);this.J=Array.from({length:41},()=>new M4());
  const part=(def,id,side)=>{const o=new T.Mesh(new T.BufferGeometry(),glMat(bodyVS,'#define '+def+'\n'+partFS,{side},{rig:{value:this.J},armOnly:{value:0},cuff:{value:0},tex:{value:noiseTex},alb:{value:1},ID:{value:id},pat:{value:0}}));o.frustumCulled=false;this.root.add(o);return o};
  this.skin=part('SKIN',.20,T.FrontSide);this.cloth=part('CLOTH',.335,T.DoubleSide);this.bust=new Bust(this.root);
  this.arms=[0,1].map(()=>({p:new V3(),q:new Q4(),pole:new V3(),fist:1,spread:0,init:false}));this.id=null;this.bare(.455,0)
 }
 // hide skin and cloth nearer to the spine than this
 bare(skin,cloth,cuff=0){this.skin.material.uniforms.armOnly.value=skin;this.cloth.material.uniforms.armOnly.value=cloth;this.cloth.material.uniforms.cuff.value=cuff;return this}
 dress(who){
  if(this.id===who.id)return this;this.id=who.id;this.who=who;const a=PEOPLE[who.type];
  this.P=Object.fromEntries(Object.entries(a.points).map(([k,v])=>[k,new V3(...v)]));const [file,data]=Object.values(a.cloth)[who.cloth]||Object.values(a.cloth)[0];
  this.skin.geometry=bodyGeo(a.skin);this.skin.material.uniforms.tex.value=loadMap(a.textures[who.skin]||a.textures[0]);this.cloth.geometry=bodyGeo(data);this.cloth.material.uniforms.tex.value=loadMap(file);
  this.skin.material.uniforms.alb.value=1.04;this.cloth.material.uniforms.alb.value=who.cloak??.8;this.cloth.material.uniforms.pat.value=who.stripes?1:0;
  this.bust.load(who.id);this.scale=who.scale||1;this.arms.forEach(a=>a.init=false);return this
 }
 head(pitch,yaw,bank,shut,jaw,glow){const q=euler(clamp(pitch,-.38,.55),clamp(yaw,-.6,.6),bank);this.J[1].copy(pivot(this.P.neck,q));this.bust.turn(q);this.bust.u.shut.value=shut;this.bust.u.open.value=jaw;this.bust.u.glow.value=glow}
 // the end of a red rope is still tied around both wrists
 cord(){this.cords=[0,1].map(()=>{const g=new T.Group();for(const d of [0,.0145]){const m=new T.Mesh(new T.TorusGeometry(.0345,.0062,8,26),CORD);m.position.z=d;m.rotation.z=d*60;m.scale.y=.86;m.frustumCulled=false;g.add(m)}this.root.add(g);return g})}
 // two-bone reach, then every finger joint
 arm(a,goal,pole,q,fist,spread,thumb=.16){
  const P=this.P,J=this.J,k=5+18*a,side=a?1:-1,pre=a?'l-':'r-',jt=n=>P[pre+n],s=jt('shoulder'),e=jt('elbow'),w=jt('hand');
  const up=e.distanceTo(s),lo=w.distanceTo(e),d=goal.clone().sub(s).clampLength(.17,up+lo-.004),wrist=s.clone().add(d),len=d.length();d.normalize();
  pole=pole.clone().addScaledVector(d,-d.dot(pole)).normalize();const z=(up*up-lo*lo+len*len)/(2*len);
  const elbow=s.clone().addScaledVector(d,z).addScaledVector(pole,Math.sqrt(Math.max(.0001,up*up-z*z)));
  const u=new Q4().setFromUnitVectors(e.clone().sub(s).normalize(),elbow.clone().sub(s).normalize()),v=new Q4().setFromUnitVectors(w.clone().sub(e).normalize(),wrist.clone().sub(elbow).normalize());
  J[k].copy(pivot(s,u));J[k+1].copy(pivot(e,v,elbow));
  if(this.cords){const g=this.cords[a];const f=wrist.clone().sub(elbow).normalize();g.position.copy(wrist).addScaledVector(f,-.034);g.quaternion.setFromUnitVectors(new V3(0,0,1),f)}
  const y=jt('finger-3-1').clone().sub(w).normalize(),x=jt('finger-5-1').clone().sub(jt('finger-2-1')).multiplyScalar(side);x.addScaledVector(y,-x.dot(y)).normalize();
  const bind=new Q4().setFromRotationMatrix(new M4().makeBasis(x,y,x.clone().cross(y))),inv=bind.clone().invert();
  J[k+2].copy(pivot(w,q.clone().multiply(inv),wrist));
  for(let i=0;i<5;i++){let prev=J[k+2];for(let b=0;b<3;b++){const bone=k+3+i*3+b,pt=jt('finger-'+(i+1)+'-'+(b+1)),ang=i?[.34,.60,.46][b]*fist-.067*spread:thumb*fist,fl=euler(ang,0,b===0&&i?side*(2.45-i)*(spread*.157-.095):0);J[bone].copy(prev).multiply(pivot(pt,bind.clone().multiply(fl).multiply(inv)));prev=J[bone]}}
 }
}
