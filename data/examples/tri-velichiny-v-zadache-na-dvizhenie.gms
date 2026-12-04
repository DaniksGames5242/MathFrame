[
description = "{info}"
field width = 17; field height = 10; camera type = fixed;
float v=6; float t=3; float mode=0; float oldV=-1; float oldT=-1; float oldM=-1; string info=""; string caption="";
new UI {type=slider; label="Скорость, км за час"; variable=v; min=2; max=8; step=1; default=6}
new UI {type=slider; label="Число часов"; variable=t; min=1; max=5; step=1; default=3}
new UI {type=button; label="Найти путь"; action="mode=0"}
new UI {type=button; label="Найти скорость"; action="mode=1"}
new UI {type=button; label="Найти время"; action="mode=2"}
draw Graph {name="route"; graph="g"; nodeRadius=0; edgeWidth=15; interactive=false}
draw Text {name="caption"; pos=(0,-2.8); text=caption; size=0.85}
Update {
 float path=v*t;
 if(v!=oldV || t!=oldT || mode!=oldM){
   g=newGraph(); float w=0.32*v;
   repeat(t){
     string k=format(i+1,0);float x=-6+w*i;
     addNode(g,"a"+k,[x,0.5],"");addNode(g,"b"+k,[x+w-0.09,0.5],"");
     if(i == 0 && mode == 1){addEdge(g,"a"+k,"b"+k,1,"#ea580c");}
     else {addEdge(g,"a"+k,"b"+k,1,"#2563eb");}
     addNode(g,"time"+k,[x+w/2,-0.65],k);
   }
   oldV=v; oldT=t; oldM=mode;
 }
 caption=format(t,0)+" одинаковых участков по "+format(v,0)+" км";
 info="Путь: "+format(v,0)+" × "+format(t,0)+" = "+format(path,0)+" км.";
 if(mode == 1){info="Скорость: "+format(path,0)+" : "+format(t,0)+" = "+format(v,0)+" км/ч.";}
 if(mode == 2){info="Время: "+format(path,0)+" : "+format(v,0)+" = "+format(t,0)+" ч.";}
}
]
