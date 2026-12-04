[
description = "{info}"
field width = 18; field height = 14; camera type = fixed;
float a = 4; float b = 6; string info = "";
new UI { type = slider; label = "Катет AC"; variable = a; min = 1; max = 10; step = 1; default = 4 }
new UI { type = slider; label = "Катет AB"; variable = b; min = 1; max = 12; step = 1; default = 6 }
new Point { name = "A"; pos = (-6,-5); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0,-5); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (-6,-1); dynamic = false; collision = false; text = true("C") }
new Line { name = "ab"; pos = (A,B) }
new Line { name = "bc"; pos = (B,C) }
new Line { name = "ca"; pos = (C,A) }
new Figure { name = "triangle"; elements = (ab,bc,ca) }
new Angle { name = "right"; lines = (ab,ca) }
new Angle { name = "angleB"; lines = (ab,bc) }
draw Angle { angle = "right"; measure = false }
draw Angle { angle = "angleB" }
Update {
  B.pos.x = -6 + b;
  C.pos.y = -5 + a;
  float c = sqrt(a * a + b * b);
  float sn = a / c; float cs = b / c;
  info = "Противолежащий катет AC: " + format(a,0) + ". Прилежащий катет AB: " + format(b,0) + ". Гипотенуза BC: " + format(c,3) + ".\n\nsin B: " + format(sn,3) + "; cos B: " + format(cs,3) + "; tan B: " + format(a/b,3) + "; cot B: " + format(b/a,3) + ". Значения округлены до тысячных.";
}
]
