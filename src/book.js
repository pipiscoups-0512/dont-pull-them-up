// Between two nights: the register, the book of the drowned, the tide of the day, and what the morning says.
const {Book,End}=(()=>{
 const {$,el,show,B}=UI,D=Save.d,NUM='零一二三四五六七八九十',cn=n=>n<=10?NUM[n]:n<20?'十'+NUM[n-10]:NUM[Math.floor(n/10)]+'十'+(n%10?NUM[n%10]:'');
 const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()]},dayKey=()=>today().map(x=>String(x).padStart(2,'0')).join('-'),dayName=()=>cn(today()[1])+'月'+cn(today()[2])+'日';
 const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 // ---------- settings, the same few switches everywhere
 const SETS={sound:()=>['声音',D.sound?'开':'关'],music:()=>['音乐',D.music===false?'关':'开'],calm:()=>['闪光',D.calm?'减弱':'原样'],full:()=>['全屏',document.fullscreenElement?'开':'关']};
 function set(k){if(k==='sound'){D.sound=!D.sound;Sound.toggle(D.sound);if(D.sound)Sound.start()}else if(k==='music')D.music=Sound.music(D.music===false);else if(k==='calm')D.calm=!D.calm;else{const d=document;try{(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen())?.catch?.(()=>{})}catch{}}Save.put();paint()}
 function paint(){document.querySelectorAll('.sets').forEach(o=>{o.innerHTML='';for(const [k,f] of Object.entries(SETS)){if(k==='full'&&!document.documentElement.requestFullscreen)continue;const [n,v]=f(),b=el('button','',n);b.append(el('i','',v));b.onclick=()=>set(k);o.append(b)}})}
 document.addEventListener('fullscreenchange',paint);
 // ---------- the two books
 let tab='folk',back='menu';
 function open(t,from){tab=t;Sound.page();back=from||(Game.mode==='end'?'end':'menu');show('menu',0);show('end',0);show('book',1);B.classList.add('reading');fill()}
 function shut(){show('book',0);show('page',0);B.classList.remove('reading');show(back,1);End.menu()}
 function fill(){
  const l=$('leaf');l.innerHTML='';l.dataset.tab=tab;l.scrollTop=0;show('page',0);document.querySelectorAll('#book [data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  if(tab==='how'){how(l);return}
  if(tab==='folk'){for(const f of FOLK){const ok=D.folk.includes(f.id),b=el('button','slot'+(ok?'':' off'));if(ok){const i=el('img');i.src=asset('p_'+f.id+'.webp');i.alt='';b.append(i)}b.append(el('b','',f.name),el('small','',ok?f.job:'还在水里'));if(ok){b.append(el('i','',f.seal));b.onclick=()=>leaf(f)}else b.disabled=true;l.append(b)}
   if(D.full){const b=el('button','slot last');b.append(el('b','',"阿海"),el('small','',"船家"),el('i','',"海"));b.onclick=()=>text('阿海','船家','名单上没有他。\n是十二个人，一笔一笔补上去的。','');l.append(b)}}
  else GHOSTS.forEach((g,n)=>{const ok=D.met.includes(n)||n===27&&D.wins>0,b=el('button','slot'+(ok?'':' off'));if(ok){const i=el('img');i.src=asset('g'+String(n).padStart(2,'0')+'.webp');i.alt='';b.append(i);b.append(el('b','',g[0]));b.onclick=()=>beast(n)}else{b.append(el('b','',cn(n+1)),el('small','',n===27?'最后一根绳子':'没见过'));b.disabled=true}l.append(b)})
 }
 // everything there is to know, on one page. the prologue can be read again from here
 const pair=(o,a,b,c)=>{const t=el('dt'),d=el('dd','',b);t.append(el('b','',a));if(c)d.append(el('small','',c));o.append(t,d)},flat=t=>t.replaceAll('\n','');
 const ruleRows=(o,list)=>list.forEach(r=>pair(o,r.w,flat(r.t),r.how[B.classList.contains('touch')?1:0]));
 const handRows=o=>HANDS[B.classList.contains('touch')?1:0].forEach(h=>pair(o,h[0],h[1]));
 function how(o_){const l=el('div','how_');o_.append(l);
  for(const [h,t] of HOW){const s=el('div','how');s.append(el('h3','',h));if(t)s.append(el('p','',t.replaceAll('{need}',UI.two(NEED))));else{const o=el('dl');if(h===HOW[1][0])handRows(o);else{ruleRows(o,RULES);s.append(el('p','law_',LAW))}s.append(o)}l.append(s)}
  if(back!=='end'){const b=el('button','again','再看一遍开头');b.onclick=()=>{show('book',0);B.classList.remove('reading');wakeUp();Game.story()};l.append(b)}}
 function text(name,job,line,more,img,cls){const p=$('page');p.innerHTML='';p.className=cls||'';if(img){const i=el('img');i.src=asset(img);i.alt='';p.append(i)}const d=el('div','col on');d.append(el('small','',job),el('h3','',name),el('p','',UI.cols(line)));if(more)d.append(el('p','more',UI.cols(more)));p.append(d);show(p,1);p.onclick=()=>show(p,0)}
 const leaf=f=>{text(f.name,f.job,f.line,f.more,'p_'+f.id+'.webp');Sound.page()};
 const beast=n=>{const g=GHOSTS[n];text(g[0],'水鬼谱　第'+cn(n+1),g[1],'','g'+String(n).padStart(2,'0')+'.webp','tall');Sound.entrance(g[2],1)};
 $('shut').onclick=shut;document.querySelectorAll('#book [data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;fill()});
 // ---------- the menu
 const wakeUp=()=>{document.activeElement?.blur?.();Sound.toggle(D.sound);Sound.start()},begin=o=>{wakeUp();Sound.out();Game.start(o)};
 const daily=()=>begin({daily:dayKey(),seed:hash('潮'+dayKey())});
 function menu(){
  const seen=D.met.length+(D.wins>0?1:0);$('mFolk').lastChild.textContent=D.folk.length?'记下'+cn(D.folk.length)+'人':'空白';$('mGhost').lastChild.textContent=seen?'见过'+cn(seen)+'只':'空白';const t=D.daily[dayKey()];$('mDaily').lastChild.textContent=t?({dawn:'天亮了',full:'天亮了',sunk:'沉了',dead:'灯灭了'})[t.k]:'每天一局';
  const h=$('mHard');h.disabled=!D.wins;h.lastChild.textContent=D.wins?'更难的一夜':'先等一次天亮';paint()}
 $('mStart').onclick=()=>begin({});$('mDaily').onclick=daily;$('mHard').onclick=()=>begin({hard:true});$('mHow').onclick=()=>open('how');$('mFolk').onclick=()=>open('folk');$('mGhost').onclick=()=>open('ghost');
 $('pGo').onclick=()=>Game.pause(false);$('pAgain').onclick=()=>{Game.pause(false);Game.resume()};$('pQuit').onclick=()=>{Game.pause(false);Game.menu()};
 // ---------- the morning after
 const MARK={saved:'生',ghost:'断',cut:'误',lost:'没',board:'附'};
 // the list, name by name, the way it hung beside you all night. names is said in one breath: nobody has to press anything to know how it went
 const names=a=>a.map(id=>FOLK.find(f=>f.id===id).name).join('、');
 // when all twelve have hold of the rope the list still says who was saved tonight, and who came from the nights before
 function roll(N,good,all){const o=el('div','roll'),fate={};N.cases.forEach(k=>{const r=N.res[k.i];if(r)fate[k.f.id]=N.taken.includes(k.f.id)?'taken':r});
  for(const f of FOLK){const r=all&&fate[f.id]!=='saved'?'past':fate[f.id]||'',s=el('span',r);s.append(el('b','',f.name));s.style.setProperty('--n',(f.name.length*1.5+.2)+'em');if(r==='saved')s.append(el('i','',f.seal));o.append(s)}
  if(good){const s=el('span','last');s.append(el('b','','阿海'));o.append(s)}
  const by=r=>FOLK.filter(f=>fate[f.id]===r).map(f=>f.id),cut=by('cut'),lost=by('lost'),took=by('taken'),line=[];
  if(cut.length)line.push('是活人，被你割断了绳子：'+names(cut)+'。');if(lost.length)line.push('是活人，没能拉上来：'+names(lost)+'。');if(took.length)line.push('上了船，又被水鬼拖去做替身：'+names(took)+'。');
  if(all){line.length=0;if(N.saved.length<12)line.push('今晚救上来'+UI.two(N.saved.length)+'个人。另外'+UI.two(12-N.saved.length)+'个，是前几夜救过的。')}else if(!line.length&&N.saved.length>=7)line.push('还活着的七个人，都上了船。');
  const d=el('div','night');d.append(o);if(line.length)d.append(el('p','told',line.join('\n')));return d}
 const copyText=(kind,N)=>{const t=N.o.daily?'今夜潮　'+dayName():N.o.hard?'鬼月':'七月十四';return['别拉上来 · '+t,...[0,1,2,3].map(w=>WATCH[w].name+'　'+[0,1,2].map(j=>{const r=N.res[w*3+j];return r?MARK[r]:'　'}).join('')),({dawn:'天亮了',full:'十二双手',sunk:'沉了',dead:'灯灭了'})[kind]+'　生还 '+N.saved.length].join('\n')};
 async function copy(kind,N,b){const t=copyText(kind,N);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=el('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}b.textContent=ok?'抄好了':'抄不下来';setTimeout(()=>b.textContent='抄下来',1600)}
 function ending(kind,N){
  const e=$('end'),good=kind==='dawn'||kind==='full',n=N.saved.length,wn=WATCH[Math.min(3,Math.floor(N.check.i/3))].name;e.innerHTML='';e.dataset.kind=kind;
  if(good){$('dawnimg').src=asset(kind==='full'?'home.webp':'dawn.webp');show('dawn',1);const h=el('h1');h.setAttribute('aria-label','拉上来');for(const c of ['a','b']){const i=el('img','bie '+c);i.src=asset('t_bie.webp');i.alt='';h.append(i)}const l=el('img','la');l.src=asset('t_la.webp');l.alt='';h.append(l);e.append(h);setTimeout(()=>{if(Game.mode!=='end')return;e.classList.add('cut');Sound.strand(2);Sound.sever()},1700)}
  const t=el('div','told_');
  if(kind==='dead')t.append(el('h2','','三盏灯，都灭了。'),el('p','','拉错一个鬼，就灭一盏灯。\n船还在。船上的人，都不说话了。'));
  if(kind==='sunk')t.append(el('h2','','没能把你拉上来。'),el('p','',(n<N.need?(n?'船上只有'+UI.two(n)+'个人。':'船上没有人。')+'\n至少要'+UI.two(N.need)+'个人，才拉得动你。':'手松开了，就再也够不着了。')));
  if(kind==='dawn')t.append(el('p','big','名单上没有你。\n他们还是把你拉了上来。'));
  if(kind==='full')t.append(el('p','big','十二双手，一个不少。\n第十三行，写的是你的名字。'));
  e.append(t,roll(N,good,kind==='full'));if(kind==='dawn'&&D.folk.length<12)e.append(el('p','next','名册记着你每一夜救过的人，还差'+UI.two(12-D.folk.length)+'个。十二个都记满，天亮得不一样。'));const nav=el('nav'),btn=(s,f,c)=>{const b=el('button',c||'',s);b.onclick=()=>{Sound.start();f(b)};nav.append(b)};
  if(!good)btn('从'+wn+'重来',()=>Game.resume(),'go');
  btn('再来一夜',()=>N.o.daily?Game.start({}):Game.start({hard:N.o.hard}),good?'go':'');btn('名册　'+cn(D.folk.length)+'／十二',()=>open('folk','end'));btn('抄下来',b=>copy(kind,N,b));btn('上岸',()=>Game.menu());e.append(nav);e.classList.remove('cut');requestAnimationFrame(()=>show('end',1))}
  function rest(known){const o=$('pRules');o.innerHTML='';ruleRows(o,known.map(i=>RULES[i]));const k=$('pKeys');k.innerHTML='';handRows(k);$('pAgain').hidden=Game.mode!=='play';paint()}
 return{Book:{open,shut,set,paint,rest},End:{show:ending,menu}}
})();
