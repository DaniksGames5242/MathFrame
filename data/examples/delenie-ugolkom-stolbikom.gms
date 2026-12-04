[
description = "{info}"
field width = 19; field height = 10; camera type = fixed;
float a = 137; float b = 6; string info = ""; string top = ""; string mid = ""; string low = "";
new UI { type = slider; label = "Делимое"; variable = a; min = 100; max = 999; step = 1; default = 137 }
new UI { type = slider; label = "Делитель"; variable = b; min = 1; max = 9; step = 1; default = 6 }
draw Text { name = "q0"; pos = (0,2.5); text = top; size = 1.0; color = #3b82f6 }
draw Text { name = "q1"; pos = (0,0); text = mid; size = 1.0; color = #f59e0b }
draw Text { name = "q2"; pos = (0,-2.5); text = low; size = 1.0; color = #22c55e }
Update {
  float h=floor(a/100); float t=floor(a/10)%10; float u=a%10;
  float qh=floor(h/b); float r1=h-qh*b; float t2=r1*10+t;
  float qt=floor(t2/b); float r2=t2-qt*b; float t3=r2*10+u;
  float qu=floor(t3/b); float r=t3-qu*b;
  float q=qh*100+qt*10+qu;
  top = "Сотни: " + format(h,0) + " → " + format(qh,0) + " (ост. " + format(r1,0) + ")";
  mid = "Десятки: " + format(t2,0) + " → " + format(qt,0) + " (ост. " + format(r2,0) + ")";
  low = "Единицы: " + format(t3,0) + " → " + format(qu,0) + " (ост. " + format(r,0) + ")";
  info = format(a,0) + " : " + format(b,0) + ": частное " + format(q,0) + ", остаток " + format(r,0) + ". " + top + ". " + mid + ". " + low + ". Проверка: " + format(b,0) + " × " + format(q,0) + " + " + format(r,0) + " = " + format(a,0) + ".";
}
]
