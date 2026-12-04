[
description="{info}"
field width=15; field height=11; camera type=fixed;
show grid=true; show axes=true;
float r=2; float dir=1;
new UI {type=slider; label="Радиус R"; variable=r; min=1; max=3; step=1; default=2}
new UI {type=button; label="Развернуть обход"; action="dir=-dir"}
string info=""; string direction=""; string result="";
new Point {name="Start"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; interact=false; text=true("Старт");}
new Point {name="End"; pos=(0,0); color=#f97316; collision=false; dynamic=false; interact=false; text=true("Финиш");}
float oldR=-1; float oldDir=0; 
draw Graph {name="Geometry"; graph="geom"; nodeRadius=0; edgeWidth=3; labels=false; interactive=false; showWeights=false;}
draw Text {name="Direction";pos=(0,-1.5);text=direction;size=1.05;color=#cbd5e1}
draw Text {name="Result";pos=(0,-2.6);text=result;size=1.05;color=#22c55e}
Update {
if(oldR!=r || oldDir!=dir){
geom=newGraph();
addNode(geom,"A0",[r*1.000000000000,r*0.000000000000],"");
addNode(geom,"A1",[r*0.991444861374,r*0.130526192220],"");
addNode(geom,"A2",[r*0.965925826289,r*0.258819045103],"");
addNode(geom,"A3",[r*0.923879532511,r*0.382683432365],"");
addNode(geom,"A4",[r*0.866025403784,r*0.500000000000],"");
addNode(geom,"A5",[r*0.793353340291,r*0.608761429009],"");
addNode(geom,"A6",[r*0.707106781187,r*0.707106781187],"");
addNode(geom,"A7",[r*0.608761429009,r*0.793353340291],"");
addNode(geom,"A8",[r*0.500000000000,r*0.866025403784],"");
addNode(geom,"A9",[r*0.382683432365,r*0.923879532511],"");
addNode(geom,"A10",[r*0.258819045103,r*0.965925826289],"");
addNode(geom,"A11",[r*0.130526192220,r*0.991444861374],"");
addNode(geom,"A12",[r*0.000000000000,r*1.000000000000],"");
addNode(geom,"A13",[r*-0.130526192220,r*0.991444861374],"");
addNode(geom,"A14",[r*-0.258819045103,r*0.965925826289],"");
addNode(geom,"A15",[r*-0.382683432365,r*0.923879532511],"");
addNode(geom,"A16",[r*-0.500000000000,r*0.866025403784],"");
addNode(geom,"A17",[r*-0.608761429009,r*0.793353340291],"");
addNode(geom,"A18",[r*-0.707106781187,r*0.707106781187],"");
addNode(geom,"A19",[r*-0.793353340291,r*0.608761429009],"");
addNode(geom,"A20",[r*-0.866025403784,r*0.500000000000],"");
addNode(geom,"A21",[r*-0.923879532511,r*0.382683432365],"");
addNode(geom,"A22",[r*-0.965925826289,r*0.258819045103],"");
addNode(geom,"A23",[r*-0.991444861374,r*0.130526192220],"");
addNode(geom,"A24",[r*-1.000000000000,r*0.000000000000],"");
addEdge(geom,"A0","A1",1,"#38bdf8");
addEdge(geom,"A1","A2",1,"#38bdf8");
addEdge(geom,"A2","A3",1,"#38bdf8");
addEdge(geom,"A3","A4",1,"#38bdf8");
addEdge(geom,"A4","A5",1,"#38bdf8");
addEdge(geom,"A5","A6",1,"#38bdf8");
addEdge(geom,"A6","A7",1,"#38bdf8");
addEdge(geom,"A7","A8",1,"#38bdf8");
addEdge(geom,"A8","A9",1,"#38bdf8");
addEdge(geom,"A9","A10",1,"#38bdf8");
addEdge(geom,"A10","A11",1,"#38bdf8");
addEdge(geom,"A11","A12",1,"#38bdf8");
addEdge(geom,"A12","A13",1,"#38bdf8");
addEdge(geom,"A13","A14",1,"#38bdf8");
addEdge(geom,"A14","A15",1,"#38bdf8");
addEdge(geom,"A15","A16",1,"#38bdf8");
addEdge(geom,"A16","A17",1,"#38bdf8");
addEdge(geom,"A17","A18",1,"#38bdf8");
addEdge(geom,"A18","A19",1,"#38bdf8");
addEdge(geom,"A19","A20",1,"#38bdf8");
addEdge(geom,"A20","A21",1,"#38bdf8");
addEdge(geom,"A21","A22",1,"#38bdf8");
addEdge(geom,"A22","A23",1,"#38bdf8");
addEdge(geom,"A23","A24",1,"#38bdf8");
addNode(geom,"tip",[-dir*0.50,r],"");
addNode(geom,"tail",[dir*0.50,r],"");
addNode(geom,"up",[-dir*0.16,r+0.20],"");
addNode(geom,"down",[-dir*0.16,r-0.20],"");
addEdge(geom,"tip","tail",1,"#c084fc");
addEdge(geom,"tip","up",1,"#c084fc");
addEdge(geom,"tip","down",1,"#c084fc");
oldR=r; oldDir=dir;
}
Start.pos.x=dir*r; End.pos.x=-dir*r;
direction="Справа налево";
if(dir<0){direction="Слева направо";}
float val=dir*3.141592653589793*r*r;
string num=format(abs(val),3);
if(val<0){num="−"+num;}
result="R = "+format(r,0)+"; интеграл = "+num;
info=direction+". "+result+".";
}
]
