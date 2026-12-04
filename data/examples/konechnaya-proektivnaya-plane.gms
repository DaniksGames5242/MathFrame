[
description="{info}"
field width=15;field height=12;
show grid=false;show axes=false;
camera type=fixed;
float l=1;string info="";
new UI {name="r";type=slider;label="Номер проективной прямой";variable=l;min=1;max=7;step=1;default=1}
new Point {name="A";pos=(0,4);dynamic=false;text=true("A")}
new Point {name="B";pos=(-4,-2.5);dynamic=false;text=true("B")}
new Point {name="C";pos=(4,-2.5);dynamic=false;text=true("C")}
new Point {name="D";pos=(-2,0.75);dynamic=false;text=true("D")}
new Point {name="E";pos=(0,-2.5);dynamic=false;text=true("E")}
new Point {name="F";pos=(2,0.75);dynamic=false;text=true("F")}
new Point {name="G";pos=(0,-0.3333333333);dynamic=false;text=true("G")}
new Point {name="J";pos=(0,-0.259615384615);dynamic=false;active=false}
new Line {name="ab";pos=(A,B);color=#3b82f6;thickness=5;interact=false;active=l==1}
new Line {name="bc";pos=(B,C);color=#3b82f6;thickness=5;interact=false;active=l==2}
new Line {name="ca";pos=(C,A);color=#3b82f6;thickness=5;interact=false;active=l==3}
new Line {name="ae";pos=(A,E);color=#3b82f6;thickness=5;interact=false;active=l==4}
new Line {name="bf";pos=(B,F);color=#3b82f6;thickness=5;interact=false;active=l==5}
new Line {name="cd";pos=(C,D);color=#3b82f6;thickness=5;interact=false;active=l==6}
new Circle {name="df";center=J;radius=E;color=#3b82f6;thickness=5;active=l==7}
Update {
 ab.active=l==1;bc.active=l==2;ca.active=l==3;ae.active=l==4;bf.active=l==5;cd.active=l==6;df.active=l==7;
 string members="A, B, D";
 if(l==2){members="B, C, E";}
 if(l==3){members="C, A, F";}
 if(l==4){members="A, E, G";}
 if(l==5){members="B, F, G";}
 if(l==6){members="C, D, G";}
 if(l==7){members="D, E, F";}
 info="**Плоскость Фано.** Прямая № "+format(l,0)+": точки "+members+". На каждой прямой ровно 3 отмеченные точки.";
 if(l==7){info=info+" Окружность — условное изображение одной прямой, а не утверждение о её евклидовой форме.";}
}
]
