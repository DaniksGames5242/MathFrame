[
description = "{info}"

field width = 16;
field height = 10;
camera type = fixed;

// ---- Три распределения на общей оси: X, Y = aX + b и X + Y (разные способы связать величины).
// Столбики — вероятности, оранжевая черта — математическое ожидание, зелёный отрезок с засечками — [E − σ; E + σ]. ----
draw Graph { name = "gBars"; graph = "gb"; edgeColor = #3b82f6; edgeWidth = 14; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 10 }
draw Graph { name = "gMarks"; graph = "gm"; edgeWidth = 2.5; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 12 }
draw Graph { name = "gAx"; graph = "gx"; edgeColor = #6b7280; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 5 }
draw Text { name = "t1"; pos = (-7.7, 3.7); text = "X:  E = " + format(ex, 2) + ",  D = " + format(dx, 2) + ",  σ = " + format(sqrt(dx), 2); size = 0.95; align = left }
draw Text { name = "t2"; pos = (-7.7, 0.5); text = "aX + b:  E = " + format(a * ex + b, 2) + ",  D = " + format(a * a * dx, 2) + ",  σ = " + format(abs(a) * sqrt(dx), 2); size = 0.95; align = left }
draw Text { name = "t3"; pos = (-7.7, -2.7); text = "X + Y:  E = " + format(ez, 2) + ",  D = " + format(dz, 2) + ",  σ = " + format(sqrt(dz), 2); size = 0.95; align = left }
draw Text { name = "tk0"; pos = (vx(0), -4.6); text = "0"; size = 0.8; color = #6b7280 }
draw Text { name = "tk1"; pos = (vx(10), -4.6); text = "10"; size = 0.8; color = #6b7280 }
draw Text { name = "tk2"; pos = (vx(-10), -4.6); text = "−10"; size = 0.8; color = #6b7280 }
draw Text { name = "tk3"; pos = (vx(20), -4.6); text = "20"; size = 0.8; color = #6b7280 }

new UI { name = "sD"; type = select; label = "X"; variable = dist; options = ("die", "coin", "skew"); labels = ("кость 1…6", "0 или 5 с вероятностью ½", "перекошенная кость"); default = "die" }
new UI { name = "sA"; type = slider; label = "a"; variable = a; min = -2; max = 3; step = 0.5; default = 2 }
new UI { name = "sB"; type = slider; label = "b"; variable = b; min = -5; max = 5; step = 1; default = -3 }
new UI {name = "sLink"; type = select; label = "Связь X и второй величины"; variable = joint; options = ("ind", "same", "opposite"); labels = ("Независимая копия", "Та же величина X", "Противоположная величина −X"); default = "ind"}

// ---- Логика ----
string dist = "die"; string joint = "ind"; float a = 2; float b = -3;
float key = -1;
float ex = 0; float dx = 0; float ez = 0; float dz = 0;
list v = (1, 2, 3, 4, 5, 6); list pr = (0, 0, 0, 0, 0, 0);
string info = "";

Function vx(t) { return -7.5 + 15 * (t + 13) / 36; }
Function bar(k, x, y0, h, cl) { addNode(gb, "a" + k, [vx(x), y0]); addNode(gb, "b" + k, [vx(x), y0 + h]); addEdge(gb, "a" + k, "b" + k, 1, cl); return 0; }
Function mark(k, y0, e, s) {
  addNode(gm, "e1" + k, [vx(e), y0]); addNode(gm, "e2" + k, [vx(e), y0 + 2.3]); addEdge(gm, "e1" + k, "e2" + k, 1, "#f59e0b");
  float ys = y0 - 0.3;
  addNode(gm, "s1" + k, [vx(e - s), ys]); addNode(gm, "s2" + k, [vx(e + s), ys]); addEdge(gm, "s1" + k, "s2" + k, 1, "#22c55e");
  addNode(gm, "p1" + k, [vx(e - s), ys - 0.15]); addNode(gm, "q1" + k, [vx(e - s), ys + 0.15]); addEdge(gm, "p1" + k, "q1" + k, 1, "#22c55e");
  addNode(gm, "p2" + k, [vx(e + s), ys - 0.15]); addNode(gm, "q2" + k, [vx(e + s), ys + 0.15]); addEdge(gm, "p2" + k, "q2" + k, 1, "#22c55e");
  addNode(gx, "x1" + k, [-7.5, y0]); addNode(gx, "x2" + k, [7.5, y0]); addEdge(gx, "x1" + k, "x2" + k);
  return 0;
}

Function sumMass(t) {
  if (joint == "opposite") { if (t == 0) { return 1; } return 0; }
  float q = 0;
  if (joint == "same") { repeat (6) { if (v[i] * 2 == t) { q = q + pr[i]; } } return q; }
  repeat (6) { float j = i; repeat (6) { if (v[j] + v[i] == t) { q = q + pr[j] * pr[i]; } } }
  return q;
}
Update {
  if (dist == "die") { repeat (6) { v[i] = i + 1; pr[i] = 1 / 6; } }
  if (dist == "coin") { repeat (6) { v[i] = 0; pr[i] = 0; } v[0] = 0; pr[0] = 0.5; v[1] = 5; pr[1] = 0.5; }
  if (dist == "skew") { repeat (6) { v[i] = i + 1; } pr[0] = 0.4; pr[1] = 0.25; pr[2] = 0.15; pr[3] = 0.1; pr[4] = 0.06; pr[5] = 0.04; }
  float k2 = a * 100 + b;
  if (dist == "coin") { k2 = k2 + 0.3; } if (dist == "skew") { k2 = k2 + 0.6; }
  if (joint == "same") { k2 = k2 + 0.07; }
  if (joint == "opposite") { k2 = k2 + 0.14; }
  if (k2 != key) {
    ex = 0; float e2 = 0;
    repeat (6) { ex = ex + v[i] * pr[i]; e2 = e2 + v[i] * v[i] * pr[i]; }
    dx = e2 - ex * ex;
    gb = newGraph(); gm = newGraph(); gx = newGraph();
    float mp = 0; repeat (6) { mp = max(mp, pr[i]); }
    float H = 1.9 / mp;
    float mz = 0; repeat (13) { mz = max(mz, sumMass(i)); }
    repeat (6) { if (pr[i] > 0) { bar("x" + format(i, 0), v[i], 1.6, H * pr[i], "#3b82f6"); if (a != 0) { bar("y" + format(i, 0), a * v[i] + b, -1.6, H * pr[i], "#3b82f6"); } } }
    if (a == 0) { bar("y0", b, -1.6, 1.9, "#3b82f6"); }
    string cl = "#3b82f6";
    if (joint == "same") { cl = "#be123c"; }
    if (joint == "opposite") { cl = "#0f766e"; }
    repeat (13) { float t = i; float q = sumMass(t); if (q > 0) { bar("z" + format(t, 0), t, -4.1, 1.9 * q / mz, cl); } }
    ez = 2 * ex; dz = 2 * dx;
    if (joint == "same") { dz = 4 * dx; }
    if (joint == "opposite") { ez = 0; dz = 0; }
    mark("x", 1.6, ex, sqrt(dx)); mark("y", -1.6, a * ex + b, abs(a) * sqrt(dx)); mark("z", -4.1, ez, sqrt(dz));
    key = k2;
  }
  info = "**Свойства математического ожидания и дисперсии:** E(aX + b) = a·E X + b; D(aX + b) = a²·D X — сдвиг на b не меняет разброс, растяжение в a раз увеличивает дисперсию в a² раз (а σ — в |a| раз); D X = E X² − (E X)² ≥ 0, D X = 0 только для константы; для **независимых** X и Y: E(X + Y) = E X + E Y и D(X + Y) = D X + D Y.\n\nВерхняя и средняя панели сравнивают X и aX+b. Нижняя сравнивает способы связи X и Y.";
  string jt = "Независимая копия"; if (joint == "same") { jt = "Та же величина X"; } if (joint == "opposite") { jt = "Противоположная величина −X"; }
  info = info + "\n" + jt + ": D(X) = " + format(dx, 2) + ", E(X + Y) = " + format(ez, 2) + ", D(X + Y) = " + format(dz, 2) + ".";
}
]
