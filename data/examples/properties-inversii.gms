
[
description = "{info}"
field width = 16;
field height = 10;
camera type = fixed;
string info = ""; float omegaR = sqrt(6);
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O"); color = #94a3b8 }
new Circle { name = "omega"; center = O; radius = omegaR; interact = false; color = #94a3b8; thickness = 1 }

int mode = 0; float s = sqrt(3);
new Point { name = "M"; pos = (4, 0); dynamic = false; collision = false; text = true("M"); color = #f59e0b }
new Point { name = "P"; pos = (1.5, 0); dynamic = false; collision = false; text = true("M′"); color = #2563eb }
new Point { name = "S"; pos = (3, 0); dynamic = false; collision = false; active = mode == 2; text = true("S"); color = #f59e0b }
new Circle { name = "orth"; center = S; radius = s; interact = false; active = mode == 2; color = #ea580c; thickness = 3 }
new Point { name = "U"; pos = (1.7, 0.3); dynamic = false; collision = false; active = false }
new Point { name = "V"; pos = (1.5, 0); dynamic = false; collision = false; active = false }
new Point { name = "W"; pos = (3.3, 0.3); dynamic = false; collision = false; active = false }
new Point { name = "X"; pos = (3.5, 0); dynamic = false; collision = false; active = false }
new Line { name = "dir1"; pos = (M, U); interact = false; active = mode == 1; color = #f59e0b; thickness = 2 }
new Line { name = "dir2"; pos = (M, V); interact = false; active = mode == 1; color = #f59e0b; thickness = 2 }
new Line { name = "im1"; pos = (P, W); interact = false; active = mode == 1; color = #2563eb; thickness = 2 }
new Line { name = "im2"; pos = (P, X); interact = false; active = mode == 1; color = #2563eb; thickness = 2 }
draw Vector { name = "arrA"; edge = "dir1"; pos = 1; color = #d97706; thickness = 2 }
draw Vector { name = "arrB"; edge = "dir2"; pos = 1; color = #d97706; thickness = 2 }
draw Vector { name = "arrC"; edge = "im1"; pos = 1; color = #7c3aed; thickness = 2 }
draw Vector { name = "arrD"; edge = "im2"; pos = 1; color = #7c3aed; thickness = 2 }
new Claster { name = "angleArr"; elements = (arrA, arrB, arrC, arrD); active = false }
new UI { type = button; label = "Двойная инверсия"; action = "mode = 0; angleArr.active = false" }
new UI { type = button; label = "Угол касательных"; action = "mode = 1; angleArr.active = true" }
new UI { type = button; label = "Ортогональная окружность"; action = "mode = 2; angleArr.active = false" }
Update {
 if (mode == 0) {
   M.pos.x = 4; M.pos.y = 0; P.pos.x = 6 / 4; P.pos.y = 0;
   info = "Двойная инверсия: 4 → 1,5 → 4. Повторное применение возвращает M.";
 }
 if (mode == 1) {
   M.pos.x = 2; M.pos.y = 0; P.pos.x = 3; P.pos.y = 0;
   info = "Касательные: направления (−1, 0) и (−1, 1) переходят в (1, 0) и (1, 1). Угол 45° сохраняется, ориентация меняется.";
 }
 if (mode == 2) {
   M.pos.x = 3; M.pos.y = s;
   float d2 = M.pos.x * M.pos.x + M.pos.y * M.pos.y;
   P.pos.x = 6 * M.pos.x / d2; P.pos.y = 6 * M.pos.y / d2;
   float sp = sqrt((P.pos.x - 3) ^ 2 + P.pos.y ^ 2);
   info = "Ортогональная окружность: OS² = 9 = 6 + 3; SM = SM′ = " + format(sp, 2) + ". Окружность целиком переходит в себя.";
 }
}

]
