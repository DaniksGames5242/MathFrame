[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float k = 0; float x0 = 0; string info = "";
func f(x) = abs(x - k);
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "точка излома k"; variable = k; min = -5; max = 5; step = 0.1; default = 0 }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -8; max = 8; step = 0.1; default = 0 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  string res = "производная равна 1: наклон правой ветви.";
  if (x0 < k) { res = "производная равна −1: наклон левой ветви."; }
  if (abs(x0-k) < 0.000001) { res = "функция непрерывна, но не дифференцируема: левый наклон −1, правый +1."; }
  info = "Для y = |x−k| точка излома k = " + num(k,1) + ". При x₀ = " + num(x0,1) + " " + res;
}
]
