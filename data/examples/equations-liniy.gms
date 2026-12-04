[
description = "{info}"

field width = 20;
field height = 12;
camera type = fixed;
show grid = true;
show axes = true;

// ---- Прямая Ax + By + C = 0 — общее уравнение линии первой степени. Точка L0 —
// ближайшая к началу координат точка прямой (её координаты пересчитываются в Update
// по формуле проекции), L1, L2 — концы отрезка, которым прямая рисуется через всё
// поле в направлении вектора (−B, A), перпендикулярного нормали (A, B). ----
new Point { name = "L1"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Point { name = "L2"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Line { name = "ln"; pos = (L1, L2); interact = false }

// ---- Пробная точка M: перетаскивается свободно, проверяется, лежит ли она на прямой.
// Зелёная отметка R появляется поверх M, когда M лежит на прямой (расстояние ~0). ----
new Point { name = "M"; pos = (4, 3); text = true("M"); pauseOnDrag = false }
new Point { name = "R"; pos = (0, 0); dynamic = false; collision = false; color = #22c55e; active = false }

new UI { name = "sA"; type = slider; label = "A"; variable = A; min = -3; max = 3; step = 0.1; default = 1 }
new UI { name = "sB"; type = slider; label = "B"; variable = B; min = -3; max = 3; step = 0.1; default = 1 }
new UI { name = "sC"; type = slider; label = "C"; variable = C; min = -6; max = 6; step = 0.2; default = -3 }

// ---- Логика ----
float A = 1; float B = 1; float C = -3;
string info = "";

Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }

new UI { name = "btnNone"; type = button; label = "Нет решений"; action = "A = 0; B = 0; C = -3" }
new UI { name = "btnAll"; type = button; label = "Вся плоскость"; action = "A = 0; B = 0; C = 0" }
new UI { name = "btnLine"; type = button; label = "Точка на прямой"; action = "A = 1; B = 1; C = -3; M.pos.x = 1; M.pos.y = 2" }
Update {
  float n2 = A*A+B*B;
  if (n2 < 0.000000000001) {
    L1.pos.x = 0; L1.pos.y = 0; L2.pos.x = 0; L2.pos.y = 0; R.active = false;
    if (abs(C) < 0.000000001) { info = "**0 = 0.** Подходят все точки плоскости: это не одна прямая."; }
    else { info = "**" + num(C,1) + " = 0.** Решений нет: ни одна точка не удовлетворяет условию."; }
  } else {
    float px = -A*C/n2; float py = -B*C/n2;
    float dl = sqrt(n2); float dx = -B/dl; float dy = A/dl;
    float k = fieldMaxX+fieldMaxY+4;
    L1.pos.x = px-dx*k; L1.pos.y = py-dy*k;
    L2.pos.x = px+dx*k; L2.pos.y = py+dy*k;
    float v = A*M.pos.x+B*M.pos.y+C; float dist = abs(v)/dl;
    R.pos.x = M.pos.x; R.pos.y = M.pos.y; R.active = dist < 0.00000001;
    string eqB = " + " + num(B,1) + "y"; if (B < 0) { eqB = " − " + num(-B,1) + "y"; }
    string eqC = " + " + num(C,1); if (C < 0) { eqC = " − " + num(-C,1); }
    string status = "точка не лежит на прямой.";
    if (dist < 0.00000001) { status = "точка лежит на прямой с точностью вычислений."; }
    else if (dist < 0.15) { status = "точка близка к прямой, но не лежит на ней."; }
    info = "**Уравнение прямой:** " + num(A,1) + "x" + eqB + eqC + " = 0. После подстановки M левая часть равна " + num(v,3) + "; расстояние до прямой " + format(dist,3) + " — " + status;
  }
}
]
