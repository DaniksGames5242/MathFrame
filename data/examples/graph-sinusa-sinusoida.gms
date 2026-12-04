[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 1; float b = 1;
string info = "";
func f(x) = a * sin(b*x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1.571, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (7.854, 1); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "множитель a"; variable = a; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "множитель b"; variable = b; min = -3; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = a != 0 && b != 0; Q.active = P.active;
if (a == 0 || b == 0) { info = "График постоянный: y = " + num(0,0) + ". Наименьшего положительного периода нет."; }
else {
  float T = 2*3.141592653589793/abs(b);
  P.pos.x = 3.141592653589793/ (2 * abs(b)); Q.pos.x = P.pos.x + T;
  P.pos.y = f(P.pos.x); Q.pos.y = f(Q.pos.x);
  info = "Амплитуда |a| = " + num(abs(a),0) + ", основной период T ≈ " + num(T,3) + ". Отмечены точки (" + num(P.pos.x,3) + "; " + num(P.pos.y,0) + ") и (" + num(Q.pos.x,3) + "; " + num(Q.pos.y,0) + ").";
}
}
]
