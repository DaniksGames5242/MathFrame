[
description = "{info}"
field width = 24; field height = 20; camera type = fixed;
float theta = 90; string info = "";
new UI { type = slider; label = "Угол C"; variable = theta; min = 15; max = 165; step = 5; default = 90 }
new Point { name = "C"; pos = (0,-3); dynamic = false; collision = false; text = true("C") }
new Point { name = "A"; pos = (8,-3); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0,2); dynamic = false; collision = false; text = true("B") }
new Line { name = "ab"; pos = (A,B) }
new Line { name = "bc"; pos = (B,C) }
new Line { name = "ca"; pos = (C,A) }
new Figure { name = "triangle"; elements = (ab,bc,ca) }
new Angle { name = "angleC"; lines = (bc,ca) }
draw Angle { angle = "angleC"; measure = false }
Update {
  float r = theta * 0.0174532925199433;
  float x = 5 * cos(r); float y = 5 * sin(r);
  B.pos.x = x; B.pos.y = -3 + y;
  float selected = 89 - 80 * cos(r);
  float c = sqrt((8-x)*(8-x)+y*y);
  float sa = y / c; float sb = 8 * sin(r) / c;
  info = "Угол C: " + format(theta,0) + "°. CA = 8, CB = 5.\n\nКвадрат AB по формуле: " + format(selected,2) + "; по координатам: " + format(c*c,2) + ".\n\nОтношения сторона / синус угла напротив: " + format(5/sa,2) + "; " + format(8/sb,2) + "; " + format(c/sin(r),2) + ". Значения округлены.";
}
]
