[
description = "{info}"
field width = 22; field height = 18; camera type = fixed;
float h = 6; string info = "";
new UI { type = slider; label = "Высота вершины над BC"; variable = h; min = 2; max = 9; step = 1; default = 6 }
new Point { name = "A"; pos = (0,3); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (-3,-3); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (3,-3); dynamic = false; collision = false; text = true("C") }
new Point { name = "O"; pos = (0,0); dynamic = false; collision = false; text = true("O") }
new Line { name = "ab"; pos = (A,B) }
new Line { name = "bc"; pos = (B,C) }
new Line { name = "ca"; pos = (C,A) }
new Figure { name = "triangle"; elements = (ab,bc,ca) }
new Circle { name = "circ"; points = (A,B,C); color = #3b82f6 }
new Angle { name = "angleA"; lines = (ab,ca) }
draw Angle { angle = "angleA" }
Update {
  A.pos.y = -3 + h;
  float y = (h*h - 9) / (2*h); O.pos.y = -3 + y;
  float diameter = 2 * sqrt(9 + y*y);
  float sinA = 6*h/(9+h*h);
  info = "Хорда BC = 6. Высота: " + format(h,0) + ".\n\nСторона / синус угла напротив: " + format(6/sinA,2) + ". Диаметр 2R: " + format(diameter,2) + ". Радиус R: " + format(diameter/2,2) + ". Значения округлены.";
}
]
