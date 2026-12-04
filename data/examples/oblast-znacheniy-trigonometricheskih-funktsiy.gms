[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = 1; float c = 0;
string info = "";
func f(x) = a * sin(b*x) + c;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 220; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1.57, 2); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (-1.57, -2); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "множитель a"; variable = a; min = -3; max = 3; step = 0.5; default = 2 }
new UI { type = slider; label = "множитель b"; variable = b; min = -2; max = 2; step = 0.5; default = 1 }
new UI { type = slider; label = "сдвиг c"; variable = c; min = -3; max = 3; step = 0.5; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = b != 0 && a != 0; Q.active = P.active;
if (b == 0 || a == 0) { info = "График постоянный. Область значений: {" + num(c,1) + "}."; }
else {
  P.pos.x = 3.141592653589793 / (2*b); Q.pos.x = -P.pos.x; P.pos.y = c + a; Q.pos.y = c - a;
  info = "Область значений: [" + num(c - abs(a),1) + "; " + num(c + abs(a),1) + "]. Обе границы достигаются: множитель b ≠ 0, амплитуда |a| = " + num(abs(a),1) + ".";
}
}
]
