[
description="{info}"
field width = 12; field height = 11; field depth = 11;
show grid = false; show axes = false;
camera start rot = (35, 57);
camera start zoom = 0.9;
new UI {name="st"; type=slider; label="Расстояние вдоль оси до пересечения с её продолжением"; variable=tt; min=4.5; max=6; step=0.5; default=5}
new UI {name="b1"; type=button; label="1. Вспомогательный треугольник"; action="stepN = 1"}
new UI {name="b2"; type=button; label="2. Параллельная сторона"; action="stepN = 2"}
new UI {name="b3"; type=button; label="3. Остальные стороны"; action="stepN = 3"}
float tt=5; float stepN=0; string info="";
new Point3D {name="A"; pos=(-2,-2,2); dynamic=false; active=false}
new Point3D {name="B"; pos=(2,-2,2); dynamic=false; active=false}
new Point3D {name="C"; pos=(2,-2,-2); dynamic=false; active=false}
new Point3D {name="D"; pos=(-2,-2,-2); dynamic=false; active=false}
new Point3D {name="A1"; pos=(-2,2,2); dynamic=false; active=false}
new Point3D {name="B1"; pos=(2,2,2); dynamic=false; active=false}
new Point3D {name="C1"; pos=(2,2,-2); dynamic=false; active=false}
new Point3D {name="D1"; pos=(-2,2,-2); dynamic=false; active=false}
new Line3D {name="edge0"; pos=(A,B); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge1"; pos=(B,C); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge2"; pos=(C,D); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge3"; pos=(D,A); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge4"; pos=(A1,B1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge5"; pos=(B1,C1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge6"; pos=(C1,D1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge7"; pos=(D1,A1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge8"; pos=(A,A1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge9"; pos=(B,B1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge10"; pos=(C,C1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge11"; pos=(D,D1); color=#64748b; thickness=2; interact=false; active=true}
new Point3D {name="U"; pos=(0,-2,2); dynamic=false; active=stepN >= 1; text=true("U")}
new Point3D {name="V"; pos=(-2,-2,0); dynamic=false; active=stepN >= 1; text=true("V")}
new Point3D {name="W"; pos=(-2,0,2); dynamic=false; active=stepN >= 1; text=true("W")}
new Point3D {name="K0"; pos=(0,0,0); dynamic=false; active=false}
new Point3D {name="K1"; pos=(0,0,0); dynamic=false; active=false}
new Point3D {name="K2"; pos=(0,0,0); dynamic=false; active=false}
new Point3D {name="K3"; pos=(0,0,0); dynamic=false; active=false}
new Point3D {name="K4"; pos=(0,0,0); dynamic=false; active=false}
new Point3D {name="K5"; pos=(0,0,0); dynamic=false; active=false}
new Line3D {name="uv"; pos=(U,V); color=#f59e0b; thickness=5; interact=false; active=stepN >= 1}
new Line3D {name="vw"; pos=(V,W); color=#f59e0b; thickness=5; interact=false; active=stepN >= 1}
new Line3D {name="wu"; pos=(W,U); color=#f59e0b; thickness=5; interact=false; active=stepN >= 1}
new Line3D {name="kb0"; pos=(K0,K1); color=#22c55e; thickness=5; interact=false; active=stepN >= 2}
new Line3D {name="kb1"; pos=(K1,K2); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="kb2"; pos=(K2,K3); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="kb3"; pos=(K3,K4); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="kb4"; pos=(K4,K5); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="kb5"; pos=(K5,K0); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
Update {
 float d = tt - 4;
 K0.pos.x = 4 - 2; K0.pos.y = 0 - 2; K0.pos.z = 2 - d;
 K1.pos.x = d - 2; K1.pos.y = 0 - 2; K1.pos.z = 2 - 4;
 K2.pos.x = 0 - 2; K2.pos.y = d - 2; K2.pos.z = 2 - 4;
 K3.pos.x = 0 - 2; K3.pos.y = 4 - 2; K3.pos.z = 2 - d;
 K4.pos.x = d - 2; K4.pos.y = 4 - 2; K4.pos.z = 2 - 0;
 K5.pos.x = 4 - 2; K5.pos.y = d - 2; K5.pos.z = 2 - 0;
 info = "**Исходные данные.** Плоскость пересекает продолжения трёх рёбер из одного угла на одинаковом расстоянии " + format(tt,1) + ".";
 if(stepN == 1) { info = "**Шаг 1.** Отмечаем по 2 на каждом из трёх рёбер одного угла и соединяем точки. Оранжевый треугольник задаёт вспомогательную параллельную плоскость."; }
 if(stepN == 2) { info = "**Шаг 2.** Зелёная сторона на основании параллельна оранжевой UV. Её длина = " + format(sqrt(2) * (4-d),2) + "."; }
 if(stepN == 3) { info = "**Шаг 3.** Зелёное сечение имеет 6 сторон, хотя вспомогательное сечение — треугольник. Стороны идут попеременно: " + format(sqrt(2) * (4-d),2) + " и " + format(sqrt(2) * d,2) + "."; }
}
]
