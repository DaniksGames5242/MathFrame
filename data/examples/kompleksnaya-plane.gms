[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float a = -2; float b = 1; float radius = 0;
new UI { type = slider; label = "Re z"; variable = a; min = -4; max = 4; step = 1; default = -2 }
new UI { type = slider; label = "Im z"; variable = b; min = -4; max = 4; step = 1; default = 1 }
new Point { name = "Z"; pos = (-2,1); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "C"; pos = (-2,-1); color = #f97316; dynamic = false; collision = false; text = true("образ") }
string image = "reflect";
new UI { type = select; label = "геометрическое действие"; variable = image; options = ("reflect","opposite"); labels = ("Отражение","Поворот на 180°"); default = "reflect" }
Update {
 raysG = newGraph(); addNode(raysG,"o",[0,0]); addNode(raysG,"p",[a,b]); if(sq(a,b) > 0) { addEdge(raysG,"o","p",1,"#3b82f6"); } Z.pos.x=a; Z.pos.y=b;
 float xx = a; float yy = -b; string cap = "Сопряжённая точка";
 if(image == "opposite") { xx = -a; cap = "Противоположная точка"; }
 C.pos.x = xx; C.pos.y = yy; addNode(raysG,"q",[xx,yy]); addEdge(raysG,"o","q",1,"#f97316");
 info = "z: ("+ns(a,0)+"; "+ns(b,0)+"). "+cap+": ("+ns(xx,0)+"; "+ns(yy,0)+").";
}
]