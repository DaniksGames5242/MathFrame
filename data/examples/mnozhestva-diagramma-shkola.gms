[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
string mode = "both"; string key = ""; string info = "";
new Point { name = "A"; pos = (-2, 0); active = false; collision = false }
new Point { name = "B"; pos = (2, 0); active = false; collision = false }
new Circle { name = "cA"; center = A; radius = 3.2; color = #3b82f6 }
new Circle { name = "cB"; center = B; radius = 3.2; color = #208b84 }
draw Text { pos = (-3, 3.8); text = "A"; }
draw Text { pos = (3, 3.8); text = "B"; }
draw Graph { name = "nodes"; graph = "g"; nodeRadius = 13; labels = true; interactive = false; showWeights = false }
draw Graph { name = "marked"; graph = "hi"; nodeRadius = 13; labels = true; interactive = false; showWeights = false; nodeColor = #dc7608 }
new UI { type = select; label = "Показать"; variable = mode; options = ("both", "any", "outside", "a"); labels = ("В обоих множествах", "Хотя бы в одном", "Вне обоих", "Только принадлежность A"); default = "both" }
Function element(id, x, y, selected) { if (selected) { addNode(hi, id, [x, y], id); } else { addNode(g, id, [x, y], id); } }
Update {
  if (mode != key) {
    g = newGraph(); hi = newGraph();
    element("1", -3.4, -0.5, mode == "a" || mode == "any");
    element("2", -2.6, 1.2, mode == "a" || mode == "any");
    element("3", 0, 0.6, mode == "a" || mode == "any" || mode == "both");
    element("4", 3.4, 0.3, mode == "any");
    element("5", 5.9, -1.5, mode == "outside");
    element("6", -6, 1, mode == "outside");
    if (mode == "both") { info = "В обоих кругах только элемент 3. Пересечение: {3}."; }
    if (mode == "any") { info = "В хотя бы одном круге элементы 1, 2, 3 и 4. Объединение: {1, 2, 3, 4}; общий элемент 3 учтён один раз."; }
    if (mode == "outside") { info = "Вне обоих кругов элементы 5 и 6. Они входят в рассматриваемый набор, но не принадлежат ни A, ни B."; }
    if (mode == "a") { info = "В круге A элементы 1, 2 и 3. Элемент 3 лежит также в B, поэтому он остаётся выделенным. 4, 5 и 6 не принадлежат A."; }
    key = mode;
  }
}
]
