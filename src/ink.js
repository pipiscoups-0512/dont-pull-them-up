// The print shop. Every surface is an ink block; light decides how wide each gouge is cut.
// Strokes live on the surfaces themselves, so they ride the waves and turn with a face.
const T=THREE,V3=T.Vector3,V2=T.Vector2,Q4=T.Quaternion,M4=T.Matrix4,PI=Math.PI;
const S=Math.sin,C=Math.cos;
const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n)),mix=(a,b,t)=>a+(b-a)*t;
const soft=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v)};
const pulse=(v,a,b,c,d)=>soft(a,b,v)*(1-soft(c,d,v));
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
function lcg(seed){let s=(seed>>>0)||1;const f=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};f.range=(a,b)=>mix(a,b,f());f.pick=a=>a[Math.floor(f()*a.length)];f.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};return f}

const noiseTex=(()=>{const r=lcg(20160714),d=new Uint8Array(256*256*4);for(let i=0;i<d.length;i++)d[i]=r()*256;const t=new T.DataTexture(d,256,256,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();

const WAVES=[[.16,.86,.105,1.02,.3],[-.62,1.02,.062,1.34,1.9],[.95,1.75,.036,1.83,4.1],[-1.9,2.7,.019,2.5,2.2],[2.6,4.6,.010,3.3,5.4]];
// sea state: x = overall height, y = how sharp the crests are
const U={
 uT:{value:0},uTick:{value:0},uPx:{value:1},uN:{value:noiseTex},uRes:{value:new V2(1,1)},
 uLP:{value:new V3(-.8,2.1,-.5)},uLD:{value:new V3(0,-.2,-1).normalize()},uLC:{value:new T.Vector4(.985,.996,1,.004)},
 uFlash:{value:0},uFD:{value:new V3(-.4,.7,-.6).normalize()},uFog:{value:0},uDeck:{value:new T.Vector4(-.95,1.5,-1.2,1)},
 uMode:{value:0},uMir:{value:0},uH0:{value:0},uSM:{value:null},uSMat:{value:new M4()},uShOn:{value:0},
 uSea:{value:new V2(1,.35)},uRing:{value:new T.Vector4(0,-9,1,0)},uRip:{value:Array.from({length:5},()=>new T.Vector4(0,0,-1,0))},
 uRefl:{value:null},uDread:{value:0}
};
function seaH(x,z,t,g){
 const s=U.uSea.value;let h=0,gx=0,gz=0;
 for(const [kx,kz,a,w,p] of WAVES){const th=kx*x+kz*z+w*t+p,e=Math.exp((S(th)-1)*s.y*2.2),A=a*s.x;h+=A*(S(th)*(1-s.y)+(2*e-1)*s.y);const d=A*C(th)*((1-s.y)+4.4*s.y*s.y*e);gx+=d*kx;gz+=d*kz}
 if(g){g.x=gx;g.y=gz}return h
}
const GLSL=`
uniform float uT,uTick,uPx,uFlash,uFog,uMode,uMir,uH0,uShOn,uDread;uniform sampler2D uN,uSM;uniform vec2 uRes;
uniform vec3 uLP,uLD,uFD;uniform vec4 uLC,uDeck;uniform mat4 uSMat;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uN,(i+f+.5)/256.,0.).r;}
float fb(vec2 p){return .52*ns(p)+.26*ns(p*2.03+7.1)+.14*ns(p*4.1+3.3)+.08*ns(p*8.3+1.7);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// One burin stroke system with continuous level of detail: when strokes crowd together every second one closes up.
float carve(float s,float al,float tone,float D){
 float fw=max(fwidth(s),1e-7),L=log2(fw*D*uPx),k=floor(L),fr=L-k,P=exp2(k),u=s/P,i=floor(u),f=abs(fract(u)-.5)*2.;
 float sp=P/fw,sc=(i+.5)*P,px=1./uPx;
 float m=.62*ns(vec2(al*3.1+floor(uTick)*.13,sc*41.))+.38*ns(vec2(al*11.+3.,sc*57.+9.));
 float w=tone+(m-.5)*.46*tone*(1.35-tone);
 w=mix(w,w*mix(1.+fr*.72,max(0.,1.-fr*1.25),mod(i,2.)),step(w,.93));
 float lw=w*sp*px,mn=1.25;
 float on=1.;
 if(lw<mn){on=step(ns(vec2(al*7.3+i*3.7,sc*29.+floor(uTick)*.21)),lw/mn*1.12-.06);w=mn/(sp*px);}
 // the thinnest black left standing between two gouges: it either prints as a line or breaks away
 float bw=(1.-w)*sp*px;if(bw<1.7){float g=step(ns(vec2(al*6.1+i*1.9,sc*33.)),bw*.62-.10);w=mix(1.,1.-1.7/(sp*px),g);}
 float aa=1.5*fw/P;w=w>.999?1.+2.*aa:w;
 return (1.-smoothstep(w-aa,w+aa,f))*on*step(.004,tone);
}
float cone(vec3 p){vec3 d=p-uLP;float r=length(d),c=dot(d/r,uLD);float rag=(ns(vec2(atan(d.y-uLD.y*r,d.x-uLD.x*r)*5.,floor(uTick)*.37))-.5)*(uLC.y-uLC.x)*.55;return uLC.z*smoothstep(uLC.x,uLC.y,c+rag)/(1.+r*r*uLC.w);}
// four in the morning the fog is the paper itself; inside the lamp there is a little less of it
float fogAt(vec3 p){return uFog*(1.-exp(-max(0.,length(cameraPosition-p)-1.3)*.42))*(1.-.45*min(1.,cone(p)));}
float fogInk(float pap,float n,float f){pap*=1.-smoothstep(.30,.60,f);return max(pap,smoothstep(n-.06,n+.06,f*1.16-.34));}
float fogId(float id,float f){return mix(id,.04,smoothstep(.70,.93,f));}
float shade(vec3 p){if(uShOn<.5)return 1.;vec4 q=uSMat*vec4(p,1.);vec3 s=q.xyz/q.w;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||q.w<0.)return 1.;float b=.0016;float d=0.;vec2 e=vec2(1./1024.);
 d+=step(s.z-b,texture2D(uSM,s.xy).r)*2.;d+=step(s.z-b,texture2D(uSM,s.xy+e).r);d+=step(s.z-b,texture2D(uSM,s.xy-e).r);return d*.25;}
float deckL(vec3 p,vec3 n){vec3 d=uDeck.xyz-p;float r=length(d);return uDeck.w*max(0.,dot(n,d/r)*.8+.2)/(1.+r*r*1.6);}
`;
const uni=(o={})=>({...U,...o});
const glMat=(vs,fs,o={},u={})=>new T.ShaderMaterial({uniforms:uni(u),vertexShader:vs,fragmentShader:'precision highp float;\n'+GLSL+fs,...o});

// overlays such as rain and breath must not disturb the contour plate kept in alpha
const OVER={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
const Press=(()=>{
 const renderer=new T.WebGLRenderer({antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.outputColorSpace=T.LinearSRGBColorSpace;
 const cam=new T.PerspectiveCamera(48,1,.08,120),scene=new T.Scene();
 // 0 sea and sky, 1 things afloat (also seen by the lamp and the mirror), 2 boat, 3 rain and overlays
 const world=new T.Group(),afloat=new T.Group(),boat=new T.Group(),air=new T.Group();
 scene.add(world,afloat,boat,air);
 const mkRT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,format:T.RGBAFormat,colorSpace:T.LinearSRGBColorSpace,...o});
 let ink=null,quality=1;
 const refl=mkRT(640,400),shadow=mkRT(1024,1024,{depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType)});
 shadow.depthTexture.minFilter=shadow.depthTexture.magFilter=T.NearestFilter;
 U.uRefl.value=refl.texture;U.uSM.value=shadow.depthTexture;
 const lcam=new T.PerspectiveCamera(26,1,.6,26),bias=new M4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 const post={uI:{value:null},uG:{value:null},uRes:U.uRes,uT:U.uT,uTick:U.uTick,uN:U.uN,uPx:U.uPx,uInv:{value:0},uDark:{value:0},uReg:{value:new V2(2,-1.5)},uDawn:{value:0},uShock:{value:0},uWarp:{value:0},uSunk:{value:0},uIris:{value:new T.Vector4(.5,.5,9,0)},uCut:{value:new T.Vector4(.5,.5,0,0)}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:post,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;
 varying vec2 uv_;uniform sampler2D uI,uN,uG;uniform vec2 uRes,uReg;uniform float uT,uTick,uPx,uInv,uDark,uDawn,uShock,uWarp,uSunk;uniform vec4 uIris,uCut;
 float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uN,(i+f+.5)/256.,0.).r;}
 float fb(vec2 p){return .52*ns(p)+.26*ns(p*2.03+7.1)+.14*ns(p*4.1+3.3)+.08*ns(p*8.3+1.7);}
 void main(){
  vec2 P=gl_FragCoord.xy/uPx,px=uPx/uRes,uv=uv_;
  // a blow through the block: rows of the print slip sideways for a frame or two
  if(uShock>0.){float r=floor(P.y/7.);uv.x+=(h21(vec2(r,floor(uTick*2.)))-.5)*uShock*.05*step(.55,h21(vec2(r*.37,floor(uTick*2.)+3.)));}
  if(uWarp>0.)uv+=uWarp*.012*vec2(ns(vec2(uv.y*9.,uT*.8))-.5,ns(vec2(uv.x*7.+4.,uT*.7))-.5);
  vec4 c=texture2D(uI,uv);
  float id=c.a,e=0.;vec2 q=px*1.35;
  e=max(e,abs(texture2D(uI,uv+vec2(q.x,0.)).a-id));e=max(e,abs(texture2D(uI,uv-vec2(q.x,0.)).a-id));e=max(e,abs(texture2D(uI,uv+vec2(0.,q.y)).a-id));e=max(e,abs(texture2D(uI,uv-vec2(0.,q.y)).a-id));
  // a moat of uncut wood is left around every figure so that white skin can sit on white water
  float mo=0.;vec2 r=px*3.4;for(int i=0;i<8;i++){float a=float(i)*.7854+.39;mo=max(mo,texture2D(uI,uv+vec2(cos(a),sin(a))*r).a-id);}
  float pap=c.r*(1.-smoothstep(.012,.028,e))*(1.-step(id,.11)*smoothstep(.09,.14,mo));
  float red=texture2D(uI,uv+uReg*px).g;
  // one stroke of the blade goes through everything on the block
  if(uCut.w>0.){vec2 d=(uv_-uCut.xy)*vec2(uRes.x/uRes.y,1.);float ca=cos(uCut.z),sa=sin(uCut.z),u=d.x*ca+d.y*sa,v=d.y*ca-d.x*sa;v+=.006*(ns(vec2(u*13.,floor(uTick*2.)+9.))-.5);float w=.0115*uCut.w*pow(max(0.,1.-abs(u-.06)/.78),.75)*(.7+.6*ns(vec2(u*34.,floor(uTick*2.))));float k=step(abs(v),w);pap=max(pap,k);red*=1.-k;}
  pap=mix(pap,1.-pap,uInv);
  // hand printing: long grain, starved patches, stray flecks that change with every pulled frame
  float tick=floor(uTick);
  vec4 G=texture2D(uG,uv_);float grain=G.r;
  float starve=smoothstep(.60,.80,grain)*.5+smoothstep(.70,.86,fb(P*.021+tick*.31))*.6;
  vec3 inkc=vec3(.026,.028,.030)+vec3(.030,.028,.025)*smoothstep(.44,.78,grain);
  vec3 paper=vec3(.898,.866,.790)*(.93+.07*G.g)-.03*smoothstep(.55,.8,G.b);
  float fleck=step(.99855,h21(floor(P/1.5)+tick*17.));
  pap=max(pap*(1.-.10*starve),fleck*.42*(1.-uDark));
  vec3 col=mix(inkc,paper,pap);
  float rr=red*(.86+.14*G.a)*(1.-.22*starve);
  col=mix(col,vec3(.765,.128,.062)*(.95+.08*G.g),rr);
  col*=1.-uDark;
  vec2 v=(uv_-.5)*vec2(1.05,1.);col=mix(col,inkc,smoothstep(.40,.86,dot(v,v)*1.55+.10*ns(uv_*9.))*.75*(1.-uDawn));
  // the light closing like an eye
  if(uIris.w>0.){float ir=length((uv_-uIris.xy)*vec2(uRes.x/uRes.y,1.))+.03*(ns(uv_*22.+tick)-.5);col=mix(col,vec3(.012,.013,.014),uIris.w*smoothstep(uIris.z,uIris.z+.05,ir));}
  gl_FragColor=vec4(col,1.);
 }`}));
 const ps=new T.Scene();ps.add(quad);const pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
 // the sheet of paper does not change from frame to frame, so its grain is worked out once per window size
 const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{uN:U.uN,uPx:U.uPx},depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform sampler2D uN;uniform float uPx;
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uN,(i+f+.5)/256.,0.).r;}
 float fb(vec2 p){return .52*ns(p)+.26*ns(p*2.03+7.1)+.14*ns(p*4.1+3.3)+.08*ns(p*8.3+1.7);}
 void main(){vec2 P=gl_FragCoord.xy/uPx;gl_FragColor=vec4(fb(vec2(P.x*.0042+2.,P.y*.17)),fb(P*.03),ns(P*vec2(.9,.12)),ns(P*.5));}`})),paper=new T.Scene();paper.add(sheet);let fibre=null;
 let W=0,H=0,pr=1;
 function size(w,h,dpr){
  W=w;H=h;pr=Math.min(dpr,2,2560/w,1600/h)*quality;pr=Math.max(.6,pr);
  renderer.setPixelRatio(1);renderer.setSize(Math.round(w*pr),Math.round(h*pr),false);
  renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';
  const pw=Math.round(w*pr),ph=Math.round(h*pr);ink?.dispose();ink=mkRT(pw,ph,{samples:4});post.uI.value=ink.texture;
  U.uRes.value.set(pw,ph);U.uPx.value=Math.max(.62,ph/900*(w<h?.72:1));
  refl.setSize(Math.round(pw*.6),Math.round(ph*.6));
  fibre?.dispose();fibre=mkRT(pw,ph,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});post.uG.value=fibre.texture;renderer.setRenderTarget(fibre);renderer.render(paper,pc);renderer.setRenderTarget(null);
  cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 const clear=new T.Color(0,0,0);
 function pass(target,camera,show,mode){
  U.uMode.value=mode;for(const g of [world,afloat,boat,air])g.visible=show.includes(g);
  renderer.setRenderTarget(target);renderer.setClearColor(clear,0);renderer.clear();renderer.render(scene,camera)
 }
 const api={renderer,cam,scene,world,afloat,boat,air,post,size,mirrorOn:true,shadowOn:true,before:null,
  get dim(){return{W,H,pr}},setQuality(q){quality=q;size(W,H,devicePixelRatio)},get quality(){return quality},
  frame(){
   if(api.shadowOn){
    lcam.position.copy(U.uLP.value);lcam.lookAt(new V3().copy(U.uLP.value).add(U.uLD.value));lcam.updateMatrixWorld();
    U.uSMat.value.copy(bias).multiply(lcam.projectionMatrix).multiply(lcam.matrixWorldInverse);
    // the plate being written must not also be read
    U.uShOn.value=0;U.uSM.value=null;pass(shadow,lcam,[afloat],2);U.uSM.value=shadow.depthTexture;U.uShOn.value=1
   }else U.uShOn.value=0;
   if(api.mirrorOn){
    const h=U.uH0.value;afloat.scale.y=-1;afloat.position.y=2*h;afloat.updateMatrixWorld(true);U.uMir.value=1;api.onMirror?.(true);
    U.uRefl.value=null;pass(refl,cam,[afloat],1);U.uRefl.value=refl.texture;api.onMirror?.(false);
    afloat.scale.y=1;afloat.position.y=0;afloat.updateMatrixWorld(true);U.uMir.value=0
   }
   pass(ink,cam,[world,afloat,boat,air],0);
   U.uMode.value=0;for(const g of [world,afloat,boat,air])g.visible=true;
   renderer.setRenderTarget(null);renderer.render(ps,pc)
  }};
 return api
})();
