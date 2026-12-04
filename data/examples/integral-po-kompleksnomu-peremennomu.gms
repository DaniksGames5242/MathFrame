[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float r=2; string dir="От R до iR";
new UI { type = slider; label = "Радиус R"; variable = r; min = 1; max = 4; step = 1; default = 2 }
new UI {type=select; label="Направление"; variable=dir; options=("От R до iR","От iR до R"); default="От R до iR"}

draw Graph { name = "Контур"; graph = "path"; nodeColor = #1784c6; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

new Point { name = "Q"; pos = (2,0); color = #d34753; dynamic = false; collision = false; text = true("Начало") }
Update {
 path=newGraph();
 float rev=1;
 if(dir=="От iR до R"){rev=-1;}
 repeat(33) {
   float th=pi*i/64;
   if(rev<0){th=pi/2-th;}
   addNode(path,"v"+format(i,0),[r*cos(th),r*sin(th)]);
   if(i>0){addEdge(path,"v"+format(i-1,0),"v"+format(i,0),1);}
 }
 Q.pos.x=r; Q.pos.y=0;
 if(rev<0){Q.pos.x=0; Q.pos.y=r;}
 info="∫ z dz = "+ns(-rev*r*r,0);
}
]
