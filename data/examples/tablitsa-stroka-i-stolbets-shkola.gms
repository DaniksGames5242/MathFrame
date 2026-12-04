[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
string row = "O"; string col = "blue"; string info = ""; string l1 = ""; string l2 = ""; string l3 = "";
new UI { type = select; label = "Строка"; variable = row; options = ("O","M","A"); labels = ("Оля","Миша","Аня"); default = "O" }
new UI { type = select; label = "Столбец"; variable = col; options = ("blue","red","green"); labels = ("Синие","Красные","Зелёные"); default = "blue" }
new Point { name = "high"; pos = (-3,1.8); dynamic = false; collision = false; active = false }
new Circle { name = "ring"; center = "high"; radius = 0.62; color = #2563eb; dynamic = false; interact = false }
draw Text { name = "head0"; pos = (-3,3.8); text = "Синие"; size = 0.9 }
draw Text { name = "head1"; pos = (1,3.8); text = "Красные"; size = 0.9 }
draw Text { name = "head2"; pos = (5,3.8); text = "Зелёные"; size = 0.9 }
draw Text { name = "n0"; pos = (-6.2,1.8); text = "Оля"; size = 0.9 }
draw Text { name = "v00"; pos = (-3,1.8); text = "5"; size = 1.0 }
draw Text { name = "v01"; pos = (1,1.8); text = "3"; size = 1.0 }
draw Text { name = "v02"; pos = (5,1.8); text = "2"; size = 1.0 }
draw Text { name = "n1"; pos = (-6.2,0); text = "Миша"; size = 0.9 }
draw Text { name = "v10"; pos = (-3,0); text = "1"; size = 1.0 }
draw Text { name = "v11"; pos = (1,0); text = "6"; size = 1.0 }
draw Text { name = "v12"; pos = (5,0); text = "4"; size = 1.0 }
draw Text { name = "n2"; pos = (-6.2,-1.8); text = "Аня"; size = 0.9 }
draw Text { name = "v20"; pos = (-3,-1.8); text = "2"; size = 1.0 }
draw Text { name = "v21"; pos = (1,-1.8); text = "4"; size = 1.0 }
draw Text { name = "v22"; pos = (5,-1.8); text = "7"; size = 1.0 }
Update {
 string whoLabel="Оля"; string columnLabel="Синие"; float n=5;
 if(col=="red"){columnLabel="Красные"; n=3;}
 if(col=="green"){columnLabel="Зелёные"; n=2;}
 if(row=="M"){whoLabel="Миша"; n=1; if(col=="red"){n=6;} if(col=="green"){n=4;}}
 if(row=="A"){whoLabel="Аня"; n=2; if(col=="red"){n=4;} if(col=="green"){n=7;}}
 high.pos.x=-3; high.pos.y=1.8;
 if(col=="red"){high.pos.x=1;}
 if(col=="green"){high.pos.x=5;}
 if(row=="M"){high.pos.y=0;}
 if(row=="A"){high.pos.y=-1.8;}
 info="Строка: "+whoLabel+". Столбец: "+columnLabel+". На пересечении: "+format(n,0)+" карандашей. На рисунке эта ячейка обведена синим.";
}
]
