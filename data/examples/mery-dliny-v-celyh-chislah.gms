[
description = "{info}"
field width = 17; field height = 10; camera type = fixed;
float raw=74; float mode=0;float oldMode=-1;string info="";string caption="";
new UI {type=slider; label="Мелких отрезков"; variable=raw; min=0; max=100; step=1; default=74}
new UI {type=button; label="Миллиметры и сантиметры"; action="mode=0"}
new UI {type=button; label="Сантиметры, дециметры, метры"; action="mode=1"}
draw Graph {name="ruler"; graph="g"; nodeRadius=0; labels=true; edgeWidth=2; interactive=false}
new Point {name="A"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(2.88,1.3); active=false; collision=false; dynamic=false}
new Line {name="segment"; pos=(A,B); color=#2563eb; thickness=8}
draw Text {name="caption"; pos=(0,-3.35); text=caption; size=0.85}
Update{
 if(oldMode != mode){
   g=newGraph();
   addNode(g,"axisL",[-6,-0.5],"");addNode(g,"axisR",[6,-0.5],"");addEdge(g,"axisL","axisR",1,"#334155");
   repeat(101){
      float top=-0.14;float x=-6+0.12*i;string key=format(i,0);
      if(i-10*floor(i/10)==0){top=0.24;}
      if(i == 0 || i == 50 || i == 100){
        string label=key+" мм";if(mode == 1){label=key+" см";}
        addNode(g,"label"+key,[x,-1.7],label);
      }
      addNode(g,"a"+key,[x,-0.5],"");addNode(g,"b"+key,[x,top],"");addEdge(g,"a"+key,"b"+key,1,"#64748b");
   }
   oldMode=mode;
 }
 B.pos.x=-6+0.12*raw;segment.active=raw>0;
 float tens=floor(raw/10);float units=raw-10*tens;
 caption=format(raw,0)+" мм = "+format(tens,0)+" см "+format(units,0)+" мм";
 if(mode == 0){info=caption+". Десять миллиметров дают один сантиметр.";}
 else {
   caption=format(raw,0)+" см = "+format(tens,0)+" дм "+format(units,0)+" см";
   info=caption+". Десять сантиметров дают один дециметр.";
   if(raw == 100){info=info+" 10 дм = 1 м.";}
 }
}
]
