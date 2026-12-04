[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float a=1;float b=3;float mode=0;float oldMode=-1;float oldA=-9;float oldB=-9;string info="";string caption="";
new UI {type=slider; label="Первая отметка"; variable=a; min=-1; max=6; step=1; default=1}
new UI {type=slider; label="Вторая отметка"; variable=b; min=-1; max=6; step=1; default=3}
new UI {type=button; label="Два дискретных значения"; action="mode=0"}
new UI {type=button; label="Равномерное на [0; 4]"; action="mode=1"}
draw Graph {name="distGraph"; graph="g"; nodeRadius=0; edgeWidth=5; interactive=false}
draw Graph {name="axisGraph"; graph="axes"; nodeRadius=0; edgeWidth=2; interactive=false; labels=true}
draw Graph {name="atJump"; graph="jumps"; nodeColor=#2563eb; nodeRadius=7; interactive=false}
draw Graph {name="highlight"; graph="guide"; nodeRadius=0; edgeWidth=3; interactive=false}
draw Text {name="title"; pos=(0,4.35); text=caption; size=0.85}
draw Text {name="tag1"; pos=(1.68*1-3.85,-2.8); text="○"; size=0.84; color=#2563eb; active=mode==0}
draw Text {name="tag3"; pos=(1.68*3-3.85,-0.8); text="○"; size=0.84; color=#2563eb; active=mode==0}
Function vx(x){return 1.68*x-3.85;}
Function fy(f){return -2.80+5*f;}
Function F(x){
 if(mode == 1){return min(1,max(0,x/4));}
 if(x<1){return 0;}
 if(x<3){return 0.4;}
 return 1;
}
Function line(obj, name, x1, y1, x2, y2, col){
 addNode(obj,name+"a",[vx(x1),fy(y1)],"");addNode(obj,name+"b",[vx(x2),fy(y2)],"");
 addEdge(obj,name+"a",name+"b",1,col);
}
Update{
 if(oldMode!=mode){
  g=newGraph();axes=newGraph();jumps=newGraph();
  line(axes,"xs",-1,-0.13,6,-0.13,"#64748b");line(axes,"ys",-1,0,-1,1,"#64748b");
  repeat(8){float x=i-1;addNode(axes,"l"+format(i,0),[vx(x),-3.82],format(x,0));}
  if(mode==0){
   line(g,"a",-1,0,0.96,0,"#2563eb");line(g,"b",1,0.4,2.96,0.4,"#2563eb");
   line(g,"c",3,1,6,1,"#2563eb");
   addNode(jumps,"one",[vx(1),fy(0.4)],"");
   addNode(jumps,"three",[vx(3),fy(1)],"");
  } else {
   line(g,"a",-1,0,0,0,"#2563eb");line(g,"b",0,0,4,1,"#2563eb");line(g,"c",4,1,6,1,"#2563eb");
  }
  oldMode=mode;oldA=-9;oldB=-9;
 }
 float lo=min(a,b);float hi=max(a,b);float prob=F(hi)-F(lo);
 if(oldA!=lo || oldB!=hi){
  guide=newGraph();
  line(guide,"a",lo,-0.13,lo,F(lo),"#ea580c");line(guide,"b",hi,-0.13,hi,F(hi),"#ea580c");
  oldA=lo;oldB=hi;
 }
 caption="F(x) = P(X ≤ x)";
 info="Слева "+format(lo,0)+": F = "+format(F(lo),2)+". Справа "+format(hi,0)+": F = "+format(F(hi),2)+". Разность F(справа) − F(слева) = "+format(prob,2)+".";
 if(mode==0){info=info+" В точке 1 скачок 0,4; в точке 3 скачок 0,6.";}
 else {info=info+" На [0; 4] вероятность пропорциональна длине. Скачков нет.";}
}
]
