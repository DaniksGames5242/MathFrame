import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=relative=>fs.readFileSync(path.join(root,relative));
const hash=x=>createHash('sha256').update(x).digest('hex');
const hasEvidence=record=>typeof record?.evidence==='string'&&record.evidence.trim().length>0;
const matchesReview=(record,content)=>hasEvidence(record)&&record.sha256===hash(content);
const demoPath='assets/js/mf-reference-demo.js';
const demoSource=read(demoPath);
const demoContent=t=>Buffer.concat([Buffer.from(t.demo+'\0'),demoSource]);
const ledgerPath='data/topics/reference-review.json';
const config=require('../../data/topics/config.json');
const edition=require('../../data/topics/teaching.json');
const {merge,fingerprint}=require('../../assets/js/mf-reference-data.js');
const catalog=merge(config,edition), byId=new Map(catalog.map(t=>[t.id,t]));
const raw=new Map(config.map(t=>[t.id,t]));
const activeRevisions=new Set(edition.revisions.filter(r=>raw.has(r.id)&&r.base===fingerprint(raw.get(r.id).description)).map(r=>r.id));
const additions=new Set(edition.additions.filter(r=>!raw.has(r.id)).map(r=>r.id));
let ledger={scope:{},gaps:[],descriptions:{},interactions:{}};
if(fs.existsSync(path.join(root,ledgerPath)))ledger=JSON.parse(read(ledgerPath));
const roots=new Set(),pending=[], counts={descriptions:0,topics:0,demonstrations:0,examples:0,missingPractice:0,practiceComplete:0,stale:0};
const families={};
function rootOf(t){
 const visited=new Set();
 while(t.parent&&byId.has(t.parent)&&!visited.has(t.id)){visited.add(t.id);t=byId.get(t.parent);}
 return t.id;
}
function state(t) {
 const remaining=[],pathName=rootOf(t);
 roots.add(pathName);
 const evidence=ledger.descriptions[t.id];
 const covered=activeRevisions.has(t.id)||additions.has(t.id)||matchesReview(evidence,t.description||'');
 if(!covered){remaining.push('description');if(evidence)counts.stale++;}
 else counts.descriptions++;
 const entry=ledger.interactions[t.id]||{};
 if(t.type!=='folder'){
   counts.topics++;
   if(!t.example&&!t.demo){remaining.push('no-example-or-demo');counts.missingPractice++;}
   else {
     if(t.example){
       let blob;try{blob=read(t.example);}catch(e){}
       if(!blob||!matchesReview(entry.gms,blob)){remaining.push('gms-interaction');if(entry.gms)counts.stale++;}
       else counts.examples++;
     }
     if(t.demo){
       if(!matchesReview(entry.demo,demoContent(t))){remaining.push('demo-interaction');if(entry.demo)counts.stale++;}
       else counts.demonstrations++;
     }
     if(!remaining.some(x=>x!=='description'))counts.practiceComplete++;
   }
 }
 return {id:t.id,title:t.title,grade:t.class,branch:pathName,remaining};
}
function digestFor(id,kind){
 const t=byId.get(id);if(!t)throw Error('Unknown topic '+id);
 if(kind==='description')return hash(t.description||'');
 if(kind==='gms'&&t.example)return hash(read(t.example));
 if(kind==='demo'&&t.demo)return hash(demoContent(t));
 throw Error('Missing '+kind+' for '+id);
}
const idx=process.argv.indexOf('--digest');
if(idx>=0){console.log(digestFor(process.argv[idx+1],process.argv[idx+2]));process.exit(0);}
for(const t of catalog){
 const row=state(t);
 const b=families[row.branch]??{records:0,remaining:0,noPractice:0};families[row.branch]=b;b.records++;
 if(row.remaining.length){pending.push(row);b.remaining++;}
 if(row.remaining.includes('no-example-or-demo'))b.noPractice++;
}
function schoolOrder(row){
 const g=Number(row.grade);
 return !Number.isFinite(g)?3:g>=5&&g<=9?0:g>=1&&g<=4?1:2;
}
pending.sort((a,b)=>schoolOrder(a)-schoolOrder(b)||a.remaining.length-b.remaining.length);
const scopeKeys=['primary-school','middle-school','high-school','existing-advanced'];
const scopeRemaining=scopeKeys.filter(k=>ledger.scope?.[k]?.status!=='checked'||!hasEvidence(ledger.scope[k]));
const unresolvedGaps=(ledger.gaps||[]).filter(g=>g.status!=='closed'||!hasEvidence(g));
const complete=pending.length===0&&scopeRemaining.length===0&&unresolvedGaps.length===0;
const report={total:catalog.length,reviewedDescriptions:counts.descriptions,readyInteractions:{topics:counts.practiceComplete,gms:counts.examples,demo:counts.demonstrations},
  topicsWithoutPractice:counts.missingPractice,pendingRecords:pending.length,staleEvidence:counts.stale,scopeRemaining,unresolvedGaps,families,complete};
if(process.argv.includes('--queue'))report.queue=pending;
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--require-complete')&&!complete)process.exitCode=1;
