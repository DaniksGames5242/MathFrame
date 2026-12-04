/* Explanatory reference models: every change immediately shows a result. */
(function(root, factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MFReferenceDemo=api;
})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  const kinds=Object.freeze(['bars','sector','tree']);
  function render(panel,kind) {
    if (!kinds.includes(kind)) return false;
    const box=document.createElement('div');
    box.className='spr-demo-experiment';
    const control=document.createElement('label');
    const label=document.createElement('span');
    const input=document.createElement(kind==='tree'?'select':'input');
    const output=document.createElement('output');
    output.setAttribute('aria-live','polite');
    const chart=document.createElement('div');
    chart.setAttribute('aria-hidden','true');
    if(kind==='tree'){
      label.textContent='Как достаём второй шар?';
      [['no','Без возвращения'],['yes','С возвращением']].forEach(([value,text])=>{
        const opt=document.createElement('option');opt.value=value;opt.textContent=text;input.appendChild(opt);
      });
    } else {
      label.textContent=kind==='sector'?'Доля сектора, %':'Участников в группе Б';
      input.type='range';input.min='0';input.max=kind==='sector'?'100':'12';input.value=kind==='sector'?'25':'10';
    }
    function redraw(){
      if(kind==='tree'){
        output.textContent=input.value==='yes'?'Два красных: 2/3 × 2/3 = 4/9.':'Два красных: 2/3 × 1/2 = 1/3.';
        return;
      }
      const n=Number(input.value);
      if(kind==='sector'){
        chart.className='spr-demo-sector';
        chart.style.background='conic-gradient(#2563eb 0 '+n+'%, #cbd5e1 '+n+'% 100%)';
        output.textContent=n+'% круга = '+(n*3.6).toLocaleString('ru-RU',{maximumFractionDigits:1})+'°';
      } else {
        chart.className='spr-demo-bars';
        chart.replaceChildren();
        [['А',6],['Б',n],['В',8]].forEach(([name,value])=>{
          const row=document.createElement('div');
          const bar=document.createElement('div');
          bar.style.inlineSize=(100*value/12)+'%';
          row.textContent=name+' ';
          row.append(bar,document.createTextNode(String(value)));
          chart.appendChild(row);
        });
        output.textContent='Группа А: 6, группа Б: '+n+', группа В: 8. Разность Б − А: '+(n-6)+'.';
      }
    }
    control.append(label,input);box.append(control,output,chart);panel.appendChild(box);
    input.addEventListener('input',redraw);input.addEventListener('change',redraw);redraw();
    return true;
  }
  return {kinds,render};
});
