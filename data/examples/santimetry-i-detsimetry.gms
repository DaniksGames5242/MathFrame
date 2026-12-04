[
description = "{info}"
field width = 17; field height = 8; camera type = fixed;
float cm=13; float started=0; string info=""; string line="";
new UI {type=slider; label="Длина ленты, см"; variable=cm; min=0; max=20; step=1; default=13}
new Point {name="start"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="mid"; pos=(0,1.3); active=false; collision=false; dynamic=false}
new Point {name="end"; pos=(1.8,1.3); active=false; collision=false; dynamic=false}
new Line {name="complete"; pos=(start,mid); color=#2563eb; thickness=8}
new Line {name="leftover"; pos=(mid,end); color=#ea580c; thickness=8}
draw Graph {name="scale"; graph="g"; nodeRadius=0; labels=true; edgeWidth=2; interactive=false}
draw Text {name="caption"; pos=(0,-2.8); text=line; size=0.88}
Update{
 if(started == 0){
  g=newGraph();
  repeat(21){
   string n=format(i,0); float x=-6+0.6*i; float top=-0.3;
   if(i == 0 || i == 10 || i == 20){top=0.1;addNode(g,"l"+n,[x,-1.7],n);}
   addNode(g,"b"+n,[x,-0.8],""); addNode(g,"t"+n,[x,top],""); addEdge(g,"b"+n,"t"+n,1,"#64748b");
   if(i>0){addEdge(g,"b"+format(i-1,0),"b"+n,1,"#64748b");}
  }
  started=1;
 }
 float dm=floor(cm/10); float rest=cm-10*dm;
 mid.pos.x=-6+6*dm; end.pos.x=-6+0.6*cm;
 complete.active=dm > 0;
 leftover.active=rest > 0;
 line=format(cm,0)+" см = "+format(dm,0)+" дм "+format(rest,0)+" см";
 info=line+". Синим — полный дециметр или дециметры. Оранжевым — оставшиеся сантиметры.";
}
]
