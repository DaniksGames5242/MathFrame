[
description = "{info}"
field width = 21; field height = 8; camera type = fixed;
string group = "aab"; string row = ""; string next = ""; string info = ""; float n = 7; float period = 3;
new UI { type = select; label = "Повторяемая группа"; variable = group; options = ("aab","ab","abb"); labels = ("Круг, круг, квадрат", "Круг, квадрат", "Круг, квадрат, квадрат"); default = "aab" }
new UI { type = slider; label = "Сколько фигур показать"; variable = n; min = 3; max = 12; step = 1; default = 7 }
draw Text { name = "patternRow"; pos = (0,0.5); text = row; size = 1.15 }
Update {
  period = 3;
  if (group == "ab") { period = 2; }
  row = "";
  repeat(12) {
    if (i < n) {
      float cell = i % period;
      string symbol = "■";
      if (cell == 0 || (group == "aab" && cell == 1)) { symbol = "●"; }
      if (i > 0) { row = row + " "; }
      if (i > 0 && cell == 0) { row = row + "| "; }
      row = row + symbol;
    }
  }
  float nextCell = n % period;
  next = "квадрат";
  if (nextCell == 0 || (group == "aab" && nextCell == 1)) { next = "круг"; }
  info = "Группа из " + format(period,0) + " фигур. Показано " + format(n,0) + ": " + row + ". Следующая фигура: " + next + ". Вертикальная черта отмечает границу группы.";
}
]
