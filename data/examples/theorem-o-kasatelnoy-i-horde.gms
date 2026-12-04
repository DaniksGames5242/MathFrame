[
description = "{info}"
field width = 14; field height = 10;
camera type = fixed;
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; size = 0.4 }
new Circle { name = "w"; center = O; radius = 3 }
new Point { name = "T"; circle = "w"; t = 0.02; text = true("T"); pauseOnDrag = false; color = #f59e0b }
new Point { name = "A"; circle = "w"; t = 0.4; text = true("A"); pauseOnDrag = false }
float tx = 0; float ty = 0; float startArc = 0; float sweepArc = 0; string info = "";
new Curve { name = "chosenArc"; type = parametric; x = "3 * cos(startArc - t * sweepArc)"; y = "3 * sin(startArc - t * sweepArc)"; segments = 120; color = #22c55e; thickness = 3 }
new Point { name = "L1"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Point { name = "L2"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Line { name = "ta"; pos = (T, A); color = #f59e0b; thickness = 3 }
new Line { name = "tang"; pos = (T, L2); color = #3b82f6; thickness = 3 }
new Angle { name = "ang"; lines = (tang, ta) }
draw Angle { name = "arc"; angle = "ang"; measure = false }
float shapePreset = 0;
new UI { type = button; label = "Выбрать угол 135°"; action = "shapePreset = 1" }
Update {
  if (shapePreset > 0) { T.pos.x = 3; T.pos.y = 0; A.pos.x = 0; A.pos.y = 3; T.t = 0; A.t = 0.25; shapePreset = 0; }
  tx = T.pos.x / 3; ty = T.pos.y / 3;
  L1.pos.x = T.pos.x + 7 * (-ty); L1.pos.y = T.pos.y + 7 * tx; L2.pos.x = T.pos.x - 7 * (-ty); L2.pos.y = T.pos.y - 7 * tx;
  startArc = atan2(T.pos.y,T.pos.x); sweepArc = startArc - atan2(A.pos.y,A.pos.x); if (sweepArc < 0) { sweepArc = sweepArc + 2*pi; }
  if (sweepArc < 0.000001) { info = "**Хорда выродилась:** её концы совпали."; return; }
  float u = ang.measure; float duga = sweepArc * 180/pi;
  info = "**Теорема о касательной и хорде:** угол между касательной в точке T и хордой TA равен половине угловой меры дуги TA, заключённой между ними.\n\nУгол между касательной и хордой = " + format(u, 1) + "°, соответствующая дуга TA = " + format(duga, 1) + "° — ровно вдвое больше. Этот угол равен любому вписанному углу, опирающемуся на ту же дугу.";
}
]
