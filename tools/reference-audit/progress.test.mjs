import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';

const topic={
  id:'fixture',title:'Fixture',class:8,description:'Before the review.',
  example:'data/examples/fixture.gms',demo:'sector'
};
const scene='print(4)';
const demoSource='// fixture demo runtime';
const sha256=value=>createHash('sha256').update(value).digest('hex');
const evidence=(value,note)=>({sha256:sha256(value),evidence:note});
const baseline={
  scope:Object.fromEntries(['primary-school','middle-school','high-school','existing-advanced']
    .map(key=>[key,{status:'checked',evidence:'Mapped the fixture requirement.'}])),
  gaps:[{key:'fixture-gap',status:'closed',evidence:'Covered by fixture.'}],
  descriptions:{fixture:evidence(topic.description,'Checked definition and worked example.')},
  interactions:{fixture:{
    gms:evidence(scene,'Load fixture; observe 4.'),
    demo:evidence(topic.demo+'\0'+demoSource,'Set 40%; shows 144 degrees.')
  }}
};

function run(testContext,change,{revision=false,addition=false}={}){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'mf-reference-progress-'));
  testContext.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const put=(relative,value)=>{
    const target=path.join(root,relative);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,typeof value==='string'?value:JSON.stringify(value));
  };
  const ledger=structuredClone(baseline);
  change(ledger);
  put('data/topics/reference-review.json',ledger);
  put('data/topics/config.json',addition?[]:[topic]);
  put('data/topics/teaching.json',{
    revisions:revision?[{id:topic.id,base:topic.description,description:'Rewritten.'}]:[],
    additions:addition?[topic]:[]
  });
  put(topic.example,scene);
  put('assets/js/mf-reference-demo.js',demoSource);
  put('assets/js/mf-reference-data.js',
    'exports.fingerprint=x=>x; exports.merge=(config,edition)=>[...config.map(t=>({...t,...edition.revisions.find(r=>r.id===t.id)})),...edition.additions];');
  put('tools/reference-audit/progress.mjs',fs.readFileSync(new URL('./progress.mjs',import.meta.url),'utf8'));
  const result=spawnSync(process.execPath,['tools/reference-audit/progress.mjs','--queue','--require-complete'],{cwd:root,encoding:'utf8'});
  assert.ifError(result.error);
  assert.equal(result.stderr,'');
  return {code:result.status,report:JSON.parse(result.stdout)};
}

test('matching hashes with evidence allow completion',t=>{
  const {code,report}=run(t,()=>{});
  assert.equal(code,0);
  assert.equal(report.complete,true);
});

test('a matching hash cannot replace missing or blank evidence',t=>{
  const {code,report}=run(t,l=>{
    delete l.descriptions.fixture.evidence;
    l.interactions.fixture.gms.evidence=' \t\n';
    l.interactions.fixture.demo.evidence=true;
  });
  assert.equal(code,1);
  assert.deepEqual(report.queue[0].remaining,['description','gms-interaction','demo-interaction']);
  assert.equal(report.staleEvidence,3);
});

test('evidence for a changed scene no longer counts',t=>{
  const {code,report}=run(t,l=>{l.interactions.fixture.gms.sha256=sha256('older scene');});
  assert.equal(code,1);
  assert.deepEqual(report.queue[0].remaining,['gms-interaction']);
});

test('scope and closed gaps need nonblank string evidence too',t=>{
  const {code,report}=run(t,l=>{
    l.scope['middle-school'].evidence=' ';
    l.gaps[0].evidence={};
  });
  assert.equal(code,1);
  assert.deepEqual(report.scopeRemaining,['middle-school']);
  assert.equal(report.unresolvedGaps.length,1);
});

for(const mode of ['revision','addition'])test('an active '+mode+' needs no manual description record',t=>{
  const {code}=run(t,l=>{delete l.descriptions.fixture;},{[mode]:true});
  assert.equal(code,0);
});
