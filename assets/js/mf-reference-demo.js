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
  function graph(view,{edges,vertices='ABCDE',route='',lit='',directed=false,label}){
    const p=plot(label), pos={A:[30,78],B:[104,28],C:[104,123],D:[203,78],E:[266,109],X:[104,78]};
    const pair=(a,b)=>[a,b].sort().join('');
    const pathEdges=Array.from(route.slice(1),(b,i)=>pair(route[i],b));
    for(const [a,b] of edges){
      const [x1,y1]=pos[a],[x2,y2]=pos[b], length=Math.hypot(x2-x1,y2-y1);
      const ux=(x2-x1)/length,uy=(y2-y1)/length;
      const isLit=pathEdges.includes(pair(a,b)), stroke=isLit?'#3478ed':'currentColor';
      const x=x2-(directed?13:0)*ux,y=y2-(directed?13:0)*uy;
      p.add('line',{x1,y1,x2:x,y2:y,stroke,'stroke-width':isLit?5:2,'data-edge':a+b,'data-highlighted':isLit});
      if(directed)p.add('path',{d:'M'+x+' '+y+' L'+(x-10*ux-5*uy)+' '+(y-10*uy+5*ux)+' L'+(x-10*ux+5*uy)+' '+(y-10*uy-5*ux)+' Z',fill:stroke});
    }
    for(const v of vertices){
      const [x,y]=pos[v],on=lit.includes(v);
      p.add('circle',{cx:x,cy:y,r:10,fill:on?'#3478ed':'var(--bg-primary, #fff)',stroke:'currentColor','stroke-width':2,'data-vertex':v});
      p.add('text',{x,y:y+4,'text-anchor':'middle',fill:on?'white':'currentColor','font-size':11,'font-weight':700},v);
    }
    view.append(p.svg);
  }
  function modes(label,choices,draw){return {label,options:choices.map(([key,text])=>[key,text]),draw};}
  const both=[['no','Нет'],['yes','Да']];
  const graphModels={
    'graph-vertices':modes('Отметить перекрёсток X как вершину?',both,(v,view)=>{
      const x=v==='yes', edges=x?['AX','BX','CX','DX']:['AD','BC'];
      const text=x?'5 вершин: A, B, C, D и X. Из A в B можно пройти через X.':'4 вершины: A, B, C и D. Пересечение линий — не вершина; из A в B пути нет.';
      graph(view,{edges,vertices:x?'ABCDX':'ABCD',lit:x?'X':'',label:text});return text;
    }),
    'graph-edges':modes('Добавить ребро BC?',both,(v,view)=>{
      const has=v==='yes', edges=has?['AB','AC','BC']:['AB','AC'];
      const text=has?'3 ребра. B и C теперь соединены напрямую.':'2 ребра. B и C не соединены напрямую, но есть путь B → A → C.';
      graph(view,{edges,vertices:'ABC',route:has?'BC':'BAC',label:text});return text;
    }),
    'graph-connected':modes('Состояние дороги CD',[['closed','Дорога закрыта'],['open','Дорога открыта']],(v,view)=>{
      const open=v==='open', edges=open?['AB','AC','CD','DE']:['AB','AC','DE'];
      const text=open?'1 компонента. Из A в E есть путь A → C → D → E.':'2 компоненты: {A, B, C} и {D, E}. Из A в E не добраться.';
      graph(view,{edges,route:open?'ACDE':'',lit:'AE',label:text});return text;
    }),
    'graph-path':modes('Конечная вершина',[['D','Вершина D'],['E','Вершина E']],(v,view)=>{
      const route=v==='D'?'ACD':'ACDE';
      const text=route.split('').join(' → ')+'. Длина пути: '+(route.length-1)+' ребра.';
      graph(view,{edges:['AB','AC','CD','DE'],route,lit:'A'+v,label:text});return text;
    }),
    'graph-cycle':modes('Добавить ребро BD?',both,(v,view)=>{
      const closed=v==='yes', edges=closed?['AB','AC','CD','BD']:['AB','AC','CD'];
      const text=closed?'Цикл A → B → D → C → A: 4 ребра, повторяется только начальная вершина.':'Цикла нет: цепь B → A → C → D не замкнута.';
      graph(view,{edges,vertices:'ABCD',route:closed?'ABDCA':'BACD',label:text});return text;
    }),
    'graph-euler':modes('Какой граф обходим?',[['no','Треугольник с одним хвостом'],['yes','Звезда с четырьмя листьями']],(v,view)=>{
      const extra=v==='yes', edges=extra?['AB','AC','AD','AE']:['AB','BD','AD','DE'];
      const text=extra?'Нечётных вершин: 4 (B, C, D и E). Обхода всех рёбер по одному разу нет.':'Нечётных вершин: 2 (D и E). Обход D → B → A → D → E использует каждое ребро один раз.';
      graph(view,{edges,vertices:extra?'ABCDE':'ABDE',route:extra?'':'DBADE',lit:extra?'BCDE':'DE',label:text});return text;
    }),
    'graph-directed':modes('Порядок движения',[['forward','Из A в D'],['back','Из D в A']],(v,view)=>{
      const f=v==='forward', text=f?'Есть путь A → B → D: обе стрелки ведут вперёд.':'Из D в A пути нет: из D не выходит ни одна стрелка.';
      graph(view,{edges:['AB','BD'],vertices:'ABD',route:f?'ABD':'',lit:'AD',directed:true,label:text});return text;
    }),
    'graph-tree':modes('Изменение дерева',[['base','Исходное дерево'],['add','Добавить BD'],['remove','Удалить CD']],(v,view)=>{
      const base=['AB','AC','CD','DE'], edges=v==='add'?[...base,'BD']:v==='remove'?base.filter(e=>e!=='CD'):base;
      const text=v==='add'?'5 вершин, 5 рёбер. Появился цикл A → B → D → C → A.':v==='remove'?'5 вершин, 3 ребра. Получились две компоненты, поэтому это уже не дерево.':'5 вершин, 4 ребра. Листья B и E. Между ними единственный путь B → A → C → D → E.';
      graph(view,{edges,route:v==='add'?'ABDCA':v==='base'?'BACDE':'',lit:'BE',label:text});return text;
    })
  };
  Object.assign(models,graphModels);
  models.tree={
    label:'Как достаём второй шар?',
    options:[['no','Без возвращения'],['yes','С возвращением']],
    draw(value,view){
      const replace=value==='yes';
      const second=replace?['2/3','1/3','2/3','1/3']:['1/2','1/2','1','0'];
      const leaves=replace?['4/9','2/9','2/9','1/9']:['1/3','1/3','1/3','0'];
      const names=['К–К','К–С','С–К','С–С'], ys=[17,54,101,138];
      const p=plot('Дерево двух извлечений. К — красный шар, С — синий шар. '+names.map((key,i)=>key+': '+leaves[i]).join('; '));
      const add=p.add;
      const label=(x,y,text,attrs={})=>add('text',{x,y,fill:'currentColor','font-size':12,...attrs},text);
      const line=(x1,y1,x2,y2,weight)=>add('line',{x1,y1,x2,y2,stroke:'currentColor','stroke-width':1.4,opacity:weight==='0'?.32:.65,...(weight==='0'?{'stroke-dasharray':'4 3'}:{})});
      const colors=['#a91e37','#2455ad'];
      const point=(x,y,color,text)=>{add('circle',{cx:x,cy:y,r:9,fill:color});label(x,y+4,text,{fill:'#fff','font-size':10,'text-anchor':'middle'});};
      line(15,77,97,35,'2/3');line(15,77,97,119,'1/3');
      label(43,48,'2/3');label(43,108,'1/3');
      ys.forEach((y,i)=>{
        const parent=i<2?35:119;
        line(97,parent,198,y,second[i]);
        label(146,(y+parent)/2+(i%2?13:-4),second[i],{'text-anchor':'middle','data-second':i});
        point(198,y,colors[i%2],i%2?'С':'К');
        label(214,y+4,names[i]+': '+leaves[i],{'data-leaf':i,'font-weight':i===0?700:400});
      });
      point(15,77,'#445069','▶');point(97,35,colors[0],'К');point(97,119,colors[1],'С');
      view.append(p.svg,node('p','К — красный шар, С — синий. Числа рядом с ветвями показывают вероятность перехода. Справа указана вероятность всего пути.'));
      return 'Два красных: 2/3 × '+second[0]+' = '+leaves[0]+'.';
    }
  };
  models.scatter={
    label:'Как распределить значения y по значениям x?',
    options:[['up','Возрастающий порядок'],['down','Убывающий порядок'],['mixed','Перемешать']],
    draw(value,view){
      const samples={up:[2,3,5,7,9],down:[9,7,5,3,2],mixed:[5,2,9,3,7]};
      const interpretation={
        up:'С ростом x точки поднимаются. В этом наборе связь положительная.',
        down:'С ростом x точки опускаются. В этом наборе связь отрицательная.',
        mixed:'Точки то поднимаются, то опускаются. Одно направление здесь не описывает всю картину.'
      };
      const ys=samples[value],p=plot('Диаграмма рассеивания: '+ys.map((n,i)=>'('+(i+1)+'; '+n+')').join(', '));
      const add=p.add,x=i=>54+i*46,y=n=>122-10*n;
      const label=(x,y,text,attrs={})=>add('text',{x,y,fill:'currentColor','font-size':11,...attrs},text);
      add('path',{d:'M31 13 V122 H267',fill:'none',stroke:'currentColor','stroke-width':1.4});
      for(const n of [0,2,4,6,8,10]){
        add('path',{d:'M31 '+y(n)+' H265',stroke:'currentColor',opacity:.18});
        label(25,y(n)+4,n,{'text-anchor':'end'});
      }
      label(274,125,'x');label(24,12,'y');
      ys.forEach((v,i)=>{
        label(x(i),139,i+1,{'text-anchor':'middle'});
        const c=add('circle',{cx:x(i),cy:y(v),r:5,fill:'#3478ed','data-pair':(i+1)+','+v});
        const title=document.createElementNS('http://www.w3.org/2000/svg','title');
        title.textContent='x = '+(i+1)+', y = '+v;c.append(title);
      });
      view.append(p.svg,node('p','Набор значений y везде тот же. Меняется только то, в какие пары с x они входят.'));
      return interpretation[value];
    }
  };
  const kinds=Object.freeze(['bars','sector',...Object.keys(models)]);
  function render(panel,kind) {
    if (!kinds.includes(kind)) return false;
    if (Object.hasOwn(models,kind)) return renderModel(panel,models[kind]);
    const box=document.createElement('div');
    box.className='spr-demo-experiment';
    const control=document.createElement('label');
    const label=document.createElement('span');
    const input=document.createElement('input');
    const output=document.createElement('output');
    output.setAttribute('aria-live','polite');
    const chart=document.createElement('div');
    chart.setAttribute('aria-hidden','true');
    label.textContent=kind==='sector'?'Доля сектора, %':'Участников в группе Б';
    input.type='range';input.min='0';input.max=kind==='sector'?'100':'12';input.value=kind==='sector'?'25':'10';
    function redraw(){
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
        const delta=Math.abs(n-6);
        const unit=delta===1||(delta>=2&&delta<=4)?'человека':'человек';
        const comparison=n===6?'В группах А и Б поровну участников.':
          'В группе Б на '+delta+' '+unit+(n<6?' меньше, чем в группе А.':' больше, чем в группе А.');
        output.textContent='Группа А: 6, группа Б: '+n+', группа В: 8. '+comparison;
      }
    }
    control.append(label,input);box.append(control,output,chart);panel.appendChild(box);
    input.addEventListener('input',redraw);input.addEventListener('change',redraw);redraw();
    return true;
  }
  return {kinds,render};
});
