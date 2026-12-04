[
description="{info}"
field width=16;field height=11;camera type=fixed;show axes=false;show grid=false;
float step=0;float tie=0;float joined=1;float old=-1;
string info="";string arow="";string brow="";string crow="";
new UI {type=slider;label="Шаг";variable=step;min=0;max=4;step=1;default=0}
new UI {type=button;label="Поменять приоритет AC / BC";action="tie=1-tie"}
new UI {type=button;label="Отключить / вернуть рёбра к D";action="joined=1-joined"}
draw Graph {name="Graph";graph="g";nodeRadius=14;edgeWidth=4;nodeColor=#2563eb;labels=true;interactive=false;showWeights=true;}
draw Text {name="RowA";pos=(0,-2.6);text=arow;size=1.03;color=#cbd5e1}
draw Text {name="RowB";pos=(0,-3.5);text=brow;size=1.05;color=#cbd5e1}
draw Text {name="RowC";pos=(0,-4.4);text=crow;size=1.11;color=#22c55e}
Update {
 float key=step+8*tie+16*joined;
 if(old!=key){
 old=key;g=newGraph();
 addNode(g,"A",[-5,0],"A");addNode(g,"B",[-3,2.6],"B");
 addNode(g,"C",[-0.5,0],"C");addNode(g,"D",[4,2],"D");
 if(step>=1){addEdge(g,"A","B",1,"#22c55e");}
 else{addEdge(g,"A","B",1,"#64748b");}
 if(step>=2&&tie==0){addEdge(g,"A","C",2,"#22c55e");}
 else{if(step>=3){addEdge(g,"A","C",2,"#e11d48");}else{addEdge(g,"A","C",2,"#64748b");}}
 if(step>=2&&tie==1){addEdge(g,"B","C",2,"#22c55e");}
 else{if(step>=3){addEdge(g,"B","C",2,"#e11d48");}else{addEdge(g,"B","C",2,"#64748b");}}

 if(joined==1){
  if(step>=4){addEdge(g,"C","D",3,"#22c55e");}else{addEdge(g,"C","D",3,"#c084fc");}
  addEdge(g,"A","D",5,"#c084fc");
 }
 }
 float total=0; string picked="нет";string chosen="AC";string skipped="BC";
 if(tie==1){chosen="BC";skipped="AC";}
 if(step>=1){total=1;picked="AB";}
 if(step>=2){total=3;picked="AB + "+chosen;}
 if(joined==1&&step>=4){total=6;picked=picked+" + CD";}
 brow="Выбрано: "+picked;
 crow="Вес: "+format(total,0);

 arow="До просмотра: четыре компоненты";
 if(step==1){arow="AB принято: разные компоненты";}
 if(step==2){arow=chosen+" принято: вес 2, ничья";}
 if(step==3){arow=skipped+" пропущено: цикл";}
 if(step==4){
   if(joined==1){arow="CD принято: минимальное дерево";}else{arow="Рёбер между компонентами нет: минимальный лес";}
 }
 info=arow+". "+brow+". "+crow+".";
}
]
