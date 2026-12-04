[
description = "{info}"
field width = 16; field height = 8;
camera type = fixed;
float N = 234567891; string info = ""; float mln = 0; float tys = 0; float ed = 0;
draw Text { name = "t1"; text = sm; pos = (-4.5, 0); size = 1.6; color = #3b82f6 }
draw Text { name = "t2"; text = st; pos = (0, 0); size = 1.6; color = #f59e0b }
draw Text { name = "t3"; text = se; pos = (4.5, 0); size = 1.6; color = #22c55e }
draw Text { name = "l1"; text = "класс млн."; pos = (-4.5, -1.6); size = 0.8 }
draw Text { name = "l2"; text = "класс тыс."; pos = (0, -1.6); size = 0.8 }
draw Text { name = "l3"; text = "класс ед."; pos = (4.5, -1.6); size = 0.8 }
new UI { type = slider; label = "число N"; variable = N; min = 0; max = 999999999; step = 1; default = 234567891 }
string sm = ""; string st = ""; string se = "";
Function pad3(x) { if (x < 10) { return "00" + format(x,0); } if (x < 100) { return "0" + format(x,0); } return format(x,0); }
Update {
  float n = round(N);
  mln = floor(n / 1000000); tys = floor((n - mln * 1000000) / 1000); ed = n - mln * 1000000 - tys * 1000;
  sm = ""; st = ""; se = format(ed,0);
  if (tys > 0) { st = format(tys,0); se = pad3(ed); }
  if (mln > 0) { sm = format(mln,0); st = pad3(tys); se = pad3(ed); }
  string group = se;
  if (st != "") { group = st + " | " + group; }
  if (sm != "") { group = sm + " | " + group; }
  info = "Запись по классам: " + group + ". В каждом внутреннем классе три цифры, включая нули.";
}
]
