[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float a = -2; float b = 2; float radius = 0;
new UI { type = slider; label = "Re z"; variable = a; min = -4; max = 4; step = 1; default = -2 }
new UI { type = slider; label = "Im z"; variable = b; min = -4; max = 4; step = 1; default = 2 }
new Point { name = "Z"; pos = (-2,2); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

float turns = 0; float totalAngle = 0;
new UI { type = slider; label = "число полных оборотов k"; variable = turns; min = -2; max = 2; step = 1; default = 0 }
new Curve { name = "sweep"; type = parametric; x = "(1.25 + 0.18*abs(turns)*t)*cos(totalAngle*t)"; y = "(1.25 + 0.18*abs(turns)*t)*sin(totalAngle*t)"; segments = 180; thickness = 3; color = #f97316; active = radius > 0 }
Update {
 radius=sqrt(sq(a,b));
 raysG = newGraph(); addNode(raysG,"o",[0,0]); addNode(raysG,"p",[a,b]); if(sq(a,b) > 0) { addEdge(raysG,"o","p",1,"#3b82f6"); } Z.pos.x=a; Z.pos.y=b;
 if (radius == 0) { info = "z = 0: аргумент не определён."; }
 else {
  float angle = atan2(b,a); if (a < 0 && b == 0) { angle=pi; }
  totalAngle=angle+2*pi*turns;
  info = "Arg z = "+ns(angle*180/pi,1)+"°. При k = "+ns(turns,0)+" угол "+ns(totalAngle*180/pi,1)+"°: тот же луч.";
 }
}
]