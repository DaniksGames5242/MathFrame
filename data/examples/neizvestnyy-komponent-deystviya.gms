[
description = "{info}"
field width = 16; field height = 8; camera type = fixed; drag smoothing = 0;
float n = 5; string op = "add"; string info = "";
Function nums(v) { return format(v,0); }
func total(v) = v + 7;
new UI { type = select; label = "неизвестный компонент"; variable = op; options = ("add", "subLeft", "subRight", "mul", "divLeft", "divRight"); labels = ("слагаемое", "уменьшаемое", "вычитаемое", "множитель", "делимое", "делитель"); default = "add" }
new UI { type = slider; label = "параметр исходного примера"; variable = n; min = 2; max = 10; step = 1; default = 5 }
Update {
  string t = nums(n); string s = nums(total(n)); string k = nums(n*3);
  if (op == "add") { info = "x + 7 = " + s + ". Из суммы вычитаем известное слагаемое: x = " + s + " − 7 = " + t + ". Проверка: " + t + " + 7 = " + s + "."; }
  if (op == "subLeft") { info = "x − 7 = " + t + ". К разности прибавляем вычитаемое: x = " + t + " + 7 = " + s + ". Проверка: " + s + " − 7 = " + t + "."; }
  if (op == "subRight") { info = s + " − x = " + t + ". Из уменьшаемого вычитаем разность: x = " + s + " − " + t + " = 7. Проверка: " + s + " − 7 = " + t + "."; }
  if (op == "mul") { info = "3 · x = " + k + ". Произведение делим на известный множитель: x = " + k + " : 3 = " + t + ". Проверка: 3 · " + t + " = " + k + "."; }
  if (op == "divLeft") { info = "x : 3 = " + t + ". Частное умножаем на делитель: x = " + t + " · 3 = " + k + ". Проверка: " + k + " : 3 = " + t + "."; }
  if (op == "divRight") { info = k + " : x = 3. Делимое делим на частное: x = " + k + " : 3 = " + t + ". Проверка: " + k + " : " + t + " = 3."; }
}
]
