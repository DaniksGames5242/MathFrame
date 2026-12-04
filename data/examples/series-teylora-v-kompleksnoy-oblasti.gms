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
float a=0.5; float b=0; float n=2; float r=1;
new UI { type = slider; label = "Re z"; variable = a; min = -1.5; max = 1.5; step = 0.5; default = 0.5 }
new UI { type = slider; label = "Im z"; variable = b; min = -1.5; max = 1.5; step = 0.5; default = 0 }
new UI { type = slider; label = "Степень N"; variable = n; min = 0; max = 12; step = 1; default = 2 }

draw Graph { name = "Контур"; graph = "path"; nodeColor = #1784c6; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (0,0); color = #d34753; dynamic = false; collision = false; text = true("a") }
Update {

path=circle(r,1); Q.pos.x=a; Q.pos.y=b;
float p=1; float q=0; float sr=0; float si=0; float save=0;
repeat(n+1){sr=sr+p; si=si+q; save=p*a-q*b; q=p*b+q*a; p=save;}
string loc="вне диска";
if(sq(a,b)<1){loc="внутри диска";}
if(sq(a,b)==1){loc="на границе";}
info="N="+format(n,0)+": S_N="+complex(sr,si,3)+"; "+loc;

}
]
