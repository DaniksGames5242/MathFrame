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
float a=1; float r=2;
new UI { type = slider; label = "Точка a"; variable = a; min = -4; max = 4; step = 1; default = 1 }
new UI { type = slider; label = "Радиус R"; variable = r; min = 1; max = 4; step = 1; default = 2 }

draw Graph { name = "Контур"; graph = "path"; nodeColor = #1784c6; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (0,0); color = #d34753; dynamic = false; collision = false; text = true("a") }
Update {

path=circle(r,1); Q.pos.x=a;
info="Снаружи: ∫ = 0";
if(abs(a)<r){info="Внутри: ∫ = "+ns(2*(a*a+1),0)+"πi";}
if(abs(a)==r){info="На контуре: обычный интеграл не определён";}

}
]
