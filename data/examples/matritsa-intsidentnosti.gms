[
description="{info}"
field width=17; field height=10; camera type=fixed; show axes=false; show grid=false;
float direct=1;float rev=0;float extra=0;float old=-1;
string info="";string m="";string h="";string aa="";string bb="";string cc="";string edge3="";
new UI {type=button;label="Переключить ориентацию";action="direct=1-direct"}
new UI {type=button;label="Развернуть первое ребро";action="rev=1-rev"}
new UI {type=button;label="Добавить / убрать ребро AC";action="extra=1-extra"}
draw Graph {name="Network";graph="g";nodeRadius=14;edgeWidth=4;nodeColor=#2563eb;labels=true;interactive=false;showWeights=false;}
draw Graph {name="Arrows";graph="arrow";nodeRadius=0;edgeWidth=3;labels=false;interactive=false;showWeights=false;}
draw Text {name="Title";pos=(0,3.65);text=m;size=1.18;color=#cbd5e1}
draw Text {name="Heading";pos=(3.5,2);text=h;size=1.14;color=#cbd5e1}
draw Text {name="RowA";pos=(3.5,0.75);text=aa;size=1.18;color=#e2e8f0}
draw Text {name="RowB";pos=(3.5,-0.5);text=bb;size=1.18;color=#e2e8f0}
draw Text {name="RowC";pos=(3.5,-1.75);text=cc;size=1.18;color=#e2e8f0}
draw Text {name="EdgeLabelOne";pos=(-5.6,0.6);text="e₁";size=0.9;color=#93c5fd}
draw Text {name="EdgeLabelTwo";pos=(-2.45,0.6);text="e₂";size=0.9;color=#93c5fd}
draw Text {name="EdgeLabelThree";pos=(-4,-1.45);text=edge3;size=0.9;color=#c084fc}
Update {
 float key=direct+2*rev+4*extra;
 if(old!=key){
 old=key; g=newGraph();arrow=newGraph();
addNode(g,"A",[-6,-0.8],"A");
addNode(g,"B",[-4,1.35],"B");
addNode(g,"C",[-2,-0.8],"C");
addEdge(g,"A","B",1,"#38bdf8");
addEdge(g,"B","C",1,"#38bdf8");
if(extra==1){
addEdge(g,"A","C",1,"#c084fc");
}
if(direct==1){
if(rev==0){
addNode(arrow,"e1a",[-4.56,0.748],"");
addNode(arrow,"e1b",[-5.1795,0.6425],"");
addNode(arrow,"e1c",[-4.6205,0.1225],"");
addEdge(arrow,"e1a","e1b",1,"#f97316");
addEdge(arrow,"e1a","e1c",1,"#f97316");
}else{
addNode(arrow,"e1a",[-5.44,-0.198],"");
addNode(arrow,"e1b",[-4.8205,-0.0925],"");
addNode(arrow,"e1c",[-5.3795,0.4275],"");
addEdge(arrow,"e1a","e1b",1,"#f97316");
addEdge(arrow,"e1a","e1c",1,"#f97316");
}
addNode(arrow,"e2a",[-2.56,-0.198],"");
addNode(arrow,"e2b",[-2.6205,0.4275],"");
addNode(arrow,"e2c",[-3.1795,-0.0925],"");
addEdge(arrow,"e2a","e2b",1,"#f97316");
addEdge(arrow,"e2a","e2c",1,"#f97316");
if(extra==1){
addNode(arrow,"e3a",[-3.12,-0.8],"");
addNode(arrow,"e3b",[-3.8,-0.28],"");
addNode(arrow,"e3c",[-3.8,-1.32],"");
addEdge(arrow,"e3a","e3b",1,"#f97316");
addEdge(arrow,"e3a","e3c",1,"#f97316");
}
}
}

m="Дуги: направленный граф";
if(direct==0){m="Рёбра: неориентированный граф";}
float ab=0;float ba=0;float bc=1;float cb=0;float ac=extra;float ca=0;
if(rev==0){ab=1;}else{ba=1;}
if(direct==0){ab=1;ba=1;cb=1;ca=extra;}

  h="Столбцы e₁, e₂"; edge3="";
  aa="A: −1, 0"; bb="B: 1, −1"; cc="C: 0, 1";
  if(rev==1){aa="A: 1, 0";bb="B: −1, −1";}
  if(direct==0){aa="A: 1, 0";bb="B: 1, 1";}
  if(extra==1){
    h="Столбцы e₁, e₂, e₃"; edge3="e₃";
    if(direct==1){aa=aa+", −1";}else{aa=aa+", 1";}
    bb=bb+", 0";cc=cc+", 1";
  }
info=m+". "+h+". "+aa+". "+bb+". "+cc+".";
}
]
