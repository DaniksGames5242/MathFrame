[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "P"; pos = (2, 3); dynamic = false; collision = false; text = true("P") }
new Point { name = "Q"; pos = (-2, -3); dynamic = false; collision = false; text = true("Q") }
new Point { name = "T"; pos = (3.6, 5.4); dynamic = false; collision = false; text = true("T") }
new Point { name = "U"; pos = (-3.6, -5.4); dynamic = false; collision = false; text = true("U") }
new Point { name = "A"; pos = (-8, 3); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (8, 3); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (-8, -4.2); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (7, -1.2); dynamic = false; collision = false; text = true("D") }
new Line { name = "ap"; pos = (A, P); color = #3b82f6; interact = false }
new Line { name = "pb"; pos = (P, B); color = #3b82f6; interact = false }
new Line { name = "cq"; pos = (C, Q); color = #3b82f6; interact = false }
new Line { name = "qd"; pos = (Q, D); color = #3b82f6; interact = false }
new Line { name = "tp"; pos = (T, P); color = #f59e0b; interact = false }
new Line { name = "pq"; pos = (P, Q); color = #f59e0b; interact = false }
new Line { name = "qu"; pos = (Q, U); color = #f59e0b; interact = false }
float k = 0.2;
new UI { label = "наклон нижней прямой k"; type = slider; variable = k; min = -0.4; max = 0.4; step = 0.02; default = 0.2 }
new Angle { name = "first"; lines = (tp, pb) }
new Angle { name = "second"; lines = (pq, qd) }
draw Angle { name = "mask1"; angle = "first"; color = #22c55e }
draw Angle { name = "mask2"; angle = "second"; color = #22c55e }
Update {
  C.pos.y = -3 - 6*k; D.pos.y = -3 + 9*k;
  info = "**Соответственные углы.** Каждый расположен над своей прямой и справа от наклонной секущей. ∠TPB = " + format(first.measure,1) + "°, ∠PQD = " + format(second.measure,1) + "°.";
  if (abs(k) < 0.000001) { info = info + " Они равны, потому что прямые параллельны."; } else { info = info + " Прямые не параллельны, поэтому выделенные углы не равны."; }
}
]
