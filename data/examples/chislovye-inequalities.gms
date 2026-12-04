[
description = "{info}"
field width = 16;
field height = 6;
camera type = fixed;
show axes = true;
float a = -3; float b = 2; string info = "";
new Point { name = "A"; pos = (-3, 0.4); dynamic = false; collision = false; color = #3b82f6 }
new Point { name = "B"; pos = (2, -0.4); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "первое число a"; variable = a; min = -6; max = 6; step = 1; default = -3 }
new UI { type = slider; label = "второе число b"; variable = b; min = -6; max = 6; step = 1; default = 2 }
Function nm(v) { if (v < 0) { return "−" + format(-v, 0); } return format(v, 0); }
Update {
  A.pos.x = a; B.pos.x = b;
  string sign = "="; string why = "точки имеют одну и ту же координату";
  if (a < b) { sign = "<"; why = "первое число расположено левее второго"; }
  if (a > b) { sign = ">"; why = "первое число расположено правее второго"; }
  info = "**Сравнение двух чисел:** " + nm(a) + " " + sign + " " + nm(b) + ", потому что " + why + ". При совпадении получаем равенство, а не строгое неравенство.";
}
]
