[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float xx=1;float yy=1;
new UI { type = slider; label = "координата x точки"; variable = xx; min = -2; max = 2; step = 0.5; default = 1 }
new UI { type = slider; label = "координата y точки"; variable = yy; min = -2; max = 2; step = 0.5; default = 1 }
float aa=1.732;float bb=1.225;
new Curve { name = "Contour"; type = parametric; x = "aa*cos(2*pi*t)"; y = "bb*sin(2*pi*t)"; segments = 250; color = #3b82f6; thickness = 3; active = aa > 0 }
draw Graph { name = "Grad"; graph = "v"; nodeColor = #22c55e; nodeRadius = 4; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "P"; pos = (1,1); color = #f97316; dynamic = false; collision = false; text = true("P") }
string last="";
Update {
 string state=xy(xx,yy);
 if(state!=last){last=state;
 float lev=xx*xx+2*yy*yy;aa=sqrt(lev);bb=sqrt(lev/2); P.pos.x=xx;P.pos.y=yy;
 float gx=2*xx;float gy=4*yy;v=newGraph();
 if(lev>0){addNode(v,"first",[xx,yy]);addNode(v,"last",[xx+gx/4,yy+gy/4]);addEdge(v,"first","last",1,"#22c55e");}
 info="P "+xy(xx,yy)+", уровень "+ns(lev,2)+". Градиент "+xy(gx,gy)+", длина "+ns(sqrt(gx*gx+gy*gy),3)+".";
 if(lev==0){info=info+" Нулевой градиент: направления первого порядка не различаются.";}
 }}
]