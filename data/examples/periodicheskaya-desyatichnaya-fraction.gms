[
description = "{info}"
field width = 16; field height = 5;
camera type = fixed;
list ns = [3, 7, 9, 11, 13, 17];
float idx = 1; float m = 1; string info = ""; string info2 = "";
draw Text { name = "t1"; pos = (0, 0); text = info2; size = 0.8 }
new UI { type = slider; label = "знаменатель (номер из списка)"; variable = idx; min = 0; max = 5; step = 1; default = 1 }
new UI { type = slider; label = "числитель m"; variable = m; min = 1; max = 16; step = 1; default = 1 }
Update {
  float n = ns[round(idx)];
  if (m > n - 1) { m = n - 1; }
  string digs = ""; float r = m; float stopped = 0;
  repeat (18) {
    if (stopped == 0) {
      float ten = r * 10; float digit = floor(ten / n);
      r = ten - digit * n;
      digs = digs + format(digit, 0);
      if (r == m) { stopped = 1; }
    }
  }
  info2 = format(m, 0) + "/" + format(n, 0) + " = 0,(" + digs + ")";
  info = "**" + info2 + "**. Период " + digs + " найден делением в столбик: когда впервые вернулся исходный остаток " + format(m,0) + ", следующие цифры начали повторяться.";
}
]
