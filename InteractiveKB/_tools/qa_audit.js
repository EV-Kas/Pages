const fs=require('fs');const plan=JSON.parse(fs.readFileSync('_tools/plan.json')).pages;
function words(x){return new Set((x.toLowerCase().match(/[a-zа-яё0-9]{4,}/g)||[]).map(w=>w.slice(0,6)));}
let dup=[],odd=[],tot=0;
for(const p of plan){global.window={};delete require.cache[require.resolve(process.cwd()+'/'+p.slug+'/page.js')];
 try{require(process.cwd()+'/'+p.slug+'/page.js');}catch(e){console.log('ERR',p.slug,e.message);continue;}
 const P=window.PAGE; if(P.input){const v={};P.input.fields.forEach(f=>v[f.key]=f.value);P.input.apply(v);}
 const last=[...P.steps].reverse().find(s=>s.qa); if(!last)continue;
 const qs=last.qa.filter(x=>!/^(На пальцах|Чего не говорить|Где ломается|Ключевые факты)/.test(x.q)); tot+=qs.length;
 qs.forEach((x,i)=>{ if(/\?/.test(x.a.slice(0,-1))||!/[.!?»)`…]$/.test(x.a.trim())||x.a.length<20) odd.push([p.slug,x.q,x.a.slice(0,140)]);
   const w=words(x.q); for(let j=0;j<i;j++){const u=words(qs[j].q);let c=0;w.forEach(k=>{if(u.has(k))c++});const r=c/Math.max(1,Math.min(w.size,u.size)); if(r>=0.67&&w.size>=2) dup.push([p.slug,qs[j].q,x.q]);}});
}
console.log('вопросов',tot,'| похожих пар',dup.length,'| странных ответов',odd.length);
dup.slice(0,40).forEach(d=>console.log('DUP',d.join(' || ')));
odd.slice(0,40).forEach(d=>console.log('ODD',d.join(' || ')));
