[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=-1;float yy=2;
new UI { type = slider; label = "Re w"; variable = xx; min = -3; max = 3; step = 1; default = -1 }
new UI { type = slider; label = "Im w"; variable = yy; min = -3; max = 3; step = 1; default = 2 }
show axes=true; show grid=true;
new Point {name="Origin"; pos=(0,0); color=#94a3b8; collision=false; dynamic=false; text=true("0")}
new Point {name="First"; pos=(0,0); color=#3b82f6; collision=false; dynamic=false; text=true("z")}
new Point {name="Second"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("w")}
new Point {name="Sum"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("z+w")}
new Point {name="Mid"; pos=(0,0); color=#c084fc; collision=false; dynamic=false; text=true("середина")}
new Line {name="Edge1"; pos=(Origin,First); color=#3b82f6; thickness=3}
new Line {name="Edge2"; pos=(Origin,Second); color=#f97316; thickness=3}
new Line {name="Edge3"; pos=(First,Sum); color=#f97316; thickness=3}
new Line {name="Edge4"; pos=(Second,Sum); color=#3b82f6; thickness=3}
new Line {name="Diag"; pos=(Origin,Sum); color=#22c55e; thickness=3}
new Line {name="Span"; pos=(First,Second); color=#c084fc; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float sx=2+xx;float sy=1+yy;
First.pos.x=2;First.pos.y=1;
Second.pos.x=xx;Second.pos.y=yy;
Sum.pos.x=sx;Sum.pos.y=sy;
Mid.pos.x=sx/2;Mid.pos.y=sy/2;
row0="z = (2; 1); w = "+"("+ns(xx,0)+"; "+ns(yy,0)+")"+".";
row1="Конец двух шагов z + w = "+"("+ns(sx,0)+"; "+ns(sy,0)+")"+".";
row2="Середина (z + w)/2 = "+"("+ns(sx/2,1)+"; "+ns(sy/2,1)+")"+".";
if(sx==0 && sy==0){row1=row1+" Вернулись в начало.";}

info=row0+" "+row1+" "+row2;
}
]