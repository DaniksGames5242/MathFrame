[
description="{info}"
field width=16; field height=12; camera type=fixed; show axes=false; show grid=false;
float w=2; float h=0; float sign=1; float k=1;
float oldW=-1; float oldH=-1; float oldSign=0; float oldK=999;
string info=""; string line1=""; string line2="";
new UI {type=slider;label="Ширина a";variable=w;min=1;max=4;step=1;default=2}
new UI {type=slider;label="Подъём края h";variable=h;min=0;max=3;step=1;default=0}
new UI {type=button;label="Развернуть ориентацию";action="sign=-sign"}
draw Graph {name="Theorem";graph="geo";nodeRadius=0;edgeWidth=4;labels=false;interactive=false;showWeights=false;}
draw Text {name="Readout1";pos=(0,-2.55);text=line1;size=1.04;color=#cbd5e1}
draw Text {name="Readout2";pos=(0,-3.5);text=line2;size=1.08;color=#22c55e}
Update {
if(oldW!=w || oldH!=h || oldSign!=sign || oldK!=k){
 geo=newGraph();
addNode(geo,"A",[-3,-1.25],"");
addNode(geo,"B",[-3+w,-1.25+h],"");
addNode(geo,"C",[-2+w,h],"");
addNode(geo,"D",[-2,0],"");
addEdge(geo,"A","B",1,"#38bdf8");
addEdge(geo,"B","C",1,"#38bdf8");
addEdge(geo,"C","D",1,"#38bdf8");
addEdge(geo,"D","A",1,"#38bdf8");
addNode(geo,"DirA",[-3+w*(0.50-sign*0.19),-1.00+h*(0.50-sign*0.19)],"");
addNode(geo,"DirB",[(-3+w*(0.50-sign*0.19))+(sign*w*0.38),(-1.00+h*(0.50-sign*0.19))+(sign*h*0.38)],"");
addNode(geo,"DirL",[(-3+w*(0.50-sign*0.19))+0.67*(sign*w*0.38)-0.22*(sign*h*0.38),(-1.00+h*(0.50-sign*0.19))+0.67*(sign*h*0.38)+0.22*(sign*w*0.38)],"");
addNode(geo,"DirR",[(-3+w*(0.50-sign*0.19))+0.67*(sign*w*0.38)+0.22*(sign*h*0.38),(-1.00+h*(0.50-sign*0.19))+0.67*(sign*h*0.38)-0.22*(sign*w*0.38)],"");
addEdge(geo,"DirB","DirA",1,"#f97316");
addEdge(geo,"DirB","DirL",1,"#f97316");
addEdge(geo,"DirB","DirR",1,"#f97316");
float nn=sqrt(w*w+h*h);
addNode(geo,"NorA",[-2.5+w/2,h/2-0.625],"");
addNode(geo,"NorB",[(-2.5+w/2)+(-sign*h/nn*1.6),(h/2-0.625)+(sign*w/nn*1.6)],"");
addNode(geo,"NorL",[(-2.5+w/2)+0.67*(-sign*h/nn*1.6)-0.22*(sign*w/nn*1.6),(h/2-0.625)+0.67*(sign*w/nn*1.6)+0.22*(-sign*h/nn*1.6)],"");
addNode(geo,"NorR",[(-2.5+w/2)+0.67*(-sign*h/nn*1.6)+0.22*(sign*w/nn*1.6),(h/2-0.625)+0.67*(sign*w/nn*1.6)-0.22*(-sign*h/nn*1.6)],"");
addEdge(geo,"NorB","NorA",1,"#c084fc");
addEdge(geo,"NorB","NorL",1,"#c084fc");
addEdge(geo,"NorB","NorR",1,"#c084fc");
 oldW=w; oldH=h; oldSign=sign; oldK=k;
}
line1="Обход положительный";
if(sign<0){line1="Обход обратный";}
float value=sign*2*w;
string num=format(abs(value),0);
if(value<0){num="−"+num;}
line2="a = "+format(w,0)+"; h = "+format(h,0)+"; оба интеграла = "+num;
info=line1+". "+line2+".";
}
]
