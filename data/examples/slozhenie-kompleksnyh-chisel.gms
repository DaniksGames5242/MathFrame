[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }
float a = 2; float b = 1; float c = 1; float d = -1;
new UI { type = slider; label = "Re z"; variable = a; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Im z"; variable = b; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Re w"; variable = c; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Im w"; variable = d; min = -3; max = 3; step = 1; default = -1 }
new Point { name = "Z"; pos = (2,1); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "W"; pos = (1,-1); color = #f97316; dynamic = false; collision = false; text = true("w") }
new Point { name = "V"; pos = (3,0); color = #22c55e; dynamic = false; collision = false; text = true("результат") }
draw Graph { name = "resultArrow"; graph = "res"; nodeColor = #22c55e; nodeRadius = 5; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
 Z.pos.x = a; Z.pos.y = b; W.pos.x = c; W.pos.y = d;
 float re=a+c; float im=b+d;
 res = newGraph(); addNode(res,"o",[0,0]); addNode(res,"p",[re,im]); if(sq(re,im) > 0) { addEdge(res,"o","p",1,"#22c55e"); } V.pos.x=re; V.pos.y=im;
 addNode(res,"z",[a,b]); addNode(res,"w",[c,d]); addEdge(res,"z","p",1,"#f97316"); addEdge(res,"w","p",1,"#3b82f6"); info = "Сумма z + w = "+complex(re,im,0)+". Конец вектора ("+ns(re,0)+"; "+ns(im,0)+").";
}
]