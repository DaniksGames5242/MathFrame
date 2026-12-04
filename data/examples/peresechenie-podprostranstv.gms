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

string mode="slope"; float a=2; float b=0;
new UI { type = slider; label = "Координата x"; variable = a; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Координата y"; variable = b; min = -3; max = 3; step = 1; default = 0 }
new UI {type=select; label="Подпространство V"; variable=mode; options=("slope","same"); labels=("Наклонная y = x","Совпадает с U"); default="slope"}

draw Graph { name = "U"; graph = "ug"; nodeColor = #1679c2; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "V"; graph = "vg"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (2,0); color = #ea580c; dynamic = false; collision = false; text = true("v") }
draw Graph { name = "Пересечение"; graph = "both"; nodeColor = #0f766e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
  ug=segment(-5,0,5,0,"#1679c2");
  vg=segment(-4,-4,4,4,"#be185d");
  both=newGraph(); addNode(both,"zero",[0,0]);
  string form="пересечение: только нулевой вектор";
  if(mode=="same"){
    vg=segment(-5,0,5,0,"#be185d");
    both=segment(-5,0,5,0,"#0f766e");
    form="пересечение: горизонтальная ось";
  }
  float inU=0; float inV=0;
  if(b==0){inU=1;}
  if(mode=="slope" && b==a){inV=1;}
  if(mode=="same" && b==0){inV=1;}
  string belong="ни в одном из двух";
  if(inU==1){belong="только в U";} if(inV==1){belong="только в V";}
  if(inU+inV==2){belong="в обоих";}
  Q.pos.x=a; Q.pos.y=b;
  info="Вектор "+p2(a,b)+" "+belong+"; "+form;
}
]
