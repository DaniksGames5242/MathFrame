[
description="{info}"
field width=17; field height=11; camera type=fixed; show axes=false; show grid=false;
float mode=0;float a=0;float b=1;float c=1;float old=-1;
string info="";string title="";string row1="";string row2="";string row3="";
new UI {type=slider;label="Режим: 0 сумма; 1 разность; 2 без модуля; 3 частичный";variable=mode;min=0;max=3;step=1;default=0}
new UI {type=slider;label="Аргумент a";variable=a;min=0;max=2;step=1;default=0}
new UI {type=slider;label="Аргумент b";variable=b;min=0;max=2;step=1;default=1}
Function operation(x,y){
 if(mode==0){return (x+y)%3;}
 if(mode==1){return (x-y+3)%3;}
 if(mode==3){if(y==0){return -1;}return (x+y)%3;}
 return x+y;
}
Function valueLabel(x,y){
 float v=operation(x,y);if(v<0){return "—";}return format(v,0);
}
draw Graph {name="Grid";graph="table";nodeRadius=13;nodeColor=#334155;edgeWidth=3;labels=true;interactive=false;showWeights=false;}
draw Graph {name="Selection";graph="sel";nodeRadius=0;edgeWidth=3;labels=false;interactive=false;showWeights=false;}
draw Text {name="Title";pos=(0,4.1);text=title;size=1.12;color=#cbd5e1}
draw Text {name="R1";pos=(0,-2.4);text=row1;size=0.99;color=#cbd5e1}
draw Text {name="R2";pos=(0,-3.3);text=row2;size=0.99;color=#cbd5e1}
draw Text {name="R3";pos=(0,-4.2);text=row3;size=1.03;color=#22c55e}
Update {
 float key=mode+4*a+12*b+36*c;
 if(old!=key){
 old=key;
 title="Режим 0: сумма по модулю 3";
 if(mode==1){title="Режим 1: разность по модулю 3";}
 if(mode==2){title="Режим 2: обычная сумма";}
 if(mode==3){title="Режим 3: частичная сумма по модулю 3";}
table=newGraph();sel=newGraph();
addNode(table,"H0",[-1.2,2.8],"0");
addNode(table,"V0",[-2.65,1.3],"0");
addNode(table,"H1",[0.0,2.8],"1");
addNode(table,"V1",[-2.65,0.15000000000000013],"1");
addNode(table,"H2",[1.2,2.8],"2");
addNode(table,"V2",[-2.65,-0.9999999999999998],"2");
addNode(table,"e00",[-1.2,1.3],valueLabel(0,0));
addNode(table,"e01",[0.0,1.3],valueLabel(0,1));
addNode(table,"e02",[1.2,1.3],valueLabel(0,2));
addNode(table,"e10",[-1.2,0.15000000000000013],valueLabel(1,0));
addNode(table,"e11",[0.0,0.15000000000000013],valueLabel(1,1));
addNode(table,"e12",[1.2,0.15000000000000013],valueLabel(1,2));
addNode(table,"e20",[-1.2,-0.9999999999999998],valueLabel(2,0));
addNode(table,"e21",[0.0,-0.9999999999999998],valueLabel(2,1));
addNode(table,"e22",[1.2,-0.9999999999999998],valueLabel(2,2));

float ans=operation(a,b);float cx=-1.2+b*1.2;float cy=1.3-a*1.15;
row1="Строка a = "+format(a,0)+"; столбец b = "+format(b,0);
row2="Результат: "+valueLabel(a,b);
if(ans>=0&&ans<=2){
addNode(sel,"cell0",[(cx)+(-0.6),(cy)+(-0.42)],"");
addNode(sel,"cell1",[(cx)+(0.6),(cy)+(-0.42)],"");
addNode(sel,"cell2",[(cx)+(0.6),(cy)+(0.42)],"");
addNode(sel,"cell3",[(cx)+(-0.6),(cy)+(0.42)],"");
addEdge(sel,"cell0","cell1",1,"#38bdf8");
addEdge(sel,"cell1","cell2",1,"#38bdf8");
addEdge(sel,"cell2","cell3",1,"#38bdf8");
addEdge(sel,"cell3","cell0",1,"#38bdf8");

 row3="Значение лежит в S";
}else{
addNode(sel,"cell0",[(cx)+(-0.6),(cy)+(-0.42)],"");
addNode(sel,"cell1",[(cx)+(0.6),(cy)+(-0.42)],"");
addNode(sel,"cell2",[(cx)+(0.6),(cy)+(0.42)],"");
addNode(sel,"cell3",[(cx)+(-0.6),(cy)+(0.42)],"");
addEdge(sel,"cell0","cell1",1,"#e11d48");
addEdge(sel,"cell1","cell2",1,"#e11d48");
addEdge(sel,"cell2","cell3",1,"#e11d48");
addEdge(sel,"cell3","cell0",1,"#e11d48");

 row3="Значение вне S";
 if(ans<0){row3="Значение не определено";}
}
if(mode==2){row3=row3+"; замкнутость нарушена";}
if(mode==3){row3=row3+"; правило задано не для всех пар";}
 info=title+". "+row1+". "+row2+". "+row3+".";
 }
}
]
