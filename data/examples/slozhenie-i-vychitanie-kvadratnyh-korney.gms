[
description = "{info}"
field width = 12;
field height = 6;
camera type = fixed;
float p = 5; float q = 2;
string first = ""; string second = ""; string result = ""; string info = "";
draw Text { name = "raw"; pos = (0, 1.8); text = first; size = 0.95 }
draw Text { name = "reduced"; pos = (0, 0.15); text = second; size = 0.95 }
draw Text { name = "answer"; pos = (0, -1.5); text = result; size = 0.95 }
new UI { type = slider; label = "Первый коэффициент p"; variable = p; min = 1; max = 6; step = 1; default = 5 }
new UI { type = slider; label = "Второй коэффициент q"; variable = q; min = 1; max = 6; step = 1; default = 2 }
Update {
  first = "√" + format(2*p*p, 0) + " − √" + format(2*q*q, 0);
  second = format(p, 0) + "√2 − " + format(q, 0) + "√2";
  result = "Ответ: " + format(p-q, 0) + "√2";
  if (p == q) { result = "Ответ: 0"; }
  info = "В каждом корне вынесен полный квадрат. Затем вычитаем коэффициенты при одинаковом корне √2. Проверь сначала p = q, потом p < q.";
}
]
