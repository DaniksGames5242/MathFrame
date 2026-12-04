[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 2; float x = 1;
string info = "";
func f(x) = pow(a,x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "V"; pos = (0, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (1, 2); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "основание a"; variable = a; min = 0.5; max = 3; step = 0.1; default = 2 }
new UI { type = slider; label = "аргумент x"; variable = x; min = -2; max = 2; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
Q.pos.x = x; Q.pos.y = pow(a, x);
string trend = "возрастает"; if (a < 1) { trend = "убывает"; } if (a == 1) { trend = "постоянна: основание 1 — вырожденный случай"; }
info = "При a = " + num(a, 1) + ", x = " + num(x, 1) + " получаем aˣ ≈ " + num(Q.pos.y, 3) + ". Через (0; 1) проходит график при любом a > 0; функция " + trend + ".";
}
]
