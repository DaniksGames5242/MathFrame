[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=-2;float yy=3;float kk=1;
new UI { type = slider; label = "Re z"; variable = xx; min = -3; max = 3; step = 1; default = -2 }
new UI { type = slider; label = "Im z"; variable = yy; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "действительный множитель k"; variable = kk; min = -1; max = 2; step = 0.5; default = 1 }
show axes=true; show grid=true;
new Point {name="Origin"; pos=(0,0); color=#94a3b8; collision=false; dynamic=false; text=true("0")}
new Point {name="Base"; pos=(0,0); color=#3b82f6; collision=false; dynamic=false; text=true("z")}
new Point {name="Result"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("kz")}
new Line {name="BaseRay"; pos=(Origin,Base); color=#3b82f6; thickness=3}
new Line {name="ResultRay"; pos=(Origin,Result); color=#f97316; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float vx=kk*xx;float vy=kk*yy;float scaleView=min(1,4.2/max(1,max(abs(vx),abs(vy))));
Base.pos.x=xx*scaleView;Base.pos.y=yy*scaleView;
Result.pos.x=vx*scaleView;Result.pos.y=vy*scaleView;
BaseRay.active=xx!=0 || yy!=0;ResultRay.active=vx!=0 || vy!=0;
row0="Точка z: "+"("+ns(xx,0)+"; "+ns(yy,0)+")"+".";
row1="Точка kz: "+"("+ns(vx,1)+"; "+ns(vy,1)+")"+".";
row2="Направление сохранено.";
if(kk<0){row2="Направление противоположное.";}
if(vx==0 && vy==0){row2="Нулевой вектор: направления нет.";}
if(scaleView<1){row1=row1+" Изображение уменьшено пропорционально.";}

info=row0+" "+row1+" "+row2;
}
]