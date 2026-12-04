[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float exponent = 1;
new UI { type = slider; label = "показатель n"; variable = exponent; min = 0; max = 12; step = 1; default = 1 }
draw Graph { name = "orbit"; graph = "orb"; nodeColor = #22c55e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
 float rem = exponent-4*floor(exponent/4); string val = "1"; float xx = 1; float yy = 0;
 if(rem == 1){ val="i"; xx=0; yy=1; }
 if(rem == 2){ val="−1"; xx=-1; yy=0; }
 if(rem == 3){ val="−i"; xx=0; yy=-1; }
 orb=newGraph(); addNode(orb,"O",[0,0]); addNode(orb,"N",[3*xx,3*yy]); addEdge(orb,"O","N",1,"#22c55e");
 info = "n = "+ns(exponent,0)+", остаток "+ns(rem,0)+". iⁿ = "+val+". Точка ("+ns(xx,0)+"; "+ns(yy,0)+").";
}
]