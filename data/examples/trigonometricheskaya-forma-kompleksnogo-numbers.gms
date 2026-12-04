[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float radius = 2; float az = 120;
new UI { type = slider; label = "модуль r"; variable = radius; min = 0; max = 4; step = 1; default = 2 }
new UI { type = slider; label = "угол φ, градусы"; variable = az; min = -180; max = 360; step = 15; default = 120 }
new Point { name = "Z"; pos = (2,0); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Circle { name = "level"; center = O; radius = radius; color = #94a3b8; interact = false; active = radius > 0 }

Update {
 float angle=az*pi/180; float xx=radius*cos(angle); float yy=radius*sin(angle);
 raysG = newGraph(); addNode(raysG,"o",[0,0]); addNode(raysG,"p",[xx,yy]); if(sq(xx,yy) > 0) { addEdge(raysG,"o","p",1,"#3b82f6"); } Z.pos.x=xx; Z.pos.y=yy;
 if(radius == 0) { info="r = 0: z = 0, аргумент не определён."; }
 else { info="Угол "+ns(az,0)+"°. Re z = "+ns(xx,3)+", Im z = "+ns(yy,3)+". z = "+complex(xx,yy,3)+"."; }
}
]