// Words on the block. Everything the player reads, and nothing the player does not need yet.
const UI=(()=>{
 const $=id=>document.getElementById(id),B=document.body,el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 const show=(id,v)=>{const e=typeof id==='string'?$(id):id;e.classList.toggle('on',!!v)};
 // speech stands beside the mouth it came from, in columns, like the captions in an old picture book
 let line=null,rad=0;const left={note:0,hind:0};
 const cols=t=>t.replace(/([，。？！]|——|……)(?=[^，。？！…—\n])/g,'$1\n');
 function speech(text,dur=2.4,cls=''){const e=$('say');e.className=cls;e.textContent=cols(text);line={t:dur};show(e,1)}
 function follow(dt,p,off){
  const e=$('say');if(line){line.t-=dt;if(line.t<=0){line=null;show(e,0)}}
  if(rad>0){rad-=dt;if(rad<=0)show('radio',0)}
  for(const id in left)if(left[id]>0&&(left[id]-=dt)<=0)show(id,0);
  if(!line||!p)return;const W=innerWidth,H=innerHeight,w=e.offsetWidth,h=e.offsetHeight;let x,y;
  // the round buttons are the lowest thing a caption may touch
  const pad=id=>$(id).offsetParent?H-$(id).offsetTop+8:0,tall=W<=H;
  if(p.hang){x=clamp(p.x-w/2,8,W-w-8);y=clamp(p.y,H*.1,H-h-Math.max(H*.10,pad('tHaul')))}
  else if(off){const left=off<0;x=left?Math.max(14,W*.05):W-w-Math.max(14,W*.05)-(tall?0:74);y=H*.40-h/2}
  else{// beside the figure, never over its hands. on a narrow page it keeps off the rules and the list too, and goes above the head if it must
   const gap=p.gap||60,deck=B.dataset.mode==='play',r=$('rules'),n=$('list'),L=deck&&known.length?r.offsetLeft+r.offsetWidth+8:8,R=tall?W-10:Math.min(W-96,(pad('tHaul')?$('tHaul').offsetLeft:W)-6),low=Math.max(H*.20,tall?pad('tCut'):0);
   const at=clamp(p.y-h*.42,H*.05,H-h-low),over=clamp((p.top||p.y)-h-H*.045,H*.09,H-h-low);
   const spots=[[p.x+gap,at],[p.x-gap-w,at],[p.x-gap*.42-w,over],[p.x+gap*.42,over]],free=([a,b],m)=>a>=L-m&&a+w<=R+m&&!(tall&&deck&&a+w>n.offsetLeft-4+m&&b<n.offsetTop+n.offsetHeight-m);
   // a line keeps the side it first took, or it would hop about with the waves
   if(line.k===undefined||line.k>=0&&!free(spots[line.k],24))line.k=spots.findIndex(q=>free(q,0));
   [x,y]=spots[line.k]||[clamp(p.x-gap*.42-w,L,R-w),over];x=clamp(x,L-6,W-w-4)}
  e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;B.classList.toggle('far',!!off)
 }
 const hush=()=>{line=null;show('say',0)};
 function radio(text,dur=3){$('radiotext').textContent=text;rad=dur;show('radio',1)}
 let hintKey='';function hint(key,text){if(!key){hintKey='';show('hint',0);return}if(hintKey===key)return;hintKey=key;const h=$('hint');h.innerHTML='';const raw=text||HINT[key][B.classList.contains('touch')?1:0];
  for(const part of raw.split(/(空格|\bE\b|「.」)/)){if(!part)continue;h.append(/^(空格|E|「.」)$/.test(part)?el('kbd','',part.replace(/[「」]/g,'')):document.createTextNode(part))}show(h,1)}
 // the list
 const rows={};
 function list(folk){const o=$('names');o.innerHTML='';for(const f of folk){const r=el('li','',f.name);r.append(el('i','',f.seal));o.append(r);rows[f.id]=r}}
 function mark(id,k){const r=rows[id];if(!r)return;r.className=k||'';r.classList.add('hit');setTimeout(()=>r.classList.remove('hit'),900)}
 // the rules, one character each
 const known=[];function rule(i){if(known.includes(i))return;known.push(i);const b=el('button','rule',RULES[i].c);b.type='button';b.setAttribute('aria-label',RULES[i].t);b.append(el('span','',RULES[i].t));b.onclick=e=>{e.stopPropagation();const v=!b.classList.contains('open');document.querySelectorAll('.rule.open').forEach(x=>x.classList.remove('open'));b.classList.toggle('open',v)};$('rules').append(b)}
 function rules(list_){known.length=0;$('rules').innerHTML='';list_.forEach(rule)}
 const lightRule=(k,v)=>{const i=RULES.findIndex(r=>r.k===k),b=[...$('rules').children][known.indexOf(i)];if(b)b.classList.toggle('lit',v)};
 function card(w){const W=WATCH[w],c=$('card');c.innerHTML='';const h=el('h2','',W.name);c.append(h,el('p','sub',W.sub));const u=el('div','laws');for(const i of W.rules){const d=el('div','law');d.append(el('b','',RULES[i].c),el('span','',RULES[i].t.replace(/。/g,'。\n').trim()));u.append(d)}c.append(u);show(c,1)}
 function who(f){const w=$('who');w.innerHTML='';w.append(el('small','',f.job),el('h3','',f.name),el('p','',cols(f.line)));requestAnimationFrame(()=>show(w,1))}
 function codex(id,fresh,why){const g=GHOSTS[id],c=$('ghost');c.innerHTML='';c.append(el('small','',fresh?'水鬼谱　新':'水鬼谱'),el('h3','',g[0]),el('p','',g[1]));if(why)c.append(el('em','',why));show(c,1)}
 const notice=(t,d=2.6)=>{$('note').textContent=t;show('note',1);left.note=d};
 const behind=(t,right,d=1.9)=>{const n=$('hind');n.textContent=t;n.className=right?'r':'';show(n,1);left.hind=d};
 return{$,el,show,known,behind,speech,follow,hush,radio,hint,list,mark,rules,rule,lightRule,card,who,codex,notice,rows,cols,B}
})();
