[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed;
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; size = 0.4 }
new Circle { name = "w"; center = O; radius = 4 }
new Point { name = "A"; circle = "w"; t = 0.05; text = true("A"); pauseOnDrag = false }
new Point { name = "B"; circle = "w"; t = 0.35; text = true("B"); pauseOnDrag = false }
new Line { name = "ab"; pos = (A, B); color = #3b82f6; thickness = 3 }
float angA = 0; float angB = 0; float sweep = 0; string info = "";
new Curve { name = "arc"; type = parametric; x = "4 * cos(angA + t * sweep)"; y = "4 * sin(angA + t * sweep)"; segments = 200; color = #3b82f6; thickness = 3 }
float shapePreset = 0;
new UI { type = button; label = "Выбрать большую дугу 270°"; action = "shapePreset = 1" }
Update {
  if (shapePreset > 0) { A.pos.x = 4; A.pos.y = 0; B.pos.x = 0; B.pos.y = -4; A.t = 0; B.t = 0.75; shapePreset = 0; }
  angA = atan2(A.pos.y, A.pos.x); angB = atan2(B.pos.y, B.pos.x);
  sweep = angB - angA; if (sweep < 0) { sweep = sweep + 2 * pi; }
  float deg = sweep * 180 / pi; float Ssec = sweep * 16 / 2; float Stri = 16 * sin(sweep) / 2; float S = Ssec - Stri;
  string vid = "малый"; if (deg > 180) { vid = "большой"; }
  info = "**Сегмент** — часть круга радиуса r = 4, отсекаемая хордой AB вместе с дугой AB, которую эта хорда стягивает (сегмент " + vid + ", по выбранной дуге " + format(deg, 1) + "°).\n\nПлощадь сегмента S = ";
  if (deg > 180) { info = info + "S большого сектора + S△ = " + format(Ssec, 2) + " + " + format(abs(Stri), 2) + " ≈ " + format(S, 2) + "."; }
  else { info = info + "S малого сектора − S△ = " + format(Ssec, 2) + " − " + format(abs(Stri), 2) + " ≈ " + format(S, 2) + "."; }
}
]
