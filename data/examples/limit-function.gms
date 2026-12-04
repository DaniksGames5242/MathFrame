[
description = "{info}"
field width = 12; field height = 10; camera type = fixed;
string info = ""; float xx = 0.5; float yy = 4;
func f(x) = x + 1;
draw Function { name = "left"; f = "f"; xmin = -6; xmax = 0.93; grid = true; color = #3b82f6; thickness = 3 }
draw Function { name = "right"; f = "f"; xmin = 1.07; xmax = 6; color = #3b82f6; thickness = 3 }
new Point { name = "M"; pos = (1,2); dynamic = false; collision = false; active = false }
new Circle { name = "hole"; center = "M"; radius = 0.11; color = #3b82f6; interactive = false; active = yy != 2 }
new Point { name = "V"; pos = (1,4); dynamic = false; collision = false; text = true("f(1)"); color = #f59e0b }
new Point { name = "P"; pos = (0.5,1.5); dynamic = false; collision = false; text = true("f(x)"); color = #16a34a; active = xx != 1 }
new UI { type = slider; label = "аргумент x"; variable = xx; min = -1; max = 3; step = 0.1; default = 0.5 }
new UI { type = slider; label = "значение только в точке f(1)"; variable = yy; min = -2; max = 4; step = 1; default = 4 }
Update { V.pos.y = yy; P.pos.x = xx; P.pos.y = f(xx);
  info = "Около x = 1, но не в этой точке, f(x) = x + 1. Предел при x → 1 равен 2. Значение f(1) = " + format(yy,0) + " можно менять независимо от предела."; 
  if (xx == 1) { info = info + " При x = 1 смотрим только на отдельно заданное значение."; } else { info = info + " При x = " + format(xx,1) + " получаем f(x) = " + format(f(xx),1) + "."; } }
]
