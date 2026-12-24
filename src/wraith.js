// The dead are prints. Twenty-eight blocks, each lit by the same lamp, able to open its mouth and turn its head.
// eyes and mouth in 1024x1536 block coordinates: [[eye,eye],[lip x, lip y, half width, half height]]
const MARKS=[[[],[516,536,40,12]],[[[448,484],[574,484]],[518,624,35,12]],[[[422,396],[602,396]],[510,570,96,30]],[[[580,260]],[540,400,40,14]],[[[428,306],[588,304]],[514,580,58,210]],[[[434,436],[586,436]],[514,624,58,12]],[[[446,410],[596,410]],[510,524,60,14]],[[[436,322]],[512,490,55,18]],[[[430,334],[590,334]],[522,510,68,72]],[[[450,374],[576,374]],[510,530,42,48]],[[[424,392],[576,392]],[500,564,74,34]],[[],[516,552,44,44]],[[[448,364],[596,364]],[520,500,78,40]],[[[442,436],[566,436]],[506,570,36,26]],[[[452,332],[574,332]],[500,476,40,10]],[[[456,434],[572,434]],[524,600,74,62]],[[[460,400],[582,380]],[546,526,54,22]],[[[458,464],[588,462]],[530,576,90,14]],[[[464,430],[568,430]],[514,560,38,10]],[[[448,330],[572,330]],[512,460,44,14]],[[[576,364]],[510,490,30,10]],[[],[508,170,54,34]],[[[554,372]],null],[[[500,350],[594,350]],[552,464,34,16]],[[[398,262],[326,380]],null],[[[438,308],[590,308]],[516,436,92,26]],[[[460,368],[580,364]],[526,520,38,44]],[[[452,348],[558,322]],[514,466,42,18]]];
class Print{
 constructor(parent,screen=false){
  this.screen=screen;const u=this.u={tex:{value:null},open:{value:0},sway:{value:0},tilt:{value:0},reveal:{value:1},glow:{value:0},lit:{value:0},eyes:{value:new T.Vector4(0,0,0,0)},mouth:{value:new T.Vector4(0,0,0,0)},ID:{value:.55},tear:{value:0},base:{value:.905},near:{value:0}};
  const m=glMat(screen?`varying vec2 st;varying vec3 wp;void main(){st=uv;wp=vec3(0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`:`varying vec2 st;varying vec3 wp;uniform float uMir_;void main(){st=uv;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;if(uMir_>.5)wp.y=2.*uH0_-wp.y;gl_Position=projectionMatrix*viewMatrix*q;}`.replace('uniform float uMir_;','uniform float uMir_,uH0_;'),`
  varying vec2 st;varying vec3 wp;uniform sampler2D tex;uniform vec4 eyes,mouth;uniform float open,sway,tilt,reveal,glow,lit,ID,tear,base,near;
  void main(){
   if(uMode>.5&&uMode<1.5&&wp.y<uH0+.01)discard;
   vec2 p=vec2(st.x,1.-st.y);
   // hanging hair and cloth drift, the head can roll on the neck
   float up=clamp((base-p.y)/base,0.,1.);
   p.x+=sway*.030*up*up+.0040*sin(p.y*17.-uT*1.3)*(1.-up)*step(.001,abs(sway));
   if(abs(tilt)>.001){vec2 nk=vec2(.5,.46);float k=1.-smoothstep(.36,.60,p.y);float a=tilt*k;vec2 d=(p-nk)*vec2(1.,1.5);p=nk+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a))/vec2(1.,1.5);}
   // the jaw: pull the block down below the lip line and leave the gap uncut
   float gap=0.;if(open>0.&&mouth.z>0.){vec2 d=p-mouth.xy;float wx=exp(-pow(d.x/(mouth.z*1.9),2.));float mv=open*.16*wx;float fall=1.-smoothstep(0.,.34,d.y-mv);
    if(d.y>0.){float src=d.y-mv*fall;if(src<0.){gap=step(abs(d.x)/(mouth.z*(1.05+.25*open)),sqrt(max(0.,1.-pow((d.y-mv*.5)/(mv*.55+1e-4),2.)*.55)));p.y=mouth.y+max(src,-.004);}else p.y=mouth.y+src;}
    p.y+=open*.010*exp(-pow((p.y-mouth.y+.05)/.06,2.))*step(p.y,mouth.y);}
   if(tear>0.){float r=floor(p.y*64.);p.x+=(h21(vec2(r,floor(uTick*2.)))-.5)*tear*.16*step(.5,h21(vec2(r*.7,floor(uTick*2.)+5.)));}
   if(p.x<.004||p.x>.996||p.y<.004||p.y>base)discard;
   vec4 c=texture2D(tex,vec2(p.x,1.-p.y));if(c.a<.5)discard;
   float w=clamp(fwidth(p.y)*200.,.05,.32);float pap=smoothstep(.44-w,.44+w,c.g),red=smoothstep(.36-w,.36+w,c.r-c.g);pap*=1.-red;
   pap*=1.-gap;red*=1.-gap;
   float L=lit;if(uMode>.5&&uMode<1.5)L=1.;else if(lit<.99){L=max(L,cone(wp)*1.25);L=max(L,uFlash*.9);L=max(L,uDeck.w*.5/(1.+dot(wp-uDeck.xyz,wp-uDeck.xyz)*1.2));}
   // little light keeps only the boldest cuts
   float n=ns(vec2(p.x*26.,p.y*150.))*.72+ns(p*vec2(60.,90.))*.28;float k=smoothstep(n*.80,n*.80+.12,L);
   k*=smoothstep(0.,.10,reveal*1.25-(.55*ns(vec2(p.x*9.,p.y*120.))+.55*abs(p.y-.30)));
   pap*=k;red*=max(k,.0);
   vec2 as=vec2(1.,1.5);float ed=min(eyes.x>0.?length((p-eyes.xy)*as):9.,eyes.z>0.?length((p-eyes.zw)*as):9.);
   float ey=smoothstep(.0125,.0095,ed)*glow;pap=max(pap,ey*(1.-smoothstep(.0042,.0026,ed)*.0));
   if(uMode>1.5){gl_FragColor=vec4(1.);return;}
   if(uMode>.5){gl_FragColor=vec4(pap*.95,red,0.,1.);return;}
   if(uFog>0.)pap=max(fogInk(pap,n,fogAt(wp)),ey);
   gl_FragColor=vec4(pap,red,1.,fogId(ID,fogAt(wp)));
  }`,{side:T.DoubleSide,depthTest:!screen,depthWrite:!screen},{...u,uMir_:U.uMir,uH0_:U.uH0});
  this.mesh=new T.Mesh(new T.PlaneGeometry(1,1.5).translate(0,.75,0),m);this.mesh.frustumCulled=false;if(screen)this.mesh.renderOrder=50;parent.add(this.mesh);this.mesh.visible=false;this.id=-1
 }
 // a number is one of the twenty-eight; a name is a loose piece, such as a hand
 load(id){if(this.id===id)return this;this.id=id;const [e,m]=MARKS[id]||[[],null];this.u.tex.value=loadMap((typeof id==='number'?'g'+String(id).padStart(2,'0'):id)+'.webp');const E=this.u.eyes.value.set(0,0,0,0);if(e[0]){E.x=e[0][0]/1024;E.y=e[0][1]/1536}if(e[1]){E.z=e[1][0]/1024;E.w=e[1][1]/1536}
  if(m)this.u.mouth.value.set(m[0]/1024,(m[1]+(m[3]>30?m[3]*.35:0))/1536,m[2]/1024,m[3]/1536);else this.u.mouth.value.set(0,0,0,0);return this}
 // hold one point of the block (0..1 from its top left corner) against a point in the water
 pin(p,bx,by,h,roll=0){const o=this.mesh,c=Press.cam.position,k=h/1.5,x=(bx-.5)*k,y=(1-by)*h,ca=C(roll),sa=S(roll),yaw=Math.atan2(c.x-p.x,c.z-p.z),X=x*ca-y*sa,Y=x*sa+y*ca;o.scale.setScalar(k);o.rotation.set(0,yaw,roll,'YXZ');o.position.set(p.x-X*C(yaw),p.y-Y,p.z+X*S(yaw))}
 stand(x,y,z,h){const o=this.mesh;o.scale.setScalar(h/1.5);o.position.set(x,y-h*(1-this.u.base.value),z);const c=Press.cam.position;o.rotation.y=Math.atan2(c.x-x,c.z-z)}
}
// Every flash shows you how many of them there are.
const Crowd=(()=>{
 const N=74,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
 const sd=new Float32Array(N*4),r=lcg(414);for(let i=0;i<N;i++){const z=6.5+Math.pow(r(),1.4)*26,x=(r()*2-1)*(2+z*.62);sd.set([Math.abs(x)<1.1&&z<9?x+Math.sign(x||1)*1.6:x,z,.82+.34*r(),r()],i*4)}q.setAttribute('sd',new T.InstancedBufferAttribute(sd,4));q.instanceCount=N;
 const u={amt:{value:0},come:{value:0},eyesOn:{value:0}};
 const m=new T.Mesh(q,glMat(`attribute vec4 sd;uniform float uT,come,uFog;varying vec2 st;varying float rn,dz;void main(){rn=sd.w;st=vec2(position.x,position.y);float z=-mix(sd.y,sd.y*.25+1.1,come),q=1.;if(uFog>.3){z=-(4.6+(sd.y-6.5)*.34)*mix(1.,.66,come);q=-z/sd.y*1.15;}dz=-z;float s=sd.z;float y=-.08+.05*sin(uT*.9+sd.w*20.)+position.y*.74*s;vec3 p=vec3(sd.x*(uFog>.3?q:mix(1.,.62,come))+position.x*.36*s,y,z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec2 st;varying float rn,dz;uniform float amt,eyesOn;
 void main(){if(rn>amt)discard;vec2 p=vec2(st.x*.36,st.y*.74);float lean=(h11(rn*77.)-.5)*.10;p.x-=lean*smoothstep(.2,.7,st.y);
  float hr=step(.42,h11(rn*31.)),hat=step(.80,h11(rn*53.)),nod=(h11(rn*19.)-.5)*.05;p.x-=nod*smoothstep(.40,.6,p.y);
  float head=length((p-vec2(0.,.560))*vec2(1.18,.90))-.098;
  // hair hangs straight down into wet shoulders that slope away to nothing
  float hw=.088+.030*smoothstep(.56,.30,p.y)+.010*sin(p.y*40.+rn*9.);float hair=max(abs(p.x)-hw,max(p.y-.60,.16-p.y));
  float sw=.052+.155*sqrt(clamp((.415-p.y)/.16,0.,1.))+.045*clamp((.30-p.y)*2.,0.,1.)+.008*sin(p.y*31.+rn*40.);float sh=max(abs(p.x)-sw,p.y-.415);sh=min(sh,max(abs(p.x)-.046,abs(p.y-.44)-.06));
  float brim=max(abs(p.x)-(.655-p.y)*1.75,max(p.y-.655,.570-p.y));
  float d=min(head,sh);d=min(d,mix(9.,hair,hr*(1.-hat)));d=min(d,mix(9.,brim,hat));if(d>.004*ns(st*20.))discard;
  float rim=smoothstep(-.018,-.004,d)*step(st.x,.25)*uFlash;float e=0.;for(int i=-1;i<2;i+=2)e=max(e,smoothstep(.0105,.0070,(1.-.42*eyesOn)*length(p-vec2(float(i)*.034+lean*.35,.560))));
  float pap=max(rim*step(.35,ns(st*vec2(9.,40.))),e*max(eyesOn,uFlash)),id=.5;
  // in the fog they are what is left of the ink
  if(uFog>.3){float f=uFog*(1.-exp(-max(0.,dz-1.6)*.155)),k=clamp(1.24-f*1.28,0.,1.)*smoothstep(.02,.44,st.y+.16*(ns(vec2(st.x*5.+rn*30.,rn*9.))-.5));pap=k>.86?0.:carve(p.y+rn,p.x*2.+rn*9.,1.-k,4.);id=k>.86?.5:.04;}
  gl_FragColor=vec4(pap,0.,1.,id);}`,{side:T.DoubleSide},u));m.frustumCulled=false;m.visible=false;Press.world.add(m);
 return{mesh:m,u}
})();
