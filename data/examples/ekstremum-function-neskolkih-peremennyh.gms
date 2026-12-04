[
description = "{info}"
field width = 8; field height = 8; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info="";
Function num(v,d){if(v<0 && abs(v)>0.5*pow(10,-d)){return "−"+format(-v,d);}return format(abs(v),d);}

string mode = "minimum"; string last = ""; float z=0.5;
Function f(x,y) {
 if(mode=="minimum"){return x*x+y*y;}
 if(mode=="maximum"){return -x*x-y*y;}
 if(mode=="saddle"){return x*x-y*y;}
 if(mode=="degMin"){return pow(x,4)+pow(y,4);}
 if(mode=="degSad"){return pow(x,4)-pow(y,4);}
 return x*y;
}
func alongx(t) = f(t,0);
func alongy(t) = f(0,t);
func diagonal(t) = f(t,t);
draw Function { name = "scX"; f = "alongx"; xmin = -1.5; xmax = 1.5; color = #2563eb; thickness = 3 }
draw Function { name = "scY"; f = "alongy"; xmin = -1.5; xmax = 1.5; color = #f97316; thickness = 3 }
draw Function { name = "scD"; f = "diagonal"; xmin = -1.5; xmax = 1.5; color = #16a34a; thickness = 3 }
draw Text { name = "legend"; pos = (0,3.55); text = "Сечения: (t;0), (0;t), (t;t)"; size = 0.75 }
new UI { type = select; label = "поверхность"; variable = mode; options = ("minimum", "maximum", "saddle", "degMin", "degSad", "mixed"); labels = ("x² + y²", "−x² − y²", "x² − y²", "x⁴ + y⁴", "x⁴ − y⁴", "xy"); default = "minimum" }
new UI { type = slider; label = "значение t"; variable = z; min = 0.1; max = 1; step = 0.1; default = 0.5 }

Update {
 string hess="Гессиан: D = 4, fₓₓ = 2. Строгий минимум.";
 if(mode=="maximum"){hess="Гессиан: D = 4, fₓₓ = −2. Строгий максимум.";}
 if(mode=="saddle"){hess="Гессиан: D = −4. Седло.";}
 if(mode=="degMin"){hess="Гессиан: D = 0, тест не даёт ответа. Точный знак суммы четвёртых степеней: строгий минимум.";}
 if(mode=="degSad"){hess="Гессиан: D = 0, тест не даёт ответа. На осях противоположные знаки: седло.";}
 if(mode=="mixed"){hess="Гессиан: D = −1. Седло. Обе оси дают ноль, но f(t,−t) = "+num(f(z,-z),4)+".";}
 info = "В начале координат f(0,0)=0 и ∇f=0. "+ hess + " При t = "+num(z,2)+": f(t,0) = "+num(f(z,0),4)+", f(0,t) = "+num(f(0,z),4)+", f(t,t) = "+num(f(z,z),4)+". Синяя и оранжевая кривые — координатные сечения, зелёная — диагональное.";
}
]