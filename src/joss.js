// One stick of incense in a rice bowl, on a stake by the rail, lit for whoever is on the rope. It is the only clock on the boat.
// It gets shorter, its ash bends and falls, and what is left of every stick stays in the bowl until morning.
const Joss=(()=>{
 const g=new T.Group(),FOOT=.040,LONG=.200,SAND=.047;
 const u={left:{value:1},lit:{value:0},ash:{value:0},bend:{value:.6},drop:{value:9},from:{value:.2},stubs:{value:0},puff:{value:9},low:{value:0},show:{value:1}};
 const VS='varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const SHAPE=`varying vec2 p;uniform float left,lit,ash,bend,drop,from,stubs,puff,low,show,uWind;
 const vec2 BASE=vec2(.003,${SAND.toFixed(3)}),DIR=vec2(.0350,.99939);
 float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}
 vec2 tip(){return BASE+DIR*(${FOOT.toFixed(3)}+${LONG.toFixed(3)}*left);}
 // the ash keeps the shape of the stick for a while, and leans further out the longer it gets
 vec2 ashAt(float s){return tip()+DIR*s+vec2(DIR.y,-DIR.x)*bend*s*s*21.;}
 `;
 const body=new T.Mesh(new T.PlaneGeometry(.24,.80).translate(.02,-.004,0),glMat(VS,SHAPE+`
 void main(){
  float px=max(fwidth(p.x),1e-5),day=step(.5,uFog),on=smoothstep(.03,.12,uDeck.w+uFlash),lamp=min(1.,uDeck.w+uFlash);
  float pap=0.,red=0.,hit=0.;
  // a stake of driftwood with a board nailed across it
  float bend_=.0022*sin(p.y*31.)+.0014*sin(p.y*83.);
  if(p.y<=0.){float x=p.x-bend_,W=p.y>-.0125?.0315:.0118+.0016*sin(p.y*19.);if(abs(x)<W){hit=1.;float t=lamp*mix(.80,.05,smoothstep(-.9,.35,x/W))*mix(1.,.35,smoothstep(-.03,-.30,p.y));if(p.y>-.0125)t*=1.15;else if(p.y>-.026)t*=.12;pap=p.y>-.0125?carve(p.y*1.1+x*.02,x*6.,clamp(mix(t,t*.5,day),0.,1.),5.):carve(x*1.25+.0012*sin(p.y*60.),p.y*2.4,clamp(mix(t,t*.5,day),0.,1.),5.);}}
  // the bowl, lit from the side the lantern hangs on
  float hw=.0245+.0185*sqrt(clamp(p.y/.044,0.,1.)),nx=p.x/hw;
  if(p.y>-.002&&p.y<.046&&abs(nx)<1.){hit=1.;float t=lamp*mix(.86,.10,smoothstep(-.95,.45,nx+.10*sin(p.y*90.)))*mix(.55,1.,smoothstep(0.,.030,p.y));t=max(t,.30*lamp*smoothstep(.80,1.,nx));if(abs(p.y-.0335+.0022*nx*nx)<.0017)t*=.08;pap=carve(p.y*.92-.0055*nx*nx,p.x*9.,clamp(mix(t,t*.55,day),0.,1.),5.2);}
  vec2 e=(p-vec2(0.,.0455))/vec2(.0430,.0088);float r=length(e);
  if(r<1.){hit=1.;pap=r>.86?lamp*step(-.75,-e.x):step(.60-.22*lamp*(1.-day),ns(p*vec2(900.,2100.)))*on*.9;}
  // what is left of the others
  for(int i=0;i<12;i++){float k=float(i);if(k>=stubs)break;vec2 a=vec2((h11(k*7.3+2.)-.5)*.058,.0445+(h11(k*3.1+5.)-.5)*.0060),b=a+vec2((h11(k*5.7+1.)-.5)*.018,.013+.013*h11(k*9.1));float d=seg(p,a,b);if(d<1.1*px+.0004){hit=1.;red=on;pap=0.;}else if(d<2.4*px&&hit<.5){hit=1.;}}
  if(show>.5){
   // against the fog the outline is printed as well, so the stick itself is cut thinner
   vec2 T_=tip();float l=dot(p-BASE,DIR),L=dot(T_-BASE,DIR),w=mix(max(.0028,1.6*px),.0011,day),m=w+2.2*px*(1.-day),side=dot(p-BASE,vec2(DIR.y,-DIR.x));
   float d=seg(p,BASE,T_);
   if(d<m){hit=1.;pap=0.;red=0.;
    // a red bamboo foot, then the part that burns
    if(l<${FOOT.toFixed(3)}){if(d<w*.66)red=on;}
    else if(d<w){float grain=step(.24,ns(vec2(l*1500.,side*900.+3.)));pap=on*step(side,w*.42)*grain*(1.-day);}}
   // ash: only the outline of a stick, in grey dust
   if(ash>.0008){float a=9.,at=0.;vec2 o=T_;for(int i=1;i<=7;i++){float s=ash*float(i)/7.;vec2 q=ashAt(s);float k=seg(p,o,q);if(k<a){a=k;at=s;}o=q;}
    if(a<w+2.*px*(1.-day)){hit=1.;red=0.;pap=a<w*.94?mix(on*step(.44,ns(vec2(at*2600.,side*1500.+9.))),1.-step(.52,ns(vec2(at*2600.,side*1500.+9.))),day):0.;}}
   // the ember breathes. when there is little left it breathes faster
   float glow=.62+.38*sin(uT*mix(2.1,8.5,low))*mix(.6,1.,ns(vec2(uT*1.7,4.)));vec2 E=T_-DIR*.0028;float q=length((p-E)*vec2(1.,.62)),R=max(.0050,3.1*px)*(1.+.24*glow*lit);
   if(q<R+1.6*px*(1.-day)&&l<L+.0015){hit=1.;pap=0.;red=q<R?lit:0.;if(q<R*.46*glow*lit)pap=1.,red=0.;}
   // a piece of ash on its way down
   if(drop<.55){vec2 a=vec2(T_.x+bend*.010+.016*drop*bend,from-2.3*drop*drop);if(a.y>.046){float k=seg(p,a,a+vec2(cos(drop*9.),sin(drop*9.))*.0065);if(k<2.*px){hit=1.;pap=1.-day;red=0.;}}}
  }
  if(hit<.5)discard;gl_FragColor=vec4(pap,red,1.,.90);
 }`,{side:T.DoubleSide},{...u,uWind:Sea.wind}));
 // the smoke has no edge of its own, so it must not leave one on the plate
 const smoke=new T.Mesh(new T.PlaneGeometry(.40,.46).translate(.06,.235,.002),glMat(VS,SHAPE+`
 void main(){
  if(show<.5)discard;float px=max(fwidth(p.x),1e-5),on=smoothstep(.04,.2,uDeck.w+uFlash);vec2 o=ash>.0008?ashAt(ash):tip();float y=p.y-o.y,H=.17+.03*sin(uT*.31),k=clamp(y/H,0.,1.);
  if(y<0.||on<.5)discard;float a=0.,thin=mix(1.,.55,low*step(0.,sin(uT*11.)));
  // it climbs as one thread, then opens into two and loses its way
  for(int i=0;i<2;i++){float f=float(i),s=f*2.-1.;float x=o.x+uWind*.17*pow(k,1.5)+s*.0125*k*k*(1.+sin(uT*.7))+(.0035+.017*k)*k*sin(y*mix(44.,62.,f)-uT*(2.3+.5*f)+f*1.9);
   float w=(1.15+1.1*k)*px*thin;float gone=step(ns(vec2(y*52.-uT*2.1,f*7.+2.)),1.18-1.15*k);a=max(a,step(abs(p.x-x),w)*gone*step(k,.995)*lit);
   // the last breath of it, after the ember has died
   if(puff<1.){float z=y/(.05+.30*puff),X=o.x+uWind*.25*pow(clamp(z,0.,1.),1.4)+(.004+.026*z)*sin(y*38.-uT*3.+f*2.6);a=max(a,step(abs(p.x-X),(1.4+3.6*z)*px*(1.-puff))*step(z,1.)*step(ns(vec2(y*70.-uT*3.,f*5.)),1.15-puff*1.1-.25*z));}}
  if(a<.5)discard;gl_FragColor=vec4(uFog>.5?0.:1.,0.,1.,.90);
 }`,{side:T.DoubleSide,depthWrite:false,...OVER},{...u,uWind:Sea.wind}));
 body.frustumCulled=smoke.frustumCulled=false;body.renderOrder=3;smoke.renderOrder=7;g.add(body,smoke);Press.boat.add(g);
 let cap=.018,was=1;
 // a new stick for a new rope. n is how many have burnt before it
 const light=n=>{u.left.value=was=1;u.lit.value=1;u.ash.value=.0012;u.drop.value=9;u.puff.value=9;u.low.value=0;u.stubs.value=n;u.show.value=1;cap=.016;u.bend.value=.5+.4*Math.random()};
 // how much of it is still there: 1 when it is lit, 0 when it is gone
 const burn=(f,dt)=>{f=clamp(f);u.left.value=f;u.low.value=damp(u.low.value,f<.28?1:0,3,dt);if(f<=0&&u.lit.value){u.lit.value=0;u.puff.value=0;return true}return false};
 function step(dt){
  u.drop.value+=dt;if(u.puff.value<1)u.puff.value=Math.min(1,u.puff.value+dt/2.2);
  const b=Math.max(0,was-u.left.value);was=u.left.value;u.ash.value+=b*LONG*.92;
  if(u.ash.value>cap){u.from.value=SAND+FOOT+LONG*u.left.value+u.ash.value*.6;u.drop.value=0;u.ash.value=.0035;cap=.012+.014*Math.random();u.bend.value=(.35+.55*Math.random())*(Math.random()<.8?1:-1)}}
 return{g,u,light,burn,step,empty(n){u.show.value=0;u.stubs.value=n}}
})();
