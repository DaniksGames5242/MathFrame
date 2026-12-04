[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = true;
float t=0.5;
new UI { type = slider; label = "параметр p"; variable = t; min = -2; max = 2; step = 0.5; default = 0.5 }
func curve(x)=(2*x-1)/(x*x);
func level(x)=t;
draw Function { name = "Left"; f = "curve"; xmin = -7; xmax = -0.035; segments = 500; color = #3b82f6; thickness = 3 }
draw Function { name = "Right"; f = "curve"; xmin = 0.035; xmax = 7; segments = 500; color = #3b82f6; thickness = 3 }
draw Function { name = "PLine"; f = "level"; xmin = -7; xmax = 7; color = #f97316; thickness = 2 }
draw Graph { name = "rootMarkers"; graph = "rootsG"; nodeColor = #22c55e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
float old=-30;
Update {
 if(old!=t){
 old=t; rootsG=newGraph();info="p = "+ns(t,2)+".";
 if(t==0){addNode(rootsG,"r",[0.5,0]);info=info+" Уравнение линейное, один корень x = 0,500.";}
 else {
  if(t>1){info=info+" D < 0: действительных корней нет.";}
  if(t==1){addNode(rootsG,"r",[1,1]);info=info+" D = 0: один различный корень x = 1,000 (двукратный).";}
  if(t<1){float u=1/(1+sqrt(1-t));float v=(1+sqrt(1-t))/t;
   addNode(rootsG,"r",[u,t]);addNode(rootsG,"s",[v,t]);info=info+" D > 0: два корня x = "+ns(u,3)+" и x = "+ns(v,3)+".";
  }
 }
 }
}
]