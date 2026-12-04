[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 3; float x0 = 1; float ok = 0;
string info = "";
func h(x) = abs(x+a)>0.2 ? x/(x+a) : sqrt(-1);
 draw Function { name = "g0"; f = "h"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 0.25); dynamic = false; collision = false; color = #f59e0b; active = ok > 0.5 }
new UI { type = slider; label = "параметр a"; variable = a; min = 2; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -5; max = 5; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (x0+a == 0) { info = "При x₀ = −a знаменатель нулевой: исходная функция и её производная не определены."; }
else { ok = 1; P.pos.x = x0; P.pos.y = x0/(x0+a); info = "Для h(x)=x/(x+a) имеем h′(x)=a/(x+a)² при x ≠ −a. При x₀ = " + num(x0,0) + " производная ≈ " + num(a/pow(x0+a,2),3) + "."; }

}
]
