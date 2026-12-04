[
description = "{info}"
field width = 9; field height = 9; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

Function makeVector(x,y) {
  v = newGraph();
  addNode(v,"o",[0,0]); addNode(v,"q",[x,y]);
  if(abs(x)+abs(y)>0){addEdge(v,"o","q",1);}
  return v;
}

Function principal(x,y) {
  if(y==0 && x<0){return pi;}
  return atan2(y,x);
}

float a=-2; float b=1;
new UI { type = slider; label = "Вещественная часть"; variable = a; min = -3; max = 3; step = 1; default = -2 }
new UI { type = slider; label = "Мнимая часть"; variable = b; min = -3; max = 3; step = 1; default = 1 }
new Point { name = "Q"; pos = (0,0); color = #be185d; dynamic = false; collision = false; text = true("z") }
draw Graph { name = "Радиус-вектор"; graph = "vec"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

Update {
 Q.pos.x=a; Q.pos.y=b;
 vec=makeVector(a,b);
 if(a==0 && b==0){info="z = 0; Arg не определён";}
 else {
   info="z = "+complex(a,b,0)+"; Arg = "+ns(principal(a,b),3)+" рад";
   if(a<0 && b==0){info="z = "+ns(a,0)+"; Arg = π (не −π)";}
 }
}
]
