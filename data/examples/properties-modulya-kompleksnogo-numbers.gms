[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=1;float yy=2;
new UI { type = slider; label = "Re w"; variable = xx; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Im w"; variable = yy; min = -3; max = 3; step = 1; default = 2 }
show axes=true; show grid=true;
new Point {name="Origin"; pos=(0,0); color=#94a3b8; collision=false; dynamic=false; text=true("0")}
new Point {name="Z"; pos=(0,0); color=#3b82f6; collision=false; dynamic=false; text=true("2")}
new Point {name="Sum"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("2+w")}
new Line {name="First"; pos=(Origin,Z); color=#3b82f6; thickness=3}
new Line {name="Second"; pos=(Z,Sum); color=#f97316; thickness=3}
new Line {name="Chord"; pos=(Origin,Sum); color=#22c55e; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

float rad=sqrt(xx*xx+yy*yy);float d=sqrt((2+xx)*(2+xx)+yy*yy);
Z.pos.x=2;Z.pos.y=0;
Sum.pos.x=2+xx;Sum.pos.y=yy;
row0="w = "+"("+ns(xx,0)+"; "+ns(yy,0)+")"+"; |w| = "+ns(rad,3)+".";
row1="Произведение: |2w| = "+ns(sqrt(4*xx*xx+4*yy*yy),3)+"; 2|w| = "+ns(2*rad,3)+".";
row2="Сумма: |2+w| = "+ns(d,3)+"; 2+|w| = "+ns(2+rad,3)+". Строгое неравенство.";
if(yy==0 && xx>=0){row2="Сумма: |2+w| = "+ns(d,3)+"; 2+|w| = "+ns(2+rad,3)+". Равенство."; }
row3="Модуль сопряжённого = "+ns(rad,3)+". Обратного к нулю нет.";
if(rad>0){row3="Модуль сопряжённого = "+ns(rad,3)+". Модуль обратного = "+ns(1/rad,3)+".";}

info=row0+" "+row1+" "+row2+" "+row3;
}
]