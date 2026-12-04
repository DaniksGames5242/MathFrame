[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = 1; float m = 0;
string info = "";
func f(x) = abs(x-a)>0.17 ? m*x+b+1/(x-a) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = m*x+b;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "V1"; pos = (2, -7); dynamic = false; collision = false; color = #22c55e; active = false }
new Point { name = "V2"; pos = (2, 7); dynamic = false; collision = false; color = #22c55e; active = false }
new Line { name = "verticalAsymptote"; pos = (V1, V2); color = #22c55e }
new UI { type = slider; label = "вертикальная x=a"; variable = a; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "свободный член b"; variable = b; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "наклон m"; variable = m; min = -2; max = 2; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

V1.pos.x = a; V2.pos.x = a;
string s = "горизонтальная y = " + num(b,0); if (m != 0) { s = "наклонная y = " + num(m,0) + "x" + term(b,0); }
info = "Вертикальная асимптота x = " + num(a,0) + "; " + s + ". Разность f(x) − (mx+b) = 1/(x−a) стремится к 0 при x → ±∞.";

}
]
