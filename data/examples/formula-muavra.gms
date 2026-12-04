[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float radius = 2; float az = 60;
new UI { type = slider; label = "модуль r"; variable = radius; min = 0; max = 4; step = 1; default = 2 }
new UI { type = slider; label = "угол φ, градусы"; variable = az; min = -180; max = 360; step = 15; default = 60 }
new Point { name = "Z"; pos = (2,0); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "O"; pos = (0,0); color = #94a3b8; dynamic = false; collision = false; text = true("O") }
draw Graph { name = "rays"; graph = "raysG"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Circle { name = "level"; center = O; radius = radius; color = #94a3b8; interact = false; active = radius > 0 }

float exponent=3;
new UI { type = slider; label = "натуральный показатель n"; variable = exponent; min = 1; max = 8; step = 1; default = 3 }
draw Graph { name = "powers"; graph = "powerG"; nodeColor = #22c55e; nodeRadius = 6; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
 float angle=az*pi/180;
 Z.pos.x=radius*cos(angle); Z.pos.y=radius*sin(angle);
 powerG=newGraph(); raysG=newGraph();
 if(radius == 0){ info="z = 0: любая положительная степень равна 0; аргумента нет."; }
 else {
  float rend=pow(radius,exponent); float end=exponent*angle; float scale=max(1,rend/5);
  repeat(exponent) {
   float power=i+1; float re=pow(radius,power)*cos(power*angle)/scale; float im=pow(radius,power)*sin(power*angle)/scale;
   addNode(powerG,"p"+format(i,0),[re,im]); if(i>0){ addEdge(powerG,"p"+format(i-1,0),"p"+format(i,0),1,"#22c55e"); }
  }
  info="n = "+ns(exponent,0)+": модуль "+ns(rend,2)+", угол "+ns(exponent*az,0)+"°. Степень "+complex(rend*cos(end),rend*sin(end),2)+". Зелёная траектория в масштабе 1:"+ns(scale,2)+".";
 }
}
]