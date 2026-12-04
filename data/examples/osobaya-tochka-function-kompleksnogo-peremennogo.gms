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
float r=0.5; string f="z²";
new UI { type = slider; label = "Радиус сближения"; variable = r; min = 0.125; max = 1; step = 0.125; default = 0.5 }
new UI {type=select; label="Функция"; variable=f; options=("z²","1/z²","exp(1/z)"); default="z²"}

draw Graph { name = "Контур"; graph = "path"; nodeColor = #1784c6; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (0,0); color = #d34753; dynamic = false; collision = false; text = true("a") }
Update {

path=circle(r,1); Q.pos.x=0;
info="Устранимая: |f(±R)| = "+format(r*r,3);
if(f=="1/z²"){info="Полюс порядка 2: |f(±R)| = "+format(1/(r*r),3);}
if(f=="exp(1/z)"){info="Существенная: |f(R)| = "+format(exp(1/r),3)+"; |f(−R)| = "+format(exp(-1/r),3);}

}
]
