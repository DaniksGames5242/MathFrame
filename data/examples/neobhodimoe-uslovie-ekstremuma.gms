[
description = "{info}"
field width = 8; field height = 8; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info="";
Function num(v,d){if(v<0 && abs(v)>0.5*pow(10,-d)){return "−"+format(-v,d);}return format(abs(v),d);}

string mode="flatmin";
Function f(x,y) {
 if(mode=="saddle"){return x*x-y*y;}
 if(mode=="boundary"){return x+y*y;}
 if(mode=="corner"){return abs(x)+y*y;}
 return x*x+y*y;
}
func alongx(t)=f(t,0);
func alongy(t)=f(0,t);
draw Function { name = "full"; f = "alongx"; xmin = -1.5; xmax = 1.5; color = #2563eb; thickness = 3; active = mode != "boundary" }
draw Function { name = "half"; f = "alongx"; xmin = 0; xmax = 1.5; color = #2563eb; thickness = 3; active = mode == "boundary" }
draw Function { name = "vert"; f = "alongy"; xmin = -1.5; xmax = 1.5; color = #f97316; thickness = 3 }
draw Text { name = "legend"; pos = (0,3.6); text = "Синяя: f(t,0); оранжевая: f(0,t)"; size = 0.72 }
new UI { type = select; label = "условия"; variable = mode; options = ("flatmin", "saddle", "boundary", "corner"); labels = ("Внутри: x²+y²", "Внутри: x²−y²", "Край: x+y² при x≥0", "Излом: |x|+y²"); default = "flatmin" }

Update {
 if(mode=="flatmin"){info="Внутренняя точка; функция дифференцируема. ∇f = (0; 0); строгий минимум.";}
 if(mode=="saddle"){info="Внутренняя точка; функция дифференцируема. ∇f = (0; 0), но по осям разные знаки: седло.";}
 if(mode=="boundary"){info="Граница x ≥ 0. ∇f = (1; 0), но начало — строгий минимум на допустимой полуплоскости.";}
 if(mode=="corner"){info="Внутренняя точка. Слева наклон −1, справа +1; производная по x не существует, хотя минимум строгий.";}
}
]