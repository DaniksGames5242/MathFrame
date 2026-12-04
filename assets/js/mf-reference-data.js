/* Small reviewed reference editions over the legacy registry.
 * Applies one editorial file without rewriting the multi-megabyte export.
 * An existing article edited after the edition was prepared wins. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MFReferenceData=api;
})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  function fingerprint(text){
    let hash=2166136261; const str=String(text||'');
    for(let i=0;i<str.length;i++){hash^=str.charCodeAt(i);hash=Math.imul(hash,16777619);}
    return (hash>>>0).toString(16).padStart(8,'0');
  }
  function merge(list,edition) {
    if(!edition||!Array.isArray(edition.revisions))return list;
    const revisions=new Map(edition.revisions.map(r=>[r.id,r]));
    const used=new Set();
    const merged=list.map(t=>{
      const r=revisions.get(t.id);used.add(t.id);
      if(!r||typeof r.base!=='string'||r.base!==fingerprint(t.description))return t;
      const result={...t};
      if(typeof r.description==='string')result.description=r.description;
      if(typeof r.class==='string'&&r.classBase===t.class)result.class=r.class;
      if(!result.task&&r.task)result.task=r.task;
      if(typeof r.example==='string'&&(t.example||'')===(r.exampleBase||''))result.example=r.example;
      return result;
    });
    for(const r of edition.additions||[]){
      if(r&&typeof r.id==='string'&&!used.has(r.id)){used.add(r.id);merged.push(r);}
    }
    return merged;
  }
  // Only compare complete numeric tokens. "1/2" must not be read as 1;
  // article exercises needing exact fractions use a choice or string.
  function numericToken(value){
    const text=String(value??'').trim().replace(/^−/,'-').replace(',','.');
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text))return null;
    const n=Number(text);return Number.isFinite(n)?n:null;
  }
  function matches(answer,value,tolerance=0){
    const n=numericToken(answer),m=numericToken(value);
    if(n!==null)return m!==null&&Math.abs(n-m)<=Math.max(0,Number.isFinite(tolerance)?tolerance:0);
    const normalize=v=>String(v??'').trim().replace(/−/g,'-').toLocaleLowerCase('ru').replace(/\s*\/\s*/g,'/');
    return normalize(answer)===normalize(value);
  }
  return {fingerprint,merge,matches};
});
