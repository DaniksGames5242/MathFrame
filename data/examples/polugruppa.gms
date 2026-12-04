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
new UI {type=slider;label="Аргумент c";variable=c;min=0;max=2;step=1;default=1}
draw Graph {name="Branches";graph="tree";nodeRadius=12;nodeColor=#334155;edgeWidth=4;labels=true;interactive=false;showWeights=false;}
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
tree=newGraph();
if(mode<2){
float l=operation(a,b);float r=operation(b,c);float L=operation(l,c);float R=operation(a,r);
float bad=0;
if(operation(operation(0,0),0)!=operation(0,operation(0,0)) ){bad=bad+1;}
if(operation(operation(0,0),1)!=operation(0,operation(0,1)) ){bad=bad+1;}
if(operation(operation(0,0),2)!=operation(0,operation(0,2)) ){bad=bad+1;}
if(operation(operation(0,1),0)!=operation(0,operation(1,0)) ){bad=bad+1;}
if(operation(operation(0,1),1)!=operation(0,operation(1,1)) ){bad=bad+1;}
if(operation(operation(0,1),2)!=operation(0,operation(1,2)) ){bad=bad+1;}
if(operation(operation(0,2),0)!=operation(0,operation(2,0)) ){bad=bad+1;}
if(operation(operation(0,2),1)!=operation(0,operation(2,1)) ){bad=bad+1;}
if(operation(operation(0,2),2)!=operation(0,operation(2,2)) ){bad=bad+1;}
if(operation(operation(1,0),0)!=operation(1,operation(0,0)) ){bad=bad+1;}
if(operation(operation(1,0),1)!=operation(1,operation(0,1)) ){bad=bad+1;}
if(operation(operation(1,0),2)!=operation(1,operation(0,2)) ){bad=bad+1;}
if(operation(operation(1,1),0)!=operation(1,operation(1,0)) ){bad=bad+1;}
if(operation(operation(1,1),1)!=operation(1,operation(1,1)) ){bad=bad+1;}
if(operation(operation(1,1),2)!=operation(1,operation(1,2)) ){bad=bad+1;}
if(operation(operation(1,2),0)!=operation(1,operation(2,0)) ){bad=bad+1;}
if(operation(operation(1,2),1)!=operation(1,operation(2,1)) ){bad=bad+1;}
if(operation(operation(1,2),2)!=operation(1,operation(2,2)) ){bad=bad+1;}
if(operation(operation(2,0),0)!=operation(2,operation(0,0)) ){bad=bad+1;}
if(operation(operation(2,0),1)!=operation(2,operation(0,1)) ){bad=bad+1;}
if(operation(operation(2,0),2)!=operation(2,operation(0,2)) ){bad=bad+1;}
if(operation(operation(2,1),0)!=operation(2,operation(1,0)) ){bad=bad+1;}
if(operation(operation(2,1),1)!=operation(2,operation(1,1)) ){bad=bad+1;}
if(operation(operation(2,1),2)!=operation(2,operation(1,2)) ){bad=bad+1;}
if(operation(operation(2,2),0)!=operation(2,operation(2,0)) ){bad=bad+1;}
if(operation(operation(2,2),1)!=operation(2,operation(2,1)) ){bad=bad+1;}
if(operation(operation(2,2),2)!=operation(2,operation(2,2)) ){bad=bad+1;}
addNode(tree,"aL",[-6.3,2.9],format(a,0));
addNode(tree,"bL",[-4.4,2.9],format(b,0));
addNode(tree,"cL",[-2.5,2.9],format(c,0));
addNode(tree,"ab",[-5.35,1.2],format(l,0));
addNode(tree,"left",[-3.95,-0.45],format(L,0));
addNode(tree,"aR",[2.5,2.9],format(a,0));
addNode(tree,"bR",[4.4,2.9],format(b,0));
addNode(tree,"cR",[6.3,2.9],format(c,0));
addNode(tree,"bc",[5.35,1.2],format(r,0));
addNode(tree,"right",[3.95,-0.45],format(R,0));
addEdge(tree,"aL","ab",1,"#38bdf8");
addEdge(tree,"bL","ab",1,"#38bdf8");
addEdge(tree,"ab","left",1,"#38bdf8");
addEdge(tree,"cL","left",1,"#38bdf8");
addEdge(tree,"bR","bc",1,"#c084fc");
addEdge(tree,"cR","bc",1,"#c084fc");
addEdge(tree,"bc","right",1,"#c084fc");
addEdge(tree,"aR","right",1,"#c084fc");

row1="(a∘b)∘c = "+format(L,0)+"; a∘(b∘c) = "+format(R,0);
row2="Несовпадений: "+format(bad,0)+" из 27";
row3="Полугруппа: да";
if(bad>0){row3="Полугруппа: нет, скобки меняют ответ";}
}else{
string first="2";string second="2";string last="4 вне S";
if(mode==3){first="0";second="0";last="нет значения";}
addNode(tree,"in1",[-2,2.65],first);
addNode(tree,"in2",[2,2.65],second);
addNode(tree,"outside",[0,0.35],last);
addEdge(tree,"in1","outside",1,"#e11d48");
addEdge(tree,"in2","outside",1,"#e11d48");

row1="2 + 2 = 4 вне S";
if(mode==3){row1="Для пары (0, 0) результата нет";}
row2="На S нет бинарной операции";
row3="Ассоциативность на S не проверяем";
}
 info=title+". "+row1+". "+row2+". "+row3+".";
 }
}
]
