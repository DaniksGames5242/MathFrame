[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=3;float yy=4;float aa=3;float bb=1;
new UI { type = slider; label = "Re z"; variable = xx; min = -4; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "Im z"; variable = yy; min = -4; max = 4; step = 1; default = 4 }
new UI { type = slider; label = "Re z₀"; variable = aa; min = -4; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "Im z₀"; variable = bb; min = -4; max = 4; step = 1; default = 1 }
show axes=true; show grid=true;
new Point {name="Origin"; pos=(0,0); color=#94a3b8; collision=false; dynamic=false; text=true("0")}
new Point {name="Z"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("z")}
new Point {name="Center"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("z₀")}
new Line {name="Ray"; pos=(Origin,Z); color=#3b82f6; thickness=3}
new Line {name="Dist"; pos=(Center,Z); color=#c084fc; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float dx=xx-aa;float dy=yy-bb;float d=sqrt(dx*dx+dy*dy);
Z.pos.x=xx;Z.pos.y=yy;
Center.pos.x=aa;Center.pos.y=bb;
row0="z = "+"("+ns(xx,0)+"; "+ns(yy,0)+")"+"; |z| = "+ns(sqrt(xx*xx+yy*yy),3)+".";
row1="Центр z₀ = "+"("+ns(aa,0)+"; "+ns(bb,0)+")"+"; z − z₀ = "+"("+ns(dx,0)+"; "+ns(dy,0)+")"+".";
row2="Расстояние |z − z₀| = "+ns(d,3)+".";
Dist.active=d>0;Ray.active=xx!=0 || yy!=0;
if(d==0){row2=row2+" Точки совпадают.";}

info=row0+" "+row1+" "+row2;
}
]