// 从 MakeHuman（CC0）身体数据里只留下手臂、手和衣袖：脸由版画来画，见 src/folk.js 的 Bust。
// 用法: node tools/people.js 完整数据.js src/people.js
const fs=require('fs'),vm=require('vm');const [,,from,to]=process.argv;
const c=vm.createContext({});vm.runInContext(fs.readFileSync(from,'utf8')+';globalThis.P=PEOPLE',c);const P=c.P;
const WEAR={m:['male_casualsuit05','male_casualsuit01'],f:['male_casualsuit05','female_elegantsuit01'],o:['male_casualsuit05'],a:['male_casualsuit05','female_elegantsuit01']};
function pack([n,f,b64],keep,morph){
 const ab=Uint8Array.from(Buffer.from(b64,'base64')).buffer;let cur=0;const take=(K,c)=>{const a=new K(ab.slice(cur,cur+c*K.BYTES_PER_ELEMENT));cur+=a.byteLength;return a};
 const p=take(Int16Array,n*3),u=take(Uint16Array,n*2),l=take(Uint8Array,n*4),w=take(Uint8Array,n*4),I=take(Uint16Array,f);
 const ok=i=>keep(p[i*3]/12000,p[i*3+1]/12000,p[i*3+2]/12000),map=new Map(),idx=[];
 for(let i=0;i<f;i+=3){const t=[I[i],I[i+1],I[i+2]];if(!t.every(ok))continue;for(const v of t){if(!map.has(v))map.set(v,map.size);idx.push(map.get(v))}}
 const V=[...map.keys()],pick=(a,k,K)=>K.from(V.flatMap(v=>Array.from(a.subarray(v*k,v*k+k))));
 const parts=[pick(p,3,Int16Array),pick(u,2,Uint16Array),pick(l,4,Uint8Array),pick(w,4,Uint8Array),Uint16Array.from(idx)];
 return[V.length,idx.length,Buffer.concat(parts.map(a=>Buffer.from(a.buffer))).toString('base64')]
}
const o={};for(const t in P){const a=P[t];o[t]={points:a.points,skin:pack(a.skin,x=>Math.abs(x)>.17),textures:a.textures,cloth:{}};
 for(const k of WEAR[t])o[t].cloth[k]=[a.cloth[k][0],pack(a.cloth[k][1],()=>true)]}
fs.writeFileSync(to,'const PEOPLE='+JSON.stringify(o)+';\n');console.log((fs.statSync(to).size/1024|0)+' KB',Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.skin.slice(0,2)])));
