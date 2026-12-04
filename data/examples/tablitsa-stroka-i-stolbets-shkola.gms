[
description = "{info}"
field width = 15; field height = 8; camera type = fixed;
string row = "O"; string col = "blue"; string info = "";
float ccount = 4;
float val11 = -1; float recordPending = 0;
new UI { type = select; label = "Строка"; variable = row; options = ("O","M"); labels = ("Оля","Миша"); default = "O" }
new UI { type = select; label = "Столбец"; variable = col; options = ("blue","red"); labels = ("Синие","Красные"); default = "blue" }
new UI { type = slider; label = "Красных карандашей насчитали"; variable = ccount; min = 0; max = 9; step = 1; default = 4 }
new UI { type = button; label = "Записать подсчёт Миши"; action = "recordPending = 1" }
new Point { name = "high"; pos = (-0.5,1.3); dynamic = false; collision = false; active = false }
new Circle { name = "ring"; center = "high"; radius = 0.62; color = #2563eb; dynamic = false; interact = false }
draw Text { name = "head0"; pos = (-0.5,3); text = "Синие"; size = 0.9 }
draw Text { name = "head1"; pos = (4,3); text = "Красные"; size = 0.9 }
draw Text { name = "n0"; pos = (-4.2,1.3); text = "Оля"; size = 0.9 }
draw Text { name = "v00"; pos = (-0.5,1.3); text = "5"; size = 1.0 }
draw Text { name = "v01"; pos = (4,1.3); text = "3"; size = 1.0 }
draw Text { name = "n1"; pos = (-4.2,-0.5); text = "Миша"; size = 0.9 }
draw Text { name = "v10"; pos = (-0.5,-0.5); text = "1"; size = 1.0 }
draw Text { name = "v11"; pos = (4,-0.5); text = cell; size = 1.0 }
draw Text { name = "countnote"; pos = (0,-2.65); text = "Насчитали красных у Миши: " + format(ccount,0); size = 0.78 }
string cell = "—";
Update {
 if(recordPending > 0) { val11 = ccount; row = "M"; col = "red"; recordPending = 0; }
 string whoLabel="Оля"; string columnLabel="Синие"; float n=5;
 if(val11 < 0){cell = "—";} else {cell = format(val11,0);}
 if(col=="red"){columnLabel="Красные"; n=3;}
 if(row=="M"){whoLabel="Миша"; n=1; if(col=="red"){n=val11;}}
 high.pos.x=-0.5; high.pos.y=1.3;
 if(col=="red"){high.pos.x=4;}
 if(row=="M"){high.pos.y=-0.5;}
 info="Строка: "+whoLabel+". Столбец: "+columnLabel+". На пересечении: "+format(n,0)+" карандашей.";
 if(n < 0){info="Строка: Миша. Столбец: Красные. Ячейка пока пустая: число ещё не записали.";}
 info = info + " Подсчитано красных у Миши: " + format(ccount,0) + ".";
}
]
