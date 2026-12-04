[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float ux=1; float vy=1; float wz=0;
new UI { type = slider; label = "оставить направление x"; variable = ux; min = 0; max = 1; step = 1; default = 1 }
new UI { type = slider; label = "оставить направление y"; variable = vy; min = 0; max = 1; step = 1; default = 1 }
new UI { type = slider; label = "оставить направление z"; variable = wz; min = 0; max = 1; step = 1; default = 0 }
string first=""; string second=""; string third=""; string footer="";
draw Text { name = "va"; pos = (0,3); text = first; size = 1.15; color = #3b82f6 }
draw Text { name = "vb"; pos = (0,1.2); text = second; size = 1.15; color = #f97316 }
draw Text { name = "vc"; pos = (0,-0.5); text = third; size = 1.15; color = #22c55e }
draw Text { name = "dd"; pos = (0,-3); text = footer; size = 1.15; color = #22c55e }
Update {
 first="u = ("+ns(ux,0)+"; 0; 0)";
 second="v = (0; "+ns(vy,0)+"; 0)";
 third="w = ("+ns(ux,0)+"; "+ns(vy,0)+"; "+ns(wz,0)+")";
 float dim=ux+vy+wz;
 string change="w = u + v и не добавляет направления";
 if(wz==1){change="w добавляет направление z";}
 footer="Размерность "+ns(dim,0)+": "+change+".";
 info=first+", "+second+", "+third+". "+footer;
}
]