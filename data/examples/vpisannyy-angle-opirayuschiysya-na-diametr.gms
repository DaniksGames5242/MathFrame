[
description = "{info}"
field width = 14; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 3.5 }
new Point { name = "A"; pos = (-3.5, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (3.5, 0); dynamic = false; collision = false; text = true("B") }
new Line { name = "ab"; pos = (A, B); color = #f59e0b }
new Point { name = "P"; circle = "c"; t = 0.2; text = true("P"); pauseOnDrag = false; collideWithPoints = false }
new Line { name = "pa"; pos = (P, A) }
new Line { name = "pb"; pos = (P, B) }
new Angle { name = "ang"; lines = (pa, pb) }
draw Angle { name = "da"; angle = "ang"; color = #3b82f6 }
Update {
  if (pa.length < 0.12 || pb.length < 0.12) { info = "P совпала или почти совпала с концом диаметра. Отодвиньте её: для угла нужны три разные точки."; }
  else { info = "AB (оранжевая) — диаметр окружности, P — точка окружности, отличная от A и B. Вписанный угол ∠APB, опирающийся на диаметр, равен " + format(ang.measure, 1) + "° — прямой угол, при любом допустимом положении P.\n\nЭто следует из того, что дуга AB между концами диаметра равна 180°, а вписанный угол равен половине дуги, на которую опирается: 180° / 2 = 90°. Длины катетов: AP = " + format(pa.length,2) + ", BP = " + format(pb.length,2) + "."; }
}
]
