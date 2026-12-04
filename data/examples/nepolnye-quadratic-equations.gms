[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
string mode = "c"; float a = 1; float b = -4; float c = -4; float k = 0; float m = -4;
float rx = -2; float sx = 2; float first = 1; float second = 1; string info = "";
func f(x) = a*x*x+k*x+m;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0,0); dynamic = false; collision = false; color = #f59e0b; active = first > 0 }
new Point { name = "R2"; pos = (0,0); dynamic = false; collision = false; color = #f59e0b; active = second > 0 }
new UI { type = select; label = "Вид уравнения"; variable = mode; options = ("c","b","zero"); labels = ("Без члена bx", "Без свободного члена", "Только ax²"); default = "c" }
new UI { type = slider; label = "a"; variable = a; min = 0.5; max = 3; step = 0.5; default = 1 }
new UI { type = slider; label = "b"; variable = b; min = -6; max = 6; step = 1; default = -4; active = mode == "b" }
new UI { type = slider; label = "c"; variable = c; min = -8; max = 8; step = 1; default = -4; active = mode == "c" }
Function num(x) { if (x < 0) { return "−"+format(-x,2); } return format(x,2); }
Update {
  first=0; second=0; k=0; m=0;
  if (mode == "c") {
    m=c;
    if (c < 0) { first=1; second=1; sx=sqrt(-c/a); rx=-sx; info="Без члена bx: x² = −c/a. Два корня: "+num(rx)+" и "+num(sx)+"."; }
    if (c > 0) { info="Без члена bx: x² должно быть отрицательным. Действительных корней нет."; }
    if (c == 0) { first=1; rx=0; info="При c = 0 остаётся ax² = 0. Единственный корень: 0."; }
  }
  if (mode == "b") {
    k=b; first=1; rx=0;
    if (b == 0) { info="Остаётся ax² = 0. Единственный корень: 0."; }
    else { second=1; sx=-b/a; info="Без свободного члена: x(ax + b) = 0. Корни: 0 и "+num(sx)+"."; }
  }
  if (mode == "zero") { first=1; rx=0; info="Только ax² = 0. Единственный корень: 0."; }
  R1.pos.x=rx; R2.pos.x=sx;
}
]
