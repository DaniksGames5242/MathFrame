[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
drag smoothing = 0;
string info = "";
float n = 12; float sz = 3; float mode = 1;
new UI { type = slider; label = "всего предметов"; variable = n; min = 6; max = 24; step = 1; default = 12 }
new UI { type = slider; label = "второе число"; variable = sz; min = 1; max = 6; step = 1; default = 3 }

new UI { type = button; label = "Сколько групп известно"; action = "mode = 1" }
new UI { type = button; label = "По сколько в группе"; action = "mode = 2" }
draw Graph { name = "objects"; graph = "g"; nodeColor = #3b82f6; nodeRadius = 7; labels = false; interactive = false }
draw Graph { name = "rest"; graph = "extra"; nodeColor = #f59e0b; nodeRadius = 7; labels = false; interactive = false }
Update {
  float q = floor(n / sz); float r = n - q * sz;
  float groups = sz; float per = q;
  if (mode == 2) { groups = q; per = sz; }
  g = newGraph(); extra = newGraph();
  float stride = min(0.85, 10 / max(per, 1));
  float space = min(1.05, 7/max(groups,1));
  repeat (groups * per) {
    float row = floor(i / per); float col = i - row * per;
    float x = (col-(per-1)/2)*stride; float y = 3.8-row*space;
    if (per == 1) { float line = floor(i/8); x = (i - 8*line - 3.5) * 1.15; y = 2.7 - line*1.1; }
    addNode(g, "a"+format(i,0), [x, y]);
  }
  repeat (r) { addNode(extra, "b"+format(i,0), [(i-(r-1)/2)*0.85, -4.2]); }

  string way = "**Яблоки: " + format(n,0) + ". Тарелок: " + format(sz,0) + ".** Раскладываем поровну, на каждой по " + format(q,0) + ".";
  if (mode == 2) { way = "**Группы по " + format(sz,0) + ": " + format(q,0) + ".** Столько полных групп можно сделать из " + format(n,0) + " предметов."; }
  if (r == 0) { info = format(n,0) + " : " + format(sz,0) + " = " + format(q,0) + ". " + way + " Остатка нет."; }
  else { info = way + " Остаётся " + format(r,0) + " (оранжевые точки). Проверка: " + format(sz,0) + " × " + format(q,0) + " + " + format(r,0) + " = " + format(n,0) + "."; }
}

]
