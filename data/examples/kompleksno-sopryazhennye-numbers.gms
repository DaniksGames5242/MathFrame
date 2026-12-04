[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float a = 3; float b = 4; float radius = 0;
new UI { type = slider; label = "Re z"; variable = a; min = -4; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "Im z"; variable = b; min = -4; max = 4; step = 1; default = 4 }
new Point { name = "Z"; pos = (3,4); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "C"; pos = (3,-4); color = #f97316; dynamic = false; collision = false; text = true("сопряжение") }
new Circle { name = "level"; center = O; radius = radius; color = #94a3b8; thickness = 1; interact = false; active = radius > 0 }
Update {
 radius = sqrt(sq(a,b));
 raysG = newGraph(); addNode(raysG,"o",[0,0]); addNode(raysG,"p",[a,b]); if(sq(a,b) > 0) { addEdge(raysG,"o","p",1,"#3b82f6"); } Z.pos.x=a; Z.pos.y=b;
 C.pos.x = a; C.pos.y = -b;
 addNode(raysG,"q",[a,-b]); if (sq(a,b)>0) { addEdge(raysG,"o","q",1,"#f97316"); }

 info = "z = "+complex(a,b,0)+", сопряжённое = "+complex(a,-b,0)+". z·z̄ = "+ns(sq(a,b),0)+".";
 if(b == 0) { info = info+" Действительная точка неподвижна."; }
}
]