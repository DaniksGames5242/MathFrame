[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
string fn = "pow"; float x0 = 1; float ok = 0;
string info = "";
func f(x) = fn=="pow" ? x*x : (fn=="sin" ? sin(x) : (fn=="cos" ? cos(x) : (fn=="exp" ? exp(x) : (fn=="ln" ? (x>0 ? log(x):sqrt(-1)) : (x>=0 ? sqrt(x):sqrt(-1))))));
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func df(x) = fn=="pow" ? 2*x : (fn=="sin" ? cos(x) : (fn=="cos" ? -sin(x) : (fn=="exp" ? exp(x) : (fn=="ln" ? (x>0 ? 1/x:sqrt(-1)) : (x>0 ? 1/(2*sqrt(x)):sqrt(-1))))));
 draw Function { name = "g1"; f = "df"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (1, 2); dynamic = false; collision = false; color = #f59e0b; active = ok > 0.5 }
new UI { type = select; label = "функция"; variable = fn; options = ("pow","sin","cos","exp","ln","sqrt"); labels = ("x²","sin x","cos x","eˣ","ln x","√x"); default = "pow" }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -3; max = 3; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
string law = "(x²)′ = 2x"; if (fn=="sin") { law="(sin x)′ = cos x"; } if (fn=="cos") { law="(cos x)′ = −sin x"; } if (fn=="exp") { law="(eˣ)′ = eˣ"; } if (fn=="ln") { law="(ln x)′ = 1/x при x>0"; } if (fn=="sqrt") { law="(√x)′ = 1/(2√x) при x>0"; }
if ((fn=="ln" && x0<=0) || (fn=="sqrt" && x0<0)) { info = law + ". При x₀ = " + num(x0,1) + " исходная функция не определена."; }
else {
  if (fn=="sqrt" && x0==0) { info = law + ". При x₀ = 0 функция определена, но конечной производной нет."; }
  else { ok = 1; P.pos.x = x0; P.pos.y = df(x0); info = law + ". При x₀ = " + num(x0,1) + " производная ≈ " + num(df(x0),3) + "."; }
}

}
]
