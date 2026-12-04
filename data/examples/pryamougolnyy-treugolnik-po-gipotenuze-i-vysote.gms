[
description = "{info}"
field width = 16; field height = 13;
camera type = fixed;
string info = ""; float h = 3; float showC = 1; float showD = 1;
new Point { name = "A"; pos = (-5,-2); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (5,-2); dynamic = false; collision = false; text = true("B") }
new Point { name = "M"; pos = (0,-2); dynamic = false; collision = false; text = true("M") }
new Point { name = "C"; pos = (-4,1); dynamic = false; collision = false; text = true("C"); active = showC > 0 }
new Point { name = "D"; pos = (4,1); dynamic = false; collision = false; text = true("D"); active = showD > 0 }
new Point { name = "H"; pos = (-4,-2); dynamic = false; collision = false }
new Point { name = "Q"; pos = (-7,1); dynamic = false; collision = false }
new Point { name = "R"; pos = (7,1); dynamic = false; collision = false }
new Line { name = "ab"; pos = (A,B); color = #64748b }
new Line { name = "ac"; pos = (A,C); color = #f97316; thickness = 3; active = showC > 0 }
new Line { name = "bc"; pos = (B,C); color = #f97316; thickness = 3; active = showC > 0 }
new Line { name = "ad"; pos = (A,D); color = #14b8a6; thickness = 3; active = showD > 0 }
new Line { name = "bd"; pos = (B,D); color = #14b8a6; thickness = 3; active = showD > 0 }
new Line { name = "ch"; pos = (C,H); color = #f97316; active = showC > 0 }
new Line { name = "par"; pos = (Q,R); color = #64748b }
new Circle { name = "w"; center = M; radius = 5; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "Высота h при AB = 10"; variable = h; min = 0; max = 6; step = 1; default = 3 }
Update {
 Q.pos.y = -2+h; R.pos.y = -2+h;
 showC = 0; showD = 0;
 info = "Высота " + format(h,0) + " больше радиуса 5. Прямая не пересекает окружность, решений нет.";
 if(h==0){info = "Высота 0: прямая совпадает с гипотенузой. Есть пересечения A и B, но невырожденного треугольника нет.";}
 if(h>0 && h<=5){
   float d = sqrt(25-h*h);
   C.pos.x = -d; C.pos.y = -2+h; H.pos.x = -d;
   D.pos.x = d; D.pos.y = -2+h;
   showC = 1;
   info = "Высота 5 равна радиусу: одна точка касания, один равнобедренный прямоугольный треугольник.";
   if(h<5){showD = 1; info = "Высота " + format(h,0) + " меньше радиуса 5. Две зеркальные вершины над AB; расстояния до середины основания по горизонтали: " + format(d,2) + ".";}
 }
}
]
