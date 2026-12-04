[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float C=2;float t=1;
new UI { type = slider; label = "произвольная константа C"; variable = C; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "момент t"; variable = t; min = -2; max = 2; step = 1; default = 1 }
func y(t)=C*exp(-t*t);
func reference(t)=exp(-t*t);
draw Function { name = "Sol"; f = "y"; xmin = -2.5; xmax = 2.5; segments = 250; color = #3b82f6; thickness = 3 }
draw Function { name = "Example"; f = "reference"; xmin = -2.5; xmax = 2.5; segments = 250; color = #94a3b8; thickness = 3 }
new Point { name = "P"; pos = (1,0.736); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float z=y(t);float v=-2*t*z;P.pos.x=t;P.pos.y=z;
 string status="Положительная версия."; if(C<0){status="Отрицательная версия.";} if(C==0){status="Нулевое решение.";}
 info="C = "+ns(C,0)+", t = "+ns(t,0)+": y = "+ns(z,3)+", y′ = "+ns(v,3)+". "+status;
}
]