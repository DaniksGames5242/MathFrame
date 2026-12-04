[
description = "{info}"
field width = 17; field height = 8; camera type = fixed;
float a = 2; float b = 3; string mode = "without"; string info = ""; string eq = "";
draw Text { name = "calculation"; pos = (0,0); text = eq; size = 1.25 }
new UI { type = select; label = "Скобки"; variable = mode; options = ("without","with"); labels = ("Без скобок","Со скобками"); default = "without" }
new UI { type = slider; label = "Первое число"; variable = a; min = 1; max = 10; step = 1; default = 2 }
new UI { type = slider; label = "Второе число"; variable = b; min = 1; max = 10; step = 1; default = 3 }
Update {
  if (mode == "without") {
    eq = format(a,0) + " + " + format(b,0) + " × 4 = " + format(a+b*4,0);
    info = eq + ". Первым было умножение: " + format(b,0) + " × 4 = " + format(b*4,0) + ".";
  } else {
    eq = "(" + format(a,0) + " + " + format(b,0) + ") × 4 = " + format((a+b)*4,0);
    info = eq + ". Первым было сложение в скобках: " + format(a,0) + " + " + format(b,0) + " = " + format(a+b,0) + ".";
  }
}
]
