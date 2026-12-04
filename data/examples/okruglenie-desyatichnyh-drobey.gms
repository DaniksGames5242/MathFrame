[
description = "{info}"
field width = 21; field height = 7;
camera type = fixed;
float n = 7049; float decimals = 1; string info = "";
show axes = true; show grid = true;
new Point { name = "A"; pos = (7.049, 0); dynamic = false; collision = false; color = #3b82f6 }
new Point { name = "R"; pos = (7, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "Исходное число (в тысячных)"; variable = n; min = 0; max = 9999; step = 1; default = 7049 }
new UI { type = select; label = "До какого разряда?"; variable = decimals; options = (0,1,2); labels = ("До целых","До десятых","До сотых"); default = 1 }
Update {
  float block = 1000 / pow(10, decimals);
  float old = floor(n / block);
  float first = floor((n - old*block)/(block/10));
  float val = old;
  if (first >= 5) { val = old + 1; }
  A.pos.x = n / 1000; R.pos.x = val*block/1000; R.pos.y = 0.55;
  string rule = "сохраняем"; if(first>=5) { rule = "увеличиваем на один"; }
  info = "Исходное число " + format(n/1000,3) + ". Первая отбрасываемая цифра — " + format(first,0) + "; последний оставляемый разряд " + rule + ". Результат: " + format(val*block/1000,decimals) + ".";
}
]
