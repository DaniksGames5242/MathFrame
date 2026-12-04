[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float k=1;float t=1;string kind="line";
new UI { type = slider; label = "коэффициент k пути"; variable = k; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "ненулевое x"; variable = t; min = 0.1; max = 1; step = 0.1; default = 1 }
new UI { type = select; label = "путь"; variable = kind; options = ("line","parab"); labels = ("Прямая y = kx","Парабола y = kx²"); default = "line" }
Function y(t){if(kind=="line"){return k*t;}return k*t*t;}
func path(t)=y(t);
draw Function { name = "Trajectory"; f = "path"; xmin = -2; xmax = 2; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1,1); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float z=y(t);float v=t*t*z/(pow(t,4)+z*z);
 P.pos.x=t;P.pos.y=z;
 string title="Прямая";float val=0;
 if(kind=="parab"){title="Парабола";val=k/(1+k*k);}
 info=title+" k = "+ns(k,0)+", x = "+ns(t,2)+". P "+xy(t,z)+": f = "+ns(v,3)+". Предел на этом пути "+ns(val,3)+".";
}
]