[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
float r = 3.5; new UI { name = "btnPreset"; type = button; label = "Центр (−2; 1), радиус 4"; action = "O.pos.x = -2; O.pos.y = 1; r = 4" }
string info = "";
new Point { name = "O"; pos = (0, 0) }
new Circle { name = "w"; center = O; radius = r }
new UI { type = slider; label = "радиус r"; variable = r; min = 1; max = 5; step = 0.1; default = 3.5 }
Function num(x,d) { if (x < 0) { return "−" + format(-x,d); } return format(x,d); }
Function term(v,t) { if (abs(t) < 0.000001) { return v + "²"; } if (t < 0) { return "(" + v + " + " + format(-t,1) + ")²"; } return "(" + v + " − " + format(t,1) + ")²"; }
Update {
  info = "**Центр** O = (" + num(O.pos.x,1) + "; " + num(O.pos.y,1) + ") и радиус r = " + format(r,1) + " вместе задают окружность однозначно. Уравнение: " + term("x",O.pos.x) + " + " + term("y",O.pos.y) + " = " + format(r*r,2) + ".";
}
]
