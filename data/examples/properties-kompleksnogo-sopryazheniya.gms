[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float cc=3;float dd=1;string op="add";
new UI {type=select; label="действие"; variable=op; options=("add","sub","mul","div"); labels=("Сложение","Вычитание","Умножение","Деление"); default="add"}
new UI { type = slider; label = "Re w"; variable = cc; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "Im w"; variable = dd; min = -3; max = 3; step = 1; default = 1 }
show axes=true; show grid=true;
new Point {name="Raw"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("результат")}
new Point {name="Mirror"; pos=(0,0); color=#a3e635; collision=false; dynamic=false; text=true("сопряжённое")}
new Line {name="PairLine"; pos=(Raw,Mirror); color=#c084fc; thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float u=1+cc;float v=2+dd;float su=1+cc;float sv=-2-dd;float norm=cc*cc+dd*dd;
if(op=="sub"){u=1-cc;v=2-dd;su=1-cc;sv=-2+dd;}
if(op=="mul"){u=cc-2*dd;v=dd+2*cc;su=cc-(-2)*(-dd);sv=-dd-2*cc;}
if(op=="div" && norm>0){u=(cc+2*dd)/norm;v=(2*cc-dd)/norm;su=(cc+(-2)*(-dd))/norm;sv=(-2*cc+dd)/norm;}
float view=min(1,4.2/max(1,max(abs(u),abs(v))));
Raw.pos.x=u*view;Raw.pos.y=v*view;
Mirror.pos.x=su*view;Mirror.pos.y=sv*view;
row0="z = (1; 2), w = "+"("+ns(cc,0)+"; "+ns(dd,0)+")"+".";
row1="Результат действия: "+"("+ns(u,2)+"; "+ns(v,2)+")"+".";
row2="Сопрячь после: "+"("+ns(u,2)+"; "+ns(-v,2)+")"+". Сопрячь до: "+"("+ns(su,2)+"; "+ns(sv,2)+")"+".";
if(view<1){row1=row1+" Изображение уменьшено пропорционально.";}
Raw.active=op!="div" || norm>0;Mirror.active=Raw.active;PairLine.active=Raw.active;
if(op=="div" && norm==0){row1="Деление на ноль не определено.";row2="Ни один порядок действий не даёт частного.";}

info=row0+" "+row1+" "+row2;
}
]