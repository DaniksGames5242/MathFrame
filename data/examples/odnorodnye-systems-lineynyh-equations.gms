[
description = "{info}"
field width = 11; field height = 9; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

Function segment(x1,y1,x2,y2,c) {
 g = newGraph();
 addNode(g,"a",[x1,y1]); addNode(g,"b",[x2,y2]); addEdge(g,"a","b",1,c);
 return g;
}
Function p2(x,y){return "("+ns(x,0)+"; "+ns(y,0)+")";}

float a=1; float b=0; float t=1;
new UI { type = slider; label = "Коэффициент a во втором уравнении"; variable = a; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "Правая часть b в первом уравнении"; variable = b; min = -2; max = 2; step = 1; default = 0 }
new UI { type = slider; label = "Параметр t (когда a=0)"; variable = t; min = -2; max = 2; step = 1; default = 1 }
new Point { name = "Q"; pos = (0,0); color = #ea580c; dynamic = false; collision = false; text = true("решение") }
draw Graph { name = "Множество решений"; graph = "sol"; nodeColor = #0f766e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
  float xx=b; float yy=0;
  sol=newGraph();
  addNode(sol,"point",[b,0]);
  string family="единственное решение";
  if(a==0){
    yy=t; xx=b-t;
    family="прямая решений";
    sol=segment(b-3,3,b+3,-3,"#0f766e");
  }
  string kind="однородная; начало входит";
  if(b!=0){kind="неоднородная; начало не входит";}
  Q.pos.x=xx; Q.pos.y=yy;
  info=family+"; точка "+p2(xx,yy)+"; x+y="+ns(xx+yy,0)+"; ay="+ns(a*yy,0)+"; "+kind;
}
]
