[
description = "{info}"
field width = 15; field height = 9;
camera type = fixed;
string info = ""; float state = 0;
new Point { name = "A"; pos = (-4, -2); dynamic = false; collision = false }
new Point { name = "B"; pos = (4, -2); dynamic = false; collision = false }
new Point { name = "P"; pos = (0, 2); dynamic = false; collision = false; text = true("P") }
new Point { name = "Q"; pos = (0, -2); dynamic = false; collision = false; text = true("Q") }
new Point { name = "R"; pos = (0, -2); dynamic = false; collision = false; text = true("R"); active = state == 1 }
new Point { name = "S"; pos = (0, 4); dynamic = false; collision = false }
new Point { name = "T"; pos = (0, 4); dynamic = false; collision = false }
new Line { name = "base"; pos = (A, B); color = #64748b }
new Line { name = "first"; pos = (Q, S); color = #3b82f6 }
new Line { name = "second"; pos = (R, T); color = #f97316; active = state == 1 }
new UI { type = button; label = "Совпадающие прямые"; action = "state = 0" }
new UI { type = button; label = "Допустить вторую прямую"; action = "state = 1" }
Update {
  R.pos.x = Q.pos.x; T.pos.x = S.pos.x;
  info = "Первая прямая через P перпендикулярна основанию: угол 90°.";
  if (state == 1) {
    R.pos.x = 3; T.pos.x = -1.5;
    info = "Разные прямые через P: угол второй с основанием ≈ 53°. Два прямых угла невозможны: вместе они уже дали бы 180°, но угол при P положителен.";
  }
}
]
