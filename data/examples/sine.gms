[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "A"; pos = (-6, -4); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (5, -4); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (-6, 4); dynamic = false; collision = false; text = true("C") }
new Line { name = "ab"; pos = (A, B); color = #3b82f6; interact = false }
new Line { name = "ac"; pos = (A, C); color = #f59e0b; interact = false }
new Line { name = "bc"; pos = (B, C); color = #22c55e; interact = false }
new Angle { name = "angA"; lines = (ab, ac) }
new Angle { name = "angB"; lines = (ab, bc) }
draw Angle { angle = "angA" }
draw Angle { angle = "angB" }
float adj = 11; float opp = 8;
new UI { type = slider; label = "прилежащий катет AB"; variable = adj; min = 3; max = 11; step = 1; default = 11 }
new UI { type = slider; label = "противолежащий катет CA"; variable = opp; min = 2; max = 9; step = 1; default = 8 }
Update {
  B.pos.x = -6 + adj; C.pos.y = -4 + opp;
  float hyp = sqrt(adj*adj + opp*opp);
  info = "**sin B = CA / BC = " + format(opp,2) + " / " + format(hyp,2) + " = " + format(opp/hyp,3) + "**. Для выбранного угла противолежащий катет находится напротив вершины B. Синус острого угла между 0 и 1.";
}
]
