import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const root=fileURLToPath(new URL('../../',import.meta.url));
const {merge,fingerprint,matches}=require('../../assets/js/mf-reference-data.js');
const katex=require('../../assets/lib/katex/katex.min.js');
const {compile}=await import('../../assets/js/gms-compiler.js');
const base=require('../../data/topics/config.json'),edition=require('../../data/topics/teaching.json');
const old=new Map(base.map(t=>[t.id,t]));
const rows=merge(base,edition),by=new Map(),errors=[],noExamples=[],likelyStatic=[];
const addError=(id,issue)=>errors.push([id,issue]);
for(const t of rows){
 if(by.has(t.id))addError(t.id,'duplicate id');
 by.set(t.id,t);
}
for(const t of rows){
 const seen=new Set();let p=t;
 while(p){
  if(seen.has(p.id)){addError(t.id,'cycle');break;}
  seen.add(p.id);
  if(p.parent&&!by.has(p.parent)){addError(p.id,'missing parent '+p.parent);break;}
  p=by.get(p.parent);
 }
 if(!t.description?.trim())addError(t.id,'has no description');
 if(t.type!=='folder'&&!t.example&&!t.task)noExamples.push(t.id);
 for(const m of (t.description||'').matchAll(/href\s*=\s*['"]topic:([^'"]+)/gi))if(!by.has(m[1]))addError(t.id,'broken topic link '+m[1]);
}
const published=new Set();
for (const r of edition.revisions){
 if(published.has(r.id))addError(r.id,'duplicate editorial entry');
 published.add(r.id);
 const prev=old.get(r.id);
 if(!prev||fingerprint(prev.description)!==r.base)addError(r.id,'stale editorial guard or missing base');
}
for(const r of edition.additions){
 if(published.has(r.id)||old.has(r.id))addError(r.id,'new id collides');
 if (!r.example&&!r.task)addError(r.id,'new topic needs a runnable example or task');
 published.add(r.id);
}
const decode=s=>s.replace(/&(nbsp|lt|gt|quot|amp|#39);/g,(_,n)=>({nbsp:' ',lt:'<',gt:'>',quot:'"',amp:'&','#39':"'"}[n]));
for(const id of published){
 const t=by.get(id);
 if(!t){addError(id,'not in viewer catalog');continue;}
 const task=t.task;
 if(task?.type==='choice'&&(!task.options?.length||(!task.multiple&&task.options.filter(x=>x.correct).length!==1)||
     (task.multiple&&!task.options.some(x=>x.correct))))addError(id,'invalid choice key');
 if(task?.type==='input'&&(task.answer===undefined||String(task.answer).trim()===''))addError(id,'no expected answer');
 for(const raw of [t.description,task?.question,task?.explanation,...(task?.options||[]).map(o=>o.text)]){
  const text=decode(String(raw||'').replace(/<\/?[a-z][a-z0-9]*(?=\s|\/?>)[^>]*>/gi,' '));
  for(const m of text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g)){
    try{katex.renderToString(m[1]??m[2],{displayMode:m[1]!==undefined,throwOnError:true,strict:'ignore'});}
    catch(e){addError(id,'KaTeX: '+String(m[1]??m[2])+' '+e.message);}
  }
 }
}
const requested=process.argv.includes('--all')?rows:rows.filter(t=>published.has(t.id));
const examples=new Set(requested.map(t=>t.example).filter(Boolean));
for(const asset of examples){
 try{
  if(!/^data\/examples\/[\w./-]+\.gms$/.test(asset)||asset.includes('..'))throw Error('unexpected path');
  const source=fs.readFileSync(path.join(root,asset),'utf8');
  const output=compile(source);if(!output.success)throw Error((output.errors||[]).join('; '));
  if(!/\b(slider|input|button|interact|drag|checkbox|select)\b/i.test(source))likelyStatic.push(asset);
 }catch(e){addError(asset,e.message);}
}
const summary={topics:rows.length,reviewedDescriptions:edition.revisions.length,newTopics:edition.additions.length,
  noExampleOrTask:noExamples.length,compiledExamples:examples.size,likelyStaticAmongChecked:likelyStatic.length,errors};
if(process.env.MF_REFERENCE_AUDIT)fs.writeFileSync(process.env.MF_REFERENCE_AUDIT,JSON.stringify({summary,noExamples,likelyStatic},null,2));
assert.equal(matches('2','2abc'),false);
assert.equal(matches('2','2/3'),false);
assert.equal(matches('−2,5','-2.50'),true);
assert.equal(matches('2/3','2 / 3'),true);
assert.equal(matches(0,'0.005',.01),true);
const edited=merge([{id:'manual',description:'Manual edit'}],{revisions:[{id:'manual',base:fingerprint('Old'),description:'Review'}]});
assert.equal(edited[0].description,'Manual edit');
console.log(JSON.stringify(summary,null,2));
if(errors.length)process.exitCode=1;
