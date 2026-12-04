/* Explanatory reference models: every change immediately shows a result. */
(function(root, factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MFReferenceDemo=api;
})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
  function table(caption,columns,rows,marked){
    const t=node('table');t.append(node('caption',caption));t.style.borderSpacing='0.22rem';
    const head=t.createTHead().insertRow();
    for(const text of columns){const th=node('th',text);th.scope='col';head.append(th);}
    const body=t.createTBody();
    rows.forEach(([label,...cells],i)=>{
      const row=body.insertRow(),th=node('th',label);th.scope='row';row.append(th);
      cells.forEach((value,j)=>{
        const cell=row.insertCell();cell.textContent=value;cell.style.textAlign='center';
        cell.style.minWidth='1.25rem';
        if(marked(i,j)){cell.dataset.highlighted='true';cell.style.outline='2px solid currentColor';cell.style.fontWeight='bold';}
      });
    });
    return t;
  }
  function plot(label){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 300 154');svg.setAttribute('role','img');
    svg.setAttribute('aria-label',label);svg.style.width='min(100%, 340px)';svg.style.display='block';
    return {svg,add(tag,attrs,text){
      const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));
      if(text!==undefined)e.textContent=text;svg.append(e);return e;
    }};
  }
  const models={
    table:{
      label:'Что выделить в таблице?',
      options:[['d0','Строку «Понедельник»'],['d1','Строку «Вторник»'],['c0','Столбец «Приключения»'],['c1','Столбец «Фантастика»']],
      draw(value,view){
        const rows=[['Понедельник',7,4],['Вторник',5,9]],days=value[0]==='d',k=Number(value[1]);
        const values=days?rows[k].slice(1):rows.map(r=>r[k+1]);
        view.append(table('Сколько книг выдали', ['День','Приключения','Фантастика'],rows,(i,j)=>days?i===k:j===k));
        return values.join(' + ')+' = '+(values[0]+values[1])+' книг. Складываются только выделенные клетки.';
      }
    },
    line:{
      label:'Температура в 12:00, °C',range:[0,20,14],
      draw(value,view){
        const values=[8,Number(value),10],p=plot('Три измерения температуры, шкала от 0 до 20 градусов');
        const x=i=>36+i*118,y=v=>122-v*5;
        const add=p.add;
        for(const v of [0,5,10,15,20]){
          add('path',{d:'M31 '+y(v)+' H280',stroke:'currentColor',opacity:.23});
          add('text',{x:25,y:y(v)+4,'text-anchor':'end',fill:'currentColor','font-size':11},v);
        }
        add('polyline',{points:values.map((v,i)=>x(i)+','+y(v)).join(' '),fill:'none',stroke:'#3478ed','stroke-width':3});
        values.forEach((v,i)=>{
          add('circle',{cx:x(i),cy:y(v),r:4,fill:'#3478ed'});
          add('text',{x:x(i),y:143,'text-anchor':'middle',fill:'currentColor','font-size':12},['8:00','12:00','16:00'][i]);
        });view.append(p.svg);
        const change=n=>(n>0?'+':'')+n+'°C';
        return 'В 12:00: '+value+'°C. С 8:00 до 12:00: '+change(values[1]-8)+'. С 12:00 до 16:00: '+change(10-values[1])+'.';
      }
    },
    scale:{
      label:'Откуда начинается вертикальная ось?',
      options:[['0','С нуля'],['96','С 96']],
      draw(value,view){
        const start=Number(value),p=plot('Столбцы для 98 и 100 человек. Начало шкалы: '+start),add=p.add;
        const y=v=>118-(v-start)*93/(100-start);
        for(const v of [start,(start+100)/2,100]){
          add('path',{d:'M36 '+y(v)+' H279',stroke:'currentColor',opacity:.3});
          add('text',{x:31,y:y(v)+4,'text-anchor':'end',fill:'currentColor','font-size':12},v);
        }
        [98,100].forEach((v,i)=>{const x=85+112*i;
          add('rect',{x,y:y(v),width:38,height:118-y(v),fill:i?'#3478ed':'#5e60ce'});
          add('text',{x:x+19,y:137,'text-anchor':'middle',fill:'currentColor','font-size':12},'Группа '+(i?'Б':'А'));
        });view.append(p.svg);
        return 'Людей: 98 и 100. Разница всегда 2; видимые высоты столбцов от отметки '+start+': '+(98-start)+' и '+(100-start)+'.';
      }
    },
    outlier:{
      label:'Сколько минут едет пятый ученик?',range:[13,70,54],
      draw(value,view){
        const last=Number(value),mean=(46+last)/5,p=plot('Среднее и медиана на оси времени'),add=p.add;
        const x=n=>23+254*n/70;
        add('path',{d:'M23 104 H277',stroke:'currentColor'});
        for(const n of [0,10,20,30,40,50,60,70]){
          add('path',{d:'M'+x(n)+' 100 v8',stroke:'currentColor'});
          add('text',{x:x(n),y:123,'text-anchor':'middle',fill:'currentColor','font-size':11},n);
        }
        [10,11,12,13,last].forEach((n,i)=>add('circle',{cx:x(n),cy:91-i*6,r:3.2,fill:i===4?'#5e60ce':'currentColor'}));
        for(const [n,y,label,color] of [[12,28,'Медиана','#5e60ce'],[mean,54,'Среднее','#3478ed']]){
          add('path',{d:'M'+x(n)+' '+(y+5)+' V99',stroke:color,'stroke-dasharray':'3 2'});
          add('text',{x:x(n),y,'text-anchor':'middle',fill:'currentColor','font-size':12},label);
        }view.append(p.svg);
        return 'Поездки: 10, 11, 12, 13 и '+last+' мин. Среднее: ('+46+' + '+last+') / 5 = '+mean.toLocaleString('ru-RU',{maximumFractionDigits:1})+' мин. Медиана: 12 мин.';
      }
    },
    dice:{
      label:'Сумма очков',range:[2,12,7],
      draw(value,view){
        const sum=Number(value),faces=[1,2,3,4,5,6];let count=0;
        const rows=faces.map(a=>[a,...faces.map(b=>{if(a+b===sum){count++;return sum;}return '·';})]);
        view.append(table('Первый кубик по строкам, второй по столбцам',['',...faces],rows,(i,j)=>i+j+2===sum));
        return 'Сумма '+sum+': '+count+' из 36 упорядоченных пар. Вероятность: '+count+'/36.';
      }
    }
  };
  function renderModel(panel,model){
    const box=node('div'), label=node('label',model.label+' '), view=node('div'), output=node('output');
    box.className='spr-demo-experiment';
    const input=node(model.options?'select':'input');
    if(model.options){for(const [v,text] of model.options){const opt=node('option',text);opt.value=v;input.append(opt);}}
    else{input.type='range';[input.min,input.max,input.value]=model.range;}
    const redraw=()=>{view.replaceChildren();output.textContent=model.draw(input.value,view);};
    output.setAttribute('aria-live','polite');label.append(input);box.append(label,output,view);
    panel.append(box);input.addEventListener('input',redraw);input.addEventListener('change',redraw);redraw();
    return true;
  }
  const kinds=Object.freeze(['bars','sector','tree',...Object.keys(models)]);
  function render(panel,kind) {
    if (!kinds.includes(kind)) return false;
    if (Object.hasOwn(models,kind)) return renderModel(panel,models[kind]);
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
