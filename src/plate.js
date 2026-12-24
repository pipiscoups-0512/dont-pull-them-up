// Whole blocks printed straight onto the frame: a face when somebody comes aboard, twelve pairs of hands at the end.
class Plate{
 constructor(order=60){
  this.u={tex:{value:null},ids:{value:null},useId:{value:0},who:{value:new Float32Array(14).fill(1)},box:{value:new T.Vector4(0,0,1,1)},on:{value:1},lamp:{value:new T.Vector4(.5,.5,2,0)},asp:{value:1},cover:{value:1},shake:{value:0},rag:{value:0},ID:{value:.42}};
  this.mesh=new T.Mesh(new T.PlaneGeometry(2,2),glMat('varying vec2 sc;void main(){sc=position.xy;gl_Position=vec4(position.xy,0.,1.);}',`
  varying vec2 sc;uniform sampler2D tex,ids;uniform vec4 box,lamp;uniform float useId,who[14],on,asp,cover,shake,rag,ID;
  void main(){
   if(uMode>.5)discard;
   vec2 p=(sc-box.xy)/box.zw*.5+.5;
   if(shake>0.){float r=floor(p.y*40.);p.x+=(h21(vec2(r,floor(uTick*2.)))-.5)*shake*.05;}
   if(p.x<0.||p.x>1.||p.y<0.||p.y>1.){if(cover<.5)discard;gl_FragColor=vec4(0.,0.,0.,ID);return;}
   vec4 c=texture2D(tex,p);float w=clamp(fwidth(p.y)*220.,.05,.32);float pap=smoothstep(.44-w,.44+w,c.g),red=smoothstep(.36-w,.36+w,c.r-c.g);pap*=1.-red;pap*=step(.5,c.a);red*=step(.5,c.a);
   // the lamp passes over the block and only the cuts it reaches are printed
   vec2 d=(p-lamp.xy)*vec2(asp,1.);float r=length(d)+.10*(ns(p*7.)-.5);float L=max(lamp.w,smoothstep(lamp.z,lamp.z*.52,r));
   float n=ns(vec2(p.x*30.*asp,p.y*150.))*.70+ns(p*vec2(70.,96.))*.30;float g=on;
   if(useId>.5){int k=int(floor(texture2D(ids,p).r*255./16.+.5));for(int i=0;i<14;i++)if(i==k)g*=who[i];}
   // a small block has no frame: its cuts run out before the wood does
   if(rag>1.5){vec2 q=min(p,1.-p)*vec2(asp,1.);g*=smoothstep(0.,.05,min(q.x,q.y)-.06*ns(p*vec2(34.*asp,46.)));}else if(rag>0.){float sd=min(p.x,1.-p.x);g*=mix(1.,smoothstep(.0,.055,sd-.10*ns(vec2(p.y*40.,3.))),smoothstep(.62,.40,p.y))*smoothstep(0.,.07,p.y-.09*ns(vec2(p.x*30.,7.)));}
   L*=g;float k=smoothstep(n*.82,n*.82+.12,L);pap*=k;red*=smoothstep(n*.5,n*.5+.12,L);
   gl_FragColor=vec4(pap,red,1.,ID);
  }`,{depthTest:false,depthWrite:false},this.u));
  this.mesh.frustumCulled=false;this.mesh.renderOrder=order;this.mesh.visible=false;Press.air.add(this.mesh)
 }
 load(file,asp,ids){this.u.tex.value=loadMap(file);this.u.asp.value=asp;if(ids){const t=loadMap(ids);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;this.u.ids.value=t;this.u.useId.value=1}else this.u.useId.value=0;return this}
 // fit the block into the frame: centre in clip space, height as a share of the frame
 place(cx,cy,h,mode='height'){const a=Press.cam.aspect,A=this.u.asp.value;let hh=h;if(mode==='cover')hh=h*Math.max(1,a/A);if(mode==='width')hh=h*a/A;this.u.box.value.set(cx,cy,hh*A/a,hh);return this}
 show(v){this.mesh.visible=v;return this}
}
// The same boat, from the place nobody looks at it from.
const Bow=(()=>{
 const u={men:{value:Array.from({length:12},()=>new T.Vector4(0,0,0,-1))},glow:{value:1},bob:{value:0},bell:{value:0},arm:{value:new Float32Array(12)}};
 const m=new T.Mesh(new T.PlaneGeometry(1,1),glMat('varying vec2 st;varying vec3 wp;void main(){st=uv;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',`
 varying vec2 st;varying vec3 wp;uniform vec4 men[12];uniform float arm[12],glow,bob,bell;
 float cap(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
 float man(vec2 p,vec4 m,float up,out float ed){
  float h=m.y;p.x-=m.x;float d=length((p-vec2(0.,h))*vec2(1.12,.92))-.098;
  float sw=.060+.17*sqrt(clamp((h-.13-p.y)/.20,0.,1.));d=min(d,max(abs(p.x)-sw,p.y-(h-.13)));d=min(d,max(abs(p.x)-.045,abs(p.y-h+.12)-.08));
  float k=m.z;
  if(k>.5&&k<1.5)d=min(d,max(abs(p.x)-(h+.20-p.y)*1.65,max(p.y-h-.20,h+.035-p.y)));
  if(k>1.5&&k<2.5)d=min(d,min(length((p-vec2(0.,h+.055))*vec2(1.,1.5))-.125,cap(p,vec2(0.,h+.035),vec2(.16*sign(m.x+.01),h+.02),.016)));
  if(k>2.5&&k<3.5)d=min(d,length((p-vec2(0.,h-.02))*vec2(1.,.80))-.128);
  if(k>3.5&&k<4.5)d=min(d,length(p-vec2(.085,h+.09))-.045);
  if(k>4.5&&k<5.5){d=min(d,cap(p,vec2(.095,h-.05),vec2(.115,h-.32),.026));d=min(d,cap(p,vec2(-.095,h-.05),vec2(-.115,h-.32),.026));}
  if(k>5.5)d=min(d,max(abs(p.x)-.122,abs(p.y-h+.10)-.16));
  // a hand lifted toward the rope
  if(up>0.)d=min(d,cap(p,vec2(-sign(m.x)*.16,h-.22),vec2(mix(-sign(m.x)*.22,-m.x,up*.62),mix(h-.42,.80,up)),.036));
  ed=d;return d;}
 void main(){
  vec2 p=wp.xy-vec2(0.,bob);float tilt=.018*sin(uT*.55);p=vec2(p.x*cos(tilt)-p.y*sin(tilt),p.x*sin(tilt)+p.y*cos(tilt));
  vec2 lp=vec2(-.62,1.98);vec2 d=p-lp;float r=length(d),a=atan(d.x,-d.y);
  // light as gouges running out from the flame
  float tone=glow*(1.18*exp(-r*.92)+.44*exp(-r*.24)-.115)*(.90+.20*ns(vec2(a*9.,uT*.7)));
  tone*=smoothstep(.05,.85,p.y);float pap=carve(a*.62,r*1.1,clamp(tone,0.,1.),3.6);float ID=.05;
  float disc=length(d*vec2(1.,1.12))-.135*smoothstep(.12,.5,glow);if(disc<0.&&glow>.12){pap=1.;ID=.93;}
  // three small flames, before somebody lifts them higher
  float red=0.;for(int i=-1;i<2;i++){float k=float(i);vec2 f=d-vec2(k*.072,-.03+.008*sin(uT*7.+k*2.));float y=clamp((f.y+.05)/.13,0.,1.);red=max(red,step(abs(f.x+.010*sin(uT*9.+k+f.y*30.)),.026*sqrt(y)*(1.-y)*2.1)*step(0.,f.y+.05));}
  red*=1.-smoothstep(.15,.5,glow);if(red>.5){pap=0.;ID=.93;}
  // pole and hood of the lantern
  float iron=min(cap(p,vec2(-.62,.5),vec2(-.62,2.62),.026),cap(p,vec2(-.62,2.60),vec2(-.62,2.20),.012));iron=min(iron,max(abs(d.x)-.17+d.y*.30,abs(d.y-.17)-.045));
  float sheer=.74+.058*p.x*p.x+.012*sin(p.x*9.);float hull=max(p.y-sheer,abs(p.x)-(2.55+.42*p.y));
  float body=9.,e;for(int i=0;i<12;i++){if(men[i].w<.5)continue;body=min(body,man(p,men[i],arm[i],e));}
  if(body<0.){ID=.22;pap=smoothstep(-.030,-.008,body)*step(.42,ns(vec2(p.x*24.,p.y*60.)))*step(0.,dot(normalize(d),vec2(dFdx(body),dFdy(body)))*-1.)*.9*exp(-r*.55)*glow;red=0.;}
  if(iron<0.){ID=.70;pap=0.;red=0.;}
  // the bell they ring for you
  vec2 b=p-vec2(.95,1.02);float ca=cos(bell),sa=sin(bell);b=vec2(b.x*ca-b.y*sa,b.x*sa+b.y*ca);float bd=max(abs(b.x)-(.055+.085*smoothstep(.0,-.24,b.y)),abs(b.y+.12)-.12);if(bd<0.){ID=.76;pap=step(-.05,b.x)*step(b.x,-.01)*.0+smoothstep(.016,.004,abs(b.x+.04+.10*b.y))*glow;}
  if(hull<0.){ID=.62;float pl=(sheer-p.y);float t=glow*(.62*smoothstep(.10,.0,pl)+.34*exp(-pl*2.6)*exp(-abs(p.x+.4)*.55));float s=pl*.95+.012*(fb(vec2(p.x*2.,pl*22.))-.5);pap=carve(s,p.x*1.4,clamp(t,0.,1.),4.6);float seam=smoothstep(.014,.006,abs(fract(pl/.155)-.5)*.155-.066+.0);red=0.;if(abs(abs(p.x)-1.32-.10*pl)<.045)pap=carve(p.x*.9,p.y*2.,clamp(t*1.4,0.,1.),4.6);}
  if(p.y<-.35)discard;gl_FragColor=vec4(pap,red,tone,ID);
 }`,{side:T.DoubleSide},u));
 m.frustumCulled=false;m.visible=false;m.scale.set(30,14,1);Press.world.add(m);
 return{mesh:m,u,lamp:new V3(-.62,1.98,0)}
})();
