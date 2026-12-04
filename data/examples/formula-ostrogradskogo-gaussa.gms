[
description="{info}"
field width=16; field height=12; camera type=fixed; show axes=false; show grid=false;
float w=2; float h=0; float sign=1; float k=1;
float oldW=-1; float oldH=-1; float oldSign=0; float oldK=999;
string info=""; string line1=""; string line2="";
new UI {type=slider;label="Ширина a";variable=w;min=1;max=4;step=1;default=2}
new UI {type=slider;label="Коэффициент поля k";variable=k;min=-2;max=2;step=1;default=1}
draw Graph {name="Theorem";graph="geo";nodeRadius=0;edgeWidth=4;labels=false;interactive=false;showWeights=false;}
draw Text {name="Readout1";pos=(0,-2.55);text=line1;size=1.04;color=#cbd5e1}
draw Text {name="Readout2";pos=(0,-3.5);text=line2;size=1.08;color=#22c55e}
Update {
if(oldW!=w || oldH!=h || oldSign!=sign || oldK!=k){
 geo=newGraph();
addNode(geo,"A",[-3,-1.25],"");
addNode(geo,"B",[-3+w,-1.25],"");
addNode(geo,"C",[-2+w,-.30],"");
addNode(geo,"D",[-2,-.30],"");
addNode(geo,"E",[-3,.75],"");
addNode(geo,"F",[-3+w,.75],"");
addNode(geo,"G",[-2+w,1.70],"");
addNode(geo,"H",[-2,1.70],"");
addEdge(geo,"A","B",1,"#38bdf8");
addEdge(geo,"B","C",1,"#38bdf8");
addEdge(geo,"C","D",1,"#38bdf8");
addEdge(geo,"D","A",1,"#38bdf8");
addEdge(geo,"E","F",1,"#38bdf8");
addEdge(geo,"F","G",1,"#38bdf8");
addEdge(geo,"G","H",1,"#38bdf8");
addEdge(geo,"H","E",1,"#38bdf8");
addEdge(geo,"A","E",1,"#38bdf8");
addEdge(geo,"B","F",1,"#38bdf8");
addEdge(geo,"C","G",1,"#38bdf8");
addEdge(geo,"D","H",1,"#38bdf8");
addEdge(geo,"B","C",1,"#22c55e");
addEdge(geo,"C","G",1,"#22c55e");
addEdge(geo,"G","F",1,"#22c55e");
addEdge(geo,"F","B",1,"#22c55e");
if(k!=0){
addNode(geo,"FieldA",[-2.5+w,0.225],"");
addNode(geo,"FieldB",[(-2.5+w)+(k*0.55),(0.225)+(0)],"");
addNode(geo,"FieldL",[(-2.5+w)+0.67*(k*0.55)-0.22*(0),(0.225)+0.67*(0)+0.22*(k*0.55)],"");
addNode(geo,"FieldR",[(-2.5+w)+0.67*(k*0.55)+0.22*(0),(0.225)+0.67*(0)-0.22*(k*0.55)],"");
addEdge(geo,"FieldB","FieldA",1,"#c084fc");
addEdge(geo,"FieldB","FieldL",1,"#c084fc");
addEdge(geo,"FieldB","FieldR",1,"#c084fc");
}
 oldW=w; oldH=h; oldSign=sign; oldK=k;
}
float value=4*w*k;
string num=format(abs(value),0);
if(value<0){num="−"+num;}
string coeff=format(abs(k),0);
if(k<0){coeff="−"+coeff;}
line1="Поток направлен наружу";
if(k<0){line1="Поток направлен внутрь";}
if(k==0){line1="Поле нулевое";}
line2="a = "+format(w,0)+"; k = "+coeff+"; оба интеграла = "+num;
info=line1+". "+line2+".";
}
]
