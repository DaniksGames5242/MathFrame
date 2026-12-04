[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

Function circle(r,rev) {
  g = newGraph();
  repeat(49) {
    float theta = rev*2*pi*i/48;
    addNode(g, "v"+format(i,0), [r*cos(theta),r*sin(theta)]);
    if(i>0){addEdge(g,"v"+format(i-1,0),"v"+format(i,0),1);}
  }
  return g;
}
float r = 2;
new UI { type = slider; label = "Радиус R"; variable = r; min = 1; max = 4; step = 1; default = 2 }

string f="z²";
new UI {type=select; label="Функция"; variable=f; options=("z²","1/z"); default="z²"}

draw Graph { name = "Контур"; graph = "path"; nodeColor = #1784c6; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

draw Graph { name = "Полюс"; graph = "singularity"; nodeColor = #d34753; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {

path=circle(r,1);
singularity = newGraph();
info="∫ z² dz = 0; функция голоморфна на диске";
if(f=="1/z"){addNode(singularity,"0",[0,0]); info="∫ dz/z = 2πi; 0 внутри контура, но вне области определения";}

}
]
