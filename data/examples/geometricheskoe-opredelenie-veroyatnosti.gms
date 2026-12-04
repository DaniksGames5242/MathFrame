[
description = "{info}"
field width = 16; field height = 11;
camera type = fixed;
string mode = "line"; float d = 4; float old = -1; string prev = ""; string info = "";
draw Graph { name = "outline"; graph = "g"; nodeRadius = 0; edgeWidth = 3; labels = false; interactive = false }
draw Graph { name = "target"; graph = "h"; nodeRadius = 0; edgeWidth = 7; labels = false; interactive = false }
draw Region { name = "fill"; f = "zone"; op = "<"; level = 0; color = #3b82f6; opacity = 0.32; quality = 3 }
new UI { type = select; label = "Где выбираем точку?"; variable = mode; options = ("line", "arc", "area"); labels = ("На отрезке", "На полуокружности", "В прямоугольнике"); default = "line" }
new UI { type = slider; label = "Граница выделенной части"; variable = d; min = 0; max = 12; step = 0.5; default = 4 }
func zone(x, y) = mode == "area" && d > 0 ? max(max(-6 - x, x + 6 - d), abs(y) - 2) : 1;
Update {
  if (mode != prev || abs(d - old) > 0.0001) {
    g = newGraph(); h = newGraph();
    if (mode == "line") {
      addNode(g, "l", [-6,0]); addNode(g, "r", [6,0]); addEdge(g, "l","r");
      if (d > 0) { addNode(h, "a", [-6,0]); addNode(h, "b", [-6+d,0]); addEdge(h, "a","b",1,"#3478ed"); }
      info = "Отрезок: длина выбранной части " + format(d,1) + " из 12. P = " + format(d,1) + "/12 = " + format(d/12,3) + ".";
    }
    if (mode == "arc") {
      repeat (49) {
        float th = pi * i / 48;
        string k = "a" + format(i,0);
        addNode(g,k,[6*cos(th),-2+6*sin(th)]);
        if (i > 0) { addEdge(g,"a"+format(i-1,0),k); }
        if (i <= 4*d && d > 0) {
          addNode(h,k,[6*cos(th),-2+6*sin(th)]);
          if (i > 0) { addEdge(h,"a"+format(i-1,0),k,1,"#3478ed"); }
        }
      }
      info = "Полуокружность: выделенная дуга стягивает угол " + format(15*d,1) + "° из 180°. Радиус один и тот же, поэтому отношение длин дуг равно отношению углов. P = " + format(15*d,1) + "/180 = " + format(d/12,3) + ".";
    }
    if (mode == "area") {
      addNode(g,"a",[-6,-2]); addNode(g,"b",[6,-2]); addNode(g,"c",[6,2]); addNode(g,"d",[-6,2]);
      addEdge(g,"a","b"); addEdge(g,"b","c"); addEdge(g,"c","d"); addEdge(g,"d","a");
      info = "Прямоугольник: площадь выделенной части " + format(d,1) + " × 4 = " + format(4*d,1) + ", площадь всей фигуры 12 × 4 = 48. P = " + format(4*d,1) + "/48 = " + format(d/12,3) + ".";
    }
    info = info + " Точку выбирают равномерно.";
    prev = mode; old = d;
  }
}
]
