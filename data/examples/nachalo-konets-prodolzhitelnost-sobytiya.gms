[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
float start=100; float span=50; float mode=0; float done=0; string info=""; string caption=""; string txtA=""; string txtB="";
new UI {type=slider; label="Начало: минут после 8:00"; variable=start; min=10; max=180; step=5; default=100}
new UI {type=slider; label="Продолжительность, мин"; variable=span; min=0; max=180; step=5; default=50}
new UI {type=button; label="Найти конец"; action="mode=0"}
new UI {type=button; label="Найти продолжительность"; action="mode=1"}
new UI {type=button; label="Найти начало"; action="mode=2"}
Function hhmm(offset) {float h=floor(offset/60);float m=offset-60*h;string mm=format(m,0);if(m<10){mm="0"+mm;}return format(8+h,0)+":"+mm;}
new Point {name="A"; pos=(-6,0.2); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(6,0.2); active=false; collision=false; dynamic=false}
new Point {name="SA"; pos=(-2.67,1.3); active=false; collision=false; dynamic=false}
new Point {name="SB"; pos=(-1,1.3); active=false; collision=false; dynamic=false}
new Line {name="axis"; pos=(A,B); color=#334155; thickness=3}
new Line {name="taskSpan"; pos=(SA,SB); color=#2563eb; thickness=8}
draw Graph {name="guide"; graph="g"; nodeRadius=0; edgeWidth=2; labels=true; interactive=false}
draw Text {name="begin"; pos=(-3.5,2.4); text=txtA; size=0.82}
draw Text {name="end"; pos=(3.5,2.4); text=txtB; size=0.82}
draw Text {name="caption"; pos=(0,-3.3); text=caption; size=0.8}
Update{
 if(done == 0){
  g=newGraph();repeat(7){
    float x=-6+2*i;string j=format(i,0);
    addNode(g,"t"+j,[x,0.2],"");addNode(g,"u"+j,[x,-0.36],"");addEdge(g,"t"+j,"u"+j,1,"#334155");
    addNode(g,"l"+j,[x,-1.3],hhmm(i*60));
  }
  done=1;
 }
 float finish=start+span;SA.pos.x=-6+start/30;SB.pos.x=-6+finish/30;taskSpan.active=span>0;
 txtA="Начало: "+hhmm(start);txtB="Конец: "+hhmm(finish);
 caption=hhmm(start)+" + "+format(span,0)+" мин = "+hhmm(finish);
 if(mode==1){caption=hhmm(finish)+" − "+hhmm(start)+" = "+format(span,0)+" мин";}
 if(mode==2){caption=hhmm(finish)+" − "+format(span,0)+" мин = "+hhmm(start);}
 info=caption+".";
}
]
