// Isolated live preview: no deck, record, score, or event history changes.
let exhibit=null,previewClock=0;
const sequence12=[1,9,12,4,6,13,17,2,5,11,0,23,16,14,8,15,21,3,25,10,24,18,7,19,20,22,26,27];
const showing=()=>screen==='exhibit'||screen==='reel';
for(const [i,n] of sequence12.entries())$('names12').add(new Option(pad(i+1)+'　'+revenants[n],n));
function exhibit12(run=false){
 if(!draw){
  try{draw=createSea()}catch(err){console.error(err);dialog('error','显示设备','无法启动海面','请开启浏览器硬件加速。','返回主菜单');return}
 }
 screen='exhibit';syncAudio();
 let id=Number($('names12').value);
 exhibit={kind:'mask',beast:id,tracker:id,faces:[8],span:7.85,reveal:6.28,seed:1.2+id*.331,
 n:0,times:[Infinity,Infinity],saved:0,bad:true,tail:false,cut:false};
 document.body.classList.add('playing','collection');
 $('collection').hidden=false;$('hud').hidden=true;
 $('wound').style.opacity=0;$('sea').style.filter='';
 prev=performance.now();previewClock=0;
 if(run){
  screen='reel';audioStart()
 }
 $('show12').textContent=run?'停止演示':'试看扑脸';
 frame12(0);
}
function frame12(dt){
 let e=exhibit,live=screen==='reel';
 previewClock+=dt;
 let v=live?previewClock-2.42:-.57;
 if(v>2.04){exhibit12();return}
 const at12=v>0?v:-1;
 const filmTime=e.span+Math.min(v,0);
 if(live&&filmTime>=e.reveal&&!e.sounded){e.sounded=true;scareSound(e)}
 if(live&&v>=impact12(e)&&!e.struck){e.struck=true;cry12(e,true)}
 $('sea').style.filter=live&&v>.65?'brightness('+clamp(1-(v-.65)*1.58)+')':'';
 $('wound').style.opacity=live?clamp((v-.19)*.75):0;
 draw(e,world,filmTime,at12,v>0);
}
$('entry12').onclick=()=>exhibit12();
$('names12').onchange=()=>exhibit12();
$('exit12').onclick=home;
$('show12').onclick=()=>exhibit12(screen!=='reel');
function page12(d){const list=$('names12');list.selectedIndex=(list.selectedIndex+d+list.length)%list.length;exhibit12()}
$('previous12').onclick=()=>page12(-1);
$('next12').onclick=()=>page12(1);
addEventListener('keydown',e=>{
 if(!showing())return;
 if(e.code==='Escape'){home();return}
 if(e.target.tagName==='SELECT')return;
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();page12(e.code==='ArrowLeft'?-1:1)}
});
