const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const source=fs.readFileSync(path.join(root,'assessment-runtime-v3.js'),'utf8');
const start=source.indexOf('function meiScore('),end=source.indexOf('\nfunction score(){',start);assert(start>=0&&end>start);const meiScore=vm.runInNewContext('('+source.slice(start,end)+')');const items=JSON.parse(fs.readFileSync(path.join(__dirname,'01-canonical-questionnaire.json'),'utf8')).items;
const def={questions:items},mk=f=>Object.fromEntries(items.map((q,i)=>[q.id,q.rev?7-f(q,i):f(q,i)]));
assert.equal(meiScore(def,mk(()=>1)).overall,0);assert.equal(meiScore(def,mk(()=>6)).overall,100);assert.equal(meiScore(def,mk((q,i)=>i%2?3:4)).overall,50);for(const id of [3,15,23]){let a=mk(()=>1);a[id]=1;assert.equal(meiScore(def,a).overall,2)}for(const v of [0,7,1.5,'6',null,NaN,Infinity])assert.throws(()=>meiScore(def,{...mk(()=>3),2:v}));let a=mk(()=>3);delete a[2];assert.throws(()=>meiScore(def,a));assert.throws(()=>meiScore(def,{...a,999:3}));assert.throws(()=>meiScore(def,{...mk(()=>3),999:3}));assert.throws(()=>meiScore({questions:items.map(q=>q.id===3?{...q,rev:false}:q)},mk(()=>3)));assert.throws(()=>meiScore({questions:[...items.slice(0,49),items[0]]},mk(()=>3)));for(let i=0;i<600;i++){const a=mk((q,j)=>(i*17+j*13+Math.floor(i/7)*j)%6+1),z=meiScore(def,a);let total=0;for(const q of items)total+=q.rev?7-a[q.id]:a[q.id];assert(Math.abs(z.overall-(total-50)*.4)<1e-9);for(const k of Object.keys(z.dims)){let sum=items.filter(q=>q.dim===k).reduce((n,q)=>n+(q.rev?7-a[q.id]:a[q.id]),0);assert.equal(z.dims[k],Math.round((sum/5-1)*20));}}console.log('MEI deterministic scoring PASS');
