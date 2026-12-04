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

float r=2; float q=2;
new UI { type = slider; label = "Радиус r"; variable = r; min = 0; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Угол θ в четвертях π"; variable = q; min = -8; max = 12; step = 1; default = 2 }
new Point { name = "Q"; pos = (0,0); color = #be185d; dynamic = false; collision = false; text = true("z") }
draw Graph { name = "Радиус-вектор"; graph = "vec"; nodeColor = #be185d; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

draw Graph { name = "Единичная окружность"; graph = "unit"; nodeColor = #64748b; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "P"; pos = (0,1); color = #1679c2; dynamic = false; collision = false; text = true("eⁱᶿ") }
Update {
 float theta=pi*q/4;
 float xx=cos(theta); float yy=sin(theta);
 unit=makeCircle(1);
 P.pos.x=xx; P.pos.y=yy;
 Q.pos.x=r*xx; Q.pos.y=r*yy;
 vec=makeVector(r*xx,r*yy);
 info="θ = "+ns(q,0)+"π/4; eⁱᶿ = "+complex(xx,yy,3)+"; z = "+complex(r*xx,r*yy,3);
 if(r==0){info=info+"; у z=0 нет аргумента";}
}
]
