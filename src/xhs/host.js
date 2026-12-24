// 小红书小工具的外壳：先于游戏运行。补上旧手机缺的接口，接好平台的存档、振动、常亮和顶部按钮，再把游戏一段一段请进来。
// 网页版用不到这个文件。打包时 localStorage、navigator.vibrate、location.reload 会被换成这里的 Host.store、Host.vibrate、Host.lost。
(()=>{
 // ---------- 旧内核（Chrome 61 起）没有的几个方法
 const add=(o,k,v)=>{if(!o[k])Object.defineProperty(o,k,{value:v,writable:true,configurable:true})};
 if(typeof globalThis==='undefined')window.globalThis=window;
 add(Array.prototype,'at',function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]});
 add(Array.prototype,'flat',function(d=1){return this.reduce((a,x)=>a.concat(Array.isArray(x)&&d>1?x.flat(d-1):x),[])});
 add(Array.prototype,'flatMap',function(f,t){return this.map(f,t).reduce((a,x)=>a.concat(x),[])});
 add(String.prototype,'replaceAll',function(a,b){return typeof a==='string'?this.split(a).join(typeof b==='function'?b(a):b):this.replace(a,b)});
 add(Object,'fromEntries',it=>{const o={};for(const [k,v] of it)o[k]=v;return o});
 add(Promise,'allSettled',l=>Promise.all(Array.from(l,p=>Promise.resolve(p).then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason})))));
 // 在创作中心的电脑模拟器里用鼠标点，也当手指算，不然三个按钮会收起来
 if(window.PointerEvent)Object.defineProperty(PointerEvent.prototype,'pointerType',{configurable:true,get(){return'touch'}});

 const ERR=window.ERR=[],root=document.documentElement,boot=document.getElementById('boot'),line=boot.querySelector('span');
 let ready=false,stuck=false;
 // 出了事就停在一句话和一个按钮上，由玩家自己决定要不要重来，不自动反复刷新
 function fail(text){
  if(stuck)return;stuck=true;boot.classList.remove('gone');boot.style.zIndex=99;line.textContent=text;line.style.animation='none';
  const b=document.createElement('button');b.className='again';b.textContent='再试一次';b.addEventListener('click',()=>location.reload());boot.appendChild(b)}
 window.onerror=(m,f,l,c)=>{ERR.push(m+' @'+(f||'').split('/').pop()+':'+l+':'+c);if(!ready)fail('潮水没有涨上来。')};

 // ---------- 平台接口。版本号末三位是打包序号，要去掉再比
 const tool=()=>window.xhs&&window.xhs.miniTool;
 const env=o=>o&&o.miniToolEnv||{},num=o=>{const v=env(o).buildVersion;return/^[1-9]\d{6,}$/.test(String(v))?Math.floor(Number(v)/1000):0};
 let version=0;
 const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
 async function ask(name,least,arg,ms=1500){const t=tool();if(!t||typeof t[name]!=='function'||version<least)throw new Error(name+' unavailable');return wait(t[name](arg),ms)}
 const quiet=p=>{p.catch(()=>{})};
 async function readVersion(){
  version=num(window.xhs&&window.xhs.launchOptions);
  const t=tool();if(!version&&t&&typeof t.getLaunchOptions==='function')try{version=num(await wait(t.getLaunchOptions(),1200))}catch{}}

 // ---------- 存档：开局前读一次，之后只写。没读成就不写，免得拿一本空名册盖掉旧的
 const KEY='wangguihao-1',box={};let mayWrite=false,next=null,busy=false;
 async function readSave(){
  try{const r=await ask('getStorage',9460,{key:KEY},2500),s=r&&r.data;if(s){JSON.parse(s);box[KEY]=s}mayWrite=true}catch{mayWrite=false}}
 async function flush(){if(busy)return;busy=true;while(next!==null){const data=next;next=null;try{await ask('setStorage',9460,{key:KEY,data},4000)}catch(e){ERR.push('存档没写进去：'+(e&&(e.errMsg||e.message)))}}busy=false}
 const store={getItem:k=>k in box?box[k]:null,setItem(k,v){box[k]=v;if(k===KEY&&mayWrite){next=v;flush()}}};

 // ---------- 振动：平台只有轻、中、重三档，按原来的毫秒数归档；一串的只留最重的那一下
 let last=0;
 function vibrate(p){const a=[].concat(p),ms=Math.max(...a.filter((_,i)=>i%2===0)),now=Date.now();if(now-last<60)return;last=now;
  if(ms>=120)quiet(ask('vibrateLong',9500));else quiet(ask('vibrateShort',9500,{type:ms>=35?'heavy':ms>=18?'medium':'light'}))}

 // ---------- 右上角的胶囊（或旧版的三个按钮）盖住的地方，全部让出来
 function clear(i){
  if(!i)return;const m=i.menuButtons||{},ok=r=>r&&r.width>0&&r.height>0,s=i.safeArea||{},tops=ok(m.capsule)?[m.capsule]:[m.back,m.me,m.share].filter(ok);
  const top=Math.max(s.top||0,...tops.map(r=>r.bottom)),h=i.windowHeight||innerHeight,low=s.bottom?Math.max(0,h-s.bottom):0;
  if(top>0&&top<h*.3)root.style.setProperty('--safeT',Math.ceil(top)+'px');if(low<h*.2&&s.bottom)root.style.setProperty('--safeB',Math.ceil(low)+'px')
  // 只有右边一个胶囊的时候，左边可以高一些，和胶囊平齐
  if(ok(m.capsule)&&m.capsule.left>innerWidth/2)root.style.setProperty('--safeL',Math.ceil(Math.max(s.top||0,m.capsule.top))+'px')}
 const measure=()=>ask('getWindowInfo',9490).then(clear);

 // ---------- 一夜没过完，屏幕不要自己灭掉
 let lit=false;
 function wakeful(){const on=!document.hidden&&['tale','play','sea','dead','sunk'].includes(document.body.dataset.mode);if(on===lit)return;lit=on;quiet(ask('setKeepScreenOn',9550,{keepScreenOn:on}))}

 // ---------- 画面断开：等它自己接上；接得上就接着玩，接不上再给按钮
 function lost(){const c=document.querySelector('#sea canvas'),g=c&&c.getContext('webgl2');let n=0;
  const look=()=>{if(g&&!g.isContextLost()){Stage.resize(innerWidth,innerHeight,devicePixelRatio||1);return}if(++n>12)fail('画面断开了，接不回来。');else setTimeout(look,400)};look()}

 // ---------- 声音不能联网去取，都装在脚本里，用到哪一段才请哪一段进来，用完就放掉
 const got={},asked={};
 const script=src=>new Promise((yes,no)=>{const s=document.createElement('script');s.src='./'+src;s.async=false;s.onload=()=>{s.remove();yes()};s.onerror=()=>{s.remove();no(new Error(src))};document.body.appendChild(s)});
 const need=f=>asked[f]=asked[f]||script(f).catch(e=>{delete asked[f];throw e});
 async function bytes(n){
  const f='snd/'+(window.SND[n]||'fx')+'.js';if(!got[n])await need(f);if(!got[n]){delete asked[f];await need(f)}
  const s=atob(got[n]);delete got[n];const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer}

 window.Host={store,vibrate,lost,bytes,put:(n,s)=>{got[n]=s},gone:()=>Promise.reject(new Error('小工具里不能联网')),asset:n=>'./art/'+n,get version(){return version}};
 if(/[?&]debug\b/.test(location.search))Host.state=()=>({version,mayWrite,box,lit,got:Object.keys(got)});

 (async()=>{
  const g=document.createElement('canvas').getContext('webgl2');if(!g){fail('这台手机画不出这片海，换一台再来。');stuck=true;return}
  const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();
  clear(env(window.xhs&&window.xhs.launchOptions).windowInfo);await readVersion();
  quiet(measure());await readSave();
  // 旧内核不认识 min()、max() 和弹性布局的间距，先把样式换算好
  const t=document.createElement('div');t.style.cssText='position:absolute;display:flex;flex-direction:column;gap:1px;visibility:hidden';t.appendChild(document.createElement('i'));t.appendChild(document.createElement('i'));document.body.appendChild(t);const gap=t.scrollHeight===1;t.remove();
  if(!gap||!CSS.supports('width','min(1px,2px)')||!CSS.supports('top','env(safe-area-inset-top)'))await script('old.js');
  try{for(const f of window.PARTS)await script(f)}catch{fail('潮水没有涨上来。');return}
  ready=!stuck;addEventListener('resize',()=>quiet(measure()));document.addEventListener('visibilitychange',wakeful);
  new MutationObserver(()=>{wakeful()}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
  if(!mayWrite)document.getElementById('warn').append('　名册这次留不下来。');
  // 菜单出来以后，趁玩家还在看，先把第一声要用的取来
  setTimeout(()=>{for(const f of ['waves','fx','air'])need('snd/'+f+'.js').catch(()=>{})},1200)
 })()
})();
