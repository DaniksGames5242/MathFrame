[
description="{info}";field width=16;field height=14;camera type=fixed;
float mode=0;float valid=1;string info="";
new Point{name="A";pos=(-3,-2);dynamic=false;collision=false;active=true;text=true("A")}
new Point{name="B";pos=(3,-2);dynamic=false;collision=false;active=true;text=true("B")}
new Point{name="C";pos=(3,2);dynamic=false;collision=false;active=true;text=true("C")}
new Point{name="D";pos=(-3,2);dynamic=false;collision=false;active=true;text=true("D")}
new Point{name="E";pos=(0,0);dynamic=false;collision=false;active=false;text=true("E")}
new Point{name="F";pos=(0,0);dynamic=false;collision=false;active=false;text=true("F")}
new Point{name="G";pos=(0,0);dynamic=false;collision=false;active=false;text=true("G")}
new Point{name="H";pos=(0,0);dynamic=false;collision=false;active=false;text=true("H")}
new Point{name="X";pos=(0,0);dynamic=false;collision=false;active=valid>0;text=true("G");color=#f97316}
new Point{name="M";pos=(0,0);dynamic=false;collision=false;active=mode==1;text=true("M");color=#64748b}
new Point{name="N";pos=(0,0);dynamic=false;collision=false;active=mode==1;text=true("N");color=#64748b}
new Line{name="edge1";pos=(A,B);color=#64748b;thickness=3;active=true}
new Line{name="edge2";pos=(B,C);color=#64748b;thickness=3;active=true}
new Line{name="edge3";pos=(C,D);color=#64748b;thickness=3;active=true}
new Line{name="edge4";pos=(D,A);color=#64748b;thickness=3;active=true}
new Line{name="bim1";pos=(E,G);color=#3b82f6;thickness=3;active=valid>0}
new Line{name="bim2";pos=(F,H);color=#14b8a6;thickness=3;active=valid>0}
new Line{name="middle1";pos=(E,F);color=#3b82f6;thickness=3;active=valid>0}
new Line{name="middle2";pos=(F,G);color=#3b82f6;thickness=3;active=valid>0}
new Line{name="middle3";pos=(G,H);color=#3b82f6;thickness=3;active=valid>0}
new Line{name="middle4";pos=(H,E);color=#3b82f6;thickness=3;active=valid>0}
new UI{type=button;label="Вписанный прямоугольник";action="mode=0"}
new UI{type=button;label="Невписанная трапеция";action="mode=1"}
new UI{type=button;label="Тот же круг, иной порядок";action="mode=2"}
new UI{type=button;label="Совпавшие вершины";action="mode=3"}
Update{

 C.pos.x=3;C.pos.y=2;D.pos.x=-3;D.pos.y=2; valid=1;
 if(mode==1){D.pos.y=0;}
 if(mode==2){C.pos.x=-3;D.pos.x=3;valid=0;}
 if(mode==3){D.pos.y=-2;valid=0;}
 if(mode==4){C.pos.x=4;D.pos.x=-2;}
 float a=edge1.length;float b=edge2.length;float c=edge3.length;float d=edge4.length;
 float dx=C.pos.x-A.pos.x;float dy=C.pos.y-A.pos.y;float ex=D.pos.x-B.pos.x;float ey=D.pos.y-B.pos.y;
 float ac2=dx*dx+dy*dy;float bd2=ex*ex+ey*ey;
 float p=(a+b+c+d)/2;
 float four=(p-a)*(p-b)*(p-c)*(p-d);

 E.pos.x=(A.pos.x+B.pos.x)/2;E.pos.y=(A.pos.y+B.pos.y)/2;
 F.pos.x=(B.pos.x+C.pos.x)/2;F.pos.y=(B.pos.y+C.pos.y)/2;
 G.pos.x=(C.pos.x+D.pos.x)/2;G.pos.y=(C.pos.y+D.pos.y)/2;
 H.pos.x=(D.pos.x+A.pos.x)/2;H.pos.y=(D.pos.y+A.pos.y)/2;
 X.pos.x=(E.pos.x+G.pos.x)/2;X.pos.y=(E.pos.y+G.pos.y)/2;
 M.pos.x=(A.pos.x+C.pos.x)/2;M.pos.y=(A.pos.y+C.pos.y)/2;
 N.pos.x=(B.pos.x+D.pos.x)/2;N.pos.y=(B.pos.y+D.pos.y)/2;
 info="Прямоугольник: середины обеих бимедиан и обеих исходных диагоналей совпадают в G (0; 0).";
 if(mode==1){info="Трапеция: бимедианы делятся пополам в G (0; −0.5). Середины исходных диагоналей M (0; 0) и N (0; −1) не совпадают с G.";}

 if(mode==2){info="Вершины на одном круге, но порядок A–B–C–D пересекает контур. Это не выпуклый четырёхугольник; здесь формула для него не применяется.";}
 if(mode==3){info="A и D совпали: невырожденного четырёхугольника нет. Формула для него не применяется.";}

}
]
