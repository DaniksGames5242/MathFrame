[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 4; float m = 1; float n = 2; float ok = 1;
string info = "";
func f(x) = 0;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (2, 0); dynamic = false; collision = false; color = #f59e0b; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -3; max = 4; step = 0.5; default = 4 }
new UI { type = slider; label = "числитель m"; variable = m; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "знаменатель n"; variable = n; min = 1; max = 5; step = 1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
ok = 0;
if (a < 0) { info = "Отрицательное основание вне общего правила рациональной степени. Отдельно можно вычислять целые степени и корни нечётной степени."; }
else {
  if (a == 0) {
    if (m > 0) { info = "Нуль в положительной степени равен 0."; ok = 1; P.pos.x = 0; }
    else { if (m == 0) { info = "0⁰ не определено в школьной алгебре."; } else { info = "Нуль в отрицательной степени не определён: нельзя делить на 0."; } }
  } else {
    float x = pow(a, m/n); ok = 1; P.pos.x = x;
    info = "При a = " + num(a, 1) + ", показатель " + num(m, 0) + "/" + num(n, 0) + ": a^(m/n) ≈ " + num(x, 3) + ".";
    if (m < 0) { info = info + " Отрицательный показатель означает обратное число."; }
    if (m == 0) { info = info + " Нулевая степень положительного основания равна 1."; }
  }
}
}
]
