[
description = "{info}"
field width = 14; field height = 8; camera type = fixed;
float cnt = 2; string info = ""; string verdict = "";
new UI { type = slider; label = "Сколько кругов в ряду"; variable = cnt; min = 1; max = 4; step = 1; default = 2 }
new Point { name = "P1"; pos = (-4.5,0.5); dynamic = false; collision = false; active = false }
new Point { name = "P2"; pos = (-1.5,0.5); dynamic = false; collision = false; active = false }
new Point { name = "P3"; pos = (1.5,0.5); dynamic = false; collision = false; active = false }
new Point { name = "P4"; pos = (4.5,0.5); dynamic = false; collision = false; active = false }
new Circle { name = "g1"; center = "P1"; radius = 0.9; color = #2563eb; dynamic = false; interact = false; active = cnt >= 1 }
new Circle { name = "g2"; center = "P2"; radius = 0.9; color = #2563eb; dynamic = false; interact = false; active = cnt >= 2 }
new Circle { name = "g3"; center = "P3"; radius = 0.9; color = #2563eb; dynamic = false; interact = false; active = cnt >= 3 }
new Circle { name = "g4"; center = "P4"; radius = 0.9; color = #2563eb; dynamic = false; interact = false; active = cnt >= 4 }
draw Text { name = "quote"; pos = (0,2.4); text = "«На рисунке три круга»"; size = 1.0 }
draw Text { name = "reason"; pos = (0,-2); text = verdict; size = 0.9 }
Update {
 verdict = "На рисунке " + format(cnt,0) + ". Трёх кругов нет.";
 if(cnt == 3){verdict = "На рисунке 3. Кругов ровно три.";}
 info = "Предложение: «На рисунке три круга». Оно неверно: " + verdict;
 if(cnt == 3){info = "Предложение: «На рисунке три круга». Оно верно: " + verdict;}
}
]
