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
    function withAdditionalGrades(t){
      const extra=Object.hasOwn(edition.additionalGrades||{},t.id)?edition.additionalGrades[t.id]:null;
      if(!Array.isArray(extra))return t;
      const grades=[...new Set(extra.filter(g=>typeof g==='string'&&/^(?:[1-9]|10|11)$/.test(g)&&g!==t.class))];
      return grades.length?{...t,additionalGrades:grades}:t;
    }
    const merged=list.map(t=>{
      const r=revisions.get(t.id);used.add(t.id);
      if(!r||typeof r.base!=='string'||r.base!==fingerprint(t.description))return withAdditionalGrades(t);
      const result={...t};
      if(typeof r.description==='string')result.description=r.description;
      if(typeof r.class==='string'&&r.classBase===t.class)result.class=r.class;
      if(!result.demo&&r.demo)result.demo=r.demo;
      if(typeof r.example==='string'&&(t.example||'')===(r.exampleBase||''))result.example=r.example;
      return withAdditionalGrades(result);
    });
    for(const r of edition.additions||[]){
      if(r&&typeof r.id==='string'&&!used.has(r.id)){used.add(r.id);merged.push(withAdditionalGrades(r));}
    }
    return merged;
  }
  return {fingerprint,merge};
});
