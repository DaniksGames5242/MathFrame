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

Function makeCircle(radius) {
  circ=newGraph();
  repeat(49){
    float angle=2*pi*i/48;
    string curr="p"+format(i,0);
    addNode(circ,curr,[radius*cos(angle),radius*sin(angle)]);
    if(i>0){addEdge(circ,"p"+format(i-1,0),curr,1);}
  }
  return circ;
}

float n=4; float index=1; float xval=0; float yval=1;
new UI { type = slider; label = "Степень n"; variable = n; min = 1; max = 12; step = 1; default = 4 }
new UI { type = slider; label = "Индекс k"; variable = index; min = 0; max = 12; step = 1; default = 1 }
new Point { name = "Q"; pos = (0,0); color = #be185d; dynamic = false; collision = false; text = true("z") }
draw Graph { name = "Радиус-вектор"; graph = "vec"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

draw Graph { name = "Единичная окружность"; graph = "unit"; nodeColor = #64748b; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "Различные корни"; graph = "roots"; nodeColor = #1679c2; nodeRadius = 5; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
 unit=makeCircle(1);
 roots=newGraph();
 repeat(n){
    float ang=2*pi*i/n;
    addNode(roots,"r"+format(i,0),[cos(ang),sin(ang)]);
 }
 float k=index%n;
 float theta=2*pi*k/n;
 xval=cos(theta); yval=sin(theta);
 Q.pos.x=xval; Q.pos.y=yval;
 vec=makeVector(xval,yval);
 info="n="+format(n,0)+"; разных корней: "+format(n,0)+"; k="+format(index,0)+" → "+format(k,0)+"; аргумент "+format(2*k,0)+"π/"+format(n,0)+"; z = "+complex(xval,yval,3);
}
]
