[
description="{info}";field width=16;field height=13;camera type=fixed;
string info="";float dx=0;float h=4;
new Point{name="A";pos=(-4,-2);dynamic=false;collision=false;text=true("A")}
new Point{name="B";pos=(2,-2);dynamic=false;collision=false;text=true("B")}
new Point{name="C";pos=(4,2);dynamic=false;collision=false;text=true("C")}
new Point{name="D";pos=(-2,2);dynamic=false;collision=false;text=true("D")}
new Point{name="P";pos=(0,0);dynamic=false;collision=false;color=#f97316;text=true("M")}
new Point{name="Q";pos=(0,0);dynamic=false;collision=false;active=dx!=0;color=#14b8a6;text=true("N")}
new Line{name="aa";pos=(A,B);color=#64748b}
new Line{name="bb";pos=(B,C);color=#64748b}
new Line{name="cc";pos=(C,D);color=#64748b}
new Line{name="dd";pos=(D,A);color=#64748b}
new Line{name="diag1";pos=(A,C);color=#f97316;thickness=3}
new Line{name="diag2";pos=(B,D);color=#14b8a6;thickness=3}
new UI{type=slider;label="Горизонтальный сдвиг C";variable=dx;min=-2;max=2;step=1;default=0}
new UI{type=button;label="Сделать высоту 0";action="h=0"}
new UI{type=button;label="Вернуть высоту 4";action="h=4"}
Update{
C.pos.x=4+dx;C.pos.y=-2+h;D.pos.y=-2+h;
P.pos.x=(A.pos.x+C.pos.x)/2;P.pos.y=(A.pos.y+C.pos.y)/2;
Q.pos.x=(B.pos.x+D.pos.x)/2;Q.pos.y=(B.pos.y+D.pos.y)/2;
info="Середины AC и BD совпали в (0; 0). Диагонали делятся пополам: ABCD — параллелограмм.";
if(dx!=0){info="Середины различны: у AC абсцисса "+format(P.pos.x,1)+", у BD 0. ABCD не параллелограмм.";}
if(h==0){info="Высота 0: все вершины коллинеарны. Даже если середины совпали, невырожденного параллелограмма нет.";}
}
]
