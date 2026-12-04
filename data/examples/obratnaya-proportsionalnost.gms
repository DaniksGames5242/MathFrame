[
description = "{info}"
field width = 20; field height = 12; camera type = fixed;
float mag = 4; float signK = 1; float k = 4;
string info = "";
Function signed(v,d) { if(v < 0){return "−" + format(abs(v),d);} return format(v,d); }
func h(x) = k / x;
draw Function { name = "gl"; f = "h"; xmin = -10; xmax = -0.02; grid = true; color = #3b82f6; thickness = 3 }
draw Function { name = "gr"; f = "h"; xmin = 0.02; xmax = 10; color = #3b82f6; thickness = 3 }
new UI { type = select; label = "знак k"; variable = signK; options = (1, -1); labels = ("Положительный", "Отрицательный"); default = 1 }
new UI { type = slider; label = "модуль коэффициента"; variable = mag; min = 1; max = 10; step = 1; default = 4 }
new Point { name = "A"; pos = (2,2); dynamic = false; collision = false; text = true("A"); color = #f59e0b }
new Point { name = "B"; pos = (4,1); dynamic = false; collision = false; text = true("B"); color = #16a34a }
Update { k = mag * signK; A.pos.y = k / 2; B.pos.y = k / 4; string qd = "I и III"; if(k < 0){qd="II и IV";}
info = "Обратная пропорциональность с k = " + signed(k,0) + ". Ветви: " + qd + " четверти. При x = 2 получаем y = " + signed(k/2,2) + ", а при x = 4 получаем y = " + signed(k/4,2) + ". x·y = " + signed(k,0) + ". На x = 0 точки нет; обе оси — асимптоты.";
}
]
