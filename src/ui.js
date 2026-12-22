// Words on the block. Everything the player reads: what is happening, what to look for, what your hands can do, and how it turned out.
const UI=(()=>{
 const $=id=>document.getElementById(id),B=document.body,el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 const show=(id,v)=>{const e=typeof id==='string'?$(id):id;e.classList.toggle('on',!!v)};
 const fingers=()=>B.classList.contains('touch')?1:0,put=(e,t)=>{if(e.textContent!==t)e.textContent=t},NUM='零一二三四五六七八九十',cn=n=>n<=10?NUM[n]:n<20?'十'+NUM[n-10]:NUM[Math.floor(n/10)]+'十'+(n%10?NUM[n%10]:''),two=n=>n===2?'两':cn(n);
 // how long a line must stand before somebody with their hands full can have read it
 const read=t=>1.2+.21*t.replace(/[，。？！…—「」\s]/g,'').length;
 // speech stands beside the mouth it came from, in columns, like the captions in an old picture book
 let line=null,rad=0;const left={note:0,hind:0};
 const cols=t=>t.replace(/([，。？！]|——|……)(?=[^，。？！…—\n」])/g,'$1\n');
 function speech(text,dur=2.4,cls=''){const e=$('say');e.className=cls;e.textContent=cols(text);line={t:dur,cls,k:cls&&line?.cls===cls?line.k:undefined};show(e,!!text)}
 function follow(dt,p,off){
  const e=$('say');if(line){line.t-=dt;if(line.t<=0){line=null;show(e,0)}}
  if(rad>0){rad-=dt;if(rad<=0)show('radio',0)}
  for(const id in left)if(left[id]>0&&(left[id]-=dt)<=0)show(id,0);
  if(!line||!p)return;const W=innerWidth,H=innerHeight,w=e.offsetWidth,h=e.offsetHeight;let x,y;
  // the round buttons are the lowest thing a caption may touch
  const pad=id=>$(id).offsetParent?H-$(id).offsetTop+8:0,tall=W<=H;
  if(p.hang){x=clamp(p.x-w/2,8,W-w-8);y=clamp(p.y,H*.1,H-h-Math.max(H*.10,pad('tHaul')))}
  else if(off){const left=off<0;x=left?Math.max(14,W*.05,known.length?$('rules').offsetLeft+$('rules').offsetWidth+10:0):Math.min(W-w-Math.max(14,W*.05),B.dataset.mode==='play'?$('list').offsetLeft-w-10:W);y=H*.40-h/2}
  else{// beside the figure, never over its hands. on a narrow page it keeps off the rules and the list too, and goes above the head if it must
   const gap=p.gap||60,deck=B.dataset.mode==='play',r=$('rules'),n=$('list'),now=$('now'),L=deck&&known.length?r.offsetLeft+r.offsetWidth+8:8,R=tall?W-10:Math.min(W-96,pad('tHaul')?$('tHaul').offsetLeft-6:W,deck?n.offsetLeft-6:W),low=Math.max(H*.20,tall?pad('tCut'):0),lid=deck?now.offsetTop+now.offsetHeight+6:H*.05;
   const at=clamp(p.y-h*.42,Math.max(lid,H*.05),H-h-low),over=clamp((p.top||p.y)-h-H*.045,Math.max(lid,H*.09),H-h-low);
   const spots=[[p.x+gap,at],[p.x-gap-w,at],[p.x-gap*.42-w,over],[p.x+gap*.42,over]],free=([a,b],m)=>a>=L-m&&a+w<=R+m&&!(tall&&deck&&a+w>n.offsetLeft-4+m&&b<n.offsetTop+n.offsetHeight-m);
   // a line keeps the side it first took, or it would hop about with the waves
   if(line.k===undefined||line.k>=0&&!free(spots[line.k],24))line.k=spots.findIndex(q=>free(q,0));
   [x,y]=spots[line.k]||[clamp(p.x-gap*.42-w,L,R-w),over];x=clamp(x,L-6,W-w-4)}
  e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;B.classList.toggle('far',!!off)
 }
 const hush=()=>{line=null;show('say',0)};
 // the wireless writes its words out one by one, as the key taps them
 let wire=null;function radio(text,dur=3){$('radiotext').textContent='';wire={text,n:0};rad=dur;show('radio',1)}
 const typed=n=>{if(wire&&n!==wire.n){wire.n=n;$('radiotext').textContent=wire.text.slice(0,n)}};
 const keyed=(h,raw)=>{h.innerHTML='';for(const part of raw.split(/(空格|\bE\b|「.」)/)){if(!part)continue;h.append(/^(空格|E|「.」)$/.test(part)?el('kbd','',part.replace(/[「」]/g,'')):document.createTextNode(part))}};
 let hintKey='';function hint(key,ta='他'){if(!key){hintKey='';show('hint',0);return}if(hintKey===key+ta)return;hintKey=key+ta;keyed($('hint'),HINT[key][fingers()].replaceAll('{ta}',ta));show('hint',1)}
 const hinting=k=>hintKey.startsWith(k);
 // ---------- the list, and how many of them are sitting behind you
 const rows={};
 function list(folk){const o=$('names');o.innerHTML='';for(const f of folk){const r=el('li','',f.name);r.append(el('i','',f.seal));o.append(r);rows[f.id]=r}}
 function mark(id,k){const r=rows[id];if(!r)return;r.className=k||'';r.classList.add('hit');setTimeout(()=>r.classList.remove('hit'),900)}
 const count=(n,need)=>n?'船上'+two(n)+'人，'+(n>=need?'够了':'还差'+two(need-n)+'人'):'船上还没有人，要救'+two(need)+'人';
 const tally=(n,need)=>{const e=$('tally'),[a,b]=count(n,need).split('，');e.innerHTML='';e.append(el('span','',a+'，'),el('span','',b))};
 // ---------- who is on the rope: which watch, which rope, the name it gave, and the joss stick that measures its strength
 function now(w,j){const [b,s]=$('now').firstElementChild.children;put(b,WATCH[w].name);put(s,j||'');show('now',1)}
 const claim=t=>{put($('claim'),t||'');show('claim',!!t)};
 let burnt=-1;function joss(f){const j=$('joss');if(f===null){if(burnt!==null){burnt=null;show(j,0)}return}const v=Math.round(clamp(f)*200)/200;if(v===burnt)return;burnt=v;show(j,1);j.style.setProperty('--f',v);j.classList.toggle('low',v<.30)}
 // ---------- what the living look like. a row lights up once you have looked; the bell counts for itself
 const known=[];function rule(i,fresh){if(known.includes(i))return;known.push(i);const r=RULES[i],b=el('button','rule'+(fresh?' new':''));b.type='button';b.dataset.k=r.k;b.setAttribute('aria-label',r.w+'：'+r.t.replace('\n',''));b.append(el('b','',r.w),el('i','',r.n),el('span','',r.t+'\n'+r.how[fingers()]));b.onclick=e=>{e.stopPropagation();const v=!b.classList.contains('open');document.querySelectorAll('.rule.open').forEach(x=>x.classList.remove('open'));b.classList.toggle('open',v)};$('rules').append(b)}
 function rules(list_,fresh=[]){known.length=0;$('rules').innerHTML='';if(list_.length)$('rules').append(el('p','','活人是这样'));list_.forEach(i=>rule(i,fresh.includes(i)))}
 const rowOf=k=>$('rules').querySelector(`[data-k="${k}"]`);
 function check(k,state,text){const b=rowOf(k);if(!b)return;b.classList.toggle('seen',state==='seen');b.classList.toggle('bad',state==='bad');put(b.children[1],text||RULES.find(r=>r.k===k).n)}
 const unchecked=()=>known.forEach(i=>check(RULES[i].k));
 const point=k=>{document.querySelectorAll('.rule.ask').forEach(x=>x.classList.remove('ask'));if(k)rowOf(k)?.classList.add('ask')};
 // ---------- what your hands can do right now
 const K=[['空格',''],['E','敲钟'],['点击','割绳']].map(([k,t])=>{const s=el('span');s.append(el('kbd','',k),el('i','',t));$('keys').append(s);return s});
 function keys(what,pull=0,cuts=0){put(K[0].lastChild,what);K[0].classList.toggle('bad',what==='松手'||what==='先别绞');K[0].style.setProperty('--p',pull.toFixed(2));put(K[2].lastChild,cuts?'再割'+two(3-cuts)+'刀':'割绳');$('tHaul').style.setProperty('--p',pull.toFixed(2))}
 // the swell ahead: a strip of sea that slides toward the ring. where it is red a rope must not be hauled
 const LP=100,XM=62;let s0_=-9;const crestH=p=>34-27*Math.exp((Math.sin(p)-1)*1.25);
 function strip(s0){s0_=s0;const pts=(a,b)=>{let d='';for(let i=0;i<=40;i++){const p=a+(b-a)*i/40;d+=(i?'L':'M')+(p/(2*PI)*LP).toFixed(1)+' '+crestH(p).toFixed(1)}return d},N='http://www.w3.org/2000/svg',g=$('sea_');g.innerHTML='';
  const add=(d,c)=>{const e=document.createElementNS(N,'path');e.setAttribute('d',d);e.setAttribute('class',c);g.append(e)};
  for(let n=0;n<6;n++){const o=n*2*PI;add(pts(o,o+2*PI),'w');if(s0<1){const a=Math.asin(s0);add(pts(o+a,o+PI-a)+'L'+((o+PI-a)/(2*PI)*LP).toFixed(1)+' 37L'+((o+a)/(2*PI)*LP).toFixed(1)+' 37Z','r')}}}
 let bad_=null,st_=3;function swell(ph,s0,bad,strain,strands){B.classList.toggle('swell',ph!==null);if(ph===null)return;if(Math.abs(s0-s0_)>.004)strip(s0);const q=((ph/(2*PI))%1+1)%1;$('sea_').setAttribute('transform',`translate(${(XM-q*LP-LP).toFixed(2)} 0)`);$('float_').setAttribute('cy',(crestH(ph)-2.5).toFixed(1));
  if(bad!==bad_){bad_=bad;put($('swell').firstElementChild,bad?'松手':'能绞');$('swell').classList.toggle('bad',bad)}$('swell').style.setProperty('--s',strain.toFixed(2));if(strands!==st_){st_=strands;[...$('strands').children].forEach((x,i)=>x.classList.toggle('off',i>=strands))}}
 // ---------- pages. nothing on a page moves on until the reader says so
 const next=v=>{if(v)keyed($('next'),fingers()?'点一下，继续':'按 空格 继续');show('next',v)};
 function card(w){const W=WATCH[w],c=$('card');c.innerHTML='';const h=el('h2','',W.name);c.append(h,el('p','sub',W.hour+'\n'+W.sub));if(W.note)c.append(el('p','learn',W.note));const u=el('div','laws');for(const i of W.rules){const r=RULES[i],d=el('div','law'),t=el('div');t.append(el('span','',r.t),el('small','',r.how[fingers()]));d.append(el('b','',r.w),t);u.append(d)}c.append(u);const f=el('p','foot_',(w?'':LAW+'\n')+W.left);c.append(f);show(c,1)}
 function leaf(o){const w=$('who'),c=el('div','cols');w.innerHTML='';w.dataset.kind=o.kind||'';c.append(el('small','',o.tag),el('h3','',o.name),el('p','',cols(o.line)));if(o.why)c.append(el('em','',o.why));w.append(c);
  if(o.seal){const j=el('div','judge'),d=el('div');j.append(el('i','seal',o.seal));d.append(el('h4','',o.verdict));if(o.after)d.append(el('p','',o.after));j.append(d);w.append(j)}requestAnimationFrame(()=>show(w,1))}
 const judged=()=>$('who').classList.add('told');
 function tale(t,sum){const e=$('tale');e.innerHTML='';for(const l of t.split('\n'))e.append(el('p','',l));if(sum)e.append(el('p','sum',sum));requestAnimationFrame(()=>show(e,1))}
 // a circle of red ink around what you missed
 function circle(x,y,rx,ry=rx){const c=$('circle');if(x===undefined){show(c,0);return}c.style.cssText=`left:${x}px;top:${y}px;width:${rx*2}px;height:${ry*2}px`;show(c,1)}
 const notice=(t,d)=>{$('note').textContent=t;show('note',1);left.note=d||read(t)+.6};
 const behind=(t,right,d=1.9)=>{const n=$('hind');n.textContent=t;n.className=right?'r':'';show(n,1);left.hind=d};
 return{$,el,show,cn,two,read,known,behind,speech,follow,hush,radio,typed,hint,hinting,list,mark,tally,count,now,claim,joss,rules,rule,check,unchecked,point,keys,swell,rowOf,card,leaf,judged,tale,next,circle,notice,rows,cols,B}
})();
