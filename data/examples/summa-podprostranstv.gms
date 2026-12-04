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

string mode="axes"; float a=2; float b=3; float d=0;
new UI { type = slider; label = "Координата x суммы"; variable = a; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Координата y (для разных осей)"; variable = b; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "Перераспределение (для совпавших осей)"; variable = d; min = -2; max = 2; step = 1; default = 0 }

new UI {type=select; label="Подпространство V"; variable=mode; options=("axes","same"); labels=("Вертикальная ось","Совпадает с U"); default="axes"}


draw Graph { name = "U"; graph = "ug"; nodeColor = #1679c2; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "V"; graph = "vg"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (2,3); color = #ea580c; dynamic = false; collision = false; text = true("u+v") }
draw Graph { name = "Первое слагаемое"; graph = "first"; nodeColor = #1679c2; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "Второе слагаемое"; graph = "second"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
  ug=segment(-5,0,5,0,"#1679c2");
  vg=segment(0,-4,0,4,"#be185d");
  float ux=a; float vx=0; float vy=b;
  string meaning="прямая сумма: разложение единственно";
  if(mode=="same"){
    vg=segment(-5,0,5,0,"#be185d");
    ux=a+d; vx=-d; vy=0; meaning="совпавшие оси: разложение не единственно";
  }
  first=segment(0,0,ux,0,"#1679c2");
  second=segment(ux,0,ux+vx,vy,"#be185d");
  Q.pos.x=ux+vx; Q.pos.y=vy;
  info="u="+p2(ux,0)+"; v="+p2(vx,vy)+"; сумма "+p2(ux+vx,vy)+"; "+meaning;
}
]
