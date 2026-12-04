[
description = "{info}"
field width = 16; field height = 9; camera type = fixed;
float n=3; float count=1; float last=-1; string info=""; string labelText="";
new UI {type=button; label="Половина"; action="n=2"}
new UI {type=button; label="Треть"; action="n=3"}
new UI {type=button; label="Четверть"; action="n=4"}
new UI {type=button; label="Пятая"; action="n=5"}
new UI {type=button; label="Десятая"; action="n=10"}
new UI {type=slider; label="Лента: отрезки по 60 см"; variable=count; min=1; max=3; step=1; default=1}
draw Graph {name="ribbon"; graph="g"; nodeRadius=0; edgeWidth=15; interactive=false}
draw Text {name="totalLabel"; pos=(0,2.7); text=labelText; size=0.93}
draw Text {name="tip"; pos=(0,-2.8); text="Синим показана одна равная часть"; size=0.76}
Update {
 float whole=60*count;
 if(last != n){
  g=newGraph(); float v=12/n;
  repeat(n){
    float x0=-6+i*v; float x1=x0+v-0.18;
    string i0=format(i,0);
    addNode(g,"a"+i0,[x0,0],""); addNode(g,"b"+i0,[x1,0],"");
    if(i == 0){addEdge(g,"a"+i0,"b"+i0,1,"#2563eb");}
    else {addEdge(g,"a"+i0,"b"+i0,1,"#64748b");}
  }
  last=n;
 }
 labelText="Вся лента: "+format(whole,0)+" см";
 string partName="треть";
 if(n == 2){partName="половина";}
 if(n == 4){partName="четверть";}
 if(n == 5){partName="пятая часть";}
 if(n == 10){partName="десятая часть";}
 info="Разделили "+format(whole,0)+" см на "+format(n,0)+" равных частей. Одна доля ("+partName+"): "+format(whole,0)+" : "+format(n,0)+" = "+format(whole/n,0)+" см.";
}
]
