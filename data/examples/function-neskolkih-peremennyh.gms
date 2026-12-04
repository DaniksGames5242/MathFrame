[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float xx=2;float yy=0;float levelVal=4;
new UI { type = slider; label = "первая координата x"; variable = xx; min = -3; max = 3; step = 0.5; default = 2 }
new UI { type = slider; label = "вторая координата y"; variable = yy; min = -3; max = 3; step = 0.5; default = 0 }
new UI { type = slider; label = "значение уровня c"; variable = levelVal; min = -2; max = 8; step = 1; default = 4 }
float ax=2;float ay=1.414;
new Curve { name = "Contour"; type = parametric; x = "ax*cos(2*pi*t)"; y = "ay*sin(2*pi*t)"; segments = 250; color = #22c55e; thickness = 3; active = levelVal > 0 }
new Point { name = "Zero"; pos = (0,0); color = #22c55e; dynamic = false; collision = false; active = levelVal == 0 }
new Point { name = "P"; pos = (2,0); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float value=xx*xx+2*yy*yy; P.pos.x=xx;P.pos.y=yy;
 ax=sqrt(max(levelVal,0));ay=sqrt(max(levelVal,0)/2);
 string status="Линия уровня — эллипс.";
 if(levelVal==0){status="Уровень состоит из начала координат.";}
 if(levelVal<0){status="Отрицательный уровень пуст.";}
 info="f"+xy(xx,yy)+" = "+ns(value,2)+". c = "+ns(levelVal,0)+". "+status;
 if(value==levelVal){info=info+" P принадлежит уровню.";}
 else{info=info+" P не принадлежит уровню.";}
}
]