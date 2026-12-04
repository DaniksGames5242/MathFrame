[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
show grid = true;
show axes = true;
Function num(x,d) { if (x < 0) { return "−" + format(-x,d); } return format(x,d); }
new Point { name = "P"; pos = (3, 0); dynamic = false; collision = false; text = true("P") }
new Point { name = "Q"; pos = (0, 2); dynamic = false; collision = false; text = true("Q") }
new Point { name = "L"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Point { name = "R"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Line { name = "line"; pos = (L, R); color = #3b82f6; interact = false }
new UI { name = "btnNegative"; type = button; label = "Слева и сверху"; action = "a = -4; b = 2" }
new UI { name = "btnZero"; type = button; label = "Нулевой отрезок"; action = "a = 0; b = 2" }

float a = 3; float b = 2;
new UI { type = slider; label = "пересечение с Ox: a"; variable = a; min = -5; max = 5; step = 0.1; default = 3 }
new UI { type = slider; label = "пересечение с Oy: b"; variable = b; min = -5; max = 5; step = 0.1; default = 2 }
Update {
  if (abs(a) < 0.0000001 || abs(b) < 0.0000001) {
    L.pos.x = 0; L.pos.y = 0; R.pos.x = 0; R.pos.y = 0; P.active = false; Q.active = false;
    info = "**Форма в отрезках не применима:** a или b равно нулю, деление на ноль не определено. Для прямой через начало выбери общее уравнение.";
  } else {
    P.active = true; Q.active = true; P.pos.x = a; Q.pos.y = b;
    float d = sqrt(a*a+b*b); float tx = -a/d; float ty = b/d;
    L.pos.x = a - 22*tx; L.pos.y = -22*ty; R.pos.x = a + 22*tx; R.pos.y = 22*ty;
    info = "**x/a + y/b = 1.** Пересечение с Ox: (" + num(a,1) + "; 0), с Oy: (0; " + num(b,1) + "). Эти координаты имеют знак.";
  }
}

]
