[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
string rhsMode = "constant";
float a = 0; float b = 1; float x0 = 0; string info = "";
func f(x) = sqrt(x - (rhsMode == "constant" ? a : -1));
func g(x) = rhsMode == "constant" ? b : x-b;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
draw Function { name = "gl"; f = "g"; xmin = -10; xmax = 10; color = #22c55e; thickness = 2 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = b >= 0 && rhsMode == "constant" }
new UI { type = slider; label = "a"; variable = a; min = -4; max = 4; step = 0.1; default = 0 }
new UI { type = slider; label = "b"; variable = b; min = -3; max = 3; step = 0.1; default = 1 }
new UI { type = select; label = "вид правой части"; variable = rhsMode; options = ("constant", "line"); labels = ("Постоянная правая часть b", "Правая часть x − b"); default = "constant" }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  if (rhsMode == "line") {
    float dis = 4*b+5;
    info = "√(x + 1) = x − b; b = " + num(b,1) + ". Условия: x ≥ −1 и x ≥ b. После возведения в квадрат дискриминант " + num(dis,2) + ".";
    if (dis < 0) { info = info + " У квадратного уравнения нет корней, значит, в исходном нет решений."; }
    else {
      float p = (2*b+1-sqrt(dis))/2; float q = (2*b+1+sqrt(dis))/2;
      string ps = " — подходит"; if (p < -1-0.000000001 || p < b-0.000000001) { ps = " — посторонний"; }
      string qs = " — подходит"; if (q < -1-0.000000001 || q < b-0.000000001) { qs = " — посторонний"; }
      info = info + " x = "+num(p,2)+ps;
      if (dis > 0) { info = info + "; x = " + num(q,2) + qs; }
      info = info + ".";
    }
  } else {
  x0 = a + b * b;
  R1.pos.x = x0; R1.pos.y = b;
  if (b >= 0) { info = "**Иррациональное уравнение** √(x − " + format(a, 1) + ") = " + num(b, 1) + ". Возведя в квадрат: x − " + format(a, 1) + " = " + format(b * b, 2) + ", отсюда x = " + num(x0, 2) + ". Так как правая часть b = " + format(b, 1) + " ≥ 0, корень настоящий."; }
  if (b < 0) { info = "**Иррациональное уравнение** √(x − " + format(a, 1) + ") = " + num(b, 1) + ". Формальное возведение в квадрат даёт x = " + num(x0, 2) + ", но √ всегда ≥ 0, а правая часть b = " + num(b, 1) + " < 0 — этот корень **посторонний**, уравнение решений не имеет."; }
  }
}
]
