[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float c = 1; float ok = 0;
string info = "";
func f(x) = x > 2 && a > 0 && a != 1 ? (log(x)+log(x-2))/log(a) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = c;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "правая часть c"; variable = c; min = -2; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Логарифм с таким основанием не определён: требуется a > 0 и a ≠ 1."; }
else {
  float y = pow(a,c); float s = sqrt(1+y); float p = 1+s; float q = 1-s;
  P.pos.x = p; P.pos.y = c; ok = 1;
  info = "ОДЗ: x > 2. После объединения логарифмов x(x−2) = aᶜ ≈ " + num(y,3) + ". Кандидат x ≈ " + num(q,3) + " исключается; корень x ≈ " + num(p,3) + ".";
}
}
]
