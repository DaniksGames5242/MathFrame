[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float ax=2;float ay=1;float wx=0;float wy=1;
new UI { type = slider; label = "Re z"; variable = ax; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Im z"; variable = ay; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Re w"; variable = wx; min = -3; max = 3; step = 1; default = 0 }
new UI { type = slider; label = "Im w"; variable = wy; min = -3; max = 3; step = 1; default = 1 }
show axes=true; show grid=true;
Function angleDeg(x,y){if(x==0 && y==0){return 0;}if(x<0 && y==0){return 180;}return atan2(y,x)*180/pi;}
new Point {name="Origin"; pos=(0,0); color=#94a3b8; collision=false; dynamic=false; text=true("0")}
new Point {name="Base"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("z")}
new Point {name="Result"; pos=(0,0); color=#a3e635; collision=false; dynamic=false; text=true("zw")}
new Line {name="BaseRay"; pos=(Origin,Base); color=#f97316; thickness=3}
new Line {name="ResultRay"; pos=(Origin,Result); color=#a3e635; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float px=ax*wx-ay*wy;float py=ax*wy+ay*wx;
float mz=sqrt(ax*ax+ay*ay);float mw=sqrt(wx*wx+wy*wy);
float mwp=sqrt(px*px+py*py);
float scaleView=min(1,4.2/max(1,max(abs(px),abs(py))));
Base.pos.x=ax*scaleView;Base.pos.y=ay*scaleView;
Result.pos.x=px*scaleView;Result.pos.y=py*scaleView;
BaseRay.active=mz>0;ResultRay.active=mwp>0;
row0="z = "+"("+ns(ax,0)+"; "+ns(ay,0)+")"+"; w = "+"("+ns(wx,0)+"; "+ns(wy,0)+")"+"; zw = "+"("+ns(px,0)+"; "+ns(py,0)+")"+".";
row1="Длины: "+ns(mz,3)+" × "+ns(mw,3)+" = "+ns(mwp,3)+".";
row2="Угол поворота: "+ns(angleDeg(wx,wy),0)+"°.";
if(scaleView<1){row1=row1+" Изображение уменьшено пропорционально.";}
if(mw==0){row2="Множитель w нулевой: поворот не определён.";}
if(mz==0 && mw>0){row2="Исходный вектор нулевой: у результата нет направления.";}

info=row0+" "+row1+" "+row2;
}
]