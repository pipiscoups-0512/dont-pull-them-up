// 只有旧内核才会加载：把样式里的 min()、max()、clamp()、env() 按当前屏幕换算成老写法。转屏时重算一遍。
(()=>{
 const tag=document.getElementById('css'),src=tag.textContent+OLDCSS,probe=document.createElement('i');
 probe.style.cssText='position:absolute;visibility:hidden;height:0;padding:0;border:0;font-size:var(--u)';
 const px=e=>{probe.style.width='0';probe.style.width='calc('+e+')';return probe.getBoundingClientRect().width};
 // 找出最里层的一个函数，算出哪一项该赢，只留下那一项的原文
 const cut=s=>{const o=[];let d=0,k='';for(const c of s){if(c==='('||c===')')d+=c==='('?1:-1;if(c===','&&!d){o.push(k);k=''}else k+=c}o.push(k);return o};
 function solve(css){
  const re=/\b(min|max|clamp|env)\(/g;let out=css;
  for(;;){
   let at=-1,m;re.lastIndex=0;while((m=re.exec(out)))at=m.index;if(at<0)return out;
   let i=out.indexOf('(',at),d=0,j=i;for(;;j++){if(out[j]==='(')d++;if(out[j]===')'&&!--d)break}
   const f=out.slice(at,i),a=cut(out.slice(i+1,j));let w;
   if(f==='env')w=a[1]||'0px';
   else{const v=a.map(px);w=f==='min'?a[v.indexOf(Math.min(...v))]:f==='max'?a[v.indexOf(Math.max(...v))]:v[1]<v[0]?a[0]:v[1]>v[2]?a[2]:a[1]}
   w=w.trim();if(/[\s+*\/]/.test(w))w='calc('+w+')';out=out.slice(0,at)+w+out.slice(j+1)}
 }
 // 第一遍先把变量换算出来，第二遍用到 em 和 var() 的地方才算得准
 function lay(){document.body.appendChild(probe);for(let i=0;i<2;i++)tag.textContent=solve(src).replace(/([{;])gap:/g,'$1grid-gap:');probe.remove()}
 lay();addEventListener('resize',lay)
})();
