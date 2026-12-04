[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float radius = 1; float az = 0;
new UI { type = slider; label = "модуль r"; variable = radius; min = 0; max = 4; step = 1; default = 1 }
new UI { type = slider; label = "угол φ, градусы"; variable = az; min = -180; max = 360; step = 15; default = 0 }
new Point { name = "Z"; pos = (1,0); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Circle { name = "level"; center = O; radius = radius; color = #94a3b8; interact = false; active = radius > 0 }

float exponent = 4; float rr = 1;
new UI { type = slider; label = "степень корня n"; variable = exponent; min = 1; max = 8; step = 1; default = 4 }
draw Graph { name = "found"; graph = "rootsG"; nodeColor = #22c55e; nodeRadius = 9; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Circle { name = "rootsCircle"; center = O; radius = rr; color = #94a3b8; interact = false; active = radius > 0 }
Update {
 float angle=az*pi/180; Z.pos.x=radius*cos(angle); Z.pos.y=radius*sin(angle);
 rootsG=newGraph(); raysG=newGraph();
 if(radius == 0) { 
  rr=0; addNode(rootsG,"zero",[0,0]); 
  info="w = 0: один различный корень, z = 0. У нуля нет аргумента.";
 }
 else {
  rr=pow(radius,1/exponent);
  repeat(exponent){
   float th=(angle+2*pi*i)/exponent; addNode(rootsG,"p"+format(i,0),[rr*cos(th),rr*sin(th)]);
   if(i>0){ addEdge(rootsG,"p"+format(i-1,0),"p"+format(i,0),1,"#22c55e"); }
  }
  if(exponent > 2) { addEdge(rootsG,"p"+format(exponent-1,0),"p0",1,"#22c55e"); }
  info="Число различных корней: "+ns(exponent,0)+". Радиус "+ns(rr,3)+". Первый угол "+ns(az/exponent,1)+"°; шаг по окружности "+ns(360/exponent,1)+"°.";
 }
}
]