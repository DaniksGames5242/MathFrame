[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float t=0;string kind="exp";
new UI { type = slider; label = "проверяемый момент t"; variable = t; min = -2; max = 2; step = 1; default = 0 }
new UI { type = select; label = "кандидат y"; variable = kind; options = ("exp","aff"); labels = ("eᵗ","1 + t"); default = "exp" }
Function y(t){if(kind=="exp"){return exp(t);}return 1+t;}
func graph(t)=y(t);
draw Function { name = "Candidate"; f = "graph"; xmin = -2.5; xmax = 2; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0,1); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float val=y(t);float deriv=1;if(kind=="exp"){deriv=val;}
 P.pos.x=t;P.pos.y=val;
 info="t = "+ns(t,0)+". y = "+ns(val,3)+", y′ = "+ns(deriv,3)+". Невязка y′ − y = "+ns(deriv-val,3)+".";
 if(kind=="aff"&&t==0){info=info+" В этой точке совпало; функция всё равно не решение.";}
 if(kind=="exp"){info=info+" Производная совпадает с функцией на всём интервале.";}
}
]