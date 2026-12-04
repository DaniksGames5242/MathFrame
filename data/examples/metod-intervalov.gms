[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float a = 1; float b = -1; float c = -4; string info = "";
func f(x) = (x - a) * (x - b) * (x - c);
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = true }
new Point { name = "R2"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = true }
new Point { name = "R3"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = true }
new UI { type = slider; label = "корень x₁"; variable = a; min = -5; max = 5; step = 0.2; default = 1 }
new UI { type = slider; label = "корень x₂"; variable = b; min = -5; max = 5; step = 0.2; default = -1 }
new UI { type = slider; label = "корень x₃"; variable = c; min = -5; max = 5; step = 0.2; default = -4 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  R1.pos.x = a; R1.pos.y = 0;
  R2.pos.x = b; R2.pos.y = 0;
  R3.pos.x = c; R3.pos.y = 0;
  float lo = min(a, min(b, c)); float hi = max(a, max(b, c)); float mid = a + b + c - lo - hi;
  string sl = num(lo, 1); string sm = num(mid, 1); string sh = num(hi, 1);
  if (abs(lo - hi) < 0.000001) {
    info = "Тройной корень " + sl + " меняет знак. f(x) > 0 на (" + sl + "; +∞).";
  } else {
    if (abs(lo - mid) < 0.000001) { info = "Двойной корень " + sl + " знака не меняет. f(x) > 0 на (" + sh + "; +∞)."; }
    else {
      if (abs(mid - hi) < 0.000001) { info = "Двойной корень " + sh + " знака не меняет, но сам исключается. f(x) > 0 на (" + sl + "; " + sh + ") и (" + sh + "; +∞)."; }
      else { info = "Корни слева направо: " + sl + ", " + sm + ", " + sh + ". f(x) > 0 на (" + sl + "; " + sm + ") и (" + sh + "; +∞)."; }
    }
  }
}
]
