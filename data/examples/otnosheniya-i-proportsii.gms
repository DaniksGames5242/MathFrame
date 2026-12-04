[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float a = 2; float b = 3; float c = 4; string info = "";
draw Text { name = "t1"; pos = (0, 1.5); text = fs; size = 1.1 }
string fs = "";
new UI { type = slider; label = "a"; variable = a; min = 1; max = 12; step = 1; default = 2 }
new UI { type = slider; label = "b"; variable = b; min = 1; max = 12; step = 1; default = 3 }
new UI { type = slider; label = "c"; variable = c; min = 1; max = 12; step = 1; default = 4 }
Update {
  float d = c * b / a;
  float cb = c*b;
  fs = "a : b = c : (c·b/a)";
  info = format(a,0) + " : " + format(b,0) + " = " + format(c,0) + " : (" + format(cb,0) + "/" + format(a,0) + "). Четвёртый член: " + format(cb,0) + "/" + format(a,0) + " (до сотых: " + format(d,2) + "). Крайнее и среднее произведения равны " + format(cb,0) + ".";
}
]
